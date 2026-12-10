/* ==========================================================================
 *  Toko Emas — KARTU STEMPEL DIGITAL (halaman pelanggan #/stempel)  · v7
 *  Tanpa kartu fisik: kartu + QR ada di HP pelanggan, kasir scan → +1 stempel.
 *  © Nabire Kreatif — template berlisensi
 * ========================================================================== */
(function () {
  'use strict';
  const A = window.App, { esc, I } = A, T = A.T;
  const S = () => (A.pub && A.pub.settings) || {};
  const on = () => String(S().stempel_aktif).toUpperCase() === 'YA';
  const toko = () => S().nama_toko || 'Toko Emas';
  /* hadiah dari pengaturan: "5|Gratis cuci emas" per baris */
  A.stempelHadiah = function () {
    const out = [];
    String(S().stempel_hadiah || '5|Gratis cuci emas\n10|Potongan 10% perhiasan\n15|Souvenir eksklusif').split(/\n|;/).forEach(b => {
      const m = String(b).trim().match(/^(\d{1,2})\s*[|:=-]\s*(.+)$/); if (m && +m[1] > 0 && +m[1] <= 30) out.push({ n: +m[1], label: m[2].trim() });
    });
    out.sort((a, b) => a.n - b.n); return out;
  };
  const tgl = s => { try { return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return s; } };
  const jam = s => { try { return new Date(s).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return s; } };

  /* contoh untuk mode demo (backend belum terhubung) */
  function demoData() {
    const h = A.stempelHadiah(), slot = Math.max(5, (h[h.length - 1] || { n: 10 }).n);
    return { cfg: { aktif: true, judul: S().stempel_judul || 'Kartu Stempel Digital', slot, hadiah: h, ikon: S().stempel_ikon || 'diamond', warna: S().stempel_warna || '#B8892B', info: S().stempel_info || 'Dapatkan 1 stempel setiap transaksi.' },
      kode: 'STP.DEMO.contoh0000', member: { nama: 'Pelanggan Contoh', hp: '081234567890', sejak: new Date(Date.now() - 90 * 864e5).toISOString() },
      state: { saldo: 7, slot, siklus: 0, total: 7, kunjungan: 7, terakhir: new Date(Date.now() - 5 * 864e5).toISOString(), siap: h.filter(x => x.n <= 7).slice(0, 1), ditukar: [], berikut: h.find(x => x.n > 7) ? Object.assign({ sisa: h.find(x => x.n > 7).n - 7 }, h.find(x => x.n > 7)) : null },
      riwayat: [{ jenis: 'TAMBAH', jumlah: 1, cabang: 'Toko Pusat', waktu: new Date(Date.now() - 5 * 864e5).toISOString() }, { jenis: 'TAMBAH', jumlah: 1, cabang: 'Toko Pusat', waktu: new Date(Date.now() - 19 * 864e5).toISOString() }], demo: true };
  }

  let timer = null, lastSaldo = null;
  A.page('stempel', {
    nav: 'akun', title: () => S().stempel_judul || 'Kartu Stempel',
    render(el) {
      clearInterval(timer);
      if (!A.pub) { el.innerHTML = '<div class="col"><div class="skel" style="height:220px;margin-top:16px"></div></div>'; return; }
      if (!on()) { el.innerHTML = '<div class="col"><div class="empty">' + I('loyalty') + '<p>Program kartu stempel belum aktif.</p><a class="btn btn-amber" href="#/">Kembali ke Beranda</a></div></div>'; return; }
      const demo = !A.cfg.GAS_URL;
      if (!demo && !(A.Member && A.Member.tok())) return gerbang(el);
      const cache = A.Store.get('stp_me', null);
      if (demo) return gambar(el, demoData());
      if (cache) gambar(el, cache); else el.innerHTML = '<div class="col stp-pg"><div class="skel" style="height:230px;border-radius:24px;margin-top:16px"></div><div class="skel" style="height:160px;margin-top:12px"></div></div>';
      muat(el);
      timer = setInterval(() => { if (A.cur !== 'stempel' || document.hidden) return; muat(el, true); }, 15000);
    }
  });
  async function muat(el, diam) {
    const r = await A.mapi('m.stempel');
    if (A.cur !== 'stempel') return;
    if (!r.success) { if (r.data && r.data.code === 'AUTH') return gerbang(el); if (!diam && !A.Store.get('stp_me', null)) el.innerHTML = '<div class="col"><div class="empty">' + I('cloud_off') + '<p>' + esc(r.message || 'Gagal memuat kartu') + '</p><button class="btn btn-soft" data-r>Coba lagi</button></div></div>', el.querySelector('[data-r]').onclick = () => A.rerender(); return; }
    const lama = A.Store.get('stp_me', null);
    A.Store.set('stp_me', r.data);
    if (!lama || JSON.stringify(lama) !== JSON.stringify(r.data)) gambar(el, r.data, lama && lama.state ? lama.state.saldo : null);
  }

  /* ---------- belum masuk: ajakan daftar + panduan ---------- */
  function gerbang(el) {
    const h = A.stempelHadiah();
    el.innerHTML = '<div class="col stp-pg">' +
      '<div class="stp-intro"><span class="stp-ib">' + I('loyalty', 'fill') + '</span><small>' + esc(toko()) + '</small><h1>' + esc(S().stempel_judul || 'Kartu Stempel Digital') + '</h1>' +
      '<p>Tanpa kartu fisik — kartu Anda tersimpan di HP. Setiap belanja dapat stempel, kumpulkan & tukar hadiahnya.</p>' +
      '<div class="stp-prev">' + Array.from({ length: Math.min(10, Math.max(5, (h[h.length - 1] || { n: 10 }).n)) }, (x, i) => '<i class="' + (i < 3 ? 'on' : '') + (h.some(g => g.n === i + 1) ? ' gift' : '') + '">' + I(h.some(g => g.n === i + 1) ? 'redeem' : (i < 3 ? (S().stempel_ikon || 'diamond') : 'add')) + '</i>').join('') + '</div>' +
      '<div class="stp-cta"><a class="btn btn-amber btn-block" href="#/akun/daftar" data-next>' + I('person_add') + 'Daftar Gratis & Buat Kartu</a><a class="btn btn-ghost btn-block" href="#/akun" data-next>' + I('login') + 'Sudah punya akun? Masuk</a></div></div>' +
      (h.length ? '<div class="card pad mt12"><h3 class="stp-h">' + I('redeem') + 'Hadiah yang bisa didapat</h3><div class="stp-rw">' + h.map(x => '<div><b>' + x.n + '</b><span>stempel</span><em>' + esc(x.label) + '</em></div>').join('') + '</div></div>' : '') +
      panduan() + '</div>';
    el.querySelectorAll('[data-next]').forEach(a => a.onclick = () => A.Store.ss('next', 'stempel'));
  }
  function panduan() {
    const L = [['qr_code_scanner', 'Scan QR di meja kasir', 'Pindai QR toko dengan kamera HP, lalu daftar dengan nama & nomor WhatsApp. Kartu digital langsung jadi.'],
      ['point_of_sale', 'Tunjukkan QR kartu saat bayar', 'Kasir memindai QR di kartu Anda — 1 stempel masuk setiap transaksi. Data tersimpan aman, tidak hilang walau ganti HP.'],
      ['redeem', 'Tukar hadiah', 'Saat stempel cukup, hadiah terbuka otomatis. Tunjukkan ke kasir dan hadiah langsung ditukar.']];
    return '<div class="card pad mt12 stp-guide" id="cara"><h3 class="stp-h">' + I('help') + 'Cara kerja</h3>' + L.map((x, i) => '<div class="stp-step"><span>' + (i + 1) + '</span><div><b>' + I(x[0]) + esc(x[1]) + '</b><p>' + esc(x[2]) + '</p></div></div>').join('') +
      '<details><summary>Apakah stempel bisa hangus?</summary><p>Stempel tidak hangus selama akun member aktif. Hadiah mengikuti ketentuan toko saat penukaran.</p></details>' +
      '<details><summary>Saya ganti HP / lupa sandi?</summary><p>Masuk lagi dengan nomor WhatsApp yang sama. Gunakan "Lupa sandi" di halaman Akun bila perlu — stempel tetap utuh.</p></details>' +
      '<details><summary>Punya kartu stempel kertas lama?</summary><p>Tunjukkan ke kasir; stempel lama dapat dipindahkan ke kartu digital Anda.</p></details></div>';
  }

  /* ---------- kartu digital ---------- */
  function gambar(el, d, saldoLama) {
    const c = d.cfg, st = d.state, m = d.member || {}, ikon = c.ikon || 'diamond';
    const hadiahDi = {}; (c.hadiah || []).forEach(h => hadiahDi[h.n] = h);
    const baru = saldoLama != null && st.saldo > saldoLama ? st.saldo : (lastSaldo != null && st.saldo > lastSaldo ? st.saldo : 0);
    lastSaldo = st.saldo;
    const slots = Array.from({ length: c.slot }, (x, i) => {
      const n = i + 1, h = hadiahDi[n], isi = n <= st.saldo, tukar = h && (st.ditukar || []).indexOf(n) > -1;
      return '<li class="' + (isi ? 'on' : '') + (h ? ' gift' : '') + (tukar ? ' used' : '') + (baru && n > (saldoLama != null ? saldoLama : st.saldo - 1) && n <= st.saldo ? ' pop' : '') + '" title="' + (h ? esc(h.label) : 'Stempel ' + n) + '">' +
        (isi ? I(h ? (tukar ? 'task_alt' : 'redeem') : ikon, 'fill') : (h ? I('redeem') : '<small>' + n + '</small>')) + '</li>';
    }).join('');
    const pct = Math.round(st.saldo / c.slot * 100);
    el.innerHTML = '<div class="col stp-pg">' + (d.demo ? '<div class="note mt8">' + I('info') + '<div>Contoh tampilan — kartu asli aktif setelah backend terhubung.</div></div>' : '') +
      '<div class="stp-card" style="--stp:' + esc(c.warna || '#B8892B') + '"><div class="stp-top"><div><small>' + esc(toko()) + '</small><b>' + esc(c.judul) + '</b></div><span class="stp-logo">' + I('loyalty', 'fill') + '</span></div>' +
        '<ul class="stp-grid' + (c.slot > 10 ? ' g6' : '') + '">' + slots + '</ul>' +
        '<div class="stp-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="stp-foot"><div><small>Pemilik kartu</small><b>' + esc(m.nama || '') + '</b></div><div class="r"><small>Stempel</small><b><span data-saldo>' + st.saldo + '</span>/' + c.slot + '</b></div></div></div>' +
      (st.siap && st.siap.length ? '<div class="stp-ready">' + I('celebration', 'fill') + '<div><b>Hadiah siap ditukar!</b><p>' + st.siap.map(h => esc(h.label)).join(', ') + ' — tunjukkan QR kartu ke kasir.</p></div></div>'
        : st.berikut ? '<div class="stp-next">' + I('trending_up') + '<span>Tinggal <b>' + st.berikut.sisa + ' stempel</b> lagi untuk <b>' + esc(st.berikut.label) + '</b></span></div>' : '') +
      '<button class="btn btn-ink btn-block btn-lg stp-qrbtn" data-qr>' + I('qr_code_2') + 'Tunjukkan QR ke Kasir</button>' +
      '<div class="stp-stats"><div><b>' + (st.kunjungan || 0) + '</b><span>kunjungan</span></div><div><b>' + (st.siklus || 0) + '</b><span>kartu penuh</span></div><div><b>' + (st.terakhir ? (st.hari === 0 ? 'Hari ini' : st.hari + ' hr') : '–') + '</b><span>terakhir mampir</span></div></div>' +
      '<div class="card pad mt12"><h3 class="stp-h">' + I('redeem') + 'Hadiah</h3><div class="stp-rl">' + (c.hadiah || []).map(h => { const ok = st.saldo >= h.n, used = (st.ditukar || []).indexOf(h.n) > -1;
        return '<div class="' + (used ? 'used' : ok ? 'ok' : '') + '"><span>' + I(used ? 'task_alt' : ok ? 'redeem' : 'lock') + '</span><div class="grow"><b>' + esc(h.label) + '</b><small>' + h.n + ' stempel' + (used ? ' · sudah ditukar' : ok ? ' · siap ditukar' : ' · kurang ' + (h.n - st.saldo)) + '</small></div></div>'; }).join('') + '</div>' +
        (c.info ? '<p class="muted small" style="margin:10px 0 0">' + esc(c.info) + '</p>' : '') + '</div>' +
      '<div class="card pad mt12"><h3 class="stp-h">' + I('history') + 'Riwayat</h3>' + ((d.riwayat || []).length ? '<div class="stp-hist">' + d.riwayat.map(r => '<div><span class="' + (r.jenis === 'TUKAR' ? 'g' : r.jumlah < 0 ? 'm' : '') + '">' + I(r.jenis === 'TUKAR' ? 'redeem' : r.jenis === 'KOREKSI' ? 'edit_note' : 'add_circle') + '</span><div class="grow"><b>' + (r.jenis === 'TUKAR' ? 'Tukar: ' + esc(r.hadiah) : r.jenis === 'KOREKSI' ? 'Penyesuaian ' + (r.jumlah > 0 ? '+' : '') + r.jumlah : '+' + r.jumlah + ' stempel') + '</b><small>' + esc([jam(r.waktu), r.cabang === 'semua' ? '' : r.cabang].filter(Boolean).join(' · ')) + '</small></div></div>').join('') + '</div>' : '<p class="muted small" style="margin:0">Belum ada transaksi. Tunjukkan QR saat belanja berikutnya ya!</p>') + '</div>' +
      '<p class="muted small center mt12">Member sejak ' + esc(tgl(m.sejak)) + ' · <a href="#/syarat">Ketentuan</a></p>' + panduan() + '</div>';
    el.querySelector('[data-qr]').onclick = () => qr(d);
    if (baru && navigator.vibrate) try { navigator.vibrate([40, 60, 40]); } catch (e) { }
    if (baru) A.toast('🎉 Stempel baru masuk! ' + st.saldo + '/' + c.slot);
  }
  function qr(d) {
    const svg = window.QR ? QR.svg(d.kode, { ecl: 'M' }) : '';
    const o = A.sheet('<div class="center stp-qrs"><small class="muted">' + esc(toko()) + ' · ' + esc(d.cfg.judul) + '</small><h3>' + esc((d.member || {}).nama || '') + '</h3>' +
      '<div class="stp-qr">' + svg + '</div><p class="muted small">Tunjukkan ke kasir untuk mendapat stempel atau menukar hadiah.<br>Naikkan kecerahan layar bila sulit terbaca.</p>' +
      '<div class="stp-qcount">' + I('loyalty', 'fill') + '<b>' + d.state.saldo + '/' + d.cfg.slot + '</b> stempel</div><button class="btn btn-soft btn-block mt12" data-x>Tutup</button></div>');
    // segarkan otomatis selama QR ditampilkan → stempel baru langsung terlihat
    if (A.cfg.GAS_URL) { const t = setInterval(() => { if (!document.querySelector('.stp-qrs')) return clearInterval(t); muat(document.querySelector('.page[data-page="stempel"]') || document.getElementById('app'), true).then(() => { const b = document.querySelector('.stp-qcount b'), n = A.Store.get('stp_me', null); if (b && n) b.textContent = n.state.saldo + '/' + n.cfg.slot; }); }, 6000); }
  }
})();
