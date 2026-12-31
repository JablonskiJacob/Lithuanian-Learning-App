// This literal is switched only in the D1-enabled Cloudflare dist build.
const cloudBuild = false
const cloudAvailable = cloudBuild && location.origin === 'https://learn.sensed.fyi'
const browserProfileKey = 'labas-v1',
  cloudProfileKey = 'labas-cloud-v1'
let cloudMode = false,
  storageIssue = false,
  cloudRaw = null,
  cloudCache = { rev: 0, profile: null, pending: false }
try {
  cloudMode = cloudAvailable && localStorage.getItem('labas-mode') === 'cloud'
  if (cloudMode) {
    cloudRaw = localStorage.getItem(cloudProfileKey)
    if (cloudRaw !== null) {
      const cache = JSON.parse(cloudRaw)
      if (!Number.isSafeInteger(cache.rev) || cache.rev < 0 || typeof cache.pending !== 'boolean')
        throw Error()
      validateProfile(cache.profile)
      cloudCache = cache
    }
  }
} catch {
  storageIssue = true
}
let initialEmptyShown = false,
  cloudBusy = false,
  cloudTask,
  cloudIncoming = null,
  cloudNotice = cloudMode ? 'Checking cloud…' : 'Browser only'
function cloudStatus(text) {
  cloudNotice = text
  for (const el of document.querySelectorAll('[data-cloud-status]')) el.textContent = text
}
function cloudCurrent() {
  return (
    !storageIssue &&
    localStorage.getItem(cloudProfileKey) === cloudRaw &&
    localStorage.getItem('labas-mode') === 'cloud'
  )
}
function writeCloud(next) {
  if (!cloudCurrent()) throw Error('Another tab changed. Export and reload.')
  const raw = JSON.stringify(next)
  localStorage.setItem(cloudProfileKey, raw)
  cloudRaw = raw
  cloudCache = next
}
function localCloudEdit(profile) {
  if (!cloudCurrent()) throw Error('Another tab changed. Export and reload.')
  const safe = copy(validateProfile(profile))
  if (identical(safe, cloudCache.profile)) return
  writeCloud({ profile: safe, rev: cloudCache.rev, pending: true })
  cloudStatus(cloudIncoming ? 'Review versions' : 'Saved here · Pending')
  queueUpload()
}
function queueUpload() {
  clearTimeout(cloudTask)
  if (!cloudIncoming) cloudTask = setTimeout(() => syncCloud(), 1800)
}
async function cloudRequest(path, body) {
  const opts = {
    cache: 'no-store',
    redirect: 'manual',
    credentials: 'same-origin',
    signal: AbortSignal.timeout(18000),
  }
  if (body)
    Object.assign(opts, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  const res = await fetch('/cloud/' + path, opts)
  if (res.status === 409) throw Error('Version changed · Sync again')
  if (res.status === 413) throw Error('Too large · Export a backup')
  if (
    res.type === 'opaqueredirect' ||
    [401, 403].includes(res.status) ||
    !res.headers.get('content-type')?.includes('application/json')
  )
    throw Error('Sign in again')
  if (!res.ok) throw Error('Cloud unavailable · Retry')
  return res.json()
}
function readCloud(data) {
  if (!Number.isSafeInteger(data.rev) || data.rev < 0) throw Error('Invalid revision')
  if (data.rev) validateProfile(data.profile)
  return data
}
function summaryOf(s) {
  return (
    s.done.length +
    ' lessons · ' +
    Object.keys(s.grammar.solved).length +
    ' grammar answers · ' +
    Object.values(s.days).reduce((a, b) => a + b, 0) +
    ' XP'
  )
}
function updatedCloud(profile, rev, pending = false) {
  const value = copy(validateProfile(profile))
  if (!cloudCurrent()) throw Error('Reload before continuing')
  if (cloudCache.profile) localStorage.setItem(key + '-undo', JSON.stringify(cloudCache.profile))
  writeCloud({ rev, pending, profile: value })
  cloudIncoming = null
  localStorage.removeItem(key + '-round')
  localStorage.removeItem(key + '-lane')
  location.reload()
}
async function syncCloud(force = false) {
  if (!cloudMode || storageIssue) return
  if (cloudBusy) return
  if (cloudIncoming && !force) return
  if (!navigator.onLine) {
    cloudStatus('Offline · Saved locally')
    return
  }
  cloudBusy = true
  const start = cloudRaw
  try {
    if (!cloudCurrent()) throw Error('Another tab changed · Reload')
    cloudStatus('Syncing…')
    const remote = readCloud(await cloudRequest('save'))
    if (start !== cloudRaw) {
      queueUpload()
      return
    }
    if (!cloudCurrent()) throw Error('Another tab changed · Reload')
    if (remote.rev < cloudCache.rev) throw Error('Cloud history changed · Export first')
    if (remote.rev > cloudCache.rev) {
      if (identical(remote.profile, cloudCache.profile)) {
        writeCloud({ rev: remote.rev, profile: remote.profile, pending: false })
      } else {
        const editing =
          lane ||
          main.querySelector('#exercise,#inputArea,input:focus,#lessonBody') ||
          document.querySelector('dialog[open]:not(#cloudPanel)')
        if (!cloudCache.pending && (!editing || force)) return updatedCloud(remote.profile, remote.rev)
        cloudIncoming = remote
        cloudStatus(cloudCache.pending ? 'Conflict · Review' : 'New version · Review')
        if (force || document.getElementById('cloudPanel')?.open) storageOptions()
        return
      }
    }
    if (cloudCache.pending) {
      const sent = cloudCache
      const result = await cloudRequest('save', { base: sent.rev, profile: sent.profile })
      if (result.rev !== sent.rev + 1) throw Error('Check cloud version')
      // New edits made during the upload still need their own revision.
      writeCloud({ ...cloudCache, rev: result.rev, pending: cloudRaw !== start })
      if (cloudCache.pending) {
        cloudStatus('Saved here · Pending')
        queueUpload()
        return
      }
    }
    cloudStatus(cloudCache.rev ? 'Cloud · Synced' : 'Cloud · Empty')
    if (
      !cloudCache.rev &&
      !cloudCache.profile &&
      !document.getElementById('cloudPanel').open &&
      !initialEmptyShown
    ) {
      initialEmptyShown = true
      storageOptions()
    }
  } catch (err) {
    cloudStatus(
      err.name === 'QuotaExceededError'
        ? 'Storage full · Export'
        : err.message.startsWith('Version changed')
          ? 'Version changed · Sync again'
          : err.name === 'Error'
            ? err.message
            : 'Offline or unavailable · Retry',
    )
    if (err.message.startsWith('Version changed')) queueUpload()
  } finally {
    cloudBusy = false
  }
}
function cloudDialog(content) {
  const box = document.getElementById('cloudPanel')
  box.innerHTML = '<div class="label">Labas! · Progress</div>' + content
  if (!box.open) box.showModal()
}
function storageOptions() {
  if (!cloudAvailable) return
  if (!cloudMode) {
    cloudDialog(`<h2>Where do you want to save?</h2>
 <p>Your current browser progress stays on this device. You choose whether to copy it later.</p>
 <button class="primary" onclick="chooseBrowser()">Start learning</button>
 <p>Study without signing in. Change this anytime using the save status.</p>
 <button class="badge" onclick="location.assign('/cloud/login')">Owner sign-in</button>
 <p>Private phone and computer sync for the owner. Only use on a trusted device. A local copy stays available offline.</p>`)
    return
  }
  const conflict = cloudIncoming
  cloudDialog(`<h2 data-cloud-status>${esc(cloudNotice)}</h2>
 ${
   conflict
     ? `<p>Cloud v${conflict.rev} · ${summaryOf(conflict.profile)}</p><p>This device · ${summaryOf(state)}</p>
 ${cloudCache.pending ? '<button class="primary" onclick="resolveCloud(true)">Merge both versions</button><p>Combine completed work and XP. For changed settings, phrases and review dates, the latest recorded edit wins. Export this device first if unsure.</p>' : ''}
 <button class="badge" onclick="resolveCloud(false)">Use cloud version</button>`
     : `<p>${cloudCache.profile ? 'This device · ' + summaryOf(state) : 'Your browser profile is separate. On your first device, copy it once or start fresh. On another device, wait for the existing cloud save.'}</p>
 <button class="primary" onclick="syncCloud(true)">Sync now</button>
 <button class="back" onclick="copyBrowserProfile()">${cloudCache.profile ? 'Merge browser progress' : 'Copy browser progress to cloud'}</button>
 <button class="back" onclick="versionList()">Cloud version history</button>`
 }
 <button class="back" onclick="downloadProgress()">Export this device as JSON</button>
 <button class="back" onclick="location.assign('/cloud/login')">Sign in again</button>
 <button class="back" onclick="chooseBrowser()">Switch to browser only</button>
 <button class="back" onclick="chooseBrowser(true)">Forget cloud copy on this device</button>
 <small>Forgetting removes only this device’s cloud cache. It does not end your Cloudflare Access session.</small>
 <button class="badge" onclick="document.getElementById('cloudPanel').close()">Continue studying</button>`)
}
function resolveCloud(merge) {
  if (!cloudIncoming || cloudBusy) return
  const remote = cloudIncoming
  if (
    !confirm(
      merge
        ? 'Combine the two versions and upload a new revision?'
        : 'Use the newer cloud save? A local undo copy will be retained.',
    )
  )
    return
  try {
    updatedCloud(merge ? mergeProgress(state, remote.profile) : remote.profile, remote.rev, merge)
  } catch {
    cloudStatus('Cannot apply · Export and reload')
  }
}
function chooseBrowser(forget = false) {
  if (
    !forget &&
    cloudMode &&
    cloudCache.pending &&
    !confirm('Unsynced work will stay on this device until you return to cloud mode. Switch anyway?')
  )
    return
  if (forget && (cloudBusy || cloudCache.pending || !cloudCurrent()))
    return alert('Finish syncing and reload before clearing this copy.')
  if (
    forget &&
    !confirm(
      'Forget cached cloud progress on this device? Browser-only progress and the database will remain.',
    )
  )
    return
  localStorage.setItem('labas-mode', 'browser')
  if (forget) {
    for (const suffix of ['', '-stamp', '-snapshot', '-undo', '-round', '-device'])
      localStorage.removeItem(cloudProfileKey + suffix)
  }
  if (cloudMode) location.replace('/')
  else document.getElementById('cloudPanel').close()
}
function copyBrowserProfile() {
  if (cloudBusy || cloudIncoming || cloudCache.pending) return toast('Wait for sync to finish first.')
  try {
    const local = validateProfile(JSON.parse(localStorage.getItem(browserProfileKey)))
    if (
      !confirm(
        'Copy ' +
          summaryOf(local) +
          ' from this browser? Existing cloud progress will be combined and the browser original kept.',
      )
    )
      return
    const full = { activity: {}, notes: [], tests: {}, cards: {}, wins: {}, goal: 20, ...local }
    updatedCloud(cloudCache.profile ? mergeProgress(state, full) : full, cloudCache.rev, true)
  } catch {
    alert(
      'Could not copy a saved profile. If you used another address, export there and import your JSON in Notebook.',
    )
  }
}
async function versionList() {
  if (cloudBusy || cloudIncoming || cloudCache.pending) return toast('Finish syncing first.')
  try {
    const rows = await cloudRequest('history')
    cloudDialog(
      '<h2>Cloud versions</h2><p>Up to 12 versions. Restoring saves a new revision.</p><section id="versions"></section><button class="back" onclick="storageOptions()">Back</button>',
    )
    for (const row of rows) {
      const b = document.createElement('button')
      b.className = 'caseRow'
      b.textContent = 'v' + row.rev + ' · ' + new Date(row.saved).toLocaleString()
      b.onclick = async () => {
        const initial = cloudRaw
        try {
          const r = readCloud(await cloudRequest('save?rev=' + encodeURIComponent(row.rev)))
          if (initial !== cloudRaw || cloudBusy || cloudCache.pending || cloudIncoming) throw Error()
          if (confirm('Restore v' + r.rev + ' as a new version? ' + summaryOf(r.profile)))
            updatedCloud(r.profile, cloudCache.rev, true)
        } catch {
          alert('Cannot restore. Sync and reopen history.')
        }
      }
      document.getElementById('versions').append(b)
    }
  } catch {
    alert('History unavailable. Check the connection or sign in again.')
  }
}
function startCloud() {
  if (!cloudAvailable) return
  if (storageIssue) {
    cloudStatus('Cannot read cache · Reload')
    return
  }
  if (!cloudMode) {
    try {
      if (localStorage.getItem('labas-mode') !== 'browser') storageOptions()
    } catch {}
    return
  }
  addEventListener('online', () => syncCloud())
  addEventListener('offline', () => cloudStatus('Offline · Saved locally'))
  addEventListener('pageshow', (e) => {
    if (e.persisted) syncCloud()
  })
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncCloud()
  })
  addEventListener('storage', (e) => {
    if ([key, 'labas-mode'].includes(e.key) && !cloudCurrent())
      cloudStatus('Another tab changed · Reload')
  })
  setInterval(() => {
    if (!document.hidden && navigator.onLine) syncCloud()
  }, 90000)
  syncCloud()
}
