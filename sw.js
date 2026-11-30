const CACHE = 'beep-v4';
// Relative to this file: the app is served from a subpath.
const ASSETS = [
  './',
  'index.html',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'fonts/ibm-plex-mono-400-latin.woff2',
  'fonts/ibm-plex-mono-700-latin.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      // 'reload' bypasses the HTTP cache, so a new version never stores old files
      .then(c => c.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      // The origin is shared with other apps: only remove our own old caches.
      Promise.all(keys.filter(k => k.startsWith('beep-') && k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.open(CACHE)
      // A shared link only differs in its query, which the page reads itself.
      .then(c => c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }))
      .then(cached => cached || fetch(e.request))
  );
});
