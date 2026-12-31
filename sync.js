const siteURL =
  location.origin === 'https://learn.sensed.fyi'
    ? location.origin + '/'
    : 'https://jablonskijacob.github.io/Lithuanian-Learning-App/'
let syncSession = {},
  pairing = null,
  syncMessage = '',
  syncTimer,
  installPrompt,
  offlineReady = false
function syncStatus(message) {
  syncMessage = message
  const badge = document.getElementById('connection')
  if (badge) badge.textContent = message
  const quick = document.getElementById('quickSync')
  if (quick)
    quick.textContent = pairing ? (syncSession.ready ? '● Linked' : '○ Waiting') : 'Pair devices'
}
function qrCode(value) {
  const qr = qrcode(0, 'M')
  qr.addData(value)
  qr.make()
  return qr.createSvgTag({ cellSize: 5, margin: 20, scalable: true })
}
function syncPanel() {
  if (cloudMode)
    return '<section class="card"><h3>Private cloud progress</h3><p>Browser pairing stays separate. Check the save status before changing devices.</p><button class="badge" onclick="storageOptions()">Cloud options</button></section>'
  let previous = false
  try {
    previous = !!localStorage.getItem(key + '-before-sync')
  } catch {}
  return `<details class="card pairing" id="pairing" ${pairing ? 'open' : ''}><summary>Phone & computer sync</summary>
 <div class="linkStatus" id="connection" role="status">${esc(syncMessage || 'This device saves locally.')}</div>
 <p>Keep both apps open and online to exchange progress. They’ll reconnect automatically when open together. There’s no cloud copy.</p>
 ${
   pairing
     ? `<p id="lastSync"></p><div class="pairActions"><button class="badge" onclick="connectPair()">Reconnect</button><button class="back" onclick="unpair()">Unlink this device</button></div>
 ${pairing.role === 'host' ? '<details id="invite"><summary>Show private pairing QR</summary><div id="pairCode"></div></details>' : ''}`
     : `<p>On your computer, create a code. Scan it with your phone camera or type it in the other app. For an installed app, enter the code inside that app.</p>
 <button class="primary" onclick="makePair()">Create pairing code</button>
 <details id="enterCode"><summary>Enter a code instead</summary><form id="pairForm"><input id="pairInput" required autocomplete="off" spellcheck="false" placeholder="Private pairing code" aria-label="Private pairing code"><button class="primary">Link this device</button></form></details>`
 }
 <p><small>Only link devices you trust. The code grants access to your progress, including notes and custom phrases. Keep it private. The free PeerJS service helps browsers connect and can see connection metadata. Progress is encrypted in the app before transfer.</small></p>
 ${previous ? '<button class="back" onclick="restore(null,\x27-before-sync\x27)">Restore pre-sync copy</button>' : ''}</details>`
}
function mountSync() {
  const invite = document.getElementById('invite')
  if (invite)
    invite.ontoggle = () => {
      const target = document.getElementById('pairCode')
      if (!target) return
      target.innerHTML = invite.open
        ? `<div class="qr">${qrCode(siteURL + '#pair=' + pairing.secret)}</div><code>${pairing.secret.match(/.{4}/g).join(' ')}</code><button class="back" onclick="copyCode()">Copy private code</button>`
        : ''
    }
  const form = document.getElementById('pairForm')
  if (form)
    form.onsubmit = (e) => {
      e.preventDefault()
      joinPair(document.getElementById('pairInput').value)
    }
  updateSyncTime()
}
function updateSyncTime() {
  const last = document.getElementById('lastSync')
  if (last && pairing?.last)
    last.textContent = 'Last exchange · ' + new Date(pairing.last).toLocaleString()
}
async function copyCode() {
  try {
    await navigator.clipboard.writeText(pairing.secret)
    toast('Private code copied.')
  } catch {
    toast('Select and copy the code manually.')
  }
}
function showSync() {
  if (cloudMode) return storageOptions()
  show(4)
  const panel = document.getElementById('pairing')
  panel.open = true
  panel.scrollIntoView({ block: 'start' })
}
function savePair(secret, role) {
  try {
    const entry = { secret, role }
    localStorage.setItem(syncSlot, JSON.stringify(entry))
    pairing = entry
    connectPair()
    showSync()
    if (role === 'host') document.getElementById('invite').open = true
  } catch {
    toast('Enable browser storage before pairing.')
  }
}
function makePair() {
  if (pairing) return
  savePair(randomId(16), 'host')
}
function joinPair(code) {
  const secret = code.trim().replace(/[\s-]/g, '').toLowerCase()
  if (!/^[a-f0-9]{32}$/.test(secret)) return toast('Enter the full 32-character code.')
  if (pairing) return toast('Already paired. Unlink the current device before switching.')
  if (
    confirm(
      'Merge progress with the other device? This shares your lessons, phrases and notes. The apps will reconnect whenever both are open.',
    )
  )
    savePair(secret, 'guest')
}
function stopSync() {
  const old = syncSession
  syncSession = {}
  clearTimeout(syncTimer)
  clearTimeout(old.retry)
  clearTimeout(old.timeout)
  old.peer?.destroy()
}
function unpair() {
  if (!confirm('Stop syncing this device? Both devices will keep their saved progress.')) return
  stopSync()
  localStorage.removeItem(syncSlot)
  pairing = null
  syncMessage = ''
  showSync()
}
const encoder = () => new TextEncoder()
async function channelKeys(secret) {
  const raw = encoder().encode(secret)
  const address = new Uint8Array(await crypto.subtle.digest('SHA-256', raw))
  const id = 'labas-' + Array.from(address.slice(0, 16), (n) => n.toString(16).padStart(2, '0')).join('')
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])
  return { key, id }
}
async function seal(key, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const bytes = encoder().encode(JSON.stringify(data))
  if (bytes.length > 3000000) throw Error('Too large')
  return { iv: iv.buffer, body: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes) }
}
async function unseal(key, packet) {
  if (packet?.iv?.byteLength !== 12 || !(packet?.body?.byteLength <= 3000016))
    throw Error('Invalid frame')
  const bytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: packet.iv }, key, packet.body)
  return JSON.parse(new TextDecoder().decode(bytes))
}
function scheduleSync() {
  if (!syncSession.ready) return
  clearTimeout(syncTimer)
  syncTimer = setTimeout(() => syncSession.sendState?.(), 600)
}
async function connectPair() {
  if (!pairing) return
  stopSync()
  const s = syncSession
  const host = pairing.role === 'host'
  syncStatus('Connecting…')
  const retry = (message = 'Waiting for the other device. Keep both apps open.') => {
    if (syncSession !== s || s.retry) return
    s.ready = false
    clearTimeout(s.timeout)
    syncStatus(message)
    s.retry = setTimeout(() => {
      if (s === syncSession) connectPair()
    }, 18000)
    s.peer?.destroy()
  }
  if (!navigator.onLine) return retry('Offline · Your work is saved here.')
  if (!crypto.subtle || typeof Peer !== 'function' || !window.RTCPeerConnection)
    return syncStatus('Direct sync unavailable here. Use a backup instead.')
  try {
    const { id, key: secretKey } = await channelKeys(pairing.secret)
    if (s !== syncSession) return
    const peer = (s.peer = new Peer(host ? id : undefined, { secure: true, debug: 0 }))
    s.timeout = setTimeout(
      () => retry('Connection timed out. Try another network or export a backup.'),
      30000,
    )
    peer.on('error', (err) =>
      retry(
        err.type === 'unavailable-id'
          ? 'This pairing is open in another tab. Close duplicate tabs.'
          : undefined,
      ),
    )
    peer.on('disconnected', () => {
      if (!s.ready) retry()
    })
    const attach = (c) => {
      if (s !== syncSession || s.conn) {
        c.close()
        return
      }
      s.conn = c
      clearTimeout(s.timeout)
      s.timeout = setTimeout(() => retry('No data connection. Try another network.'), 30000)
      const challenge = randomId(16)
      let remote,
        received = -1,
        sent = 0
      let reading = Promise.resolve(),
        writing = Promise.resolve()
      const send = (payload) => {
        writing = writing
          .then(async () => {
            if (s !== syncSession || !c.open) return
            const message = await seal(secretKey, { ...payload, seq: sent++ })
            if (s === syncSession && c.open) c.send(message)
          })
          .catch(() => retry('Could not send progress. Check the connection or use a backup.'))
      }
      s.sendState = () => {
        if (s.ready) send({ type: 'progress', to: remote, data: copy(state) })
      }
      c.on('open', () => {
        clearTimeout(s.timeout)
        s.timeout = setTimeout(
          () => retry('Could not verify the other device. Check your private code.'),
          20000,
        )
        send({ type: 'hello', challenge })
      })
      c.on('error', () => retry())
      c.on('close', () => retry())
      c.on('data', (packet) => {
        reading = reading
          .then(async () => {
            const m = await unseal(secretKey, packet)
            if (s !== syncSession || s.retry || !Number.isSafeInteger(m.seq) || m.seq <= received) return
            if (m.type === 'hello' && !remote && /^[a-f0-9]{32}$/.test(m.challenge)) {
              remote = m.challenge
              send({ type: 'proof', to: remote })
              return
            }
            if (!remote || m.to !== challenge) return
            received = m.seq
            if (m.type === 'proof' && !s.ready) {
              s.ready = true
              s.sendState()
              return
            }
            if (m.type === 'progress' && s.ready) {
              acceptProgress(m.data)
              send({ type: 'ack', to: remote })
            } else if (m.type === 'ack' && s.ready) {
              clearTimeout(s.timeout)
              pairing.last = Date.now()
              localStorage.setItem(syncSlot, JSON.stringify(pairing))
              syncStatus('Connected · Changes sync automatically')
              updateSyncTime()
              const invite = document.getElementById('invite')
              if (invite) invite.open = false
            }
          })
          .catch(() =>
            retry('Sync stopped. Check both copies and retry. Your local backup is available.'),
          )
      })
    }
    peer.on('connection', (c) => (host ? attach(c) : c.close()))
    peer.on('open', () => {
      if (s !== syncSession) return
      if (host) {
        clearTimeout(s.timeout)
        syncStatus('Ready · Open the other app to sync.')
      } else attach(peer.connect(id, { reliable: true, serialization: 'binary' }))
    })
  } catch {
    retry('Network unavailable. Retrying soon.')
  }
}
function installGuide() {
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone
  const local = location.protocol === 'file:'
  return `<details class="card mobileGuide" id="phoneGuide"><summary>Install on your phone</summary>
 <p id="offlineStatus">${local ? 'Local edition · Open the web version on your phone.' : standalone ? 'Running as an installed app.' : offlineReady ? 'Offline copy saved on this device.' : 'Open the app online first to save it for offline use.'}</p>
 ${installPrompt ? '<button class="primary" onclick="installApp()">Install Labas!</button>' : ''}
 <p><b>iPhone or iPad</b> · Open the web app in Safari, tap Share and choose Add to Home Screen. Open the new icon before pairing.</p>
 <p><b>Android</b> · Open in Chrome, then choose Install app or Add to Home screen from the menu.</p>
 <details><summary>Show website QR</summary><div class="qr">${qrCode(siteURL)}</div><a target="_blank" rel="noopener" href="${siteURL}">Open web edition ↗</a></details>
 <p><small>The web edition and downloaded file have separate saves. To switch on this computer, export your existing progress below and import it on the website before pairing.</small></p></details>`
}
async function installApp() {
  if (!installPrompt) return
  await installPrompt.prompt()
  installPrompt = null
  notebook()
}
function openPhoneGuide() {
  show(4)
  const guide = document.getElementById('phoneGuide')
  guide.open = true
  guide.scrollIntoView({ block: 'start' })
}
function startMobile() {
  const route = location.hash
  if (route.startsWith('#pair=')) {
    try {
      history.replaceState(null, '', location.pathname + location.search)
    } catch {}
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    installPrompt = e
  })
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const controlled = !!navigator.serviceWorker.controller
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        offlineReady = true
        const status = document.getElementById('offlineStatus')
        if (status) status.textContent = 'Offline copy saved on this device.'
      })
      .catch(() => toast('Offline installation unavailable. You can still learn online.'))
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (controlled) toast('Update ready. Refresh after your session to use it.')
    })
  }
  try {
    const p = !cloudMode && JSON.parse(localStorage.getItem(syncSlot))
    if (p && /^[a-f0-9]{32}$/.test(p.secret) && ['guest', 'host'].includes(p.role)) {
      pairing = p
      connectPair()
    }
  } catch {}
  window.addEventListener('online', () => {
    if (pairing && !syncSession.ready) connectPair()
  })
  window.addEventListener('pagehide', () => stopSync())
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && pairing) connectPair()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && pairing) {
      if (!syncSession.ready || !syncSession.conn?.open) connectPair()
      else scheduleSync()
    }
  })
  window.addEventListener('storage', (e) => {
    if (e.key === syncSlot && e.newValue === null) {
      stopSync()
      pairing = null
      syncStatus('Unlinked')
    }
    if (!cloudMode && e.key === key && e.newValue && !identical(JSON.parse(e.newValue), state)) {
      if (
        !lane &&
        !main.querySelector('#exercise, #inputArea, input:focus') &&
        !document.querySelector('dialog[open]')
      )
        location.reload()
      else toast('Progress changed in another tab. Refresh to use that copy.')
    }
  })
  if (!cloudMode && route.startsWith('#pair=')) {
    showSync()
    if (!pairing) {
      document.getElementById('enterCode').open = true
      document.getElementById('pairInput').value = route.slice(6)
      syncStatus('Review the details, then choose Link this device.')
    }
  } else if (route === '#grammar') show(3)
  else if (route === '#music') musicRoom()
  else if (route === '#quick') startDaily()
  else if (route === '#listen') drill('listen')
  else if (route === '#sync') showSync()
}
