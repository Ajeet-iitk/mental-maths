const V = 'mm-16a9cbd86c';
const FILES = ['./', 'index.html', 'dist/core.min.js?v=16a9cbd8', 'dist/extras.min.js?v=6ce91204', 'dist/style.min.css?v=d1d3e589', 'fonts/ShipporiMincho-800.woff2', 'fonts/ShipporiMincho-500.woff2', 'fonts/ZenKakuGothicNew-400.woff2', 'fonts/ZenKakuGothicNew-700.woff2', 'fonts/KleeOne-400.woff2', 'fonts/KleeOne-600.woff2', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
// stale-while-revalidate: instant repeat loads from cache, refreshed in the background for the next visit
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range') || /\.mp3$/.test(r.url) || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(ch => ch.put(r, c)); } return res; }).catch(() => hit || caches.match('index.html'));
    return hit || net;
  }));
});
