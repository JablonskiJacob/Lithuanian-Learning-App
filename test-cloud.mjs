import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { generateKeyPair, SignJWT } from 'jose'
import { JSDOM, VirtualConsole } from 'jsdom'
import worker, { api, ensureTables, authorized } from './worker.mjs'
const origin = 'https://learn.sensed.fyi'
const html = readFileSync('index.html', 'utf8')
const enabled = html.replace('const cloudBuild = false', 'const cloudBuild = true')
const fixture = () => ({
  done: [1],
  custom: [['Labas', 'Hi']],
  miss: [],
  days: {},
  grammar: { last: 1, review: [], draft: {}, solved: { '1-0': true } },
})
const req = (route, body, from = origin) =>
  new Request(
    origin + '/cloud/' + route,
    body
      ? {
          method: 'POST',
          headers: { origin: from, 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      : {},
  )
async function db() {
  const sql = new DatabaseSync(':memory:')
  const adapter = {
    prepare(text) {
      const st = sql.prepare(text)
      const bind = (...p) => ({
        run: () => ({ meta: st.run(...p) }),
        first: () => st.get(...p),
        all: () => ({ results: st.all(...p) }),
      })
      return { bind, ...bind() }
    },
  }
  await ensureTables(adapter)
  return adapter
}
test('Worker fails closed and accepts only owner, exact app audience, issuer and valid token', async () => {
  const { privateKey, publicKey } = await generateKeyPair('RS256')
  const env = {
    ACCESS_AUD: 'labas-only',
    OWNER_EMAIL: 'owner@example.test',
    ACCESS_ISSUER: 'https://example.cloudflareaccess.com',
  }
  const token = await new SignJWT({ type: 'app', email: env.OWNER_EMAIL })
    .setProtectedHeader({ alg: 'RS256' })
    .setSubject('id')
    .setIssuedAt()
    .setExpirationTime('2m')
    .setAudience(env.ACCESS_AUD)
    .setIssuer(env.ACCESS_ISSUER)
    .sign(privateKey)
  const r = new Request(origin + '/cloud/login', { headers: { 'Cf-Access-Jwt-Assertion': token } })
  assert.ok(await authorized(r, env, publicKey))
  for (const wrong of [
    { ACCESS_AUD: 'other-app' },
    { OWNER_EMAIL: 'else@example.test' },
    { ACCESS_ISSUER: 'https://else.cloudflareaccess.com' },
    { ACCESS_AUD: '' },
  ])
    assert.equal(await authorized(r, { ...env, ...wrong }, publicKey), false)
  assert.equal((await worker.fetch(r, {})).status, 403)
  assert.equal((await worker.fetch(req('save'), { ...env, LEARN_DB: await db() })).status, 403)
  assert.equal((await worker.fetch(new Request('https://example.org/cloud/save'), env)).status, 404)
})
test('D1 conditional insert, request checks, version retention and recovery', async () => {
  const d = await db()
  const post = (base, profile = fixture(), from) => api(req('save', { base, profile }, from), d)
  assert.equal((await post(0, fixture(), 'https://elsewhere.test')).status, 403)
  assert.equal((await post(0, { name: 'bad' })).status, 400)
  assert.equal((await post(0, { text: 'x'.repeat(1800001) })).status, 413)
  assert.equal((await post(0)).status, 200)
  assert.equal((await post(0)).status, 409)
  for (let i = 1; i < 14; i++) assert.equal((await post(i, { ...fixture(), done: [i] })).status, 200)
  const history = await api(req('history'), d)
  assert.equal(history.headers.get('Cache-Control'), 'private, no-store')
  assert.deepEqual(
    (await history.json()).map((x) => x.rev),
    Array.from({ length: 12 }, (_, i) => 14 - i),
  )
  assert.equal((await api(req('save?rev=1'), d)).status, 404)
  const old = await (await api(req('save?rev=3'), d)).json()
  assert.equal((await post(14, old.profile)).status, 200)
  const latest = await (await api(req('save'), d)).json()
  assert.equal(latest.rev, 15)
  assert.deepEqual(latest.profile, old.profile)
})
const cloudKey = 'labas-cloud-v1',
  browserKey = 'labas-v1'
async function client(t, d, { mode = 'cloud', source = enabled, cache, blocked = false } = {}) {
  const errors = []
  const vc = new VirtualConsole()
  vc.on('jsdomError', (err) => {
    if (!err.message.includes('navigation')) errors.push(err)
  })
  const w = new JSDOM(source, {
    url: origin + '/',
    runScripts: 'dangerously',
    virtualConsole: vc,
    beforeParse(w) {
      w.scrollTo = () => {}
      w.confirm = () => true
      w.alert = (message) => errors.push(message)
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true
      }
      w.HTMLDialogElement.prototype.close = function () {
        this.open = false
      }
      if (mode) w.localStorage.setItem('labas-mode', mode)
      w.localStorage.setItem(browserKey, JSON.stringify(fixture()))
      if (cache) w.localStorage.setItem(cloudKey, JSON.stringify(cache))
      w.fetch = async (url, opts) =>
        blocked
          ? new Response('', { status: 403 })
          : api(req(url.slice(7), opts.body ? JSON.parse(opts.body) : undefined), d)
    },
  }).window
  t.after(() => {
    w.close()
    assert.deepEqual(errors, [])
  })
  await new Promise((r) => setTimeout(r, 20))
  return {
    w,
    read: () => JSON.parse(w.localStorage.getItem(cloudKey)),
    browser: () => JSON.parse(w.localStorage.getItem(browserKey)),
  }
}
test('bootstrap and public browsing never migrate or open private cache', async (t) => {
  const d = await db()
  const first = await client(t, d, { mode: null, source: html })
  assert.equal(first.w.document.querySelector('#saveBadge'), null)
  const choice = await client(t, d, { mode: null })
  assert.equal(choice.w.document.querySelector('#cloudPanel').open, true)
  choice.w.chooseBrowser()
  assert.equal(choice.w.localStorage.getItem('labas-mode'), 'browser')
  assert.deepEqual(choice.browser(), fixture())
  assert.equal(choice.read(), null)
})
test('copy once, phone downloads, offline changes meet a newer PC save without overwriting it', async (t) => {
  const d = await db()
  const first = await client(t, d)
  assert.equal(first.read(), null)
  first.w.copyBrowserProfile()
  assert.deepEqual(first.browser(), fixture())
  const pc = await client(t, d, { cache: first.read() })
  assert.equal(pc.read().rev, 1)
  const incoming = await client(t, d)
  assert.equal(incoming.read().rev, 1)
  const phone = await client(t, d, { cache: incoming.read() })
  phone.w.eval("state.done.push(3);earn('vocab',4)")
  Object.defineProperty(phone.w.navigator, 'onLine', { configurable: true, value: false })
  await phone.w.syncCloud()
  assert.equal(phone.read().pending, true)
  pc.w.eval("state.done.push(2);earn('vocab',2)")
  await pc.w.syncCloud()
  assert.equal(pc.read().rev, 2)
  Object.defineProperty(phone.w.navigator, 'onLine', { value: true })
  await phone.w.syncCloud(true)
  assert.ok(phone.w.eval('!!cloudIncoming'))
  assert.equal(phone.read().rev, 1)
  phone.w.resolveCloud(true)
  const recovered = await client(t, d, { cache: phone.read() })
  assert.deepEqual(recovered.read().profile.done, [1, 2, 3])
  assert.equal(recovered.read().rev, 3)
  assert.equal(Object.values(recovered.read().profile.days)[0], 6)
  await pc.w.syncCloud()
  assert.deepEqual(pc.read().profile.done, [1, 2, 3])
  assert.deepEqual(phone.browser(), fixture())
})
test('expired login keeps pending progress and prevents overwriting another tab', async (t) => {
  const d = await db()
  const c = await client(t, d, { blocked: true })
  c.w.eval("earn('vocab',2)")
  await c.w.syncCloud()
  assert.equal(c.read().pending, true)
  assert.equal(c.w.eval('cloudNotice'), 'Sign in again')
  c.w.localStorage.setItem(cloudKey, JSON.stringify({ ...c.read(), rev: 6 }))
  assert.equal(c.w.eval('save()'), false)
  assert.equal(c.read().rev, 6)
})
test('an edit during an upload remains pending and a lost acknowledgement is idempotent', async (t) => {
  const d = await db()
  const c = await client(t, d)
  const original = c.w.fetch
  c.w.fetch = async (path, opts) => {
    const result = await original(path, opts)
    if (opts.method === 'POST') c.w.eval("earn('grammar',4)")
    return result
  }
  c.w.eval("earn('vocab',2)")
  await c.w.syncCloud()
  assert.equal(c.read().rev, 1)
  assert.equal(c.read().pending, true)
  c.w.fetch = async (path, opts) => {
    const result = await original(path, opts)
    if (opts.method === 'POST') throw Error('Lost response')
    return result
  }
  await c.w.syncCloud()
  assert.equal(c.read().pending, true)
  c.w.fetch = original
  await c.w.syncCloud()
  assert.equal(c.read().rev, 2)
  assert.equal(c.read().pending, false)
  assert.equal(Object.values(c.read().profile.days)[0], 6)
  assert.deepEqual(c.browser(), fixture())
})
test('cloud cache is isolated, browser preference and access do not leak to other origins', async (t) => {
  const d = await db()
  const a = await client(t, d, {
    mode: 'browser',
    cache: { rev: 1, profile: { ...fixture(), done: [3] }, pending: false },
  })
  assert.equal(a.w.eval('state.done[0]'), 1)
  assert.equal(a.w.eval('cloudMode'), false)
  assert.equal(a.w.eval('key'), browserKey)
  assert.equal(a.w.eval('document.getElementById("cloudPanel").open'), false)
  const c = await client(t, d)
  c.w.eval("earn('vocab',2)")
  await c.w.syncCloud()
  c.w.chooseBrowser(true)
  assert.equal(c.read(), null)
  assert.deepEqual(c.browser(), fixture())
  assert.equal((await (await api(req('save'), d)).json()).rev, 1)
})
test('settings preview cancels mid-quiz and persists separately from personal progress', async (t) => {
  const d = await db()
  const c = await client(t, d, { mode: 'browser' })
  const w = c.w
  const doc = w.document
  const open = () => doc.querySelector('header .gear').click()
  const dialog = doc.querySelector('#preferences')
  const field = doc.querySelector('#nickname')
  const toggle = doc.querySelector('#nightChoice')
  const label = () => doc.querySelector('#greeting').textContent
  const theme = () => doc.documentElement.classList.contains('night')
  dialog.close = function () {
    this.open = false
    this.dispatchEvent(new w.Event('close'))
  }
  // The test browser cannot play sound.
  w.HTMLMediaElement.prototype.play = () => Promise.resolve()
  w.HTMLMediaElement.prototype.pause = () => {}
  w.learn(1)
  const quiz = w.eval('lane')
  const original = JSON.stringify(c.browser())
  assert.equal(theme(), true)
  open()
  assert.equal(dialog.open, true)
  field.value = '  Rūta  '
  toggle.click()
  assert.equal(theme(), false)
  assert.equal(label(), 'Labas, Rūta!')
  dialog.querySelector('button[type=button]').click()
  assert.equal(label(), 'Labas!')
  assert.equal(theme(), true)
  assert.equal(w.eval('lane'), quiz)
  open()
  field.value = '<b>Test</b>'
  toggle.click()
  dialog.querySelector('form').requestSubmit()
  assert.equal(label(), 'Labas, <b>Test</b>!')
  assert.equal(doc.querySelector('#greeting b'), null)
  assert.equal(theme(), false)
  assert.equal(JSON.stringify(c.browser()), original)
  assert.equal(c.read(), null)
  const saved = w.localStorage.getItem('labas-appearance-v1')
  assert.equal(JSON.parse(saved).dark, false)
  const other = new JSDOM(html, {
    url: origin,
    runScripts: 'dangerously',
    beforeParse(x) {
      x.scrollTo = () => {}
      x.localStorage.setItem('labas-appearance-v1', saved)
    },
  })
  t.after(() => other.window.close())
  assert.equal(other.window.document.querySelector('#greeting').textContent, label())
  assert.equal(other.window.document.documentElement.classList.contains('night'), false)
})
