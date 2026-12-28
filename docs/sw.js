// Offline copy: pages and data are refreshed from the network when there is one, else served from the cache.
const NAME = 'sgsmoke-5';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css', 'data/spots.json', 'data/places.json', 'data/base.json', 'data/minor.json', 'data/zones.json', 'data/bans.json', 'data/tiles/index.json', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(NAME).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
