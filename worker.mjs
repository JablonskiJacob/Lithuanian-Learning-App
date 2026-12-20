import { createRemoteJWKSet, jwtVerify } from 'jose'
import { validateProfile } from './profile.mjs'

const origin = 'https://learn.sensed.fyi'
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
}
const json = (body, status = 200) => Response.json(body, { status, headers })
let certificates, issuer
export async function authorized(req, env, resolver) {
  const iss = env.ACCESS_ISSUER?.trim().replace(/\/$/, '')
  const aud = env.ACCESS_AUD?.trim(),
    owner = env.OWNER_EMAIL?.trim().toLowerCase()
  const token = req.headers.get('Cf-Access-Jwt-Assertion')
  if (!token || !aud || !owner || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(iss))
    return false
  if (issuer !== iss) {
    certificates = createRemoteJWKSet(new URL(iss + '/cdn-cgi/access/certs'))
    issuer = iss
  }
  try {
    const { payload } = await jwtVerify(token, resolver || certificates, {
      issuer: iss,
      audience: aud,
      algorithms: ['RS256'],
      requiredClaims: ['exp', 'email', 'sub'],
    })
    return (
      payload.type === 'app' &&
      typeof payload.email === 'string' &&
      payload.email.toLowerCase() === owner
    )
  } catch {
    return false
  }
}
let initialized
export async function ensureTables(db) {
  if (initialized === db) return
  await db
    .prepare(
      'CREATE TABLE IF NOT EXISTS labas_versions (rev INTEGER PRIMARY KEY, saved INTEGER NOT NULL, profile TEXT NOT NULL)',
    )
    .run()
  await db
    .prepare(
      'CREATE TRIGGER IF NOT EXISTS labas_keep_recent AFTER INSERT ON labas_versions BEGIN DELETE FROM labas_versions WHERE rev<=NEW.rev-12; END;',
    )
    .run()
  initialized = db
}
export async function api(req, db) {
  const { pathname, searchParams } = new URL(req.url)
  if (req.method === 'GET' && pathname === '/cloud/history') {
    const { results } = await db.prepare('SELECT rev,saved FROM labas_versions ORDER BY rev DESC').all()
    return json(results)
  }
  if (req.method === 'GET' && pathname === '/cloud/save') {
    const rev = searchParams.get('rev')
    if (rev !== null && (!Number.isSafeInteger(+rev) || +rev <= 0)) return json({}, 400)
    const row =
      rev === null
        ? await db.prepare('SELECT * FROM labas_versions ORDER BY rev DESC LIMIT 1').first()
        : await db.prepare('SELECT * FROM labas_versions WHERE rev=?').bind(+rev).first()
    if (!row) return rev === null ? json({ rev: 0 }) : json({}, 404)
    return json({ rev: row.rev, saved: row.saved, profile: JSON.parse(row.profile) })
  }
  if (req.method !== 'POST' || pathname !== '/cloud/save') return json({}, 405)
  if (req.headers.get('Origin') !== origin || req.headers.get('Content-Type') !== 'application/json')
    return json({}, 403)
  const limit = 1800000
  if (Number(req.headers.get('Content-Length')) > limit) return json({}, 413)
  const raw = await req.text()
  if (new TextEncoder().encode(raw).length > limit) return json({}, 413)
  let profile, base
  try {
    const body = JSON.parse(raw)
    base = body.base
    if (!Number.isSafeInteger(base) || base < 0) return json({}, 400)
    profile = validateProfile(body.profile)
  } catch {
    return json({}, 400)
  }
  const saved = Date.now()
  const result = await db
    .prepare(
      'INSERT INTO labas_versions(rev,saved,profile) SELECT ?,?,? WHERE COALESCE((SELECT MAX(rev) FROM labas_versions),0)=?',
    )
    .bind(base + 1, saved, JSON.stringify(profile), base)
    .run()
  return result.meta.changes ? json({ rev: base + 1, saved }) : json({}, 409)
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url)
    if (url.origin !== origin || !url.pathname.startsWith('/cloud/')) return json({}, 404)
    if (!env.LEARN_DB || !(await authorized(req, env)))
      return json({ error: 'Cloud unavailable or sign-in required.' }, 403)
    try {
      await ensureTables(env.LEARN_DB)
      if (req.method === 'GET' && url.pathname === '/cloud/login') {
        return new Response(
          `<!doctype html><meta charset="utf-8"><title>Labas!</title><p>Opening your private progress…</p><a href="/">Back to Labas!</a><script>try{localStorage.setItem('labas-mode','cloud');location.replace('/')}catch{document.querySelector('p').textContent='Enable browser storage first.'}</script>`,
          {
            headers: {
              ...headers,
              'Content-Type': 'text/html; charset=utf-8',
              'Content-Security-Policy':
                "default-src 'none'; script-src 'unsafe-inline'; frame-ancestors 'none'",
            },
          },
        )
      }
      return await api(req, env.LEARN_DB)
    } catch {
      return json({ error: 'Cloud storage unavailable.' }, 503)
    }
  },
}
