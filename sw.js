const cachePrefix = 'warrior-soccer-';
const cacheName = cachePrefix + 'v2';
const appFiles = [
  './', './index.html', './manifest.json', './icon.png',
  './icon-192.png', './apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(appFiles)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => (key.startsWith(cachePrefix) && key !== cacheName)).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (request.mode === 'navigate') {
      try {
        return await fetch(request);
      } catch {
        return (await cache.match(request, { ignoreSearch: true })) ||
          await cache.match('./index.html');
      }
    }
    return (await cache.match(request)) || fetch(request);
  })());
});
