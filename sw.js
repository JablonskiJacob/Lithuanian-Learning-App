const prefix = 'labas-lt-app-'
const cacheName = prefix + '9c038ccc9ec5ec0c'
const root = new URL('./', self.location.href)
const resources = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      await cache.addAll(resources.map((path) => new Request(new URL(path, root), { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (
    e.request.method !== 'GET' ||
    url.origin !== root.origin ||
    !url.pathname.startsWith(root.pathname)
  )
    return
  const tail = url.pathname.slice(root.pathname.length)
  const asset = tail === '' || tail === 'index.html' ? './' : tail
  if (!resources.includes(asset)) return
  e.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      const stored = await cache.match(new URL(asset, root))
      return stored || fetch(e.request)
    })(),
  )
})
