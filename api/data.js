/* ==========================================================================
 *  Toko Emas — CACHE DATA PUBLIK di CDN Vercel  · v9.2
 *  Pengunjung pertama tidak perlu menunggu Apps Script (±2–4 detik):
 *  data katalog/harga diambil dari cache CDN terdekat (±50 ms) lalu
 *  diperbarui di latar setiap 60 detik. Data member/admin TIDAK lewat sini.
 *  © Nabire Kreatif — template berlisensi
 * ========================================================================== */
let memo = { t: 0, body: '', gas: '' };
async function teks(url, ms) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal, redirect: 'follow' }); return r.ok ? await r.text() : ''; } catch (e) { return ''; } finally { clearTimeout(t); }
}
module.exports = async (req, res) => {
  const origin = 'https://' + (req.headers['x-forwarded-host'] || req.headers.host);
  try {
    if (!memo.gas) { const cfg = await teks(origin + '/js/config.js', 5000); memo.gas = (cfg.match(/GAS_URL\s*:\s*['"]([^'"]+)['"]/) || [])[1] || ''; }
    if (!memo.gas) throw new Error('GAS_URL kosong');
    let body = memo.body && Date.now() - memo.t < 30e3 ? memo.body : '';
    if (!body) {
      body = await teks(memo.gas + (memo.gas.indexOf('?') > -1 ? '&' : '?') + 'action=public', 12000);
      const j = JSON.parse(body || '{}'); if (!j || !j.success) throw new Error('data gagal');
      memo = { t: Date.now(), body, gas: memo.gas };
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
    res.setHeader('X-Sumber', 'cdn-proxy');
    res.status(200).send(body);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ success: false, message: 'proxy: ' + e.message });
  }
};
