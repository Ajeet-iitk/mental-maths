const V = 'mm-v16';
const FILES = ['./', 'index.html', 'style.css', 'fonts.css', 'fonts/ShipporiMincho-800.woff2', 'fonts/ShipporiMincho-500.woff2', 'fonts/ZenKakuGothicNew-400.woff2', 'fonts/ZenKakuGothicNew-700.woff2', 'fonts/KleeOne-400.woff2', 'fonts/KleeOne-600.woff2', 'gen.js', 'audio.js', 'bg.js', 'arts.js', 'app.js', 'dojo.js', 'fx.js', 'scenery.js', 'ink.js', 'deco.js', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
// network-first so updates arrive quickly, cache fallback for offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.headers.has('range') || /\.mp3$/.test(e.request.url)) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(ch => ch.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
