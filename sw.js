/* PintarKu service worker — agar bisa dipakai offline */
const CACHE = 'pintarku-v1.10';
const FILES = ['./', 'index.html', 'styles.css', 'config.js', 'content.js', 'packs.js', 'games.js', 'books.js', 'latih.js', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png',
  'fonts/nunito-400.woff2', 'fonts/nunito-700.woff2', 'fonts/nunito-800.woff2', 'fonts/nunito-900.woff2', 'fonts/naskh-400.woff2', 'fonts/naskh-700.woff2', 'fonts/sundanese.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return; // sinkron Google Sheet selalu langsung ke internet
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); if (r.ok && new URL(e.request.url).origin === location.origin) caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then((m) => m || caches.match('index.html'))));
});
