/* Service Worker Bio Link WebApp — jaringan dulu (no-cache) untuk berkas aplikasi agar
 * pembaruan & segel lisensi selalu terbaru; cadangan offline dari cache.
 * Data dari Apps Script dan nk-license.js TIDAK di-cache di sini. Naikkan VERSI setiap rilis. */
const VERSI = 'tokoemas-v12';
const SHELL = ['./', 'index.html', 'css/style.css', 'js/core.js', 'js/qr.js', 'js/public.js', 'js/emas.js', 'js/galeri.js', 'js/lelang.js', 'js/ukur.js', 'js/chat.js', 'js/info.js', 'js/stempel.js', 'js/app.js', 'js/demo-data.js', 'js/watermark.js',
  'assets/logo.png', 'assets/icon-192.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(SHELL).catch(() => { })).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;           // GAS, gambar Drive, font: biarkan browser
  // lisensi & konfigurasi: selalu ambil versi terbaru dari jaringan (lewati cache HTTP browser ±10 menit GitHub Pages),
  // supaya segel lisensi tidak pernah tertinggal dari berkas JS/CSS yang baru → mencegah "Template tidak berlisensi" setelah update
  if (/nk-license(-blogger)?\.js$|config\.js$/.test(url.pathname)) { e.respondWith(fetch(req, { cache: 'no-cache' }).catch(() => fetch(req))); return; }
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSI).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => {
      if (r) return r;
      // offline + URL bersih (mis. /produk/ID): buka aplikasi di akar dengan ?go= agar berkas relatif tetap benar
      const scope = new URL(self.registration.scope), rest = url.pathname.slice(scope.pathname.length);
      if (req.mode === 'navigate' && rest && !/\.[a-z0-9]+$/i.test(rest) && !/^admin/.test(rest)) return Response.redirect(scope.href + '?go=' + encodeURIComponent(rest), 302);
      return caches.match('index.html');
    }))
  );
});
