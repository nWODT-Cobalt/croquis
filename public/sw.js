const cacheName = 'croquis-v10'
const files = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './icons/icon-192.png', './icons/icon-512.png',
  './js/app.js', './js/canvas.js', './js/gestures.js', './js/toolbar.js', './js/tools.js'
]

self.oninstall = event => event.waitUntil(
  caches.open(cacheName).then(cache => cache.addAll(files))
)
self.onactivate = event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('croquis-') && key !== cacheName)
    .map(key => caches.delete(key))))
)
self.onfetch = event => {
  if (event.request.method !== 'GET') return
  event.respondWith(caches.open(cacheName).then(async cache => {
    if (['localhost', '127.0.0.1'].includes(self.location.hostname)) {
      try {
        return await fetch(event.request, { cache: 'no-store' })
      } catch {
        return await cache.match(event.request) || Response.error()
      }
    }
    return await cache.match(event.request) || fetch(event.request)
  }))
}
