/* ==========================================================================
 *  Toko Emas — KARTU STEMPEL DIGITAL (halaman pelanggan #/stempel)  · v7
 *  Tanpa kartu fisik: kartu + QR ada di HP pelanggan, kasir scan → +1 stempel.
 *  © Nabire Kreatif — template berlisensi
 * ========================================================================== */
(function () {
  'use strict';
  const A = window.App, { esc, I, img } = A, T = A.T;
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
    return { cfg: { aktif: true, judul: S().stempel_judul || 'Kartu Stempel Digital', slot, hadiah: h, ikon: S().stempel_ikon || 'diamond', warna: S().stempel_warna || '#7A1F2B', aksen: S().stempel_aksen || '#D4AF37', model: S().stempel_model || 'metal', sub: S().stempel_sub || 'LOYALTY PASS', toko: toko(), logo: S().logo_url || '', bgDepan: S().stempel_bg_depan || '', bgBelakang: S().stempel_bg_belakang || '', info: S().stempel_info || 'Dapatkan 1 stempel setiap transaksi.' },
      kode: 'STP.DEMO.contoh0000', kodePendek: 'LRVA-KUSA', member: { nama: 'Pelanggan Contoh', hp: '081234567890', sejak: new Date(Date.now() - 90 * 864e5).toISOString() },
      state: { saldo: 7, slot, siklus: 0, total: 7, kunjungan: 7, terakhir: new Date(Date.now() - 5 * 864e5).toISOString(), siap: h.filter(x => x.n <= 7).slice(0, 1), ditukar: [], berikut: h.find(x => x.n > 7) ? Object.assign({ sisa: h.find(x => x.n > 7).n - 7 }, h.find(x => x.n > 7)) : null },
      riwayat: [{ jenis: 'TAMBAH', transaksi: 'Belanja perhiasan', jumlah: 1, cabang: 'Toko Pusat', waktu: new Date(Date.now() - 5 * 864e5).toISOString() }, { jenis: 'TAMBAH', transaksi: 'Cuci emas', jumlah: 1, cabang: 'Toko Pusat', waktu: new Date(Date.now() - 19 * 864e5).toISOString() }], demo: true };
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
      '<div class="stp-prevcard" data-kartu></div>' +
      '<div class="stp-cta"><a class="btn btn-amber btn-block" href="#/akun/daftar" data-next>' + I('person_add') + 'Daftar Gratis & Buat Kartu</a><a class="btn btn-ghost btn-block" href="#/akun" data-next>' + I('login') + 'Sudah punya akun? Masuk</a></div></div>' +
      (h.length ? '<div class="card pad mt12"><h3 class="stp-h">' + I('redeem') + 'Hadiah yang bisa didapat</h3><div class="stp-rw">' + h.map(x => '<div><b>' + x.n + '</b><span>stempel</span><em>' + esc(x.label) + '</em></div>').join('') + '</div></div>' : '') +
      panduan() + '</div>';
    el.querySelectorAll('[data-next]').forEach(a => a.onclick = () => A.Store.ss('next', 'stempel'));
    const dm = demoData(); dm.member.nama = 'Nama Anda'; dm.kodePendek = 'XXXX-XXXX'; dm.state = Object.assign({}, dm.state, { saldo: 3, siap: [], berikut: null });
    el.querySelector('[data-kartu]').innerHTML = A.kartuStempel(dm, { toggle: false }); A.bindKartu(el.querySelector('[data-kartu]'));
    let fl = false; const tk = setInterval(() => { const cd = el.querySelector('[data-lc]'); if (!cd || A.cur !== 'stempel') return clearInterval(tk); fl = !fl; cd.classList.toggle('flip', fl); }, 3200);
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

  /* ---------- kartu digital: DEPAN (logo, QR, pemilik) & BELAKANG (stempel) ---------- */
  const PRESET = { maroon: ['#7A1F2B', '#D4AF37'], navy: ['#1E3A5F', '#D4AF37'], hijau: ['#0F5132', '#D4AF37'], arang: ['#2A2C31', '#D4AF37'], cokelat: ['#4A2E1F', '#E6B980'], rose: ['#B8325E', '#FFD1DC'], teal: ['#0F766E', '#F2C94C'] };
  A.STEMPEL_PRESET = PRESET;
  const inisial = t => String(t || 'T').trim().split(/\s+/).slice(0, 2).map(w => w.charAt(0)).join('').toUpperCase();
  /** HTML kartu (dipakai halaman pelanggan & pratinjau di dasbor). d = {cfg, state, member, kode, kodePendek} */
  A.kartuStempel = function (d, opt) {
    opt = opt || {};
    const c = d.cfg || {}, st = d.state || { saldo: 0 }, m = d.member || {}, ikon = c.ikon || 'diamond', slot = c.slot || 10;
    const hd = {}; (c.hadiah || []).forEach(h => hd[h.n] = h);
    const utama = (c.hadiah || [])[(c.hadiah || []).length - 1] || { n: slot, label: 'hadiah spesial' };
    const tag = st.siap && st.siap.length ? '🎁 Hadiah siap: ' + st.siap[0].label : st.berikut ? 'Tinggal ' + st.berikut.sisa + ' stempel lagi → ' + st.berikut.label : 'Kumpulkan ' + slot + ' stempel, dapat ' + utama.label + '!';
    const bg = sisi => c.model === 'gambar' && c[sisi] ? ' style="background-image:linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.28)),url(\'' + esc(img(c[sisi], 1000)) + '\')"' : '';
    const logo = c.logo || S().header_logo_url || S().logo_url || (A.base || '') + 'assets/logo.png';
    const qrSvg = window.QR && d.kode ? QR.svg(d.kode, { ecl: 'M' }) : '';
    const baruDari = opt.baruDari != null ? opt.baruDari : 999;
    const slots = Array.from({ length: slot }, (x, i) => {
      const n = i + 1, h = hd[n], isi = n <= st.saldo, used = h && (st.ditukar || []).indexOf(n) > -1, pop = isi && n > baruDari;
      return '<li class="' + (isi ? 'on' : '') + (h ? ' gift' : '') + (used ? ' used' : '') + (pop ? ' pop' : '') + '"' + (pop ? ' style="animation-delay:' + ((n - baruDari - 1) * .22 + .55) + 's"' : '') + ' title="' + esc(h ? h.n + ' stempel: ' + h.label : 'Stempel ' + n) + '">' +
        (isi ? '<span class="ink">' + I(h ? (used ? 'task_alt' : 'redeem') : ikon) + '</span>' : h ? I('redeem') : '') + (h ? '<em>' + n + '</em>' : '') + '</li>';
    }).join('');
    return '<div class="lc-wrap" style="--lc:' + esc(c.warna || PRESET.maroon[0]) + ';--lc2:' + esc(c.aksen || PRESET.maroon[1]) + '"><div class="lc lc-' + esc(c.model || 'metal') + (opt.belakang ? ' flip' : '') + '" data-lc>' +
      '<div class="lc-face lc-front"' + bg('bgDepan') + '><div class="lc-top"><span class="lc-logo">' + (logo ? '<img src="' + esc(img(logo, 160)) + '" alt="">' : esc(inisial(c.toko || S().nama_toko))) + '</span><div class="lc-brand"><b>' + esc(String(c.toko || S().nama_toko || 'Toko Emas').toUpperCase()) + '</b><small>' + esc(c.sub || 'LOYALTY PASS') + '</small></div>' +
        '<div class="lc-qr"><div>' + qrSvg + '</div><code>' + esc(d.kodePendek || st.kode || '····-····') + '</code></div></div>' +
        '<div class="lc-bot"><p class="lc-tag">' + I('auto_awesome') + '<span>' + esc(tag) + '</span></p><div class="lc-row"><div><small>PEMEGANG KARTU</small><b>' + esc(String(m.nama || 'Nama Anda').split(' ').slice(0, 2).join(' ').toUpperCase()) + '</b></div><button type="button" class="lc-flipbtn" data-flip>' + I('sync') + 'BALIK KARTU</button></div></div></div>' +
      '<div class="lc-face lc-back"' + bg('bgBelakang') + '><div class="lc-bh"><b>' + esc(c.judul && c.judul !== 'Kartu Stempel Digital' ? c.judul : 'Kumpulkan ' + slot + ' stempel, dapat ' + utama.label + '!') + '</b><span class="lc-count"><span data-saldo>' + st.saldo + '</span>/' + slot + '</span></div>' +
        '<ul class="lc-stamps' + (slot > 10 ? ' s6' : '') + (slot > 18 ? ' s8' : '') + '">' + slots + '</ul><div class="lc-bf"><span>' + esc(c.info || 'Tunjukkan kartu ini ke kasir setiap transaksi') + '</span><button type="button" class="lc-flipbtn" data-flip>' + I('sync') + '</button></div></div>' +
      '</div></div>' + (opt.toggle === false ? '' : '<div class="lc-seg" role="tablist"><button type="button" data-side="0"' + (opt.belakang ? '' : ' class="on"') + '>Depan</button><button type="button" data-side="1"' + (opt.belakang ? ' class="on"' : '') + '>Belakang (stempel)</button></div>');
  };
  A.bindKartu = function (root) {
    const card = root.querySelector('[data-lc]'); if (!card) return;
    const set = b => { card.classList.toggle('flip', b); root.querySelectorAll('[data-side]').forEach(x => x.classList.toggle('on', (x.dataset.side === '1') === b)); };
    root.querySelectorAll('[data-flip]').forEach(x => x.onclick = e => { e.stopPropagation(); set(!card.classList.contains('flip')); });
    root.querySelectorAll('[data-side]').forEach(x => x.onclick = () => set(x.dataset.side === '1'));
    // sentuhan kemiringan halus (efek kartu premium)
    const w = root.querySelector('.lc-wrap');
    w.onpointermove = e => { if (e.pointerType === 'touch') return; const r = w.getBoundingClientRect(); w.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -6 + 'deg'); w.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg'); };
    w.onpointerleave = () => { w.style.setProperty('--rx', '0deg'); w.style.setProperty('--ry', '0deg'); };
    return set;
  };
  /* bunyi "cap" singkat + getar */
  function efekStempel(n) {
    try { if (navigator.vibrate) navigator.vibrate(n > 1 ? [35, 60, 35, 60, 120] : [25, 45, 110]); } catch (e) { }
    try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const ac = new C(), t = ac.currentTime;
      for (let k = 0; k < Math.min(n, 3); k++) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(180, t + .55 + k * .22); o.frequency.exponentialRampToValueAtTime(60, t + .7 + k * .22);
        g.gain.setValueAtTime(.0001, t + .55 + k * .22); g.gain.exponentialRampToValueAtTime(.35, t + .57 + k * .22); g.gain.exponentialRampToValueAtTime(.0001, t + .75 + k * .22); o.connect(g).connect(ac.destination); o.start(t + .55 + k * .22); o.stop(t + .8 + k * .22); }
    } catch (e) { }
  }
  function konfeti(host) {
    const c = document.createElement('div'); c.className = 'lc-confetti';
    c.innerHTML = Array.from({ length: 28 }, (x, i) => '<i style="--x:' + (Math.random() * 100) + '%;--d:' + (Math.random() * .6) + 's;--r:' + (Math.random() * 360) + 'deg;--c:' + ['#F2C14E', '#fff', '#E9967A', '#7BC67E'][i % 4] + '"></i>').join('');
    host.appendChild(c); setTimeout(() => c.remove(), 2600);
  }

  function gambar(el, d, saldoLama) {
    const c = d.cfg, st = d.state, m = d.member || {};
    const naik = saldoLama != null && st.saldo > saldoLama ? st.saldo - saldoLama : (lastSaldo != null && st.saldo > lastSaldo && saldoLama == null ? st.saldo - lastSaldo : 0);
    const dari = naik ? st.saldo - naik : 999;
    lastSaldo = st.saldo;
    const jam2 = r => esc([jam(r.waktu), r.cabang === 'semua' ? '' : r.cabang].filter(Boolean).join(' · '));
    el.innerHTML = '<div class="col stp-pg">' + (d.demo ? '<div class="note mt8">' + I('info') + '<div>Contoh tampilan — kartu asli aktif setelah backend terhubung.</div></div>' : '') +
      '<div class="mt12" data-kartu>' + A.kartuStempel(d, { belakang: !!naik, baruDari: dari }) + '</div>' +
      (st.siap && st.siap.length ? '<div class="stp-ready">' + I('celebration', 'fill') + '<div><b>Hadiah siap ditukar!</b><p>' + st.siap.map(h => esc(h.label)).join(', ') + ' — tunjukkan QR kartu ke kasir.</p></div></div>'
        : st.berikut ? '<div class="stp-next">' + I('trending_up') + '<span>Tinggal <b>' + st.berikut.sisa + ' stempel</b> lagi untuk <b>' + esc(st.berikut.label) + '</b></span></div>' : '') +
      '<button class="btn btn-ink btn-block btn-lg stp-qrbtn" data-qr>' + I('qr_code_2') + 'Tunjukkan QR ke Kasir</button>' +
      '<div class="stp-stats"><div><b>' + (st.kunjungan || 0) + '</b><span>kunjungan</span></div><div><b>' + (st.siklus || 0) + '</b><span>kartu penuh</span></div><div><b>' + (st.terakhir ? (st.hari === 0 ? 'Hari ini' : st.hari + ' hr') : '–') + '</b><span>terakhir mampir</span></div></div>' +
      '<div class="card pad mt12"><h3 class="stp-h">' + I('redeem') + 'Hadiah</h3><div class="stp-rl">' + (c.hadiah || []).map(h => { const ok = st.saldo >= h.n, used = (st.ditukar || []).indexOf(h.n) > -1;
        return '<div class="' + (used ? 'used' : ok ? 'ok' : '') + '"><span>' + I(used ? 'task_alt' : ok ? 'redeem' : 'lock') + '</span><div class="grow"><b>' + esc(h.label) + '</b><small>' + h.n + ' stempel' + (used ? ' · sudah ditukar' : ok ? ' · siap ditukar' : ' · kurang ' + (h.n - st.saldo)) + '</small></div><i class="stp-pb"><i style="width:' + Math.min(100, Math.round(st.saldo / h.n * 100)) + '%"></i></i></div>'; }).join('') + '</div></div>' +
      '<div class="card pad mt12"><h3 class="stp-h">' + I('receipt_long') + 'Riwayat transaksi</h3>' + ((d.riwayat || []).length ? '<div class="stp-hist">' + d.riwayat.map(r => '<div><span class="' + (r.jenis === 'TUKAR' ? 'g' : r.jumlah < 0 ? 'm' : '') + '">' + I(r.jenis === 'TUKAR' ? 'redeem' : r.jenis === 'KOREKSI' ? 'edit_note' : ikonJenis(r.transaksi)) + '</span><div class="grow"><b>' +
        (r.jenis === 'TUKAR' ? 'Tukar hadiah: ' + esc(r.hadiah) : r.jenis === 'KOREKSI' ? 'Penyesuaian stempel' : esc(r.transaksi || 'Transaksi')) + '</b><small>' + jam2(r) + '</small></div>' +
        (r.jenis === 'TUKAR' ? '' : '<em class="' + (r.jumlah < 0 ? 'm' : '') + '">' + (r.jumlah > 0 ? '+' : '') + r.jumlah + '</em>') + '</div>').join('') + '</div>' : '<p class="muted small" style="margin:0">Belum ada transaksi. Tunjukkan QR saat belanja berikutnya ya!</p>') + '</div>' +
      '<p class="muted small center mt12">Member sejak ' + esc(tgl(m.sejak)) + ' · <a href="#/syarat">Ketentuan</a></p>' + panduan() + '</div>';
    A.bindKartu(el.querySelector('[data-kartu]'));
    el.querySelector('[data-qr]').onclick = () => qr(d);
    if (naik) {
      efekStempel(naik);
      const baru = (d.riwayat || [])[0];
      A.toast('🎉 +' + naik + ' stempel' + (baru && baru.transaksi ? ' · ' + baru.transaksi : '') + ' — ' + st.saldo + '/' + c.slot);
      if (st.siap && st.siap.length) setTimeout(() => konfeti(el.querySelector('.lc-wrap')), 900);
    }
  }
  function ikonJenis(t) {
    t = String(t || '').toLowerCase();
    return /cuci|bersih|poles/.test(t) ? 'dry_cleaning' : /kotak|box/.test(t) ? 'inventory_2' : /servis|patri|reparasi/.test(t) ? 'build' : /jual|buyback/.test(t) ? 'currency_exchange' : /sewa/.test(t) ? 'event_available' : 'shopping_bag';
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
