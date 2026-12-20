/* PB SYSTEM service worker — cache-first, funciona offline */
const V = 'pb-v19';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css?v=19', 'js/data.js?v=19', 'js/engine.js?v=19', 'js/season.js?v=19', 'js/system.js?v=19', 'js/phase.js?v=19', 'js/cloud.js?v=19', 'js/app.js?v=19',
  'img/pb.webp?v=19', 'img/pb-head.jpg', 'img/icon-180.png', 'img/icon-192.png', 'img/icon-512.png',
  'fonts/poppins400.woff2', 'fonts/poppins500.woff2', 'fonts/poppins600.woff2', 'fonts/poppins700.woff2', 'fonts/bebas.woff2', 'fonts/chakra600.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// rede primeiro (pega atualizações na hora); sem internet, usa o cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))]);
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); }
      return res;
    } catch (err) {
      return (await caches.match(e.request)) || (await caches.match('index.html'));
    }
  })());
});
