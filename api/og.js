/* ==========================================================================
 *  Toko Emas — PRATINJAU LINK OTOMATIS untuk hosting VERCEL  · v9
 *  Setiap alamat bersih (domain.com/produk/ID, /galeri/…, /katalog, /jual-emas …)
 *  mendapat og:title / og:description / og:image sendiri saat dibagikan ke
 *  WhatsApp, Facebook, Telegram, X — tanpa repo/token tambahan.
 *  Data diambil dari backend Apps Script (GAS_URL di js/config.js), di-cache 10 menit.
 *  Pengunjung (manusia) langsung diarahkan ke aplikasi dengan alamat yang sama.
 *  © Nabire Kreatif — template berlisensi
 * ========================================================================== */
const HAL = {
  katalog: ['Katalog Perhiasan', 'Koleksi cincin, kalung, gelang & anting emas dan perak.'],
  'harga-emas': ['Harga Emas Hari Ini', 'Harga jual & buyback emas per gram, diperbarui setiap hari.'],
  'jual-emas': ['Jual Emas (Buyback)', 'Jual emas perhiasan lama, patah, atau tanpa nota dengan harga terbaik + kalkulator buyback.'],
  galeri: ['Galeri Karya', 'Contoh perhiasan custom, pre-order & ready stock.'],
  'flash-sale': ['Flash Sale Member', 'Promo terbatas khusus member.'], lelang: ['Lelang Live', 'Ikuti lelang perhiasan khusus member.'],
  stempel: ['Kartu Stempel Digital', 'Kumpulkan stempel setiap transaksi & tukar hadiah.'], 'ukur-cincin': ['Cara Ukur Cincin', 'Ukur ukuran cincin langsung dari HP.'],
  tentang: ['Tentang Kami', ''], syarat: ['Syarat & Ketentuan', ''], privasi: ['Kebijakan Privasi', ''], lokasi: ['Lokasi Toko', 'Alamat, jam buka & rute ke toko.'],
  layanan: ['Layanan', 'Cuci emas, servis, custom & sewa perhiasan.'], akun: ['Akun Member', 'Daftar member gratis untuk Flash Sale, lelang & kartu stempel.'], favorit: ['Favorit', '']
};
let memo = { t: 0, key: '', data: null };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = n => 'Rp' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function gambar(u, origin, w) {
  u = String(u || '').trim(); if (!u) return '';
  let m = u.match(/lh3\.googleusercontent\.com\/d\/([A-Za-z0-9_-]+)/); if (m) return 'https://lh3.googleusercontent.com/d/' + m[1] + '=w' + (w || 1200);
  m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=|thumbnail\?id=)([A-Za-z0-9_-]{20,})/); if (m) return 'https://lh3.googleusercontent.com/d/' + m[1] + '=w' + (w || 1200);
  if (/^https?:\/\//.test(u)) return u;
  return origin + '/' + u.replace(/^\.?\//, '');
}
async function teks(url, ms) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 8000);
  try { const r = await fetch(url, { signal: c.signal, redirect: 'follow' }); return r.ok ? await r.text() : ''; } catch (e) { return ''; } finally { clearTimeout(t); }
}
async function dataToko(origin) {
  if (memo.data && memo.key === origin && Date.now() - memo.t < 5 * 60e3) return memo.data;
  const cfg = await teks(origin + '/js/config.js', 5000);
  const gas = (cfg.match(/GAS_URL\s*:\s*['"]([^'"]+)['"]/) || [])[1], nama = (cfg.match(/NAMA_USAHA\s*:\s*['"]([^'"]+)['"]/) || [])[1];
  let pub = null;
  if (gas) { try { const j = JSON.parse(await teks(gas + (gas.indexOf('?') > -1 ? '&' : '?') + 'action=public', 9000) || '{}'); if (j && j.success) pub = j.data; } catch (e) { } }
  const d = { pub: pub || {}, nama: nama || 'Toko Emas' };
  if (pub) memo = { t: Date.now(), key: origin, data: d };
  return d;
}
function halaman(o) {
  const t = esc(o.judul), d = esc(String(o.desk || '').replace(/\s+/g, ' ').slice(0, 200)), img = esc(o.gambar), u = esc(o.url), to = esc(o.tujuan), site = esc(o.toko);
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + t + '</title><meta name="description" content="' + d + '"><link rel="canonical" href="' + u + '">' +
    '<meta property="og:type" content="' + (o.harga ? 'product' : 'website') + '"><meta property="og:site_name" content="' + site + '"><meta property="og:locale" content="id_ID">' +
    '<meta property="og:title" content="' + t + '"><meta property="og:description" content="' + d + '"><meta property="og:url" content="' + u + '">' +
    (img ? '<meta property="og:image" content="' + img + '"><meta property="og:image:secure_url" content="' + img + '"><meta property="og:image:alt" content="' + t + '">' + (o.lebar ? '<meta property="og:image:width" content="' + o.lebar + '"><meta property="og:image:height" content="' + o.tinggi + '">' : '') : '') +
    (o.harga ? '<meta property="product:price:amount" content="' + Math.round(o.harga) + '"><meta property="product:price:currency" content="IDR">' : '') +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + t + '"><meta name="twitter:description" content="' + d + '">' + (img ? '<meta name="twitter:image" content="' + img + '">' : '') +
    (o.harga ? '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: o.judul, image: o.gambar ? [o.gambar] : undefined, description: o.desk, brand: { '@type': 'Brand', name: o.toko },
      offers: { '@type': 'Offer', priceCurrency: 'IDR', price: Math.round(o.harga), availability: 'https://schema.org/' + (o.habis ? 'OutOfStock' : 'InStock'), url: o.url } }).replace(/</g, '\\u003c') + '</script>' : '') +
    '<style>*{box-sizing:border-box}html,body{margin:0;height:100%}body{display:flex;align-items:center;justify-content:center;background:#FAF7F2;color:#1c1917;font:500 14px/1.4 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}.in{display:flex;flex-direction:column;align-items:center;gap:18px;width:min(260px,80vw)}.lg{width:88px;height:88px;border-radius:24px;object-fit:cover;box-shadow:0 10px 30px rgba(0,0,0,.12);background:#1C1712;animation:p 1.6s ease-in-out infinite}.bar{width:100%;height:4px;border-radius:9px;background:rgba(127,127,127,.18);overflow:hidden;position:relative}.bar i{position:absolute;left:0;top:0;bottom:0;width:35%;border-radius:9px;background:#B8892B;animation:s 1.1s ease-in-out infinite}p{margin:0;opacity:.75}@keyframes p{50%{transform:scale(.94)}}@keyframes s{0%{transform:translateX(-100%)}100%{transform:translateX(290%)}}@media (prefers-color-scheme:dark){body{background:#111110;color:#f5f5f4}}</style></head><body>' +
    // layar memuat yang sama dengan pembuka aplikasi (tanpa judul halaman) — langsung diteruskan ke aplikasi
    '<div class="in" role="status"><img class="lg" src="' + esc(o.logo || '') + '" alt=""><div class="bar"><i></i></div><p>Memuat data...</p></div>' +
    '<noscript><a href="' + to + '">Buka aplikasi</a></noscript><script>location.replace(' + JSON.stringify(o.tujuan) + ')</script></body></html>';
}
module.exports = async (req, res) => {
  const host = req.headers['x-forwarded-host'] || req.headers.host, origin = 'https://' + host;
  const path = String((req.query && req.query.path) || '').replace(/^\/+|\/+$/g, '');
  const q = Object.assign({}, req.query || {}); delete q.path;
  const qs = new URLSearchParams(q).toString();
  const tujuan = origin + '/?go=' + encodeURIComponent(path) + (qs ? '&' + qs : '');
  const url = origin + '/' + path;
  let o = null;
  try {
    const { pub, nama } = await dataToko(origin), s = pub.settings || {}, toko = s.nama_toko || nama;
    const cover = gambar(s.og_cover || ((pub.banners || [])[0] || {}).gambar_url, origin) || origin + '/assets/og-cover.jpg';
    const seg = path.split('/').map(x => decodeURIComponent(x));
    if (seg[0] === 'produk' && seg[1]) {
      const p = (pub.products || []).find(x => String(x.id) === seg[1]);
      if (p) {
        const det = [p.kategori, p.kadar, p.berat ? String(p.berat).replace('.', ',') + ' gr' : ''].filter(Boolean).join(' · ');
        o = { judul: p.nama + (p.harga ? ' — ' + rp(p.harga) : ''), harga: p.harga, habis: p.status === 'Habis', desk: [det, String(p.deskripsi || '').slice(0, 140), toko].filter(Boolean).join(' • '), gambar: gambar((p.foto || [])[0], origin, 1200) || cover };
      }
    } else if (seg[0] === 'galeri' && seg.length > 1) {
      const id = seg[seg.length - 1], g = (pub.galeri || []).find(x => String(x.id) === id);
      if (g) { const jenis = String(g.jenis || '').replace(/[-_]/g, ' '); o = { judul: (g.kategori || 'Karya') + ' — Galeri ' + jenis + ' ' + toko, desk: (g.tag ? g.tag + ' • ' : '') + 'Lihat contoh ' + jenis + ' kami & pesan model serupa.', gambar: gambar(g.foto, origin, 1200) || cover }; }
      else if (HAL.galeri) o = { judul: 'Galeri ' + (seg[1] || '').replace(/[-_]/g, ' ') + ' — ' + toko, desk: HAL.galeri[1], gambar: cover, lebar: 1200, tinggi: 630 };
    }
    if (!o && HAL[seg[0]]) o = { judul: HAL[seg[0]][0] + ' — ' + toko, desk: HAL[seg[0]][1] || s.og_deskripsi || s.tagline || '', gambar: cover, lebar: 1200, tinggi: 630 };
    if (!o) o = { judul: s.og_judul || (toko + ' — Toko Emas & Perhiasan'), desk: s.og_deskripsi || s.tagline || '', gambar: cover, lebar: 1200, tinggi: 630 };
    o.toko = toko;
  } catch (e) { o = { judul: 'Toko Emas', desk: '', gambar: origin + '/assets/og-cover.jpg', toko: 'Toko Emas' }; }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
  res.status(200).send(halaman(Object.assign(o, { url, tujuan, logo: origin + '/assets/logo.png' })));
};
