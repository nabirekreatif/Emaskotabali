/* ==========================================================================
 *  Bio Link WebApp — Dasbor Admin (Superadmin & Admin Cabang)
 *  Produk · Tampilan · Slide · Pop-up · Rekening · Cabang · Layanan ·
 *  WhatsApp & Notifikasi · CRM Kontak · Admin · Migrasi · Log · Akun
 *  © Nabire Kreatif — template berlisensi
 * ========================================================================== */
(function () {
  'use strict';
  const A = window.App, { $, esc, I, rp, img, cabNama, hp08, tgl, Store } = A;
  const AUTH = 'auth';
  let el = null, shellBuilt = false, view = 'beranda', view2 = '';
  const isSA = () => A.user && A.user.peran === 'superadmin';
  const B = () => A.admin || {};

  /* ---------------- sesi ---------------- */
  (function restore() { const a = Store.get(AUTH, null); if (a && a.exp > Date.now() + 60000) { A.token = a.token; A.user = a.user; A.mustChange = a.mustChange; } })();
  function saveAuth(token, user, mustChange) {
    A.token = token; A.user = user; A.mustChange = !!mustChange;
    Store.set(AUTH, { token, user, mustChange: !!mustChange, exp: Date.now() + 11.5 * 3600e3 });
  }
  function logout(msg) {
    Store.del(AUTH); A.token = ''; A.user = null; A.admin = null; shellBuilt = false; document.body.classList.remove('adm-shell'); { const tb = document.querySelector('.topbar [data-bell]'); if (tb) tb.hidden = true; }
    if (msg) A.toast(msg, 'info');
    if (A.cur === 'admin') render(el, '');
  }
  A.onAuthExpired = () => logout('Sesi berakhir. Silakan masuk lagi.');
  const bootKey = () => 'a:boot:' + (A.user && A.user.id);
  function setBoot(b) { A.admin = b; Store.set(bootKey(), { t: Date.now(), data: b }); try { A.applyTheme(); A.applyChrome(); } catch (e) { } }
  async function loadBoot(force) {
    const c = Store.get(bootKey(), null);
    if (c && !A.admin) A.admin = c.data;
    if (c && !force && Date.now() - c.t < 60000) return true;
    const r = await A.api('adminBoot');
    if (r.success) { const changed = !A.admin || A.hashStr(JSON.stringify(r.data)) !== A.hashStr(JSON.stringify(A.admin)); setBoot(r.data); if (changed && shellBuilt) show(view, true); return true; }
    if (!A.admin && shellBuilt) show(view);
    if (!A.admin) A.toast(r.message, 'err');
    return false;
  }
  // tandai cache publik basi seketika (tab/halaman publik lain langsung mengambil data baru), lalu segarkan
  const refreshPublic = () => { const c = Store.get('pub', null); if (c) { c.t = 0; Store.set('pub', c); } setTimeout(() => A.loadPublic(true), 150); };

  /* ---------------- menu ---------------- */
  const MENU = [
    { id: 'beranda', t: 'Beranda', i: 'space_dashboard', all: 1 },
    { id: 'produk', t: 'Produk & Katalog', i: 'diamond', all: 1 },
    { g: 'Toko Emas' },
    { id: 'emas', t: 'Harga Emas', i: 'monitoring', all: 1 },
    { id: 'chat', t: 'Chat Pelanggan', i: 'forum', all: 1 },
    { id: 'bid', t: 'Lelang Live', i: 'gavel', all: 1 },
    { id: 'lelang', t: 'Flash Sale', i: 'bolt', all: 1 },
    { id: 'galeri', t: 'Galeri Foto', i: 'photo_library', all: 1 },
    { id: 'watermark', t: 'Watermark Foto', i: 'branding_watermark', all: 1 },
    { id: 'sewa', t: 'Sewa Perhiasan', i: 'event_available', all: 1 },
    { id: 'stempel', t: 'Kartu Stempel', i: 'loyalty', all: 1 },
    { id: 'member', t: 'Member', i: 'verified_user' },
    { g: 'Tampilan Link Bio' },
    { id: 'tampilan', t: 'Tampilan & Teks', i: 'tune' },
    { id: 'banner', t: 'Slide Hero', i: 'view_carousel' },
    { id: 'halaman', t: 'Poster & Widget Halaman', i: 'wallpaper' },
    { id: 'info', t: 'Beranda Desktop & Info', i: 'desktop_windows' },
    { id: 'popup', t: 'Pop-up Promo', i: 'campaign' },
    { id: 'bayar', t: 'Rekening & QRIS', i: 'account_balance_wallet' },
    { id: 'cabang', t: 'Cabang & Sosmed', i: 'storefront' },
    { id: 'layanan', t: 'Halaman Layanan', i: 'build_circle' },
    { g: 'Pemasaran' },
    { id: 'notif', t: 'WhatsApp & Notifikasi', i: 'forum' },
    { id: 'jadwal', t: 'Jadwal Share WA', i: 'schedule_send' },
    { id: 'og', t: 'Link Pratinjau', i: 'share' },
    { id: 'crm', t: 'CRM Kontak', i: 'contacts' },
    { g: 'Sistem' },
    { id: 'sistem', t: 'Backend GAS & Database', i: 'dns' },
    { id: 'pengguna', t: 'Admin & Akses', i: 'manage_accounts' },
    { id: 'migrasi', t: 'Migrasi Data', i: 'move_up' },
    { id: 'log', t: 'Log Aktivitas', i: 'history' },
    { id: 'akun', t: 'Akun Saya', i: 'person', all: 1 },
    { id: 'menu', t: 'Semua Menu', i: 'apps', all: 1, hide: 1 }
  ];
  const BNAV = () => isSA()
    ? [['beranda', 'Beranda', 'space_dashboard'], ['produk', 'Produk', 'diamond'], ['emas', 'Harga', 'monitoring'], ['bid', 'Lelang', 'gavel'], ['menu', 'Menu', 'apps']]
    : [['beranda', 'Beranda', 'space_dashboard'], ['produk', 'Produk', 'diamond'], ['bid', 'Lelang', 'gavel'], ['sewa', 'Sewa', 'event_available'], ['menu', 'Menu', 'apps']];
  const TAMP_TABS = [['bagian', 'Bagian Link Bio', 'view_agenda', 'Urutan, saklar & isi tiap bagian'], ['menu', 'Menu', 'apps', 'Tombol menu, ikon & tautan'], ['header', 'Header & Navigasi', 'bottom_navigation', 'Tombol header & navigasi bawah'], ['warna', 'Warna & Tema', 'palette', 'Warna, mode gelap & gaya kartu'], ['teks', 'Teks & Label', 'text_fields', 'Semua teks, label & tombol']];
  // alamat halaman utama Link Bio: di Blogger = "/" (domain blog), di GitHub Pages = folder aplikasi
  const SITUS = () => window.ACC_BASE != null ? '/' : (A.base || './');
  const isHP = () => !(window.matchMedia && matchMedia('(min-width: 1024px)').matches);
  // halaman induk untuk tombol Kembali (← ) di HP
  const parentOf = (v, sub) => sub ? v : (BNAV().some(b => b[0] === v) ? '' : 'menu');
  const titleOf = (v, sub) => { if (v === 'tampilan' && sub) { const t = TAMP_TABS.find(x => x[0] === sub); if (t) return t[1]; } const m = MENU.find(x => x.id === v); return m ? m.t : 'Dasbor'; };
  const branchOpts = () => (B().branches || []).map(b => [b.id, cabNama(b.id)]);
  const T = A.T;
  const allowed = id => { const m = MENU.find(x => x.id === id); return m && (m.all || isSA()); };

  A.page('admin', {
    admin: true, nav: 'admin', title: () => 'Dasbor Admin',
    render(e, sub, rerender) { el = e; if (rerender && shellBuilt) return; render(e, sub); }
  });

  function render(e, sub) {
    if (A.demo) { A.splash.hide(); return renderSetup(e); }
    if ((!A.token || !A.user) && /^reset\//.test(String(sub || ''))) { shellBuilt = false; document.body.classList.remove('adm-shell'); return renderReset(e, String(sub).slice(6)); }
    if (!A.token || !A.user) { shellBuilt = false; document.body.classList.remove('adm-shell'); A.splash.selesai(800); return renderLogin(e); }
    if (A.mustChange) { shellBuilt = false; document.body.classList.remove('adm-shell'); A.splash.selesai(800); return renderMustChange(e); }
    const sp = String(sub || '').split('/');
    view = allowed(sp[0]) ? sp[0] : 'beranda'; view2 = view === sp[0] ? (sp[1] || '') : '';
    if (!shellBuilt) { buildShell(e); mulaiNotif(); setTimeout(badgeNotif, 0); }
    if (!A.admin) { const c = Store.get(bootKey(), null); if (c) A.admin = c.data; }   // tampil seketika dari cache perangkat
    show(view);
    if (A.admin) A.splash.selesai(1500);
    else { A.splash.step(20, 'Memeriksa sesi & memuat dasbor…'); A.splash.lambat(); }
    loadBoot().then(okk => {
      if (okk || A.admin) return A.splash.selesai(1500);
      if (A.token && A.user) A.splash.gagal('Gagal memuat dasbor. Periksa koneksi internet Anda.', () => { loadBoot(true).then(x => x ? A.splash.selesai() : A.splash.gagal('Masih gagal memuat. Coba lagi sebentar.', () => render(el, view))); });
    });
  }

  /* ---------------- belum terhubung (mode demo) ---------------- */
  function renderSetup(e) {
    e.innerHTML = '<div class="login-wrap"><div class="card login-card"><img class="logo" src="' + A.base + 'assets/logo.png" alt=""><h2 class="center">Dasbor Admin ' + esc(((A.pub||{}).settings||{}).nama_toko || A.cfg.NAMA_USAHA || 'Bio Link') + '</h2>' +
      '<div class="note amber mt16">' + I('settings') + '<div><b>Backend belum terhubung.</b> Dasbor memerlukan Google Apps Script.<ol style="margin:8px 0 0;padding-left:18px;line-height:20px"><li>Pasang backend (Kode.gs dkk.) lalu jalankan <span class="mono">setupAplikasi()</span>.</li><li>Deploy sebagai Web App (akses: Anyone) dan salin URL <span class="mono">/exec</span>.</li><li>Tempel di <span class="mono">js/config.js</span> → <span class="mono">GAS_URL</span>, lalu push ulang.</li></ol></div></div>' +
      '<a class="btn btn-ghost btn-block mt16" href="../">' + I('arrow_back') + 'Kembali ke Link Bio</a><button class="btn btn-soft btn-block mt8" data-nk-license>' + I('key') + 'Lisensi Template</button></div></div>';
  }

  /* ---------------- login ---------------- */
  function renderLogin(e) {
    e.innerHTML = '<div class="login-wrap"><form class="card login-card f" autocomplete="on"><img class="logo" src="' + A.base + 'assets/logo.png" alt=""><div class="center"><h2 style="font:800 22px var(--f-head)">Masuk Dasbor</h2><p class="muted small" style="margin:4px 0 0">Superadmin &amp; Admin Outlet/Cabang</p></div>' +
      '<div class="fld"><label for="lu">Username</label><input id="lu" name="username" autocomplete="username" autocapitalize="none" required></div>' +
      '<div class="fld"><label for="lp">Sandi</label><div style="position:relative"><input id="lp" name="password" type="password" autocomplete="current-password" required><button type="button" class="clr" data-eye style="position:absolute;right:6px;top:7px;width:34px;height:34px">' + I('visibility') + '</button></div></div>' +
      '<div class="small" style="color:var(--danger);min-height:16px" data-err></div><button class="btn btn-ink btn-block" data-go>' + I('login') + 'Masuk</button>' +
      '<a class="btn btn-ghost btn-block" href="../">' + I('arrow_back') + 'Kembali ke Link Bio</a><button type="button" class="btn btn-link btn-block" data-lupa>Lupa sandi? Kirim tautan ke email</button></form></div>';
    const f = e.querySelector('form'), err = e.querySelector('[data-err]'), go = e.querySelector('[data-go]');
    e.querySelector('[data-eye]').onclick = () => { const p = e.querySelector('#lp'); p.type = p.type === 'password' ? 'text' : 'password'; };
    e.querySelector('[data-lupa]').onclick = lupaAdmin;
    f.onsubmit = async ev => {
      ev.preventDefault(); err.textContent = ''; go.disabled = true; go.innerHTML = I('hourglass_top') + 'Memeriksa…';
      const r = await A.api('login', { username: f.username.value.trim(), password: f.password.value });
      go.disabled = false; go.innerHTML = I('login') + 'Masuk';
      if (!r.success) { err.textContent = r.message; return; }
      saveAuth(r.data.token, r.data.user, r.data.mustChange);
      if (r.data.boot) setBoot(r.data.boot);
      A.toast('Selamat datang, ' + r.data.user.nama);
      render(e, '');
    };
  }
  function renderMustChange(e) {
    e.innerHTML = '<div class="login-wrap"><form class="card login-card f"><div class="center">' + I('lock_reset') + '<h2 style="font:800 20px var(--f-head);margin-top:6px">Ganti Sandi Dulu</h2><p class="muted small">Demi keamanan, ganti sandi sementara sebelum memakai dasbor.</p></div>' +
      pwFields() + '<div class="small" style="color:var(--danger);min-height:16px" data-err></div><button class="btn btn-ink btn-block" data-go>Simpan Sandi Baru</button><button type="button" class="btn btn-ghost btn-block" data-out>Keluar</button></form></div>';
    e.querySelector('[data-out]').onclick = () => logout();
    bindPw(e.querySelector('form'), r => { saveAuth(r.data.token, r.data.user, false); if (r.data.boot) setBoot(r.data.boot); render(e, ''); });
  }
  const pwFields = () => '<div class="fld"><label>Sandi lama / sementara</label><input name="lama" type="password" autocomplete="current-password" required></div><div class="fld"><label>Sandi baru</label><input name="baru" type="password" autocomplete="new-password" required minlength="8"><div class="hint">Minimal 8 karakter, berisi huruf dan angka.</div></div><div class="fld"><label>Ulangi sandi baru</label><input name="ulang" type="password" autocomplete="new-password" required></div>';
  function bindPw(f, done) {
    f.onsubmit = async ev => {
      ev.preventDefault(); const err = f.querySelector('[data-err]'), go = f.querySelector('[data-go]');
      if (f.baru.value !== f.ulang.value) { err.textContent = 'Ulangi sandi baru tidak sama.'; return; }
      go.disabled = true; const r = await A.api('changePassword', { lama: f.lama.value, baru: f.baru.value }); go.disabled = false;
      if (!r.success) { err.textContent = r.message; return; }
      A.toast(r.message); done(r);
    };
  }

  /* ---------------- kerangka dasbor ---------------- */
  function buildShell(e) {
    const items = MENU.filter(m => !m.hide && (m.g ? isSA() : (m.all || isSA())));
    const bn = BNAV();
    e.innerHTML = '<div class="adm"><nav class="side" aria-label="Menu dasbor"><div class="row" style="padding:4px 10px 12px"><span class="avatar-i">' + esc((A.user.nama || 'A').slice(0, 1).toUpperCase()) + '</span><div class="grow"><b class="ell" style="display:block;font:700 14px var(--f-head)">' + esc(A.user.nama) + '</b><span class="muted tiny">' + (isSA() ? 'Superadmin' : 'Admin ' + cabNama(A.user.cabang)) + '</span></div></div>' +
      items.map(m => m.g ? '<div class="grp">' + esc(m.g) + '</div>' : '<a href="#/' + m.id + '" data-v="' + m.id + '">' + I(m.i) + esc(m.t) + '</a>').join('') +
      '<div class="grp">Lainnya</div><button data-bell class="bell-side">' + I('notifications') + 'Notifikasi</button><button data-nk-license>' + I('key') + 'Lisensi</button><a href="' + SITUS() + '" target="_blank">' + I('open_in_new') + 'Lihat Link Bio</a><button data-logout>' + I('logout') + 'Keluar</button></nav>' +
      '<div class="adm-col">' +
      // bilah atas ala aplikasi (HP): kembali · judul · lihat situs
      '<header class="adm-bar"><a class="adm-ic" data-back href="#/" aria-label="Kembali">' + I('arrow_back') + '</a><span class="avatar-i adm-av" aria-hidden="true">' + esc((A.user.nama || 'A').slice(0, 1).toUpperCase()) + '</span>' +
      '<b class="adm-ttl ell" data-ttl>Dasbor</b><button class="adm-ic bell" data-bell aria-label="Notifikasi">' + I('notifications') + '</button><a class="adm-ic" href="' + SITUS() + '" target="_blank" aria-label="Lihat Link Bio">' + I('open_in_new') + '</a></header>' +
      '<div class="adm-main" data-main></div></div></div>' +
      '<nav class="bnav adm-bnav" aria-label="Navigasi dasbor" style="--n:' + bn.length + '"><div class="bnav-in">' +
      bn.map(x => '<a href="#/' + x[0] + '" data-v="' + x[0] + '">' + I(x[2]) + '<span>' + x[1] + '</span></a>').join('') + '</div></nav>';
    e.querySelector('[data-logout]').onclick = () => logout('Anda telah keluar.');
    shellBuilt = true; document.body.classList.add('adm-shell');
  }
  const VIEWS = {};
  let pendRefresh = false;
  // setiap lembar edit yang ditutup → halaman di belakangnya langsung diperbarui (tanpa perlu muat ulang browser)
  new MutationObserver(() => { if (pendRefresh && shellBuilt && A.cur === 'admin' && !document.querySelector('.overlay')) { pendRefresh = false; show(view, true); } }).observe(document.body, { childList: true });
  function show(v, fromRefresh) {
    stopScan();
    if (!el || !shellBuilt) return;
    setTimeout(badgeNotif, 60);
    const inBn = BNAV().some(b => b[0] === v);
    el.querySelectorAll('[data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === v || (!inBn && a.dataset.v === 'menu' && a.closest('.adm-bnav'))));
    // bilah atas HP: tombol kembali hanya di sub-halaman; judul mengikuti halaman
    const par = parentOf(v, view2), back = el.querySelector('[data-back]');
    back.hidden = v === 'beranda' && !view2; back.setAttribute('href', '#/' + (par || (v === 'beranda' ? '' : 'beranda')));
    if (!par && v !== 'beranda') back.setAttribute('href', '#/beranda');
    el.querySelector('.adm-av').hidden = !back.hidden;
    el.querySelector('[data-ttl]').textContent = v === 'beranda' ? 'Dasbor ' + ((B().settings || {}).nama_toko || ((A.pub || {}).settings || {}).nama_toko || '') : titleOf(v, view2);
    const main = el.querySelector('[data-main]');
    if (!A.admin) { main.innerHTML = '<div class="skel" style="height:32px;width:40%"></div><div class="kpis mt16">' + '<div class="skel" style="height:96px"></div>'.repeat(4) + '</div><div class="skel mt16" style="height:240px"></div>'; return; }
    if (fromRefresh && main.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;   // jangan ganggu yang sedang mengetik
    if (fromRefresh && document.querySelector('.overlay')) { pendRefresh = true; return; }   // lembar edit terbuka → gambar ulang setelah ditutup
    VIEWS[v](main, fromRefresh, view2);
  }

  /* ======================= SEMUA MENU (HP) ======================= */
  VIEWS.menu = function (m) {
    const groups = []; let cur = { g: 'Utama', it: [] }; groups.push(cur);
    MENU.forEach(x => { if (x.hide) return; if (x.g) { if (!isSA() && x.g !== 'Toko Emas') return; cur = { g: x.g, it: [] }; groups.push(cur); return; } if (x.all || isSA()) cur.it.push(x); });
    const DESK = { beranda: 'Ringkasan & statistik', produk: 'Tambah, edit, stok & harga', emas: 'Harga per kadar, manual / otomatis', bid: 'Sesi tawar live, pemenang & kode', chat: 'Balas chat, bot otomatis & asisten AI', halaman: 'Poster tiap halaman, widget harga & banner promo', info: 'Tampilan PC, Tentang Kami, Syarat & Privasi', stempel: 'Scan QR pelanggan, tambah stempel & tukar hadiah', jadwal: 'Bagikan produk/galeri otomatis ke grup & pelanggan WA', og: 'Gambar & judul produk saat link dibagikan', lelang: 'Promo cepat, booking & tukar kode', galeri: 'Custom, Pre-Order, Ready Stock, Perak & galeri baru', watermark: 'Logo/teks otomatis di setiap foto', sistem: 'Status API, kapasitas, backup & pemulihan', sewa: 'Pengajuan sewa member', member: 'Verifikasi KTP, nota & lelang', tampilan: 'Bagian, menu, warna & teks', banner: 'Foto promo bergeser', popup: 'Gambar pop-up saat dibuka', bayar: 'Rekening & QRIS', cabang: 'Outlet, WA & sosmed', layanan: 'Halaman layanan', notif: 'Blast & notifikasi WA', crm: 'Data kontak pelanggan', pengguna: 'Akun admin outlet', migrasi: 'Impor data lama', log: 'Riwayat perubahan', akun: 'Profil & ganti sandi' };
    m.innerHTML = '<div class="adm-me"><span class="avatar-i">' + esc((A.user.nama || 'A').slice(0, 1).toUpperCase()) + '</span><div class="grow"><b class="ell">' + esc(A.user.nama) + '</b><span class="muted tiny">' + (isSA() ? 'Superadmin' : 'Admin ' + cabNama(A.user.cabang)) + '</span></div><a class="btn btn-ghost btn-sm" href="#/akun">' + I('person') + 'Akun</a></div>' +
      groups.filter(g => g.it.length).map(g => '<div class="adm-grp">' + esc(g.g) + '</div><div class="adm-tiles">' + g.it.map(x => '<a href="#/' + x.id + '">' + I(x.i) + '<b>' + esc(x.t) + '</b><small>' + esc(DESK[x.id] || '') + '</small></a>').join('') + '</div>').join('') +
      '<div class="adm-grp">Lainnya</div><div class="adm-tiles"><a href="' + SITUS() + '" target="_blank">' + I('open_in_new') + '<b>Lihat Link Bio</b><small>Buka halaman publik</small></a><button data-nk-license>' + I('key') + '<b>Lisensi</b><small>Aktivasi template</small></button>' +
      '<button data-lo class="danger">' + I('logout') + '<b>Keluar</b><small>Akhiri sesi</small></button></div>';
    m.querySelector('[data-lo]').onclick = async () => { if (await A.confirm('Keluar dari dasbor?', 'Keluar')) logout('Anda telah keluar.'); };
  };
  const head = (t, extra) => '<div class="adm-h"><h2' + (/^Halo/.test(t) ? ' class="keep"' : '') + '>' + esc(t) + '</h2>' + (extra ? '<div class="adm-acts">' + extra + '</div>' : '') + '</div>';
  function busy(btn, on, label) { if (!btn) return; if (on) { btn.dataset.lbl = btn.innerHTML; btn.disabled = true; btn.innerHTML = I('hourglass_top') + (label || 'Menyimpan…'); } else { btn.disabled = false; if (btn.dataset.lbl) btn.innerHTML = btn.dataset.lbl; } }
  async function call(action, data, btn, opt) {
    busy(btn, true, opt && opt.label);
    const r = await A.api(action, data);
    busy(btn, false);
    if (!r.success) { A.toast(r.message || 'Gagal', 'err'); if (A.sound) A.sound('err'); } else if (r.message && !(opt && opt.silent)) { A.toast(r.message); if (A.sound) A.sound('ok'); }
    return r;
  }

  /* ---------------- pembuat form generik ---------------- */
  function fld(f, v) {
    const val = v == null ? '' : v, id = 'f_' + f.k;
    let inp;
    if (f.type === 'textarea') inp = '<textarea id="' + id + '" name="' + f.k + '"' + (f.ro ? ' disabled' : '') + ' rows="' + (f.rows || 3) + '" placeholder="' + esc(f.ph || '') + '">' + esc(val) + '</textarea>';
    else if (f.type === 'select') inp = '<select id="' + id + '" name="' + f.k + '"' + (f.ro ? ' disabled' : '') + '>' + f.opts.map(o => { const ov = Array.isArray(o) ? o[0] : o, ol = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(ov) + '"' + (String(ov) === String(val) ? ' selected' : '') + '>' + esc(ol) + '</option>'; }).join('') + '</select>';
    else if (f.type === 'switch') return '<label class="row" style="justify-content:space-between;padding:6px 0"><span><b style="font:600 14px var(--f-body)">' + esc(f.t) + '</b>' + (f.hint ? '<div class="hint muted small">' + esc(f.hint) + '</div>' : '') + '</span><span class="switch"><input type="checkbox" name="' + f.k + '"' + (val === true || String(val).toUpperCase() === 'YA' || val === 'TRUE' ? ' checked' : '') + '><i></i></span></label>';
    else if (f.type === 'icon') return '<div class="fld"><span>' + esc(f.t) + '</span><input type="hidden" name="' + f.k + '" value="' + esc(val) + '"><button type="button" class="btn btn-ghost btn-sm" data-iconf="' + f.k + '">' + I(val || 'apps') + '<span>Ganti ikon</span></button></div>';
    else if (f.type === 'image') return '<div class="fld"><span>' + esc(f.t) + '</span><div class="imgpick"><div class="pv" data-pv style="background-image:url(\'' + esc(img(val, 300)) + '\')"></div><div class="grow f" style="gap:6px"><input name="' + f.k + '" value="' + esc(val) + '" placeholder="URL gambar atau unggah →" class="inp" style="min-height:38px;font-size:13px"><label class="btn btn-ghost btn-sm" style="align-self:flex-start">' + I('upload') + 'Unggah gambar<input type="file" accept="image/*" hidden data-up="' + f.k + '" data-folder="' + (f.folder || 'Banner') + '"></label></div></div>' + (f.hint ? '<div class="hint">' + esc(f.hint) + '</div>' : '') + '</div>';
    else inp = '<input id="' + id + '" name="' + f.k + '" type="' + (f.type === 'number' || f.type === 'url' ? 'text' : (f.type || 'text')) + '"' + (f.type === 'number' || f.type === 'money' ? ' inputmode="numeric"' : '') + ' value="' + esc(f.type === 'money' && val ? String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : val) + '"' + (f.ro ? ' disabled' : '') + (f.req ? ' required' : '') + ' placeholder="' + esc(f.ph || '') + '"' + (f.max ? ' maxlength="' + f.max + '"' : '') + (f.type === 'url' || f.type === 'email' ? ' autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="' + f.type + '"' : '') + '>';
    return '<div class="fld"><label for="' + id + '">' + esc(f.t) + (f.req ? ' *' : '') + '</label>' + inp + (f.hint ? '<div class="hint">' + esc(f.hint) + '</div>' : '') + '</div>';
  }
  function form(spec, v) {
    v = v || {}; let html = '', half = [];
    const flush = () => { if (half.length) { html += '<div class="f2">' + half.join('') + '</div>'; half = []; } };
    spec.forEach(f => { if (f.sec) { flush(); html += '<h4 style="font:700 14px var(--f-head);margin-top:6px">' + esc(f.sec) + '</h4>'; return; } const h = fld(f, v[f.k]); if (f.half) { half.push(h); if (half.length === 2) flush(); } else { flush(); html += h; } });
    flush(); return html;
  }
  function read(root, spec) {
    const o = {};
    spec.forEach(f => {
      if (!f.k) return; const x = root.querySelector('[name="' + f.k + '"]'); if (!x || f.ro) return;
      if (f.type === 'switch') o[f.k] = f.yaTidak ? (x.checked ? 'YA' : 'TIDAK') : x.checked;
      else if (f.type === 'money') o[f.k] = String(x.value).replace(/[^\d]/g, '');
      else o[f.k] = x.value.trim();
    });
    return o;
  }
  function bindUploads(root) {
    root.querySelectorAll('[data-up]').forEach(inp => inp.onchange = async () => {
      const file = inp.files[0]; if (!file) return;
      const box = inp.closest('.fld'), pv = box.querySelector('[data-pv]'), txt = box.querySelector('input[name="' + inp.dataset.up + '"]');
      pv.classList.add('ph', 'loading');
      const r = await uploadFile(file, inp.dataset.folder);
      pv.classList.remove('ph', 'loading');
      if (r) { txt.value = r.url; pv.style.backgroundImage = 'url(\'' + img(r.url, 300) + '\')'; txt.dataset.fileId = r.fileId; }
      inp.value = '';
    });
  }
  function compress(file, max, keepPng, wm, q) {
    return new Promise((res, rej) => {
      if (/svg/.test(file.type)) { const fr = new FileReader(); fr.onload = () => res({ b64: fr.result, mime: 'image/svg+xml' }); fr.onerror = rej; fr.readAsDataURL(file); return; }
      const im = new Image(), url = URL.createObjectURL(file);
      im.onload = () => {
        let w = im.naturalWidth, h = im.naturalHeight; const k = Math.min(1, max / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
        const png = keepPng && /png/.test(file.type);
        if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); }
        x.drawImage(im, 0, 0, w, h); URL.revokeObjectURL(url);
        const selesai = () => res({ b64: c.toDataURL(png ? 'image/png' : 'image/jpeg', q || .85), mime: png ? 'image/png' : 'image/jpeg' });
        // watermark dibakar permanen ke piksel sebelum disimpan (burned-in)
        if (wm && window.WM) window.WM.bakar(c, wm).then(selesai, e => { A.toast('Watermark dilewati: ' + (e.message || e), 'err'); selesai(); }); else selesai();
      };
      im.onerror = () => rej(new Error('Berkas bukan gambar yang didukung.'));
      im.src = url;
    });
  }
  async function uploadFile(file, folder, wm) {
    try {
      // Banner/slide hero, poster & popup: jaga ketajaman — foto yang sudah ringkas diunggah APA ADANYA (tanpa kompres ulang),
      // yang besar dikecilkan ke 2000 px dengan kualitas tinggi.
      const tajam = folder === 'Banner' || folder === 'Popup';
      let c = null;
      if (tajam && !wm && /^image\/(jpe?g|png|webp)$/.test(file.type) && file.size <= 2.5e6) {
        const dim = await new Promise(r => { const im = new Image(), u = URL.createObjectURL(file); im.onload = () => { URL.revokeObjectURL(u); r(Math.max(im.naturalWidth, im.naturalHeight)); }; im.onerror = () => r(99999); im.src = u; });
        if (dim <= 2400) c = await new Promise((r, j) => { const fr = new FileReader(); fr.onload = () => r({ b64: fr.result, mime: file.type }); fr.onerror = j; fr.readAsDataURL(file); });
      }
      if (!c) c = await compress(file, folder === 'QRIS' ? 1200 : tajam ? 2000 : 1400, folder === 'QRIS' || folder === 'Logo', wm, tajam ? .92 : .85);
      const r = await A.api('uploadImage', { folder, base64: c.b64, mime: c.mime, nama: file.name.replace(/\.[^.]+$/, '') }, { timeout: 120000 });
      if (!r.success) { A.toast(r.message, 'err'); return null; }
      return r.data;
    } catch (e) { A.toast(e.message || 'Gagal mengunggah', 'err'); return null; }
  }

  /* ---------------- grafik SVG ringan ---------------- */
  function spark(data, key, color) {
    const w = 600, h = 120, p = 8, max = Math.max(1, ...data.map(d => d[key]));
    const pts = data.map((d, i) => [p + i * (w - 2 * p) / Math.max(1, data.length - 1), h - p - (d[key] / max) * (h - 2 * p)]);
    const line = pts.map((x, i) => (i ? 'L' : 'M') + x[0].toFixed(1) + ',' + x[1].toFixed(1)).join('');
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" aria-label="Grafik"><path d="' + line + 'L' + (w - p) + ',' + (h - p) + 'L' + p + ',' + (h - p) + 'Z" fill="' + color + '" opacity=".12"/><path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
  }

  /* ======================= BERANDA ======================= */
  let statHari = 7;
  VIEWS.beranda = function (m) {
    const P = B().products || [], sa = isSA();
    const cnt = c => P.filter(p => p.cabang === c || p.cabang === 'keduanya').length;
    const habis = P.filter(p => p.status === 'Habis').length, tampil = P.filter(p => p.aktif).length;
    const s = B().settings || {};
    m.innerHTML = head('Halo, ' + (A.user.nama || '').split(' ')[0] + ' 👋', '<a class="btn btn-amber btn-sm" href="#/produk" data-add>' + I('add') + 'Tambah Produk</a>') +
      '<div class="kpis">' +
      (sa ? branchOpts().map(b => '<div class="kpi click" data-k="' + esc(b[0]) + '"><span>' + I('location_on') + T('kata_produk').replace(/^./, c => c.toUpperCase()) + ' ' + esc(b[1]) + '</span><b>' + cnt(b[0]) + '</b><small>termasuk stok bersama</small></div>').join('')
        : '<div class="kpi click" data-k="semua"><span>' + I('inventory_2') + 'Produk ' + cabNama(A.user.cabang) + '</span><b>' + P.filter(p => p.cabang === A.user.cabang).length + '</b><small>+ ' + P.filter(p => p.cabang === 'keduanya').length + ' stok bersama</small></div>') +
      '<div class="kpi click" data-k="tersedia"><span>' + I('check_circle') + 'Tersedia / Habis</span><b>' + (P.length - habis) + ' <span style="font-size:16px;color:var(--danger)">/ ' + habis + '</span></b><small>' + tampil + ' tampil di katalog</small></div>' +
      (sa ? '<div class="kpi ' + (String(s.popup_aktif).toUpperCase() === 'YA' ? 'amber' : '') + ' click" data-go="popup"><span>' + I('campaign') + 'Pop-up Promo</span><b>' + (String(s.popup_aktif).toUpperCase() === 'YA' ? 'AKTIF' : 'OFF') + '</b><small>' + esc((B().banners || []).filter(b => b.aktif).length) + ' banner aktif</small></div>' : '') +
      '</div>' +
      '<div class="panel"><div class="panel-h"><h3>Statistik Pengunjung</h3><div class="seg" data-hari>' + [[7, '7 hari'], [30, '30 hari'], [90, '90 hari']].map(x => '<button data-h="' + x[0] + '"' + (x[0] === statHari ? ' class="on"' : '') + '>' + x[1] + '</button>').join('') + '</div></div><div data-stats><div class="skel" style="height:180px"></div></div></div>' +
      (sa ? '<div class="menu-grid mt16">' + [['tampilan', 'tune', 'Atur urutan halaman'], ['banner', 'view_carousel', 'Ganti slide promo'], ['bayar', 'account_balance_wallet', 'Rekening & QRIS'], ['notif', 'forum', 'Blast WA promo'], ['crm', 'contacts', 'CRM pelanggan'], ['pengguna', 'manage_accounts', 'Admin cabang']].map(x => '<a href="#/' + x[0] + '">' + I(x[1]) + x[2] + '</a>').join('') + '</div>' : '');
    m.querySelectorAll('[data-k]').forEach(k => k.onclick = () => { prodFilter.cab = branchOpts().some(b => b[0] === k.dataset.k) ? k.dataset.k : ''; prodFilter.status = k.dataset.k === 'tersedia' ? '' : prodFilter.status; A.go('produk'); });
    m.querySelectorAll('[data-go]').forEach(k => k.onclick = () => A.go(k.dataset.go));
    m.querySelector('[data-add]').onclick = ev => { ev.preventDefault(); A.go('produk'); setTimeout(() => productForm(), 50); };
    m.querySelector('[data-hari]').onclick = ev => { const b = ev.target.closest('[data-h]'); if (!b) return; statHari = +b.dataset.h; m.querySelectorAll('[data-h]').forEach(x => x.classList.toggle('on', x === b)); loadStats(m); };
    loadStats(m);
  };
  async function loadStats(m) {
    const key = 'a:stats:' + A.user.id + ':' + statHari, c = Store.get(key, null), box = () => m.querySelector('[data-stats]');
    if (c) drawStats(box(), c.data);
    if (c && Date.now() - c.t < 60000) return;
    const r = await A.api('stats', { hari: statHari });
    if (r.success && box()) { Store.set(key, { t: Date.now(), data: r.data }); drawStats(box(), r.data); }
    else if (!c && box()) box().innerHTML = '<div class="note red">' + I('error') + esc(r.message) + '</div>';
  }
  function drawStats(box, s) {
    if (!box) return;
    const t = s.total || {}, wa = s.waCabang, maxWa = wa ? Math.max(1, ...Object.values(wa)) : 1;
    const top = (arr, lbl) => '<div class="grow"><h4 style="font:600 13px var(--f-body);margin-bottom:8px">' + lbl + '</h4>' + (arr.length ? '<ol class="toplist">' + arr.map((x, i) => '<li><span class="n">' + (i + 1) + '</span><span class="grow ell">' + esc(x.nama) + '</span><b>' + x.jumlah + '×</b></li>').join('') + '</ol>' : '<p class="muted small">Belum ada data.</p>') + '</div>';
    box.innerHTML = '<div class="kpis"><div class="kpi dark"><span>' + I('chat') + 'Klik WhatsApp</span><b>' + (t.klik_wa || 0) + '</b><small>' + s.hari + ' hari terakhir</small></div><div class="kpi"><span>' + I('group') + 'Kunjungan</span><b>' + (t.kunjungan || 0) + '</b><small>sesi pengunjung</small></div>' +
      '<div class="kpi"><span>' + I('visibility') + 'Produk dilihat</span><b>' + (t.lihat_produk || 0) + '</b><small>buka detail</small></div><div class="kpi"><span>' + I('touch_app') + 'Buka katalog</span><b>' + (t.buka_katalog || 0) + '</b><small>rekening: ' + (t.buka_pembayaran || 0) + '</small></div></div>' +
      '<div class="two"><div class="panel"><h4 style="font:600 13px var(--f-body)">Klik WhatsApp per hari</h4>' + spark(s.harian || [], 'wa', '#1DA851') + '<div class="row small muted" style="justify-content:space-between"><span>' + esc((s.harian[0] || {}).tanggal || '') + '</span><span>' + esc((s.harian[s.harian.length - 1] || {}).tanggal || '') + '</span></div></div>' +
      (wa ? '<div class="panel"><h4 style="font:600 13px var(--f-body);margin-bottom:12px">Perbandingan klik WA per lokasi</h4><div class="bar-chart">' + Object.keys(wa).map((id, i) => '<div class="bar-row"><span class="ell">' + esc(cabNama(id)) + '</span><div class="bar"><i' + (i % 2 ? ' class="ink"' : '') + ' style="width:' + (wa[id] / maxWa * 100) + '%"></i></div><b>' + wa[id] + '</b></div>').join('') + '</div></div>' : '<div class="panel">' + top(s.topLihat || [], 'Produk paling sering dilihat') + '</div>') + '</div>' +
      '<div class="two">' + (wa ? '<div class="panel">' + top(s.topLihat || [], 'Produk paling sering dilihat') + '</div>' : '') + '<div class="panel">' + top(s.topTanya || [], 'Produk paling sering ditanyakan (klik WA)') + '</div></div>';
  }

  /* ======================= PRODUK ======================= */
  const prodFilter = { q: '', kat: '', cab: '', status: '' };
  const PROD_SPEC = () => [
    { k: 'nama', t: 'Nama ' + T('kata_produk'), req: 1, max: 120 },
    { k: 'merek', t: T('label_merek'), half: 1, hint: 'Logam mulia: Antam, UBS, Galeri 24, Lotus Archi… (jadi pilihan filter)' }, { k: 'kategori', t: 'Kategori', type: 'select', opts: A.kategori(), half: 1 },
    { k: 'tipe', t: 'Jenis produk', type: 'select', opts: [['jual', 'Dijual'], ['sewa', 'Disewakan (rental)']], half: 1 },
    { k: 'jenis_logam', t: 'Logam', type: 'select', opts: [['emas', 'Emas'], ['perak', 'Perak'], ['non', 'Bukan logam mulia']], half: 1 },
    { k: 'kadar', t: 'Kadar', type: 'select', opts: [['', '— tanpa kadar —']].concat(((B().emas || {}).kadar || []).map(k => [k.kode, k.kode + ' · ' + k.nama])), half: 1 },
    { k: 'berat', t: 'Berat (gram)', half: 1, ph: '2,5' },
    { k: 'ongkos', t: 'Ongkos pembuatan (opsional)', type: 'money', half: 1, hint: 'Ditambahkan ke harga otomatis' },
    { k: 'harga', t: 'Harga (Rp)', type: 'money', half: 1, ph: 'Kosongkan = ikut harga emas', hint: 'Kosong + kadar & berat diisi → otomatis' },
    { k: 'harga_coret', t: 'Harga coret (opsional)', type: 'money', half: 1 },
    { k: 'deposit', t: 'Deposit sewa', type: 'money', half: 1, ph: '0' }, { k: 'satuan_sewa', t: 'Tarif sewa per', type: 'select', opts: [['hari', 'Hari'], ['paket', 'Paket']], half: 1 },
    { sec: 'Lelang' },
    { k: 'lelang', t: 'Ikut Flash Sale', type: 'switch', hint: 'Produk tampil di halaman Flash Sale saat event dibuka (untuk Lelang Live, buat sesi di menu Lelang Live)' },
    { k: 'harga_lelang', t: 'Harga Flash Sale', type: 'money', half: 1 }, { k: 'lelang_kuota', t: 'Kuota (jumlah barang)', type: 'number', half: 1, ph: '1' },
    { sec: 'Detail' },
    { k: 'ram', t: T('label_ram'), half: 1 }, { k: 'memori', t: T('label_memori'), half: 1 },
    { k: 'warna', t: T('label_warna'), hint: 'Pisahkan dengan koma' },
    { k: 'kondisi', t: T('label_kondisi'), half: 1, hint: 'Perhiasan: label kecil di bawah foto (Best Seller, Baru, Promo). Logam mulia: kondisi untuk filter (Baru segel, Bekas)' }, { k: 'garansi', t: T('label_garansi'), half: 1 },
    { k: 'kelengkapan', t: T('label_kelengkapan'), type: 'textarea', rows: 2, hint: 'Pisahkan dengan koma. Logam mulia: isi pertama = sertifikat/kemasan, mis. Sertifikat CertiEye, Kemasan segel' },
    { k: 'cabang', t: 'Lokasi / cabang', type: 'select', opts: isSA() ? branchOpts().concat([['keduanya', T('label_semua_cabang')]]) : [[A.user.cabang, cabNama(A.user.cabang)]], ro: !isSA(), half: 1 },
    { k: 'status', t: 'Status stok', type: 'select', opts: [['Tersedia', T('label_tersedia')], ['Habis', T('label_habis')]], half: 1 },
    { k: 'deskripsi', t: 'Deskripsi', type: 'textarea', rows: 3 },
    { k: 'aktif', t: 'Tampilkan di katalog', type: 'switch' }
  ].filter(f => f.sec || (f.t !== '' && f.t !== undefined));
  VIEWS.produk = function (m) {
    m.innerHTML = head('Produk', '<button class="btn btn-amber btn-sm" data-add>' + I('add') + 'Tambah Produk</button>' + (isSA() ? '<a class="btn btn-ghost btn-sm" href="#/migrasi">' + I('upload_file') + 'Import CSV</a>' : '')) +
      '<div class="search" style="margin-top:0">' + I('search') + '<input type="search" placeholder="Cari nama, kategori…" value="' + esc(prodFilter.q) + '" data-q></div>' +
      '<div class="pills mt12" data-f="kat">' + [['', T('label_semua')]].concat(A.kategori().map(k => [k, k])).map(x => '<button class="pill" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
      '<div class="pills mt8" data-f="status">' + [['', 'Semua status'], ['Tersedia', 'Tersedia'], ['Habis', 'Habis'], ['sembunyi', 'Disembunyikan']].map(x => '<button class="pill" data-v="' + x[0] + '">' + x[1] + '</button>').join('') +
      (isSA() ? [['', 'Semua lokasi']].concat(branchOpts(), [['keduanya', T('label_semua_cabang')]]).map(x => '<button class="pill" data-c="' + x[0] + '">' + I('location_on') + x[1] + '</button>').join('') : '') + '</div>' +
      (!isSA() ? '<div class="note mt12">' + I('info') + '<div>Anda dapat mengelola produk cabang <b>' + cabNama(A.user.cabang) + '</b>. Produk "Keduanya" hanya bisa diubah superadmin.</div></div>' : '') +
      '<div class="list mt12" data-list></div>';
    const q = m.querySelector('[data-q]');
    q.addEventListener('input', A.debounce(() => { prodFilter.q = q.value; drawProducts(m); }, 200));
    m.querySelector('[data-f="kat"]').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { prodFilter.kat = b.dataset.v; drawProducts(m); } };
    m.querySelector('[data-f="status"]').onclick = e => { const b = e.target.closest('[data-v]'), c = e.target.closest('[data-c]'); if (b) prodFilter.status = b.dataset.v; if (c) prodFilter.cab = c.dataset.c; if (b || c) drawProducts(m); };
    m.querySelector('[data-add]').onclick = () => productForm();
    m.querySelector('[data-list]').addEventListener('click', e => {
      const t = e.target.closest('[data-act]'); if (!t) return;
      const p = (B().products || []).find(x => x.id === t.dataset.id); if (!p) return;
      const a = t.dataset.act;
      if (a === 'edit') productForm(p);
      if (a === 'dup') productForm(Object.assign({}, p, { id: '', nama: p.nama + ' (salin)' }));
      if (a === 'del') delProduct(p, m);
      if (a === 'eye') toggleProduct(p, 'aktif', !p.aktif, m);
    });
    m.querySelector('[data-list]').addEventListener('change', e => { const t = e.target.closest('[data-stok]'); if (!t) return; const p = (B().products || []).find(x => x.id === t.dataset.stok); toggleProduct(p, 'status', t.checked ? 'Tersedia' : 'Habis', m); });
    drawProducts(m);
  };
  const canEdit = p => isSA() || p.cabang === A.user.cabang;
  function drawProducts(m) {
    m.querySelectorAll('[data-f="kat"] .pill').forEach(b => b.classList.toggle('on', b.dataset.v === prodFilter.kat));
    m.querySelectorAll('[data-f="status"] [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === prodFilter.status));
    m.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on-ink', b.dataset.c === prodFilter.cab));
    const q = prodFilter.q.toLowerCase();
    const list = (B().products || []).filter(p => (!prodFilter.kat || p.kategori === prodFilter.kat) && (!prodFilter.cab || p.cabang === prodFilter.cab) &&
      (!prodFilter.status || (prodFilter.status === 'sembunyi' ? !p.aktif : p.status === prodFilter.status)) &&
      (!q || (p.nama + ' ' + (p.merek || '') + ' ' + (p.kategori || '') + ' ' + (p.ram || '') + ' ' + (p.memori || '')).toLowerCase().indexOf(q) > -1));
    const box = m.querySelector('[data-list]');
    box.innerHTML = list.length ? list.map(p => '<div class="li' + (p.aktif ? '' : ' off') + '"><div class="th" style="background-image:url(\'' + esc(img((p.foto || [])[0], 200)) + '\')"></div>' +
      '<div class="grow"><b class="ell">' + esc(p.nama) + '</b><div class="meta"><span style="font-weight:700;color:var(--amber-ink)">' + rp(p.harga_tampil != null ? p.harga_tampil : p.harga) + (p.tipe === 'sewa' ? '/' + (p.satuan_sewa === 'paket' ? 'paket' : 'hari') : '') + '</span>' + (p.harga_auto ? '<span class="chip chip-ok" title="Mengikuti harga emas">' + I('trending_up') + 'Auto</span>' : '') + (p.kadar ? '<span class="chip">' + esc(p.kadar) + (Number(p.berat) ? ' · ' + String(p.berat).replace('.', ',') + 'gr' : '') + '</span>' : '') + (p.lelang ? '<span class="chip chip-amber">' + I('bolt') + 'Flash Sale</span>' : '') + (p.tipe === 'sewa' ? '<span class="chip chip-info">Sewa</span>' : '') + '<span class="chip">' + esc(p.kategori) + '</span><span class="chip">' + I('location_on') + cabNama(p.cabang) + '</span>' + (p.aktif ? '' : '<span class="chip chip-no">Disembunyikan</span>') + '</div></div>' +
      '<div class="acts">' + (canEdit(p) ? '<label class="switch" title="Tersedia / Habis"><input type="checkbox" data-stok="' + esc(p.id) + '"' + (p.status === 'Tersedia' ? ' checked' : '') + ' aria-label="Stok tersedia"><i></i></label>' +
        '<button class="icon-btn" data-act="eye" data-id="' + esc(p.id) + '" title="' + (p.aktif ? 'Sembunyikan' : 'Tampilkan') + '">' + I(p.aktif ? 'visibility' : 'visibility_off') + '</button><button class="icon-btn" data-act="edit" data-id="' + esc(p.id) + '" title="Ubah">' + I('edit') + '</button>' +
        '<button class="icon-btn" data-act="dup" data-id="' + esc(p.id) + '" title="Duplikat">' + I('content_copy') + '</button><button class="icon-btn" data-act="del" data-id="' + esc(p.id) + '" title="Hapus" style="color:var(--danger)">' + I('delete') + '</button>'
        : '<span class="chip ' + (p.status === 'Habis' ? 'chip-no' : 'chip-ok') + '">' + esc(p.status) + '</span><span class="chip">' + I('lock') + 'Superadmin</span>') + '</div></div>').join('')
      : '<div class="empty">' + I('inventory_2') + '<p>Tidak ada produk.</p></div>';
    box.insertAdjacentHTML('beforeend', '<p class="muted small center">' + list.length + ' dari ' + (B().products || []).length + ' produk</p>');
  }
  async function toggleProduct(p, field, value, m) {
    const prev = p[field]; p[field] = value; drawProducts(m);                // instan
    const r = await A.api('toggleProduct', { id: p.id, field, value });
    if (!r.success) { p[field] = prev; drawProducts(m); A.toast(r.message, 'err'); return; }
    setBoot(A.admin); refreshPublic();
    A.toast(field === 'status' ? p.nama + ': ' + value : (value ? 'Ditampilkan di katalog' : 'Disembunyikan dari katalog'));
  }
  async function delProduct(p, m) {
    if (!await A.confirm('Hapus "' + p.nama + '"? Foto di Drive ikut dipindah ke sampah.', 'Hapus', true)) return;
    const r = await call('deleteProduct', { id: p.id });
    if (r.success) { A.admin.products = A.admin.products.filter(x => x.id !== p.id); setBoot(A.admin); drawProducts(m); refreshPublic(); }
  }
  /* ---- watermark per produk (dipakai saat foto ditambahkan) ---- */
  const POS_LBL = { tl: 'Kiri atas', tc: 'Tengah atas', tr: 'Kanan atas', ml: 'Kiri tengah', mc: 'Tengah', mr: 'Kanan tengah', bl: 'Kiri bawah', bc: 'Tengah bawah', br: 'Kanan bawah' };
  const wmParse = p => { try { return JSON.parse(p.wm || 'null') || {}; } catch (e) { return {}; } };
  function wmRow(p) {
    if (!window.WM) return '';
    const w = wmParse(p), g = WM.profil(p.cabang), mode = w.mode || (g.aktif ? 'ikut' : 'mati');
    return '<div class="wm-row"><span class="wm-ic">' + I('branding_watermark') + '</span><select name="wm_mode" aria-label="Watermark foto">' +
      [['ikut', 'Watermark: ikut pengaturan brand' + (g.aktif ? '' : ' (nonaktif)')], ['mati', 'Tanpa watermark (foto sudah ada watermark)'], ['khusus', 'Watermark khusus produk ini']].map(x => '<option value="' + x[0] + '"' + (x[0] === mode ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select>' +
      '<div class="wm-k" data-wmk><select name="wm_pos" aria-label="Posisi">' + WM.POS.map(k => '<option value="' + k + '"' + (k === (w.pos || g.pos) ? ' selected' : '') + '>' + POS_LBL[k] + '</option>').join('') + '</select><label>Ukuran <input type="number" name="wm_ukuran" min="5" max="100" value="' + (w.ukuran || g.ukuran) + '">%</label></div></div>';
  }
  const wmNilai = f => { const m = f.querySelector('[name="wm_mode"]'); return m ? { wm_mode: m.value, wm_pos: f.querySelector('[name="wm_pos"]').value, wm_ukuran: f.querySelector('[name="wm_ukuran"]').value } : {}; };
  const wmProduk = f => { if (!window.WM) return null; const v = wmNilai(f), cab = (f.querySelector('[name="cabang"]') || {}).value || A.user.cabang; return WM.untukProduk(cab, { mode: v.wm_mode, pos: v.wm_pos, ukuran: v.wm_ukuran }); };
  function productForm(p) {
    p = p || { tipe: 'jual', jenis_logam: 'emas', kadar: '', kategori: A.kategori()[0] || '', status: 'Tersedia', aktif: true, cabang: isSA() ? ((A.branches()[0] || {}).id || 'keduanya') : A.user.cabang, foto: [] };
    const spec = PROD_SPEC(); let foto = (p.foto || []).slice();
    const o = A.sheet('<form class="f" novalidate>' + '<div class="fld"><span>Foto produk (maks. 5 — foto pertama jadi sampul)</span>' + wmRow(p) + '<div class="photos" data-photos></div><div class="hint">Gambar otomatis dikompres' + (window.WM ? ' & diberi watermark sesuai pilihan di atas' : '') + ' sebelum diunggah ke Google Drive.</div></div>' + form(spec, p) +
      '<div class="row mt8"><button type="button" class="btn btn-ghost" data-x>Batal</button><button class="btn btn-ink grow" data-save>' + I('save') + 'Simpan Produk</button></div></form>', { title: p.id ? 'Ubah Produk' : 'Tambah Produk', lg: true });
    const f = o.querySelector('form'), ph = o.querySelector('[data-photos]');
    const drawPh = () => {
      ph.innerHTML = foto.map((u, i) => '<div class="ph"' + (u === '…' ? ' data-loading' : '') + '>' + (u === '…' ? '' : '<img src="' + esc(img(u, 200)) + '" alt="">') + (i === 0 ? '<span class="chip chip-amber first">Sampul</span>' : '') +
        '<div class="tools"><button type="button" data-l="' + i + '" aria-label="Geser kiri">' + I('chevron_left') + '</button><button type="button" data-d="' + i + '" aria-label="Hapus foto">' + I('delete') + '</button><button type="button" data-r="' + i + '" aria-label="Geser kanan">' + I('chevron_right') + '</button></div></div>').join('') +
        (foto.length < 5 ? '<label class="ph-add">' + I('add_a_photo') + 'Tambah<input type="file" accept="image/*" multiple hidden data-add></label>' : '');
      ph.querySelectorAll('[data-loading]').forEach(x => x.classList.add('loading'));
      const add = ph.querySelector('[data-add]');
      if (add) add.onchange = async () => {
        const files = Array.from(add.files).slice(0, 5 - foto.length);
        const slots = files.map(() => { foto.push('…'); return foto.length - 1; }); drawPh();
        const wmP = wmProduk(f);
        await Promise.all(files.map(async (file, k) => { const r = await uploadFile(file, 'Produk', wmP); foto[slots[k]] = r ? r.url : null; }));
        foto = foto.filter(Boolean); drawPh();
      };
    };
    ph.onclick = e => {
      const l = e.target.closest('[data-l]'), r = e.target.closest('[data-r]'), d = e.target.closest('[data-d]');
      if (l && +l.dataset.l > 0) { const i = +l.dataset.l; [foto[i - 1], foto[i]] = [foto[i], foto[i - 1]]; }
      if (r && +r.dataset.r < foto.length - 1) { const i = +r.dataset.r; [foto[i + 1], foto[i]] = [foto[i], foto[i + 1]]; }
      if (d) foto.splice(+d.dataset.d, 1);
      if (l || r || d) drawPh();
    };
    drawPh();
    /* harga otomatis: tampilkan perhitungan langsung & sembunyikan isian yang tidak relevan */
    const fv = n => f.querySelector('[name="' + n + '"]'), fbox = n => (fv(n) || {}).closest ? fv(n).closest('.fld') : null;
    const pv = document.createElement('div'); pv.className = 'note amber'; pv.dataset.pvh = '';
    const hBox = fbox('harga'); if (hBox) hBox.closest('.f2').after(pv);
    const sync = () => {
      const tipe = fv('tipe').value, logam = fv('jenis_logam').value, sewa = tipe === 'sewa';
      ['deposit', 'satuan_sewa'].forEach(n => { const b = fbox(n); if (b) b.hidden = !sewa; });
      ['kadar', 'berat', 'ongkos'].forEach(n => { const b = fbox(n); if (b) b.hidden = logam === 'non' && !fv(n).value; });
      const k = ((B().emas || {}).kadar || []).find(x => x.kode === fv('kadar').value), br = Number(String(fv('berat').value).replace(',', '.')) || 0, ong = Number(String(fv('ongkos').value).replace(/[^\d]/g, '')) || 0, manual = Number(String(fv('harga').value).replace(/[^\d]/g, '')) || 0;
      if (sewa) { pv.hidden = false; pv.innerHTML = I('event_available') + '<div>Harga = tarif sewa per ' + (fv('satuan_sewa').value === 'paket' ? 'paket' : 'hari') + '. Member wajib unggah KTP sebelum menyewa.</div>'; return; }
      if (!manual && k && br) { pv.hidden = false; pv.innerHTML = I('trending_up') + '<div><b>Harga otomatis: ' + rp(Math.round((k.jual * br + ong) / 1000) * 1000) + '</b><br><span class="small">' + String(br).replace('.', ',') + ' gr × ' + rp(k.jual) + ' (' + esc(k.kode) + ')' + (ong ? ' + ongkos ' + rp(ong) : '') + ' — ikut berubah saat harga emas berubah.</span></div>'; }
      else if (manual) { pv.hidden = false; pv.innerHTML = I('lock') + '<div>Harga tetap <b>' + rp(manual) + '</b> (tidak ikut harga emas). Kosongkan harga untuk otomatis.</div>'; }
      else { pv.hidden = false; pv.innerHTML = I('info') + '<div>Isi <b>harga</b>, atau pilih <b>kadar + berat</b> agar harga dihitung otomatis dari harga emas hari ini.</div>'; }
      ['harga_lelang', 'lelang_kuota'].forEach(n => { const b = fbox(n); if (b) b.hidden = !f.querySelector('[name="lelang"]').checked; });
    };
    f.addEventListener('input', sync); f.addEventListener('change', sync); sync();
    const wmSync = () => { const k = f.querySelector('[data-wmk]'); if (k) k.hidden = f.querySelector('[name="wm_mode"]').value !== 'khusus'; };
    f.querySelector('[name="wm_mode"]').addEventListener('change', wmSync); wmSync();
    f.onsubmit = async e => {
      e.preventDefault();
      if (foto.indexOf('…') > -1) return A.toast('Tunggu unggahan foto selesai', 'info');
      const d = Object.assign(read(f, spec), { id: p.id || '', foto }, wmNilai(f));
      if (!d.nama) return A.toast('Nama produk wajib diisi', 'err');
      d.berat = String(d.berat || '').replace(',', '.');
      if (!Number(d.harga) && !(d.tipe !== 'sewa' && d.kadar && Number(d.berat) > 0)) return A.toast(d.tipe === 'sewa' ? 'Tarif sewa wajib diisi' : 'Isi harga, atau pilih kadar + berat untuk harga otomatis', 'err');
      if (d.lelang && !Number(d.harga_lelang)) return A.toast('Isi harga Flash Sale', 'err');
      const r = await call('saveProduct', d, f.querySelector('[data-save]'));
      if (!r.success) return;
      const list = A.admin.products, i = list.findIndex(x => x.id === r.data.id);
      if (i > -1) list[i] = r.data; else list.unshift(r.data);
      setBoot(A.admin); o.close(); if (view === 'produk') drawProducts(el.querySelector('[data-main]')); refreshPublic();
    };
  }

  /* ======================= GALERI PESANAN (Custom) & PRE-ORDER ======================= */
  let galJ = 'custom', galK = '', galSel = new Set();
  const galKats = () => { const a = String(T('galeri_kategori') || '').split(',').map(x => x.trim()).filter(Boolean); A.kategori().forEach(k => { if (a.indexOf(k) < 0 && k !== 'Sewa Pengantin') a.push(k); }); return a; };
  const GAL_SPEC = () => [
    { k: 'galeri_layout_hp', t: 'Tampilan awal di HP', type: 'select', opts: [['grid', 'Grid (kotak rata)'], ['mosaik', 'Mosaik (besar-kecil)'], ['masonry', 'Masonry (tinggi bervariasi)'], ['besar', 'Besar (satu per baris)'], ['rapat', 'Rapat (banyak foto)']], half: 1 },
    { k: 'galeri_layout_pc', t: 'Tampilan awal di desktop', type: 'select', opts: [['grid', 'Grid'], ['mosaik', 'Mosaik'], ['masonry', 'Masonry'], ['besar', 'Besar'], ['rapat', 'Rapat']], half: 1 },
    { k: 'galeri_jarak', t: 'Jarak antar foto', type: 'select', opts: [['rapat', 'Rapat'], ['normal', 'Normal'], ['lega', 'Lega']], half: 1 },
    { k: 'galeri_sudut', t: 'Sudut foto', type: 'select', opts: [['kotak', 'Kotak'], ['bulat', 'Membulat'], ['lingkar', 'Sangat bulat']], half: 1 },
    { k: 'galeri_label', t: 'Tampilkan label kategori di foto', type: 'switch', yaTidak: 1 },
    { k: 'galeri_kategori', t: 'Urutan kategori galeri', type: 'textarea', rows: 2, hint: 'Pisahkan koma. Kategori baru otomatis muncul saat dipakai.' },
    { sec: 'Teks halaman' }, { k: 'galeri_custom_judul', t: 'Judul Galeri Custom', half: 1 }, { k: 'galeri_po_judul', t: 'Judul Galeri PO', half: 1 },
    { k: 'galeri_custom_sub', t: 'Keterangan Galeri Custom', type: 'textarea', rows: 2 }, { k: 'galeri_po_sub', t: 'Keterangan Galeri PO', type: 'textarea', rows: 2 },
    { k: 'teks_pesan_galeri', t: 'Pesan WhatsApp saat pelanggan bertanya', type: 'textarea', rows: 4, hint: 'Variabel: {toko} {jenis} {kategori} {foto} (link foto) {link} (link galeri)' }];
  const LAY_ALL = [['grid', 'Grid', 'grid_view'], ['mosaik', 'Mosaik', 'auto_awesome_mosaic'], ['masonry', 'Masonry', 'view_quilt'], ['besar', 'Besar', 'view_day'], ['rapat', 'Rapat', 'apps']];
  VIEWS.galeri = function (m) {
    let list = Store.get('a:galeri', null);
    m.innerHTML = head('Galeri Pesanan & PO', '<a class="btn btn-ghost btn-sm" href="' + SITUS() + '#/galeri/' + galJ + '" target="_blank">' + I('open_in_new') + 'Lihat galeri</a>') +
      '<div class="gal-tabs"><div class="pills" data-gj>' + A.galeriDaftar(true).map(x => '<button class="pill' + (x.id === galJ ? ' on' : '') + (x.tampil === false ? ' off' : '') + '" data-v="' + esc(x.id) + '">' + I(x.icon || 'photo_library') + esc(x.nama) + ' <span class="cnt" data-c="' + esc(x.id) + '"></span></button>').join('') + '</div>' +
      (isSA() ? '<button class="btn btn-ghost btn-sm" data-gman>' + I('tune') + 'Kelola galeri</button>' : '') + '</div>' +
      '<div class="panel mt12 gup"><div class="panel-h"><h3>' + I('add_photo_alternate') + 'Unggah banyak foto</h3></div>' +
      '<div class="f2"><div class="fld"><label>Kategori</label><input name="gkat" list="gkats" placeholder="mis. Cincin" value="' + esc(Store.get('gal_lastkat', galKats()[0] || '')) + '"><datalist id="gkats">' + galKats().map(k => '<option value="' + esc(k) + '">').join('') + '</datalist></div>' +
      '<div class="fld"><label>Kata kunci (opsional)</label><input name="gtag" placeholder="mis. nama, inisial, couple"></div></div>' +
      (window.WM ? '<label class="row wm-sw"><span class="switch"><input type="checkbox" data-gwm' + (Store.get('gal_wm', WM.profil(A.user.cabang).aktif ? 'ya' : 'tidak') === 'ya' ? ' checked' : '') + '><i></i></span><span>Beri watermark otomatis <small class="muted">— matikan bila foto sudah ber-watermark</small></span></label>' : '') +
      '<label class="drop" data-drop><input type="file" accept="image/*" multiple hidden data-gfile>' + I('cloud_upload') + '<b>Pilih / seret foto ke sini</b><small>Bisa pilih puluhan foto sekaligus · tanpa judul & harga · dikompres otomatis</small></label>' +
      '<div class="gq" data-gq></div></div>' +
      '<div class="panel"><div class="panel-h"><h3 data-gt>Foto</h3><div class="row" style="gap:6px"><button class="btn btn-ghost btn-sm" data-selall>' + I('done_all') + 'Pilih semua</button></div></div>' +
      '<div class="pills" data-gk></div><div class="ag-grid mt12" data-gg><div class="skel" style="height:160px;grid-column:1/-1"></div></div></div>' +
      '<div class="ag-bar" data-bar hidden><b data-bn></b><button class="btn btn-ghost btn-sm" data-act="kat">' + I('label') + 'Kategori</button><button class="btn btn-ghost btn-sm" data-act="pindah">' + I('swap_horiz') + 'Pindah</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="sembunyi">' + I('visibility_off') + 'Sembunyi/Tampil</button><button class="btn btn-ghost btn-sm" data-act="atas">' + I('vertical_align_top') + 'Ke atas</button><button class="btn btn-ghost btn-sm danger" data-act="hapus">' + I('delete') + 'Hapus</button><button class="icon-btn" data-act="batal" aria-label="Batal pilih">' + I('close') + '</button></div>' +
      (isSA() ? '<div class="panel"><div class="panel-h"><h3>' + I('dashboard_customize') + 'Tampilan Galeri (Display & Layout)</h3></div><form class="f" data-gs>' +
        '<div class="fld"><span>Pilihan tampilan yang boleh dipakai pengunjung</span><div class="lay-pick">' + LAY_ALL.map(l => '<label><input type="checkbox" value="' + l[0] + '"' + (String(T('galeri_layouts')).split(',').indexOf(l[0]) > -1 ? ' checked' : '') + '><span>' + I(l[2]) + l[1] + '</span></label>').join('') + '</div><div class="hint">Pengunjung bisa mengganti tampilan dengan tombol di kanan kotak pencarian. Hanya 1 dipilih = tombol disembunyikan.</div></div>' +
        form(GAL_SPEC(), vals()) + '<button class="btn btn-ink btn-block" data-go>' + I('save') + 'Simpan Tampilan Galeri</button></form></div>' : '');
    const q = x => m.querySelector(x);
    const counts = () => { if (!list) return; A.galeriDaftar(true).map(g => g.id).forEach(j => { const e = q('[data-c="' + j + '"]'); if (e) e.textContent = list.filter(g => g.jenis === j).length; }); };
    const draw = () => {
      if (!list) return; counts();
      const L = list.filter(g => g.jenis === galJ), cats = {}; L.forEach(g => cats[g.kategori] = (cats[g.kategori] || 0) + 1);
      q('[data-gk]').innerHTML = '<button class="pill' + (galK ? '' : ' on') + '" data-k="">Semua <span class="cnt">' + L.length + '</span></button>' + Object.keys(cats).map(c => '<button class="pill' + (c === galK ? ' on' : '') + '" data-k="' + esc(c) + '">' + esc(c) + ' <span class="cnt">' + cats[c] + '</span></button>').join('');
      const V = L.filter(g => !galK || g.kategori === galK);
      q('[data-gt]').textContent = 'Foto ' + ((A.galeriDaftar(true).find(g => g.id === galJ) || {}).nama || galJ) + ' (' + V.length + ')';
      q('[data-gg]').innerHTML = V.length ? V.map(g => '<button class="ag' + (galSel.has(g.id) ? ' sel' : '') + (g.aktif === false ? ' off' : '') + '" data-id="' + esc(g.id) + '"><img src="' + esc(img(g.foto_url, 260)) + '" alt="" loading="lazy"><span class="ag-k">' + esc(g.kategori) + '</span>' + (g.aktif === false ? '<span class="ag-h">' + I('visibility_off') + '</span>' : '') + '<span class="ag-c">' + I('check') + '</span></button>').join('')
        : '<div class="empty" style="grid-column:1/-1">' + I('photo_library') + '<p>Belum ada foto. Unggah foto di atas.</p></div>';
      const bar = q('[data-bar]'); bar.hidden = !galSel.size; q('[data-bn]').textContent = galSel.size + ' dipilih';
    };
    const load = () => A.api('galeri.list').then(r => { if (r.success) { list = r.data; Store.set('a:galeri', list); galSel.forEach(id => { if (!list.some(g => g.id === id)) galSel.delete(id); }); draw(); } else if (!list) q('[data-gg]').innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; });
    draw(); load();
    q('[data-gj]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; galJ = b.dataset.v; galK = ''; galSel.clear(); m.querySelectorAll('[data-gj] button').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    if (q('[data-gman]')) q('[data-gman]').onclick = () => kelolaGaleri(list, () => VIEWS.galeri(m));
    if (!A.galeriDaftar(true).some(g => g.id === galJ)) { galJ = (A.galeriDaftar(true)[0] || {}).id || 'custom'; }
    q('[data-gk]').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; galK = b.dataset.k; draw(); };
    q('[data-gg]').onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; galSel.has(b.dataset.id) ? galSel.delete(b.dataset.id) : galSel.add(b.dataset.id); draw(); };
    q('[data-selall]').onclick = () => { const V = (list || []).filter(g => g.jenis === galJ && (!galK || g.kategori === galK)); const all = V.every(g => galSel.has(g.id)); V.forEach(g => all ? galSel.delete(g.id) : galSel.add(g.id)); draw(); };
    /* unggah banyak: 3 sekaligus, progres per foto */
    const qbox = q('[data-gq]');
    const upload = async files => {
      files = [...files].filter(f => /^image\//.test(f.type)); if (!files.length) return;
      const kat = q('[name="gkat"]').value.trim() || 'Lainnya', tag = q('[name="gtag"]').value.trim(), jenis = galJ;
      Store.set('gal_lastkat', kat);
      const wmOn = q('[data-gwm]') && q('[data-gwm]').checked, wmG = wmOn && window.WM ? Object.assign(WM.profil(isSA() ? '' : A.user.cabang), { aktif: true }) : null;
      if (q('[data-gwm]')) Store.set('gal_wm', wmOn ? 'ya' : 'tidak');
      const jobs = files.map((f, i) => { const u = URL.createObjectURL(f), el = document.createElement('div'); el.className = 'gq-it'; el.innerHTML = '<img src="' + u + '" alt=""><i></i>'; qbox.appendChild(el); return { f, el }; });
      let ok = 0, gagal = 0, idx = 0;
      const worker = async () => { while (idx < jobs.length) { const j = jobs[idx++]; j.el.classList.add('up');
        try { const c = await compress(j.f, 1400, false, wmG); const r = await A.api('galeri.unggah', { jenis, kategori: kat, tag, base64: c.b64, mime: c.mime }, { timeout: 120000 });
          if (!r.success) throw new Error(r.message); ok++; j.el.className = 'gq-it done'; (list = list || []).unshift(r.data); }
        catch (er) { gagal++; j.el.className = 'gq-it err'; j.el.title = er.message || 'Gagal'; } } };
      await Promise.all([worker(), worker(), worker()]);
      Store.set('a:galeri', list); draw(); refreshPublic();
      A.toast(ok + ' foto masuk Galeri ' + ((A.galeriDaftar(true).find(g => g.id === jenis) || {}).nama || jenis) + ' · ' + kat + (gagal ? ' · ' + gagal + ' gagal' : ''), gagal ? 'err' : 'ok');
      if (A.sound) A.sound('ok');
      setTimeout(() => { qbox.querySelectorAll('.done').forEach(x => x.remove()); }, 2500);
    };
    q('[data-gfile]').onchange = e => { upload(e.target.files); e.target.value = ''; };
    const dz = q('[data-drop]');
    ['dragenter', 'dragover'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.remove('over'); }));
    dz.addEventListener('drop', e => upload(e.dataTransfer.files));
    /* aksi massal */
    q('[data-bar]').onclick = async e => {
      const b = e.target.closest('[data-act]'); if (!b) return; const ids = [...galSel], a = b.dataset.act;
      if (a === 'batal') { galSel.clear(); return draw(); }
      let d = null;
      if (a === 'kat') { const o = A.sheet('<form class="f"><div class="fld"><label>Kategori baru untuk ' + ids.length + ' foto</label><input name="k" list="gkats2" required><datalist id="gkats2">' + galKats().map(k => '<option value="' + esc(k) + '">').join('') + '</datalist></div><div class="fld"><label>Kata kunci (kosongkan bila tidak diubah)</label><input name="t"></div><button class="btn btn-ink btn-block">' + I('save') + 'Simpan</button></form>', { title: 'Ubah Kategori' });
        o.querySelector('form').onsubmit = async ev => { ev.preventDefault(); const f = ev.target, x = { ids, kategori: f.k.value.trim() }; if (f.t.value.trim()) x.tag = f.t.value.trim(); const r = await call('galeri.ubah', x, f.querySelector('button')); if (r.success) { o.close(); galSel.clear(); load(); refreshPublic(); } }; return; }
      if (a === 'pindah') { const tuj = A.galeriDaftar(true).filter(g => g.id !== galJ); const o = A.sheet('<div class="list">' + tuj.map(g => '<button class="li" data-to="' + esc(g.id) + '" style="width:100%;text-align:left"><span class="avatar-i">' + I(g.icon || 'photo_library') + '</span><div class="grow"><b>' + esc(g.judul || g.nama) + '</b></div>' + I('chevron_right') + '</button>').join('') + '</div>', { title: 'Pindahkan ' + ids.length + ' foto ke…' });
        o.querySelector('.list').onclick = async ev => { const t = ev.target.closest('[data-to]'); if (!t) return; const rr = await call('galeri.ubah', { ids, jenis: t.dataset.to }, t); if (rr.success) { o.close(); galSel.clear(); load(); refreshPublic(); } }; return; }
      if (a === 'sembunyi') { const sel = list.filter(g => galSel.has(g.id)); d = { ids, aktif: sel.some(g => g.aktif === false) }; }
      if (a === 'atas') d = { ids, keAtas: true };
      if (a === 'hapus') { if (!await A.confirm('Hapus ' + ids.length + ' foto dari galeri? Foto juga dibuang dari Drive.', 'Hapus', true)) return; const r = await call('galeri.hapus', { ids }, b); if (r.success) { galSel.clear(); list = list.filter(g => ids.indexOf(g.id) < 0); draw(); refreshPublic(); } return; }
      const r = await call('galeri.ubah', d, b); if (r.success) { galSel.clear(); load(); refreshPublic(); }
    };
    const gs = q('[data-gs]');
    if (gs) gs.onsubmit = async e => { e.preventDefault(); const d = read(gs, GAL_SPEC()); const lays = [...gs.querySelectorAll('.lay-pick input:checked')].map(x => x.value); if (!lays.length) return A.toast('Pilih minimal satu tampilan', 'err'); d.galeri_layouts = lays.join(',');
      if (lays.indexOf(d.galeri_layout_hp) < 0) d.galeri_layout_hp = lays[0]; if (lays.indexOf(d.galeri_layout_pc) < 0) d.galeri_layout_pc = lays[0];
      const r = await saveSet(d, gs.querySelector('[data-go]')); if (r.success) A.toast('Tampilan galeri disimpan'); };
  };

  /* ---- kelola daftar galeri: tambah galeri baru, ubah nama/ikon, urutkan, sembunyikan, hapus ---- */
  function kelolaGaleri(foto, done) {
    let list = A.galeriDaftar(true).map(x => Object.assign({}, x));
    const o = A.sheet('<div class="note">' + I('info') + '<div>Tiap galeri punya halaman sendiri <span class="mono">#/galeri/&lt;kode&gt;</span>, bisa dipasang di Menu, Navigasi bawah, atau Menu Kategori.</div></div><div class="list mt12" data-gl></div>' +
      '<div class="row mt12 wrap"><button class="btn btn-ghost" data-add>' + I('add') + 'Galeri baru</button><button class="btn btn-ink grow" data-save>' + I('save') + 'Simpan</button></div>', { title: 'Kelola Galeri', lg: true });
    const gl = o.querySelector('[data-gl]'), n = id => (foto || []).filter(g => g.jenis === id).length;
    const draw = () => { gl.innerHTML = list.map((g, i) => '<div class="li menu-row' + (g.tampil === false ? ' off' : '') + '"><span class="avatar-i">' + I(g.icon || 'photo_library') + '</span><div class="grow"><b class="ell">' + esc(g.judul || g.nama) + '</b><div class="meta"><span class="mono">#/galeri/' + esc(g.id) + '</span><span>' + n(g.id) + ' foto</span></div></div>' +
      '<div class="acts"><button class="icon-btn" data-u="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naik">' + I('arrow_upward') + '</button><label class="switch"><input type="checkbox" data-t="' + i + '"' + (g.tampil !== false ? ' checked' : '') + ' aria-label="Tampilkan"><i></i></label><button class="icon-btn" data-e="' + i + '" aria-label="Ubah">' + I('edit') + '</button><button class="icon-btn danger" data-d="' + i + '" aria-label="Hapus">' + I('delete') + '</button></div></div>').join(''); };
    const edit = (g, baru, cb) => {
      const e2 = A.sheet('<form class="f" novalidate><div class="f2"><div class="fld"><label>Nama singkat (tab & tombol)</label><input name="nama" value="' + esc(g.nama || '') + '" required maxlength="24"></div><div class="fld"><label>Kode halaman</label><input name="id" value="' + esc(g.id || '') + '"' + (baru ? '' : ' disabled') + ' placeholder="mis. emas-muda" pattern="[a-z0-9-]{2,24}"></div></div>' +
        '<div class="fld"><label>Judul halaman</label><input name="judul" value="' + esc(g.judul || '') + '"></div><div class="fld"><label>Keterangan</label><textarea name="sub" rows="2">' + esc(g.sub || '') + '</textarea></div>' +
        '<div class="fld"><span>Ikon</span><input type="hidden" name="icon" value="' + esc(g.icon || 'photo_library') + '"><button type="button" class="btn btn-ghost btn-sm" data-iconf="icon">' + I(g.icon || 'photo_library') + '<span>Ganti ikon</span></button></div>' +
        '<button class="btn btn-ink btn-block">' + I('check') + 'Terapkan</button></form>', { title: baru ? 'Galeri Baru' : 'Ubah Galeri' });
      const f = e2.querySelector('form'); bindIconFields(f);
      f.nama.addEventListener('input', () => { if (baru && !f.id.dataset.ubah) f.id.value = f.nama.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24); });
      f.id.addEventListener('input', () => { f.id.dataset.ubah = 1; });
      f.onsubmit = ev => { ev.preventDefault(); const id = baru ? f.id.value.trim() : g.id;
        if (!f.nama.value.trim()) return A.toast('Isi nama galeri', 'err');
        if (!/^[a-z0-9-]{2,24}$/.test(id)) return A.toast('Kode halaman: huruf kecil, angka, tanda minus (2–24)', 'err');
        if (baru && list.some(x => x.id === id)) return A.toast('Kode sudah dipakai galeri lain', 'err');
        Object.assign(g, { id, nama: f.nama.value.trim(), judul: f.judul.value.trim() || 'Galeri ' + f.nama.value.trim(), sub: f.sub.value.trim(), icon: f.icon.value || 'photo_library', tampil: g.tampil !== false });
        e2.close(); cb && cb(g); draw(); };
    };
    gl.onclick = async e => { const u = e.target.closest('[data-u]'), ed = e.target.closest('[data-e]'), d = e.target.closest('[data-d]');
      if (u) { const i = +u.dataset.u; [list[i - 1], list[i]] = [list[i], list[i - 1]]; draw(); }
      if (ed) edit(list[+ed.dataset.e], false);
      if (d) { const g = list[+d.dataset.d]; if (n(g.id)) return A.toast('Galeri masih berisi ' + n(g.id) + ' foto. Pindahkan/hapus fotonya dulu, atau matikan saja.', 'err'); if (list.length < 2) return; if (await A.confirm('Hapus galeri "' + g.nama + '"?', 'Hapus', true)) { list.splice(+d.dataset.d, 1); draw(); } } };
    gl.onchange = e => { const t = e.target.closest('[data-t]'); if (t) { list[+t.dataset.t].tampil = t.checked; draw(); } };
    o.querySelector('[data-add]').onclick = () => edit({ icon: 'photo_library', tampil: true }, true, g => list.push(g));
    o.querySelector('[data-save]').onclick = async e => { const r = await saveSet({ galeri_daftar: JSON.stringify(list) }, e.currentTarget); if (r.success) { A.toast('Daftar galeri disimpan'); o.close(); done && done(); } };
    draw();
  }

  /* ======================= WATERMARK FOTO — Advanced Dynamic Watermark Manager ======================= */
  let wmTab = 'global', wmDev = 'mobile', wmSample = '';
  VIEWS.watermark = function (m) {
    if (!window.WM) { m.innerHTML = head('Watermark Foto') + '<div class="note red">Modul watermark tidak termuat.</div>'; return; }
    const W = WM.semua(), sa = isSA(), brands = A.branches();
    if (!sa) wmTab = A.user.cabang;
    const prof = () => wmTab === 'global' ? W.global : (W.brand[wmTab] = Object.assign({ khusus: false }, W.global, W.brand[wmTab] || {}));
    const samples = [].concat(...(A.admin.products || []).map(p => (p.foto || []).slice(0, 1))).filter(Boolean).slice(0, 12);
    if (!wmSample) wmSample = samples[0] || 'assets/contoh/cincin-polos.jpg';
    m.innerHTML = head('Watermark Foto') +
      '<div class="note">' + I('branding_watermark') + '<div>Watermark <b>dibakar permanen</b> ke foto saat diunggah (produk & galeri), jadi tetap terlihat saat diunduh atau dibagikan ke WhatsApp. Foto yang sudah ada tidak berubah. Saat menambah produk/foto galeri Anda tetap bisa memilih <b>tanpa watermark</b>.</div></div>' +
      (sa ? '<div class="pills mt12" data-wt>' + [['global', 'Global (semua)']].concat(brands.map(b => [b.id, b.nama])).map(x => '<button class="pill' + (x[0] === wmTab ? ' on' : '') + '" data-v="' + esc(x[0]) + '">' + (x[0] === 'global' ? I('public') : I('storefront')) + esc(x[1]) + '</button>').join('') + '</div>' : '') +
      '<div class="wm-wrap mt12"><div class="panel wm-prev"><div class="panel-h"><h3>' + I('visibility') + 'Pratinjau langsung</h3><div class="seg sm" data-dev><button data-v="mobile"' + (wmDev === 'mobile' ? ' class="on"' : '') + '>' + I('smartphone') + 'Mobile</button><button data-v="desktop"' + (wmDev === 'desktop' ? ' class="on"' : '') + '>' + I('computer') + 'Desktop</button></div></div>' +
      '<div class="wm-stage ' + wmDev + '" data-stage><div class="wm-card"><canvas data-cv></canvas><div class="wm-cap"><b>' + esc(((A.admin.products || [])[0] || {}).nama || 'Contoh produk') + '</b><small>Rp 4.800.000</small></div></div></div>' +
      '<div class="wm-samples" data-smp>' + samples.map(u => '<button data-u="' + esc(u) + '"' + (u === wmSample ? ' class="on"' : '') + '><img src="' + esc(img(u, 120)) + '" alt=""></button>').join('') + '<label class="wm-up" title="Coba dengan foto lain">' + I('add_photo_alternate') + '<input type="file" accept="image/*" hidden data-smpf></label></div></div>' +
      '<div class="panel"><form class="f" data-wf></form></div></div>' +
      '<div class="adm-save"><button class="btn btn-ink btn-block" data-save>' + I('save') + 'Simpan Watermark</button></div>';
    const q = x => m.querySelector(x), wf = q('[data-wf]'), cv = q('[data-cv]');
    const POS_ORD = ['tl', 'tc', 'tr', 'ml', 'mc', 'mr', 'bl', 'bc', 'br'];
    const sl = (k, t, min, max, unit) => '<div class="wm-sl"><label>' + t + ' <b data-o="' + k + '"></b></label><input type="range" name="' + k + '" min="' + min + '" max="' + max + '" step="1" data-unit="' + (unit || '') + '"></div>';
    const formHtml = () => {
      const p = prof(), brand = wmTab !== 'global';
      return (brand ? '<label class="row wm-sw"><span class="switch"><input type="checkbox" name="khusus"' + (p.khusus ? ' checked' : '') + '><i></i></span><span><b>Pengaturan khusus brand ini</b><br><small class="muted">Mati = mengikuti pengaturan Global</small></span></label>' : '') +
        '<fieldset data-fs' + (brand && !p.khusus ? ' disabled' : '') + '>' +
        '<label class="row wm-sw"><span class="switch"><input type="checkbox" name="aktif"' + (p.aktif ? ' checked' : '') + '><i></i></span><span><b>Watermark aktif</b><br><small class="muted">Default saat menambah produk & foto galeri</small></span></label>' +
        '<div class="fld"><span>Mode</span><div class="seg" data-mode>' + [['logo', 'Logo'], ['teks', 'Teks'], ['logo_teks', 'Logo + Teks']].map(x => '<button type="button" data-v="' + x[0] + '"' + (p.mode === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>').join('') + '</div></div>' +
        '<div class="fld" data-logo><span>Logo brand</span><div class="row" style="gap:10px"><span class="wm-logo"><img data-li alt=""></span><div class="grow"><label class="pick"><input type="radio" name="logoSrc" value="usaha"' + (!p.logo ? ' checked' : '') + '><span>Logo usaha (bawaan)</span></label><label class="pick"><input type="radio" name="logoSrc" value="unggah"' + (p.logo ? ' checked' : '') + '><span>Logo khusus</span></label></div>' +
        '<label class="btn btn-ghost btn-sm">' + I('upload') + 'Unggah PNG/SVG/WebP<input type="file" accept="image/png,image/svg+xml,image/webp" hidden data-lf></label></div><input type="hidden" name="logo" value="' + esc(p.logo || '') + '"></div>' +
        '<div class="fld" data-teks><label>Teks watermark</label><input name="teks" value="' + esc(p.teks || '') + '" maxlength="60" placeholder="' + esc(T('nama_toko')) + '"></div>' +
        '<div class="fld"><span>Posisi</span><div class="wm-pos-wrap"><div class="wm-pos" data-pos>' + POS_ORD.map(k => '<button type="button" data-v="' + k + '"' + (p.pos === k ? ' class="on"' : '') + ' aria-label="' + POS_LBL[k] + '"><i></i></button>').join('') + '</div>' +
        '<div class="grow"><div class="seg sm" data-pola><button type="button" data-v="tunggal"' + (p.pola !== 'ulang' ? ' class="on"' : '') + '>Tunggal</button><button type="button" data-v="ulang"' + (p.pola === 'ulang' ? ' class="on"' : '') + '>Berulang</button></div><p class="muted small" data-posl></p></div></div></div>' +
        sl('ukuran', 'Ukuran', 5, 100, '%') + sl('opacity', 'Transparansi (keterlihatan)', 0, 100, '%') + sl('rotasi', 'Rotasi', -180, 180, '°') +
        '<div class="f2">' + sl('mx', 'Jarak tepi horizontal', 0, 40, '%') + sl('my', 'Jarak tepi vertikal', 0, 40, '%') + '</div>' +
        '<div class="fld"><span>Warna logo/teks</span><div class="row" style="gap:8px"><div class="seg sm" data-warna><button type="button" data-v="original"' + (p.warna !== 'custom' ? ' class="on"' : '') + '>Original</button><button type="button" data-v="custom"' + (p.warna === 'custom' ? ' class="on"' : '') + '>Custom</button></div><input type="color" name="warnaCustom" value="' + esc(p.warnaCustom || '#FFFFFF') + '" aria-label="Warna custom"></div></div>' +
        '<div class="fld"><span>Efek</span><div class="wm-fx">' + [['shadow', 'Shadow', 'shadow'], ['glow', 'Glow', 'flare'], ['outline', 'Outline', 'border_style']].map(x => '<label><input type="checkbox" name="' + x[0] + '"' + (p[x[0]] ? ' checked' : '') + '><span>' + I(x[2]) + x[1] + '</span></label>').join('') + '</div></div>' +
        '<div class="fld"><span>Layer</span><div class="seg sm" data-layer><button type="button" data-v="depan"' + (p.layer !== 'belakang' ? ' class="on"' : '') + '>Depan (jelas)</button><button type="button" data-v="belakang"' + (p.layer === 'belakang' ? ' class="on"' : '') + '>Belakang (menyatu)</button></div></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-reset>' + I('restart_alt') + 'Kembalikan bawaan</button></fieldset>';
    };
    let tick = 0, baseImg = null;
    const loadBase = () => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = /^(blob:|data:)/.test(wmSample) ? wmSample : img(wmSample, 900); });
    const render = async () => {
      const my = ++tick; if (!baseImg) baseImg = await loadBase(); if (my !== tick) return;
      const sz = wmDev === 'mobile' ? 600 : 1000, im = baseImg, k = im ? Math.min(1, sz / Math.max(im.naturalWidth, im.naturalHeight)) : 1;
      cv.width = im ? Math.round(im.naturalWidth * k) : sz; cv.height = im ? Math.round(im.naturalHeight * k) : sz;
      const x = cv.getContext('2d'); x.fillStyle = '#EFE7D8'; x.fillRect(0, 0, cv.width, cv.height); if (im) x.drawImage(im, 0, 0, cv.width, cv.height);
      const p = WM.norm(wmTab !== 'global' && !prof().khusus ? W.global : prof());
      if (p.aktif) try { await WM.bakar(cv, p, { pratinjau: true }); } catch (e) { }
    };
    const sync = () => {
      const p = prof();
      ['ukuran', 'opacity', 'rotasi', 'mx', 'my'].forEach(k => { const i = wf.querySelector('[name="' + k + '"]'); if (i) { if (document.activeElement !== i) i.value = p[k]; wf.querySelector('[data-o="' + k + '"]').textContent = i.value + i.dataset.unit; } });
      const dl = wf.querySelector('[data-logo]'), dt = wf.querySelector('[data-teks]'); if (dl) dl.hidden = p.mode === 'teks'; if (dt) dt.hidden = p.mode === 'logo';
      const li = wf.querySelector('[data-li]'); if (li) li.src = img(p.logo || T('logo') || 'assets/logo.png', 120);
      const pl = wf.querySelector('[data-posl]'); if (pl) pl.textContent = p.pola === 'ulang' ? 'Watermark diulang memenuhi foto (anti-crop).' : POS_LBL[p.pos];
      wf.querySelector('[name="warnaCustom"]').hidden = p.warna !== 'custom';
      requestAnimationFrame(render);
    };
    const bind = () => {
      wf.innerHTML = formHtml();
      const p = () => prof();
      wf.addEventListener('input', e => { const t = e.target, k = t.name; if (!k) return;
        if (t.type === 'range') p()[k] = Number(t.value); else if (t.type === 'checkbox') { p()[k] = t.checked; if (k === 'khusus') wf.querySelector('[data-fs]').disabled = !t.checked; }
        else if (k === 'teks' || k === 'warnaCustom') p()[k] = t.value;
        else if (k === 'logoSrc') { if (t.value === 'usaha') { p().logo = ''; wf.querySelector('[name="logo"]').value = ''; } }
        sync(); });
      wf.addEventListener('change', e => { if (e.target.name === 'logoSrc') wf.dispatchEvent(new Event('input')); });
      const seg = (sel, key) => { const b = wf.querySelector(sel); if (b) b.onclick = e => { const x = e.target.closest('[data-v]'); if (!x) return; p()[key] = x.dataset.v; b.querySelectorAll('[data-v]').forEach(y => y.classList.toggle('on', y === x)); sync(); }; };
      seg('[data-mode]', 'mode'); seg('[data-pos]', 'pos'); seg('[data-pola]', 'pola'); seg('[data-warna]', 'warna'); seg('[data-layer]', 'layer');
      wf.querySelector('[data-lf]').onchange = async e => { const file = e.target.files[0]; if (!file) return; const lab = e.target.closest('label'); lab.classList.add('loading');
        const r = await uploadFile(file, 'Logo'); lab.classList.remove('loading'); if (!r) return;
        p().logo = r.url; wf.querySelector('[name="logo"]').value = r.url; wf.querySelector('[name="logoSrc"][value="unggah"]').checked = true; sync(); A.toast('Logo watermark diunggah'); };
      wf.querySelector('[data-reset]').onclick = () => { const kh = p().khusus; Object.assign(p(), WM.DEF, { teks: T('nama_toko') || '', logo: '' }, wmTab !== 'global' ? { khusus: kh } : {}); bind(); };
      sync();
    };
    bind();
    if (q('[data-wt]')) q('[data-wt]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; wmTab = b.dataset.v; m.querySelectorAll('[data-wt] .pill').forEach(x => x.classList.toggle('on', x === b)); bind(); };
    q('[data-dev]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; wmDev = b.dataset.v; q('[data-stage]').className = 'wm-stage ' + wmDev; m.querySelectorAll('[data-dev] button').forEach(x => x.classList.toggle('on', x === b)); render(); };
    q('[data-smp]').onclick = e => { const b = e.target.closest('[data-u]'); if (!b) return; wmSample = b.dataset.u; baseImg = null; m.querySelectorAll('[data-smp] button').forEach(x => x.classList.toggle('on', x === b)); render(); };
    q('[data-smpf]').onchange = e => { const f = e.target.files[0]; if (!f) return; wmSample = URL.createObjectURL(f); baseImg = null; render(); };
    q('[data-save]').onclick = async e => {
      Object.keys(W.brand).forEach(k => { if (!W.brand[k].khusus) delete W.brand[k]; });
      const r = await saveSet({ wm: JSON.stringify(W) }, e.currentTarget); if (r.success) A.toast('Watermark disimpan — berlaku untuk unggahan berikutnya');
    };
  };

  /* ======================= BACKEND GAS & BASIS DATA ======================= */
  const SYS_TABEL = ['Produk', 'Kadar', 'Galeri', 'Member', 'Sewa', 'LelangKlaim', 'Banner', 'Layanan', 'Rekening', 'Cabang', 'Sosmed', 'Pengaturan', 'Bagian', 'Pengguna', 'HargaLog', 'CRM_Kontak', 'Statistik', 'Log'];
  VIEWS.sistem = function (m) {
    const c = Store.get('a:sys', null);
    m.innerHTML = head('Backend GAS & Basis Data', '<button class="btn btn-ghost btn-sm" data-ref>' + I('refresh') + 'Periksa ulang</button>') + '<div data-sys>' + (c ? '' : '<div class="skel" style="height:260px"></div>') + '</div>';
    const box = m.querySelector('[data-sys]');
    const t0 = performance.now();
    const go = () => A.api('sys.status').then(r => { if (!m.isConnected || view !== 'sistem') return; if (!r.success) { box.innerHTML = '<div class="note red">' + I('cloud_off') + '<div><b>API tidak merespons:</b> ' + esc(r.message) + '</div></div>'; return; } r.data.rtt = Math.round(performance.now() - t0); Store.set('a:sys', r.data); draw(r.data); });
    const draw = d => {
      const a = d.api, db = d.db, bk = d.backup, pct = Math.min(100, db.persen), lvl = pct > 80 ? 'red' : pct > 50 ? 'amber' : 'ok';
      box.innerHTML = '<div class="kpis"><div class="kpi ' + (a.ok ? 'ok' : 'red') + '"><span>' + I('api') + 'Status API</span><b class="sm">' + (a.ok ? 'Online' : 'Gangguan') + '</b><small>' + (d.rtt ? 'respons ' + d.rtt + ' ms · server ' + a.ms + ' ms' : 'server ' + a.ms + ' ms') + '</small></div>' +
        '<div class="kpi"><span>' + I('table_view') + 'Kapasitas Sheets</span><b class="sm">' + (100 - pct).toFixed(2).replace('.', ',') + '% sisa</b><small>' + db.selDipakai.toLocaleString('id-ID') + ' / 10 juta sel</small></div></div>' +
        '<div class="panel"><div class="panel-h"><h3>' + I('database') + 'Basis data (Google Sheets)</h3><a class="btn btn-ghost btn-sm" href="' + esc(db.url) + '" target="_blank" rel="noopener">' + I('open_in_new') + 'Buka</a></div>' +
        '<div class="cap"><div class="cap-bar ' + lvl + '"><i style="width:' + Math.max(1, pct) + '%"></i></div><div class="row small muted" style="justify-content:space-between"><span>Terpakai ' + pct.toFixed(2).replace('.', ',') + '%</span><span>' + db.totalBaris.toLocaleString('id-ID') + ' baris data</span></div></div>' +
        '<div class="sys-tbl mt12">' + db.sheets.map(x => '<div><b>' + esc(x.nama) + '</b><span>' + x.baris.toLocaleString('id-ID') + ' baris · ' + x.kolom + ' kolom</span><small>' + x.sel.toLocaleString('id-ID') + ' sel</small></div>').join('') + '</div>' +
        '<p class="muted small mt8">Batas Google Sheets 10 juta sel per file (termasuk sel kosong pada lembar). Bila di atas 80%, arsipkan Log/Statistik lama.</p></div>' +
        '<div class="panel"><div class="panel-h"><h3>' + I('dns') + 'Google Apps Script</h3></div><div class="sys-kv">' +
        [['Aplikasi', a.aplikasi], ['Zona waktu', a.zona], ['Pemicu latar', (a.pemicu || []).length ? a.pemicu.join(', ') + ' ✓' : '⚠ belum terpasang — jalankan pasangTrigger()'], ['Sisa kuota email hari ini', a.kuotaEmail == null ? '-' : a.kuotaEmail],
          ['Harga emas', a.sumberHarga === 'goldapi' ? 'Otomatis GoldAPI ' + (a.goldapi ? '✓ key tersimpan' : '⚠ key kosong') : 'Manual'], ['WhatsApp (Fonnte)', a.fonnte ? 'Token tersimpan ✓' : 'Belum diatur'], ['Versi data (cache)', a.versiData], ['Diperiksa', tgl(a.waktu)]].map(x => '<div><span>' + x[0] + '</span><b>' + esc(String(x[1])) + '</b></div>').join('') + '</div>' +
        (a.url ? '<p class="small muted mt8 ell">URL /exec: <span class="mono">' + esc(a.url) + '</span></p>' : '') + '</div>' +
        '<div class="panel"><div class="panel-h"><h3>' + I('backup') + 'Backup & pemulihan</h3><button class="btn btn-ink btn-sm" data-bk>' + I('cloud_upload') + 'Backup sekarang</button></div>' +
        '<form class="f" data-bkf><div class="f2"><div class="fld"><label>Backup otomatis</label><select name="backup_otomatis">' + [['harian', 'Setiap hari'], ['mingguan', 'Setiap minggu'], ['mati', 'Mati']].map(x => '<option value="' + x[0] + '"' + (bk.otomatis === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div>' +
        '<div class="fld"><label>Simpan maksimal</label><select name="backup_simpan">' + [5, 10, 20, 30].map(x => '<option' + (bk.simpan === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div></div></form>' +
        '<p class="small muted">Backup = salinan utuh spreadsheet di folder Drive <b>Backup_Database</b>. Terakhir: ' + esc(bk.terakhir ? tgl(bk.terakhir) : 'belum pernah') + '</p>' +
        '<div class="list mt8">' + (bk.daftar.length ? bk.daftar.map(b => '<div class="li"><span class="avatar-i">' + I('inventory') + '</span><div class="grow"><b class="ell">' + esc(b.nama) + '</b><div class="meta"><span>' + esc(tgl(b.dibuat)) + '</span></div></div><div class="acts"><a class="icon-btn" href="' + esc(b.url) + '" target="_blank" rel="noopener" aria-label="Buka">' + I('open_in_new') + '</a><button class="btn btn-ghost btn-sm" data-rs="' + esc(b.id) + '">' + I('settings_backup_restore') + 'Pulihkan</button><button class="icon-btn danger" data-hb="' + esc(b.id) + '" aria-label="Hapus">' + I('delete') + '</button></div></div>').join('') : '<div class="empty">' + I('backup') + '<p>Belum ada backup.</p></div>') + '</div>' +
        '<button class="btn btn-ghost btn-block mt12" data-exp>' + I('download') + 'Unduh semua data (JSON)</button></div>';
      box.querySelector('[data-bk]').onclick = async e => { const r = await call('sys.backup', {}, e.currentTarget, { label: 'Membuat backup…' }); if (r.success) go(); };
      box.querySelector('[data-bkf]').onchange = async e => { const f = e.currentTarget; const r = await saveSet({ backup_otomatis: f.backup_otomatis.value, backup_simpan: f.backup_simpan.value }); if (r.success) A.toast('Pengaturan backup disimpan'); };
      box.querySelectorAll('[data-hb]').forEach(b => b.onclick = async () => { if (!await A.confirm('Hapus backup ini? (dipindah ke sampah Drive)', 'Hapus', true)) return; const r = await call('sys.hapusBackup', { id: b.dataset.hb }, b); if (r.success) go(); });
      box.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => pulihkan(d.backup.daftar.find(x => x.id === b.dataset.rs), go));
      box.querySelector('[data-exp]').onclick = async e => { const r = await call('sys.export', {}, e.currentTarget, { label: 'Menyiapkan…', silent: 1 }); if (!r.success) return;
        const a2 = document.createElement('a'); a2.href = URL.createObjectURL(new Blob([JSON.stringify(r.data, null, 1)], { type: 'application/json' })); a2.download = 'data-' + (T('nama_toko') || 'toko').replace(/\W+/g, '-').toLowerCase() + '-' + new Date().toISOString().slice(0, 10) + '.json'; a2.click(); };
    };
    if (c) draw(c); go();
    m.querySelector('[data-ref]').onclick = () => { Store.del('a:sys'); VIEWS.sistem(m); };
  };
  function pulihkan(b, done) {
    const o = A.sheet('<form class="f"><div class="note amber">' + I('warning') + '<div>Data tabel yang dipilih akan <b>diganti</b> isi backup <b>' + esc(b.nama) + '</b>. Kondisi sekarang otomatis dibackup dulu, jadi bisa dibatalkan.</div></div>' +
      '<div class="fld"><span>Tabel yang dipulihkan</span><div class="sys-pick">' + SYS_TABEL.map(t => '<label class="pick"><input type="checkbox" value="' + t + '"' + (['Pengguna', 'Log', 'Statistik', 'CRM_Kontak'].indexOf(t) < 0 ? ' checked' : '') + '><span>' + t + '</span></label>').join('') + '</div></div>' +
      '<div class="fld"><label>Ketik <b>PULIHKAN</b> untuk konfirmasi</label><input name="k" autocomplete="off"></div><button class="btn btn-ink btn-block" data-go>' + I('settings_backup_restore') + 'Pulihkan Data</button></form>', { title: 'Pemulihan Data', lg: true });
    const f = o.querySelector('form');
    f.onsubmit = async e => { e.preventDefault(); if (f.k.value.trim().toUpperCase() !== 'PULIHKAN') return A.toast('Ketik PULIHKAN untuk konfirmasi', 'err');
      const sheets = [...f.querySelectorAll('.sys-pick input:checked')].map(x => x.value);
      const r = await call('sys.restore', { id: b.id, sheets }, f.querySelector('[data-go]'), { label: 'Memulihkan…' }); if (!r.success) return;
      o.close(); A.sheet('<div class="list">' + r.data.hasil.map(x => '<div class="li"><span class="avatar-i">' + I('check') + '</span><div class="grow">' + esc(x) + '</div></div>').join('') + '</div><p class="small muted mt8">Cadangan sebelum pemulihan: ' + esc(r.data.cadangan) + '</p>', { title: 'Pemulihan selesai' });
      await loadBoot(true); refreshPublic(); done && done(); };
  }

  /* ======================= MENU KATEGORI (grid ala aplikasi) — editor ======================= */
  function editKg() {
    let list = (A.kgItems ? A.kgItems() : []).map(x => Object.assign({}, x));
    const o = A.sheet('<div class="note">' + I('info') + '<div>Menu bergaya aplikasi: <b>4 kolom × 2 baris</b> per halaman, geser ke kanan untuk menu ke-9 dst. Nyalakan/matikan, ubah nama, ikon/gambar & tujuan tiap menu.</div></div>' +
      '<form class="f" data-kf>' + form([{ k: 'kg_judul', t: 'Judul di atas menu (opsional)', ph: 'Kosong = tanpa judul' }, { k: 'kg_gaya', t: 'Bentuk ikon', type: 'select', opts: [['kartu', 'Kotak membulat'], ['bulat', 'Lingkaran'], ['polos', 'Tanpa latar']] }], vals()) + '</form>' +
      '<div class="kg-prev" data-kp></div><div class="list" data-kl></div>' +
      '<div class="row mt12 wrap"><button class="btn btn-ghost" data-add>' + I('add') + 'Tambah menu</button><button class="btn btn-ghost" data-def>' + I('restart_alt') + 'Kembalikan bawaan</button><button class="btn btn-ink grow" data-save>' + I('save') + 'Simpan</button></div>', { title: 'Menu Kategori (ala Aplikasi)', lg: true });
    const kl = o.querySelector('[data-kl]'), kp = o.querySelector('[data-kp]');
    const tile = x => '<span class="kp-it' + (x.tampil === false ? ' off' : '') + '"><span class="kg-ic">' + (x.img ? '<img src="' + esc(img(x.img, 120)) + '" alt="">' : I(x.icon || 'apps', 'fill')) + '</span><small>' + esc(x.label) + '</small></span>';
    const draw = () => {
      const on = list.filter(x => x.tampil !== false);
      kp.innerHTML = '<div class="muted tiny">Pratinjau halaman 1 (' + on.length + ' menu aktif' + (on.length > 8 ? ', ' + Math.ceil(on.length / 8) + ' halaman geser' : '') + ')</div><div class="kp-grid">' + on.slice(0, 8).map(tile).join('') + '</div>';
      kl.innerHTML = list.map((x, i) => '<div class="li menu-row' + (x.tampil === false ? ' off' : '') + '"><span class="kg-ic sm">' + (x.img ? '<img src="' + esc(img(x.img, 80)) + '" alt="">' : I(x.icon || 'apps', 'fill')) + '</span><div class="grow"><b class="ell">' + esc(x.label) + '</b><div class="meta ell">' + esc(linkDesc(x)) + '</div></div>' +
        '<div class="acts"><button class="icon-btn" data-u="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naik">' + I('arrow_upward') + '</button><label class="switch"><input type="checkbox" data-t="' + i + '"' + (x.tampil !== false ? ' checked' : '') + ' aria-label="Tampilkan"><i></i></label><button class="icon-btn" data-e="' + i + '" aria-label="Ubah">' + I('edit') + '</button><button class="icon-btn danger" data-d="' + i + '" aria-label="Hapus">' + I('delete') + '</button></div></div>').join('');
    };
    kl.onclick = async e => { const u = e.target.closest('[data-u]'), ed = e.target.closest('[data-e]'), d = e.target.closest('[data-d]');
      if (u) { const i = +u.dataset.u; [list[i - 1], list[i]] = [list[i], list[i - 1]]; draw(); }
      if (ed) editMenu(Object.assign(list[+ed.dataset.e], { custom: 1, kg: 1 }), false, () => draw());
      if (d) { if (await A.confirm('Hapus menu "' + list[+d.dataset.d].label + '"?', 'Hapus', true)) { list.splice(+d.dataset.d, 1); draw(); } } };
    kl.onchange = e => { const t = e.target.closest('[data-t]'); if (t) { list[+t.dataset.t].tampil = t.checked; draw(); } };
    o.querySelector('[data-add]').onclick = () => editMenu({ id: 'k' + Date.now().toString(36), icon: 'diamond', link: 'kat:' + (A.kategori()[0] || ''), tampil: true, custom: 1, kg: 1 }, true, x => { list.push(x); draw(); });
    o.querySelector('[data-def]').onclick = async () => { if (await A.confirm('Kembalikan menu kategori ke bawaan?', 'Kembalikan')) { list = A.KG_DEF(); draw(); } };
    o.querySelector('[data-save]').onclick = async e => {
      const f = o.querySelector('[data-kf]'), d = read(f, [{ k: 'kg_judul' }, { k: 'kg_gaya' }]);
      d.kg_items = JSON.stringify(list.map(x => ({ id: x.id, label: x.label, img: x.img || '', icon: x.icon || 'apps', link: x.link, tampil: x.tampil !== false })));
      const r = await saveSet(d, e.currentTarget); if (r.success) { A.toast('Menu kategori disimpan'); o.close(); }
    };
    draw();
  }

  /* ======================= LUPA SANDI ADMIN (email) & HALAMAN RESET ======================= */
  function lupaAdmin() {
    const o = A.sheet('<form class="f" novalidate><p class="muted small" style="margin:0">Masukkan username (atau email akun). Tautan untuk membuat sandi baru dikirim ke <b>Gmail</b> akun tersebut. Superadmin tanpa email terdaftar menerima di Gmail pemilik Apps Script.</p>' +
      '<div class="fld"><label>Username / email</label><input name="u" autocapitalize="none" autocomplete="username" required></div><div class="small" data-err style="color:var(--danger);min-height:16px"></div>' +
      '<button class="btn btn-ink btn-block" data-go>' + I('mail') + 'Kirim tautan reset ke email</button></form>', { title: 'Lupa Sandi Dasbor' });
    const f = o.querySelector('form');
    f.onsubmit = async e => { e.preventDefault(); const go = f.querySelector('[data-go]'); busy(go, true, 'Mengirim…');
      const r = await A.api('admin.lupa', { username: f.u.value.trim(), url: location.href.split('#')[0] }); busy(go, false);
      if (!r.success) { f.querySelector('[data-err]').textContent = r.message; return; }
      o.querySelector('.sheet').innerHTML = '<div class="center" style="padding:20px 8px"><span class="avatar-i" style="width:64px;height:64px;margin:0 auto 10px;background:var(--ok-soft);color:var(--ok)">' + I('mark_email_read') + '</span><h3 style="font:800 18px var(--f-head)">Periksa Email Anda</h3><p class="muted">' + esc(r.message) + '</p><button class="btn btn-ink btn-block mt12" data-x>Mengerti</button></div>';
      o.querySelector('[data-x]').onclick = () => o.close(); };
  }
  async function renderReset(e, token) {
    e.innerHTML = '<div class="login-wrap"><div class="card login-card"><div class="skel" style="height:220px"></div></div></div>';
    const c = await A.api('admin.reset', { token, cek: true });
    if (!c.success) { e.innerHTML = '<div class="login-wrap"><div class="card login-card center">' + I('link_off') + '<h2 style="font:800 20px var(--f-head)">Tautan Tidak Berlaku</h2><p class="muted">' + esc(c.message) + '</p><a class="btn btn-ink btn-block" href="#/">Ke halaman masuk</a></div></div>'; A.splash.selesai(300); return; }
    e.innerHTML = '<div class="login-wrap"><form class="card login-card f"><div class="center">' + I('lock_reset') + '<h2 style="font:800 20px var(--f-head);margin-top:6px">Buat Sandi Baru</h2><p class="muted small">Akun <b>' + esc(c.data.username) + '</b> (' + esc(c.data.nama) + ')</p></div>' +
      '<div class="fld"><label>Sandi baru</label><input name="baru" type="password" autocomplete="new-password" required minlength="8"><div class="hint">Minimal 8 karakter, berisi huruf dan angka.</div></div><div class="fld"><label>Ulangi sandi baru</label><input name="ulang" type="password" autocomplete="new-password" required></div>' +
      '<div class="small" style="color:var(--danger);min-height:16px" data-err></div><button class="btn btn-ink btn-block" data-go>' + I('save') + 'Simpan Sandi Baru</button></form></div>';
    A.splash.selesai(300);
    const f = e.querySelector('form');
    f.onsubmit = async ev => { ev.preventDefault(); const err = f.querySelector('[data-err]');
      if (f.baru.value !== f.ulang.value) { err.textContent = 'Ulangi sandi baru tidak sama.'; return; }
      const go = f.querySelector('[data-go]'); busy(go, true); const r = await A.api('admin.reset', { token, baru: f.baru.value }); busy(go, false);
      if (!r.success) { err.textContent = r.message; return; }
      A.toast(r.message); if (A.sound) A.sound('ok'); location.hash = '#/'; };
  }

  /* ======================= NOTIFIKASI DASBOR + SUARA ======================= */
  let actx = null;
  A.sound = function (jenis) {
    if (Store.get('suara', 'ya') !== 'ya') return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
      const nada = { notif: [[880, 0, .14], [1318.5, .13, .32]], ok: [[784, 0, .09], [1046.5, .07, .16]], err: [[300, 0, .16], [220, .14, .28]], klik: [[1200, 0, .04]] }[jenis] || [[880, 0, .15]];
      nada.forEach(([f, t, d]) => { const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + t; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(jenis === 'notif' ? .25 : jenis === 'klik' ? .05 : .09, t0 + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + d + .02); });
      if (jenis === 'notif' && navigator.vibrate) navigator.vibrate([60, 40, 60]);
    } catch (e) { }
  };
  // AudioContext di HP baru boleh berbunyi setelah ada sentuhan pertama
  document.addEventListener('pointerdown', () => { try { if (!actx && Store.get('suara', 'ya') === 'ya') { actx = new (window.AudioContext || window.webkitAudioContext)(); } else if (actx && actx.state === 'suspended') actx.resume(); } catch (e) { } }, { once: true, capture: true });
  let notifT = null, notifData = null;
  document.addEventListener('click', e => { if (e.target.closest('[data-bell]')) { e.preventDefault(); A.notifPanel(); } });
  async function cekNotif(awal) {
    if (!A.token || !A.user || A.mustChange || document.hidden) return;
    const r = await A.api('admin.notif'); if (!r.success) return;
    notifData = r.data; const lastTs = Store.get('notif_ts', ''), baru = r.data.items.filter(x => String(x.waktu) > lastTs);
    badgeNotif();
    if (!awal && baru.length) { A.sound('notif'); A.toast('🔔 ' + baru[0].teks + (baru.length > 1 ? ' (+' + (baru.length - 1) + ' lainnya)' : ''), 'info'); }
    if (r.data.ts && r.data.ts > lastTs) Store.set('notif_ts', r.data.ts);
  }
  function badgeNotif() {
    const n = (notifData && notifData.n) || {};
    // angka hanya di ikon lonceng notifikasi (bilah atas HP, header desktop, tombol "Notifikasi" di sidebar)
    document.querySelectorAll('[data-v] .nbadge').forEach(b => b.remove());
    const t = (notifData && notifData.total) || 0, lbl = t > 99 ? '99+' : String(t);
    document.querySelectorAll('[data-bell]').forEach(bell => {
      bell.classList.toggle('has', !!t); bell.dataset.n = t ? lbl : ''; bell.setAttribute('aria-label', t ? 'Notifikasi (' + lbl + ' baru)' : 'Notifikasi');
      if (bell.classList.contains('bell-side')) { let b = bell.querySelector('.nb-in'); if (!t) { if (b) b.remove(); } else { if (!b) { b = document.createElement('span'); b.className = 'nb-in'; bell.appendChild(b); } b.textContent = lbl; } }
    });
    const tb = document.querySelector('.topbar [data-bell]'); if (tb) tb.hidden = !shellBuilt;
    if (n && Object.keys(n).length) document.querySelectorAll('.side [data-v]').forEach(a => a.classList.toggle('ada', !!n[a.dataset.v]));
  }
  A.notifPanel = function () {
    const it = (notifData && notifData.items) || [], on = Store.get('suara', 'ya') === 'ya';
    const o = A.sheet('<div class="list">' + (it.length ? it.map(x => '<a class="li" href="#/' + x.ke + '" data-x><span class="avatar-i">' + I({ sewa: 'event_available', lelang: 'bolt', bid: 'gavel', chat: 'forum', member: 'verified_user' }[x.jenis] || 'notifications') + '</span><div class="grow"><b class="ell">' + esc(x.teks) + '</b><div class="meta">' + esc(tgl(x.waktu)) + '</div></div>' + I('chevron_right') + '</a>').join('') : '<div class="empty">' + I('notifications_off') + '<p>Tidak ada yang perlu ditindaklanjuti.</p></div>') + '</div>' +
      '<label class="row mt12" style="justify-content:space-between;padding:6px 2px"><span><b style="font:600 14px var(--f-body)">Suara notifikasi</b><div class="muted small">Bunyi + getar saat ada sewa, klaim Flash Sale, pemenang lelang atau member baru</div></span><span class="switch"><input type="checkbox" data-snd' + (on ? ' checked' : '') + '><i></i></span></label>' +
      '<button class="btn btn-ghost btn-block mt8" data-test>' + I('volume_up') + 'Tes suara</button>', { title: 'Notifikasi' });
    o.querySelector('[data-snd]').onchange = e => { Store.set('suara', e.target.checked ? 'ya' : 'tidak'); if (e.target.checked) A.sound('ok'); };
    o.querySelector('[data-test]').onclick = () => A.sound('notif');
    o.querySelectorAll('a[data-x]').forEach(a => a.addEventListener('click', () => o.close()));
  };
  function mulaiNotif() { if (notifT) return; cekNotif(true); notifT = setInterval(() => cekNotif(false), 45000); document.addEventListener('visibilitychange', () => { if (!document.hidden) cekNotif(false); }); }

  /* ======================= TOKO EMAS: HARGA EMAS ======================= */
  const isoLocal = iso => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' + z(d.getHours()) + ':' + z(d.getMinutes()); };
  const localIso = v => { if (!v) return ''; const d = new Date(v); return isNaN(d) ? '' : d.toISOString(); };
  const num = v => Number(String(v == null ? '' : v).replace(/[^\d]/g, '')) || 0;
  const rib = n => String(n || '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  function sparkHarga(log) {
    const r = (log || []).map(x => Number(x.spot_emas)).filter(Boolean); if (r.length < 2) return '<p class="muted small">Grafik tampil setelah ada 2 pembaruan harga atau lebih.</p>';
    const mn = Math.min(...r), mx = Math.max(...r), W = 600, H = 110, y = v => mx === mn ? H / 2 : H - 8 - (v - mn) / (mx - mn) * (H - 16);
    const pts = r.map((v, i) => (i * W / (r.length - 1)).toFixed(1) + ',' + y(v).toFixed(1)).join(' ');
    return '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><polyline points="0,' + H + ' ' + pts + ' ' + W + ',' + H + '" fill="#B8892B" opacity=".12"/><polyline points="' + pts + '" fill="none" stroke="#B8892B" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><div class="row small muted" style="justify-content:space-between"><span>Terendah ' + rp(mn) + '</span><span>' + r.length + ' catatan</span><span>Tertinggi ' + rp(mx) + '</span></div>';
  }
  VIEWS.emas = function (m) {
    const c = Store.get('a:emas', null);
    if (c) drawEmas(m, c); else m.innerHTML = head('Harga Emas') + '<div class="skel" style="height:220px"></div>';
    A.api('emas.config').then(r => { if (!m.isConnected || view !== 'emas') return; if (r.success) { Store.set('a:emas', r.data); if (!c || JSON.stringify(c) !== JSON.stringify(r.data)) drawEmas(m, r.data); } else if (!c) m.innerHTML = head('Harga Emas') + '<div class="note red">' + I('error') + esc(r.message) + '</div>'; });
  };
  function drawEmas(m, cfg) {
    const sa = isSA(), h = cfg.harga || {};
    let kadar = (cfg.kadar || []).map(k => Object.assign({}, k));
    const naik = (h.spot_emas || 0) - (h.sebelum || h.spot_emas || 0);
    m.innerHTML = head('Harga Emas Hari Ini', '<a class="btn btn-ghost btn-sm" href="' + SITUS() + '#/harga-emas" target="_blank">' + I('open_in_new') + 'Lihat halaman harga</a>') +
      '<div class="kpis"><div class="kpi dark"><span>' + I('monitoring') + 'Emas murni / gram</span><b class="sm">' + rp(h.spot_emas) + '</b><small>' + (naik ? (naik > 0 ? '▲ ' : '▼ ') + rp(Math.abs(naik)) : 'Stabil') + ' · ' + (h.sumber === 'goldapi' ? 'Otomatis GoldAPI' : 'Manual') + '</small></div>' +
      '<div class="kpi"><span>' + I('schedule') + 'Update terakhir</span><b class="sm" style="font-size:15px">' + esc(h.update ? tgl(h.update) : '—') + '</b><small>' + (h.galat ? '<span style="color:var(--danger)">' + esc(h.galat) + '</span>' : 'perak murni ' + rp(h.spot_perak) + '/gr') + '</small></div></div>' +
      '<div class="panel"><div class="panel-h"><h3>Sumber harga</h3></div>' +
      (sa ? '<div class="seg" data-src><button data-v="manual"' + (cfg.sumber !== 'goldapi' ? ' class="on"' : '') + '>Manual</button><button data-v="goldapi"' + (cfg.sumber === 'goldapi' ? ' class="on"' : '') + '>Otomatis (GoldAPI.io)</button></div>' : '<p class="muted small">Hanya superadmin yang dapat mengubah harga.</p>') +
      '<div class="f mt12" data-man><div class="f2"><div class="fld"><label>Emas murni 24K per gram (Rp)</label><input name="spot_emas_manual" inputmode="numeric" value="' + rib(cfg.spot_emas_manual) + '"' + (sa ? '' : ' disabled') + '></div><div class="fld"><label>Perak murni per gram (Rp)</label><input name="spot_perak_manual" inputmode="numeric" value="' + rib(cfg.spot_perak_manual) + '"' + (sa ? '' : ' disabled') + '></div></div>' +
      '<div class="hint">Harga jual & buyback setiap kadar dihitung dari harga murni ini (kemurnian × harga murni ± persen). Bisa juga diisi manual per kadar di tabel bawah.</div></div>' +
      (sa ? '<div class="f mt12" data-api><div class="fld"><label>API key GoldAPI.io</label><input name="key" type="password" autocomplete="off" placeholder="' + esc(cfg.adaKey ? 'Tersimpan: ' + cfg.key + ' (kosongkan bila tidak diganti)' : 'Tempel API key dari goldapi.io') + '"><div class="hint">Disimpan aman di server (Script Properties), tidak pernah tampil utuh di browser.' + (cfg.adaKey ? ' <a href="#" data-delkey style="color:var(--danger);font-weight:600">Hapus key</a>' : '') + '</div></div>' +
        '<div class="f2"><div class="fld"><label>Perbarui harga otomatis</label><select name="interval"><option value="jadwal"' + (cfg.jam_update ? ' selected' : '') + '>Pada jam tertentu (tetap 24 jam)</option>' + [1, 2, 3, 6, 12, 24].map(x => '<option value="' + x + '"' + (!cfg.jam_update && String(x) === String(cfg.interval) ? ' selected' : '') + '>Setiap ' + x + ' jam</option>').join('') + '</select></div>' +
        '<div class="fld" data-jamfld' + (cfg.jam_update ? '' : ' hidden') + '><label>Jam update (waktu toko)</label><input name="jam_update" placeholder="09:00" value="' + esc(cfg.jam_update || '09:00') + '"><div class="hint">Harga diambil pada jam ini lalu <b>tidak berubah sampai besok</b> di jam yang sama. Bisa lebih dari satu: 09:00, 15:00</div></div></div>' +
        '<button type="button" class="btn btn-ghost btn-block" data-ambil>' + I('sync') + 'Ambil harga sekarang</button>' +
        '<div class="note amber">' + I('info') + '<div>Paket gratis GoldAPI dibatasi jumlah permintaan per bulan (±100). Sekali sehari (mis. jam 09:00) atau tiap 6–12 jam paling aman. Harga dari API = harga pasar dunia; atur selisih toko lewat kolom <b>Markup jual</b> & <b>Potongan buyback</b>.</div></div></div>' : '') +
      '</div>' +
      '<div class="panel"><div class="panel-h"><h3>Harga per kadar</h3>' + (sa ? '<button class="btn btn-ghost btn-sm" data-addk>' + I('add') + 'Kadar</button>' : '') + '</div><div class="kd-list" data-kd></div></div>' +
      '<div class="panel"><div class="panel-h"><h3>Riwayat harga emas murni</h3></div>' + sparkHarga(cfg.log) + '</div>' +
      (sa ? '<div class="adm-save"><button class="btn btn-ink btn-block" data-save>' + I('save') + 'Simpan Harga Emas</button></div>' : '');
    let sumber = cfg.sumber === 'goldapi' ? 'goldapi' : 'manual';
    const q = x => m.querySelector(x);
    const mode = () => { const api = q('[data-api]'); if (api) api.hidden = sumber !== 'goldapi'; q('[data-man]').querySelectorAll('input').forEach(i => i.disabled = !sa || sumber === 'goldapi'); };
    mode();
    if (q('[data-src]')) q('[data-src]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; sumber = b.dataset.v; m.querySelectorAll('[data-src] button').forEach(x => x.classList.toggle('on', x === b)); mode(); };
    m.querySelectorAll('[data-man] input').forEach(i => i.addEventListener('input', () => { i.value = rib(num(i.value)); drawKd(); }));
    const spot = lg => sumber === 'goldapi' ? (lg === 'perak' ? h.spot_perak : h.spot_emas) : num(q('[name="' + (lg === 'perak' ? 'spot_perak_manual' : 'spot_emas_manual') + '"]').value);
    const calc = k => { const s0 = spot(k.logam) * (Number(k.kemurnian) || 0); return { j: k.mode === 'manual' && num(k.jual_manual) ? num(k.jual_manual) : Math.round(s0 * (1 + (Number(k.markup_jual) || 0) / 100) / 100) * 100, b: k.mode === 'manual' && num(k.buyback_manual) ? num(k.buyback_manual) : Math.round(s0 * (1 - (Number(k.potong_buyback) || 0) / 100) / 100) * 100 }; };
    const box = q('[data-kd]');
    function drawKd() {
      box.innerHTML = kadar.map((k, i) => { const c2 = calc(k), dis = sa ? '' : ' disabled';
        return '<div class="kd' + (k.tampil === false ? ' off' : '') + '" data-i="' + i + '"><div class="kd-h"><input class="kd-kode" data-f="kode" value="' + esc(k.kode) + '" maxlength="12"' + dis + ' aria-label="Kode"><input class="grow" data-f="nama" value="' + esc(k.nama) + '"' + dis + ' aria-label="Nama"><span class="kd-res"><b>' + rp(c2.j) + '</b><small>buyback ' + rp(c2.b) + '</small></span></div>' +
          (sa ? '<div class="kd-g"><label>Logam<select data-f="logam"><option value="emas"' + (k.logam !== 'perak' ? ' selected' : '') + '>Emas</option><option value="perak"' + (k.logam === 'perak' ? ' selected' : '') + '>Perak</option></select></label>' +
            '<label>Kemurnian %<input data-f="kemurnian" inputmode="decimal" value="' + String(Math.round((Number(k.kemurnian) || 0) * 10000) / 100).replace('.', ',') + '"></label>' +
            '<label>Markup jual %<input data-f="markup_jual" inputmode="decimal" value="' + String(k.markup_jual || 0).replace('.', ',') + '"></label>' +
            '<label>Potongan buyback %<input data-f="potong_buyback" inputmode="decimal" value="' + String(k.potong_buyback || 0).replace('.', ',') + '"></label>' +
            '<label>Mode<select data-f="mode"><option value="auto"' + (k.mode !== 'manual' ? ' selected' : '') + '>Ikut harga murni</option><option value="manual"' + (k.mode === 'manual' ? ' selected' : '') + '>Manual per gram</option></select></label>' +
            (k.mode === 'manual' ? '<label>Jual / gram<input data-f="jual_manual" inputmode="numeric" value="' + rib(k.jual_manual) + '"></label><label>Buyback / gram<input data-f="buyback_manual" inputmode="numeric" value="' + rib(k.buyback_manual) + '"></label>' : '') +
            '</div><div class="kd-a"><label class="row small"><span class="switch"><input type="checkbox" data-f="tampil"' + (k.tampil !== false ? ' checked' : '') + '><i></i></span>Tampil</label><span class="grow"></span><button type="button" class="icon-btn" data-up="' + i + '" aria-label="Naik">' + I('arrow_upward') + '</button><button type="button" class="icon-btn" data-del="' + i + '" aria-label="Hapus" style="color:var(--danger)">' + I('delete') + '</button></div>' : '') + '</div>'; }).join('');
    }
    drawKd();
    box.addEventListener('change', e => { const t = e.target.closest('[data-f]'); if (!t) return; const k = kadar[+t.closest('[data-i]').dataset.i], f = t.dataset.f;
      if (f === 'tampil') k.tampil = t.checked; else if (f === 'kemurnian') k.kemurnian = (Number(String(t.value).replace(',', '.')) || 0) / 100;
      else if (/markup|potong/.test(f)) k[f] = Number(String(t.value).replace(',', '.')) || 0; else if (/manual/.test(f)) k[f] = num(t.value); else k[f] = t.value;
      drawKd(); });
    box.addEventListener('click', e => { const u = e.target.closest('[data-up]'), d = e.target.closest('[data-del]');
      if (u && +u.dataset.up > 0) { const i = +u.dataset.up; [kadar[i - 1], kadar[i]] = [kadar[i], kadar[i - 1]]; drawKd(); }
      if (d) { kadar.splice(+d.dataset.del, 1); drawKd(); } });
    if (q('[data-addk]')) q('[data-addk]').onclick = () => { kadar.push({ kode: 'BARU', nama: 'Kadar baru', logam: 'emas', kemurnian: .75, markup_jual: 5, potong_buyback: 10, mode: 'auto', tampil: true }); drawKd(); box.lastElementChild.scrollIntoView({ block: 'center' }); };
    const after = async r => { if (!r.success) return; Store.set('a:emas', r.data); await loadBoot(true); refreshPublic(); if (view === 'emas') drawEmas(m, r.data); };
    if (q('[data-delkey]')) q('[data-delkey]').onclick = async e => { e.preventDefault(); if (!await A.confirm('Hapus API key GoldAPI? Harga kembali manual.', 'Hapus', true)) return; after(await call('emas.save', { key: '__HAPUS__', sumber: 'manual' })); };
    if (q('[name="interval"]')) q('[name="interval"]').onchange = ev => { q('[data-jamfld]').hidden = ev.target.value !== 'jadwal'; };
    if (q('[data-ambil]')) q('[data-ambil]').onclick = async e => {
      const k = q('[name="key"]').value.trim();
      if (k) { const r0 = await call('emas.save', { key: k, sumber: 'goldapi', interval: q('[name="interval"]').value, jam_update: q('[name="jam_update"]').value }, e.currentTarget, { silent: 1 }); if (!r0.success) return; }
      const r = await call('emas.ambil', {}, e.currentTarget, { label: 'Mengambil…' }); if (r.success) A.toast('Harga terbaru: ' + rp(r.data.harga.spot_emas) + '/gr'); after(r);
    };
    if (q('[data-save]')) q('[data-save]').onclick = async e => {
      const d = { sumber, kadar, spot_emas_manual: num(q('[name="spot_emas_manual"]').value), spot_perak_manual: num(q('[name="spot_perak_manual"]').value) };
      if (q('[name="interval"]')) { d.interval = q('[name="interval"]').value; d.jam_update = q('[name="jam_update"]').value; }
      const k = q('[name="key"]') && q('[name="key"]').value.trim(); if (k) d.key = k;
      const r = await call('emas.save', d, e.currentTarget); if (r.success) A.toast('Harga emas disimpan — katalog ikut diperbarui'); after(r);
    };
  }

  /* ======================= TOKO EMAS: LELANG ======================= */
  let klaimF = '';
  VIEWS.lelang = function (m) {
    const s = vals(); if (/^Lelang\b/i.test(s.lelang_judul || '')) s.lelang_judul = s.lelang_judul.replace(/^Lelang\b/i, 'Flash Sale');
    const sa = isSA(), P = (B().products || []).filter(p => p.lelang && (sa || p.cabang === A.user.cabang || p.cabang === 'keduanya'));
    const on = String(s.lelang_aktif).toUpperCase() === 'YA', now = Date.now(), mu = s.lelang_mulai ? new Date(s.lelang_mulai).getTime() : 0, se = s.lelang_selesai ? new Date(s.lelang_selesai).getTime() : 0;
    const st = !on ? ['Mati', ''] : (mu > now ? ['Terjadwal', 'amber'] : (se && se <= now ? ['Selesai', ''] : ['Aktif', 'amber']));
    m.innerHTML = head('Flash Sale', '<a class="btn btn-ghost btn-sm" href="' + SITUS() + '#/flash-sale" target="_blank">' + I('open_in_new') + 'Lihat halaman Flash Sale</a>') +
      '<div class="kpis"><div class="kpi ' + st[1] + '"><span>' + I('bolt') + esc(s.lelang_judul || 'Flash Sale') + '</span><b>' + st[0] + '</b><small>' + (se ? 'sampai ' + esc(tgl(s.lelang_selesai)) : 'tanpa batas waktu') + '</small></div><div class="kpi click" data-goprod><span>' + I('diamond') + 'Produk Flash Sale</span><b>' + P.length + '</b><small>aktifkan dari form produk</small></div></div>' +
      '<div class="panel"><div class="panel-h"><h3>Tukar kode Flash Sale</h3></div><form class="row" data-tukar style="gap:8px"><input class="grow mono" name="kode" placeholder="FS-XXXX-XXXX" autocapitalize="characters" style="text-transform:uppercase" aria-label="Kode Flash Sale"><button class="btn btn-ink">' + I('qr_code_scanner') + 'Tukar</button></form><p class="muted small mt8">Cocokkan nama & KTP member sebelum menyerahkan barang.</p></div>' +
      (sa ? '<div class="panel"><div class="panel-h"><h3>Event Flash Sale</h3></div><div class="row wrap mb8" style="gap:6px"><span class="muted small">Atur cepat:</span><button class="btn btn-ghost btn-sm" data-pre="jumat">Jumat Berkah</button><button class="btn btn-ghost btn-sm" data-pre="sekarang">Buka 24 jam</button><button class="btn btn-ghost btn-sm" data-pre="tutup">Tutup</button></div><form class="f" data-ev></form></div>' : '') +
      '<div class="panel"><div class="panel-h"><h3>Klaim & kode</h3></div><div class="pills" data-kf>' + [['', 'Semua'], ['Belum ditukar', 'Belum ditukar'], ['Ditukar', 'Ditukar'], ['Batal', 'Batal']].map(x => '<button class="pill' + (x[0] === klaimF ? ' on' : '') + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div><div class="list mt12" data-kl><div class="skel" style="height:120px"></div></div></div>';
    const q = x => m.querySelector(x);
    q('[data-goprod]').onclick = () => A.go('produk');
    const EV = [{ k: 'lelang_aktif', t: 'Flash Sale aktif', type: 'switch', yaTidak: 1, hint: 'Matikan kapan saja untuk menutup Flash Sale' }, { k: 'lelang_judul', t: 'Judul event' }, { k: 'lelang_sub', t: 'Keterangan singkat' },
      { k: 'lelang_mulai', t: 'Mulai', type: 'datetime-local', half: 1, hint: 'Kosong = langsung' }, { k: 'lelang_selesai', t: 'Selesai', type: 'datetime-local', half: 1, hint: 'Kosong = tanpa batas' },
      { k: 'lelang_maks', t: 'Maks. produk per member', type: 'select', opts: ['1', '2', '3', '5'], half: 1 }, { k: 'lelang_batas_jam', t: 'Masa booking / batas tukar (jam)', type: 'number', half: 1, ph: '3', hint: 'Selama masa ini barang berstatus Dipesan (Booked). Lewat batas → hangus, stok kembali.' },
      { k: 'lelang_syarat', t: 'Syarat (satu per baris)', type: 'textarea', rows: 5 },
      { sec: 'Syarat wajib yang dicek sistem' },
      { k: 'lelang_wajib_ktp', t: 'Wajib unggah KTP', type: 'switch', yaTidak: 1 }, { k: 'lelang_wajib_nota', t: 'Wajib bukti nota pembelian', type: 'switch', yaTidak: 1 },
      { k: 'lelang_wajib_sosmed', t: 'Wajib mengikuti media sosial', type: 'switch', yaTidak: 1 }, { k: 'lelang_wajib_verif', t: 'Wajib disetujui admin', type: 'switch', yaTidak: 1 }];
    const ev = q('[data-ev]');
    if (ev) {
      const v = Object.assign({}, s, { lelang_mulai: isoLocal(s.lelang_mulai), lelang_selesai: isoLocal(s.lelang_selesai) });
      ['lelang_wajib_ktp', 'lelang_wajib_nota', 'lelang_wajib_sosmed', 'lelang_wajib_verif'].forEach(k => { if (String(v[k]).toUpperCase() !== 'TIDAK') v[k] = 'YA'; });
      ev.innerHTML = form(EV, v) + '<button class="btn btn-ink btn-block" data-go>' + I('save') + 'Simpan Flash Sale</button>';
      const put = (mu2, se2, on2) => { ev.querySelector('[name="lelang_mulai"]').value = mu2; ev.querySelector('[name="lelang_selesai"]').value = se2; ev.querySelector('[name="lelang_aktif"]').checked = on2; };
      m.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => {
        const d = new Date(), p = b.dataset.pre;
        if (p === 'tutup') { ev.querySelector('[name="lelang_aktif"]').checked = false; return A.toast('Tekan Simpan untuk menutup Flash Sale', 'info'); }
        if (p === 'sekarang') { put('', isoLocal(new Date(Date.now() + 864e5).toISOString()), true); ev.querySelector('[name="lelang_judul"]').value = ev.querySelector('[name="lelang_judul"]').value || 'Flash Sale Spesial'; }
        if (p === 'jumat') { const add = (5 - d.getDay() + 7) % 7; const j = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add, 8, 0); const j2 = new Date(j.getFullYear(), j.getMonth(), j.getDate(), 21, 0); put(isoLocal(j.toISOString()), isoLocal(j2.toISOString()), true); ev.querySelector('[name="lelang_judul"]').value = 'Flash Sale Jumat Berkah'; }
        A.toast('Waktu diisi — tekan Simpan', 'info');
      });
      ev.onsubmit = async e => {
        e.preventDefault(); const d = read(ev, EV);
        d.lelang_mulai = localIso(d.lelang_mulai); d.lelang_selesai = localIso(d.lelang_selesai);
        if (d.lelang_mulai && d.lelang_selesai && d.lelang_selesai <= d.lelang_mulai) return A.toast('Waktu selesai harus setelah waktu mulai', 'err');
        const r = await saveSet(d, ev.querySelector('[data-go]')); if (r.success) { A.toast('Flash Sale disimpan'); VIEWS.lelang(m); }
      };
    }
    q('[data-tukar]').onsubmit = async e => { e.preventDefault(); const k = e.target.kode.value.trim(); if (!k) return; const r = await call('lelang.tukar', { kode: k }, e.target.querySelector('button')); if (r.success) { e.target.kode.value = ''; loadKl(); A.sheet('<div class="center"><span class="big ok" style="display:inline-flex;width:64px;height:64px;border-radius:50%;background:var(--ok-soft);color:var(--ok);align-items:center;justify-content:center">' + I('check_circle', 'fill') + '</span><h3 style="font:800 18px var(--f-head);margin:8px 0">Kode valid — ditukar</h3><p><b>' + esc(r.data.produk_nama) + '</b><br>' + rp(r.data.harga) + '</p><p class="muted">Member: ' + esc(r.data.member_nama) + ' · ' + esc(hp08(r.data.member_hp)) + '</p></div>', { title: 'Tukar Kode', center: true }); } };
    q('[data-kf]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; klaimF = b.dataset.v; m.querySelectorAll('[data-kf] .pill').forEach(x => x.classList.toggle('on', x === b)); drawKl(); };
    let kl = Store.get('a:klaim', null);
    const drawKl = () => { const b = q('[data-kl]'); if (!b || !kl) return; const list = kl.filter(k => !klaimF || k.status === klaimF);
      b.innerHTML = list.length ? list.map(k => '<div class="li"><span class="avatar-i">' + I('confirmation_number') + '</span><div class="grow"><b class="ell">' + esc(k.produk_nama) + '</b><div class="meta"><span class="mono">' + esc(k.kode) + '</span><span>' + rp(k.harga) + '</span><span>' + esc(k.member_nama) + ' · ' + esc(hp08(k.member_hp)) + '</span>' + (isSA() ? '<span class="chip">' + I('location_on') + cabNama(k.cabang) + '</span>' : '') + '<span class="small muted">' + esc(tgl(k.dibuat)) + '</span></div></div>' +
        '<div class="acts"><span class="chip ' + (k.status === 'Ditukar' ? 'chip-ok' : k.status === 'Batal' ? 'chip-no' : 'chip-amber') + '">' + esc(k.status) + '</span>' + (k.status === 'Belum ditukar' ? waBtn(k.member_hp, PESAN.flash(k), 'Kode') + '<button class="btn btn-ink btn-sm" data-tk="' + esc(k.id) + '">Tukar</button><button class="icon-btn" data-bt="' + esc(k.id) + '" title="Batalkan" style="color:var(--danger)">' + I('block') + '</button>' : '') + '</div></div>').join('') : '<div class="empty">' + I('confirmation_number') + '<p>Belum ada klaim Flash Sale.</p></div>'; };
    const loadKl = () => A.api('lelang.klaim').then(r => { if (r.success) { kl = r.data; Store.set('a:klaim', kl); drawKl(); } else if (!kl) q('[data-kl]').innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; });
    drawKl(); loadKl();
    q('[data-kl]').onclick = async e => { const t = e.target.closest('[data-tk],[data-bt]'); if (!t) return; const batal = !!t.dataset.bt, id = t.dataset.tk || t.dataset.bt;
      if (batal && !await A.confirm('Batalkan klaim ini? Kuota produk kembali tersedia.', 'Batalkan', true)) return;
      const r = await call('lelang.tukar', { id, status: batal ? 'Batal' : 'Ditukar' }, t); if (r.success) { loadKl(); if (batal) refreshPublic(); } };
  };


  /* ---------- kirim WA manual (cadangan bila notifikasi otomatis gagal) ---------- */
  const tokoNm = () => (B().settings || {}).nama_toko || 'toko kami';
  const waBtn = (hp, pesan, label) => hp ? '<a class="btn btn-wa btn-sm" href="' + esc(A.waUrl(hp, pesan)) + '" target="_blank" rel="noopener" title="Buka WhatsApp dengan pesan siap kirim">' + I('send') + esc(label || 'Kirim WA') + '</a>' : '';
  const PESAN = {
    sewa: x => ({ Menunggu: 'Halo ' + x.member_nama + ', pengajuan sewa *' + x.produk_nama + '* (kode ' + x.kode + ') sudah kami terima dan sedang kami cek. Kami kabari segera ya.',
      Disetujui: 'Halo ' + x.member_nama + ', pengajuan sewa *' + x.produk_nama + '* mulai ' + String(x.mulai).slice(0, 10) + ' DISETUJUI ✅\nKode sewa: *' + x.kode + '*. Silakan ambil di ' + cabNama(x.cabang) + ' dengan membawa KTP asli & deposit.',
      Berjalan: 'Halo ' + x.member_nama + ', sewa *' + x.produk_nama + '* (kode ' + x.kode + ') sedang berjalan. Mohon dijaga dengan baik & dikembalikan sesuai jadwal. Terima kasih 🙏',
      Selesai: 'Terima kasih ' + x.member_nama + ' 🙏 Sewa *' + x.produk_nama + '* (kode ' + x.kode + ') telah selesai & barang sudah kami terima kembali.',
      Batal: 'Halo ' + x.member_nama + ', mohon maaf pengajuan sewa *' + x.produk_nama + '* (kode ' + x.kode + ') tidak dapat kami proses. Hubungi ' + tokoNm() + ' untuk jadwal lain.' }[x.status] || ''),
    flash: k => 'Halo ' + k.member_nama + ' ⚡\nKode Flash Sale Anda: *' + k.kode + '*\nProduk: *' + k.produk_nama + '* — ' + rp(k.harga) + '\nTukarkan di ' + cabNama(k.cabang) + (k.batas_tukar ? ' sebelum ' + tgl(k.batas_tukar) : '') + ' dengan menunjukkan kode ini & KTP.',
    menang: (l, nm, hr) => 'Selamat ' + nm + '! 🏆\nAnda pemenang lelang *' + l.produk_nama + '* dengan harga final *' + rp(hr) + '*.\nKode pemenang: *' + l.kode + '*\nDatang & lunasi di ' + cabNama(l.cabang) + ' sebelum *' + tgl(l.batas_bayar) + '* dengan membawa KTP.',
    member: x => 'Halo ' + x.nama + ', status verifikasi member Anda di *' + tokoNm() + '*: ' + (x.lelang === 'disetujui' ? 'DISETUJUI ✅ — Anda sudah bisa ikut Flash Sale & Lelang Live.' : 'BELUM DISETUJUI. ' + (x.catatan || 'Silakan lengkapi KTP & nota di menu Akun.'))
  };
  /* ======================= TOKO EMAS: LELANG LIVE (live bidding) ======================= */
  const BST = { terjadwal: ['Terjadwal', 'chip-amber'], berlangsung: ['LIVE', 'chip-live'], tutup: ['Menutup…', 'chip-amber'], menunggu_bayar: ['Menunggu pelunasan', 'chip-amber'], dibayar: ['Lunas', 'chip-ok'], hangus: ['Hangus', 'chip-no'], tidak_laku: ['Tidak laku', 'chip-no'], batal: ['Dibatalkan', 'chip-no'] };
  const bst = s => { const x = BST[s] || [s, '']; return '<span class="chip ' + x[1] + '">' + esc(x[0]) + '</span>'; };
  let bidF = '';
  VIEWS.bid = function (m) {
    const sa = isSA(), s = vals();
    m.innerHTML = head('Lelang Live', '<button class="btn btn-amber btn-sm" data-new>' + I('add') + 'Buat Sesi</button><a class="btn btn-ghost btn-sm" href="' + SITUS() + '#/lelang" target="_blank">' + I('open_in_new') + 'Halaman lelang</a>') +
      '<div class="kpis" data-bk><div class="skel" style="height:96px"></div><div class="skel" style="height:96px"></div></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('qr_code_scanner') + 'Kasir: verifikasi kode pemenang</h3></div><form class="row" data-vk style="gap:8px"><input class="grow mono" name="kode" placeholder="LLG-XXXX-1" autocapitalize="characters" style="text-transform:uppercase" aria-label="Kode pemenang"><button class="btn btn-ink">' + I('search') + 'Cek</button></form><p class="muted small mt8">Cocokkan nama, nomor WhatsApp & KTP pemenang, lalu terima pelunasan dan tandai <b>Lunas</b>.</p></div>' +
      '<div class="panel"><div class="panel-h"><h3>Sesi lelang</h3></div><div class="pills" data-bf>' + [['', 'Semua'], ['aktif', 'Aktif'], ['bayar', 'Menunggu bayar'], ['selesai', 'Selesai']].map(x => '<button class="pill' + (x[0] === bidF ? ' on' : '') + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div><div class="bs-list mt12" data-bl><div class="skel" style="height:140px"></div></div></div>' +
      (sa ? '<div class="panel"><div class="panel-h"><h3>Pengaturan & teks lelang</h3></div><form class="f" data-bs></form></div>' : '') +
      '<div class="note mt12">' + I('info') + '<div><b>Alur:</b> buat sesi → member menawar (tawaran di ' + esc(s.bid_extend_menit || '2') + ' menit terakhir memperpanjang waktu) → sistem menutup otomatis & mengirim kode ke WhatsApp pemenang #1 → pemenang datang & melunasi sebelum batas → bila tidak datang: kode hangus, member diblokir dari lelang, lot otomatis ditawarkan ke pemenang cadangan #2 dengan kode baru.</div></div>';
    const q = x => m.querySelector(x);
    let list = Store.get('a:bid', null);
    const grp = l => ['terjadwal', 'berlangsung', 'tutup'].indexOf(l.status_now) > -1 ? 'aktif' : l.status_now === 'menunggu_bayar' ? 'bayar' : 'selesai';
    const draw = () => {
      if (!list) return;
      const n = { berlangsung: 0, terjadwal: 0, menunggu_bayar: 0, dibayar: 0 }; list.forEach(l => { if (n[l.status_now] !== undefined) n[l.status_now]++; });
      q('[data-bk]').innerHTML = [['berlangsung', 'Sedang LIVE', 'sensors', 'amber'], ['terjadwal', 'Terjadwal', 'schedule', ''], ['menunggu_bayar', 'Menunggu pelunasan', 'hourglass_top', n.menunggu_bayar ? 'amber' : ''], ['dibayar', 'Terjual', 'paid', '']].map(k => '<div class="kpi ' + k[3] + '"><span>' + I(k[2]) + k[1] + '</span><b>' + n[k[0]] + '</b></div>').join('');
      const L = list.filter(l => !bidF || grp(l) === bidF);
      const jam = iso => { const d = new Date(iso); return isNaN(d) ? '' : String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0'); };
      const jadwal = l => { const a = new Date(l.mulai), b = new Date(l.selesai); return a.toDateString() === b.toDateString() ? tgl(l.mulai) + ' – ' + jam(l.selesai) : tgl(l.mulai) + ' – ' + tgl(l.selesai); };
      const NEXT = { terjadwal: ['schedule', 'Belum dimulai. Sesi masih bisa diubah atau dihapus.'], berlangsung: ['sensors', 'Sedang berjalan. Sistem menutup otomatis saat waktu habis.'],
        tutup: ['hourglass_top', 'Waktu habis — sistem sedang menentukan pemenang (maks. ±1 menit).'], dibayar: ['task_alt', 'Selesai — sudah lunas, produk ditandai Habis.'],
        hangus: ['remove_shopping_cart', 'Pemenang tidak menebus. Produk kembali tersedia — buat sesi baru bila ingin dilelang ulang.'], tidak_laku: ['info', 'Tidak ada penawar. Edit jadwal untuk membuka lagi.'], batal: ['block', 'Sesi dibatalkan.'] };
      q('[data-bl]').innerHTML = L.length ? L.map(l => {
        const st = l.status_now, rank = Number(l.peringkat) || 1, bayar = st === 'menunggu_bayar';
        const nm = rank === 2 ? l.p2_nama : l.p1_nama, hp = rank === 2 ? l.p2_hp : l.p1_hp, hr = rank === 2 ? l.p2_harga : l.p1_harga;
        const nx = bayar ? ['storefront', 'Tunggu pemenang datang sebelum ' + tgl(l.batas_bayar) + '. Cek kodenya di kotak Kasir di atas → Tandai Lunas. Tidak datang? Tekan Tidak datang.'] : NEXT[st] || ['info', ''];
        const bisaEdit = ['terjadwal', 'berlangsung', 'tidak_laku', 'batal'].indexOf(st) > -1;
        return '<div class="bs-card st-' + esc(st) + '"><div class="bs-top"><span class="bs-th" style="background-image:url(\'' + esc(img(l.foto, 200)) + '\')"></span><div class="grow"><b class="bs-t">' + esc(l.produk_nama) + '</b><div class="bs-sub">' + bst(st) + (isSA() ? '<span class="chip">' + I('location_on') + cabNama(l.cabang) + '</span>' : '') + '</div></div></div>' +
          '<div class="bs-grid"><div><small>Harga awal</small><b>' + rp(l.harga_awal) + '</b></div><div><small>' + (['menunggu_bayar', 'dibayar', 'hangus'].indexOf(st) > -1 ? 'Harga final' : 'Tertinggi') + '</small><b>' + (Number(l.jumlah_bid) ? rp(l.harga_now) : '—') + '</b></div><div><small>Tawaran</small><b>' + (Number(l.jumlah_bid) || 0) + '</b></div><div><small>Kelipatan</small><b>' + rp(l.kelipatan) + '</b></div><div class="full"><small>Jadwal</small><b>' + esc(jadwal(l)) + '</b></div></div>' +
          (nm && ['menunggu_bayar', 'dibayar', 'hangus'].indexOf(st) > -1 ? '<div class="bs-win">' + I(st === 'hangus' ? 'person_off' : 'emoji_events', 'fill') + '<div class="grow"><small>' + (st === 'hangus' ? 'Tidak menebus' : 'Pemenang #' + rank + (rank === 2 ? ' (cadangan)' : '')) + '</small><b>' + esc(nm) + '</b><span>' + esc(hp08(hp)) + ' · ' + rp(hr) + '</span><span class="mono">' + esc(l.kode) + '</span>' +
            (rank === 1 && l.p2_nama && st !== 'hangus' ? '<span class="muted">Cadangan #2: ' + esc(l.p2_nama) + ' · ' + rp(l.p2_harga) + '</span>' : '') + '</div></div>' : '') +
          '<div class="bs-next">' + I(nx[0]) + '<span>' + esc(nx[1]) + '</span></div>' +
          '<div class="bs-acts">' + (bayar ? waBtn(hp, PESAN.menang(l, nm, hr), 'Kirim kode') + '<button class="btn btn-ghost btn-sm" data-lw="' + esc(l.id) + '" style="color:var(--danger)">' + I('person_off') + 'Tidak datang</button>' : '') +
          (l.tawaran && l.tawaran.length ? '<button class="btn btn-ghost btn-sm" data-tw="' + esc(l.id) + '">' + I('list') + 'Riwayat tawaran</button>' : '') +
          (bisaEdit ? '<button class="btn btn-ghost btn-sm" data-ed="' + esc(l.id) + '">' + I('edit') + 'Ubah</button><button class="btn btn-ghost btn-sm" data-hp="' + esc(l.id) + '" style="color:var(--danger)">' + I('delete') + (Number(l.jumlah_bid) ? 'Batalkan' : 'Hapus') + '</button>' : '') + '</div></div>';
      }).join('') : '<div class="empty">' + I('gavel') + '<p>Belum ada sesi lelang. Tekan <b>Buat Sesi</b> untuk memulai.</p></div>';
    };
    const load = () => A.api('bid.list').then(r => { if (r.success) { list = r.data; Store.set('a:bid', list); draw(); } else if (!list) q('[data-bl]').innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; });
    draw(); load();
    q('[data-bf]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; bidF = b.dataset.v; m.querySelectorAll('[data-bf] .pill').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    q('[data-new]').onclick = () => bidSheet(null, () => { load(); refreshPublic(); });
    q('[data-bl]').onclick = async e => {
      const t = e.target.closest('[data-tw],[data-lw],[data-ed],[data-hp]'); if (!t) return;
      const l = list.find(x => x.id === (t.dataset.tw || t.dataset.lw || t.dataset.ed || t.dataset.hp)); if (!l) return;
      if (t.dataset.tw) return A.sheet('<div class="list">' + l.tawaran.map((w, i) => '<div class="li"><span class="avatar-i">' + (i + 1) + '</span><div class="grow"><b>' + esc(w.member_nama) + '</b><div class="meta"><a href="https://wa.me/' + esc(A.hp62(w.member_hp)) + '" target="_blank" rel="noopener">' + esc(hp08(w.member_hp)) + '</a><span class="small muted">' + esc(tgl(w.waktu)) + '</span></div></div><b>' + rp(w.harga) + '</b></div>').join('') + '</div>', { title: 'Tawaran — ' + l.produk_nama });
      if (t.dataset.ed) return bidSheet(l, () => { load(); refreshPublic(); });
      if (t.dataset.lw) { if (!await A.confirm('Pemenang #' + (Number(l.peringkat) || 1) + ' dinyatakan TIDAK DATANG? Kode hangus, member diblokir dari lelang' + (Number(l.peringkat) === 1 && l.p2_id ? ', dan lot dialihkan ke cadangan #2 (kode baru dikirim via WhatsApp).' : '.'), 'Ya, tidak datang', true)) return; const r = await call('bid.lewati', { id: l.id }, t); if (r.success) { load(); refreshPublic(); } return; }
      if (t.dataset.hp) { if (!await A.confirm(Number(l.jumlah_bid) ? 'Sesi sudah ada tawaran — sesi akan DIBATALKAN (riwayat disimpan). Lanjutkan?' : 'Hapus sesi lelang ini?', Number(l.jumlah_bid) ? 'Batalkan' : 'Hapus', true)) return; const r = await call('bid.hapus', { id: l.id }, t); if (r.success) { load(); refreshPublic(); } }
    };
    q('[data-vk]').onsubmit = async e => {
      e.preventDefault(); const kode = e.target.kode.value.trim(); if (!kode) return;
      const r = await call('bid.bayar', { kode, cek: true }, e.target.querySelector('button'), { silent: true }); if (!r.success) return;
      const d = r.data, o = A.sheet('<div class="center"><span style="display:inline-flex;width:60px;height:60px;border-radius:50%;background:var(--amber-soft);color:var(--amber-ink);align-items:center;justify-content:center">' + I('emoji_events', 'fill') + '</span><h3 style="font:800 18px var(--f-head);margin:8px 0">' + esc(d.produk_nama) + '</h3>' +
        '<div class="emas-break" style="text-align:left"><div><span>Pemenang (#' + d.peringkat + ')</span><b>' + esc(d.nama) + '</b></div><div><span>WhatsApp</span><b>' + esc(hp08(d.hp)) + '</b></div><div><span>Kode</span><b class="mono">' + esc(d.kode) + '</b></div><div><span>Batas kedatangan</span><b>' + esc(tgl(d.batas_bayar)) + '</b></div><div class="tot"><span>Harga final</span><b>' + rp(d.harga) + '</b></div></div>' +
        '<p class="muted small mt8">Pastikan nama sesuai KTP & nomor WhatsApp cocok.</p><button class="btn btn-ink btn-block mt8" data-lunas>' + I('paid') + 'Terima Pelunasan & Tandai Lunas</button></div>', { title: 'Verifikasi Kode', center: true });
      o.querySelector('[data-lunas]').onclick = async ev => { const r2 = await call('bid.bayar', { kode }, ev.currentTarget); if (r2.success) { o.close(); e.target.kode.value = ''; load(); refreshPublic(); } };
    };
    const bs = q('[data-bs]');
    if (bs) {
      const SP = [{ k: 'bid_judul', t: 'Judul halaman & banner' }, { k: 'bid_sub', t: 'Deskripsi singkat (tampil di banner beranda)', type: 'textarea', rows: 2 },
        { k: 'bid_extend_menit', t: 'Auto-extend (menit)', type: 'select', opts: ['1', '2', '3', '5'], half: 1, hint: 'Tawaran di menit terakhir menambah waktu' }, { k: 'bid_batas_jam', t: 'Batas pelunasan (jam)', type: 'select', opts: ['1', '2', '3', '4', '6', '12', '24'], half: 1, hint: 'Setelah lelang ditutup' },
        { k: 'bid_jam_tutup', t: 'Jam toko tutup', type: 'time', half: 1, hint: 'Batas maks. 1 jam sebelum toko tutup' },
        { k: 'bid_syarat', t: 'Ketentuan lelang (satu per baris)', type: 'textarea', rows: 4 }];
      bs.innerHTML = form(SP, s) + '<button class="btn btn-ink btn-block" data-go>' + I('save') + 'Simpan Pengaturan Lelang</button>';
      bs.onsubmit = async e => { e.preventDefault(); const r = await saveSet(read(bs, SP), bs.querySelector('[data-go]')); if (r.success) A.toast('Pengaturan lelang disimpan'); };
    }
  };
  function bidSheet(l, done) {
    const sa = isSA(), P = (B().products || []).filter(p => p.aktif !== false && p.tipe !== 'sewa' && (sa || p.cabang === A.user.cabang || p.cabang === 'keduanya') && (p.status !== 'Habis' || (l && p.id === l.produk_id)));
    const kunci = l && Number(l.jumlah_bid) > 0;
    const o = A.sheet('<form class="f" novalidate>' +
      '<div class="fld"><label>Produk yang dilelang *</label><select name="produk_id"' + (kunci ? ' disabled' : '') + '><option value="">— pilih produk —</option>' + P.map(p => '<option value="' + esc(p.id) + '"' + (l && l.produk_id === p.id ? ' selected' : '') + ' data-h="' + (Number(p.harga_tampil != null ? p.harga_tampil : p.harga) || 0) + '">' + esc(p.nama + (p.kadar ? ' · ' + p.kadar : '') + (Number(p.berat) ? ' · ' + p.berat + ' gr' : '') + ' — ' + rp(p.harga_tampil != null ? p.harga_tampil : p.harga)) + '</option>').join('') + '</select><div class="hint">Pilih dari katalog. Belum ada? Tambahkan dulu di menu Produk & Katalog (bisa produk khusus lelang).</div></div>' +
      '<div class="f2"><div class="fld"><label>Harga awal *</label><input name="harga_awal" inputmode="numeric" value="' + esc(l ? String(l.harga_awal).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '') + '"' + (kunci ? ' disabled' : '') + '></div><div class="fld"><label>Kelipatan tawaran *</label><select name="kelipatan">' + [10000, 25000, 50000, 100000, 250000, 500000].map(v => '<option value="' + v + '"' + ((l ? Number(l.kelipatan) : 50000) === v ? ' selected' : '') + '>' + rp(v) + '</option>').join('') + '</select></div></div>' +
      '<div class="row wrap" style="gap:6px"><button type="button" class="btn btn-ghost btn-sm" data-pr="jumat">' + I('event') + 'Jumat Berkah 19:00–21:00</button><button type="button" class="btn btn-ghost btn-sm" data-pr="1j">' + I('bolt') + 'Mulai sekarang · 1 jam</button><button type="button" class="btn btn-ghost btn-sm" data-pr="30m">30 menit</button></div>' +
      '<div class="f2 mt8"><div class="fld"><label>Mulai *</label><input type="datetime-local" name="mulai" value="' + esc(l ? isoLocal(l.mulai) : '') + '"></div><div class="fld"><label>Selesai *</label><input type="datetime-local" name="selesai" value="' + esc(l ? isoLocal(l.selesai) : '') + '"></div></div>' +
      '<div class="fld"><label>Catatan (opsional, internal)</label><input name="catatan" value="' + esc((l && l.catatan) || '') + '"></div>' +
      (kunci ? '<div class="note amber">' + I('lock') + '<div>Sudah ada tawaran: produk & harga awal dikunci. Waktu selesai masih bisa diubah.</div></div>' : '') +
      '<button class="btn btn-ink btn-block mt8" data-go>' + I('save') + (l ? 'Simpan Perubahan' : 'Buat Sesi Lelang') + '</button></form>', { title: l ? 'Edit Sesi Lelang' : 'Buat Sesi Lelang Live', lg: true });
    const f = o.querySelector('form');
    f.produk_id.onchange = () => { const op = f.produk_id.selectedOptions[0], h = op && Number(op.dataset.h); if (h && !f.harga_awal.value) f.harga_awal.value = String(Math.round(h * .85 / 50000) * 50000).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    o.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => {
      const d = new Date(), p = b.dataset.pr; let a, z;
      if (p === 'jumat') { const add = (5 - d.getDay() + 7) % 7; a = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add, 19, 0); if (a < d) a.setDate(a.getDate() + 7); z = new Date(a.getTime() + 2 * 36e5); }
      else { a = new Date(Math.floor(Date.now() / 6e4) * 6e4); z = new Date(a.getTime() + (p === '1j' ? 36e5 : 18e5)); }
      f.mulai.value = isoLocal(a.toISOString()); f.selesai.value = isoLocal(z.toISOString());
    });
    f.onsubmit = async e => {
      e.preventDefault();
      const d = { id: l ? l.id : '', produk_id: l && kunci ? l.produk_id : f.produk_id.value, harga_awal: l && kunci ? l.harga_awal : Number(String(f.harga_awal.value).replace(/[^\d]/g, '')), kelipatan: Number(f.kelipatan.value), mulai: localIso(f.mulai.value), selesai: localIso(f.selesai.value), catatan: f.catatan.value };
      if (!d.produk_id) return A.toast('Pilih produk', 'err'); if (!d.mulai || !d.selesai) return A.toast('Isi waktu mulai & selesai', 'err');
      const r = await call('bid.simpan', d, f.querySelector('[data-go]')); if (r.success) { o.close(); done(r.data); }
    };
  }



  /* ======================= CHAT PELANGGAN ======================= */
  let chatTimer = null, chatAktif = '';
  VIEWS.chat = function (m) {
    const sa = isSA(), s = vals();
    clearInterval(chatTimer);
    const md = { bot: 'Bot otomatis (data toko)', ai: 'Asisten AI (Gemini)', admin: 'Admin balas manual' }[s.chat_mode || 'bot'];
    m.innerHTML = head('Chat Pelanggan') +
      '<div class="note ' + (String(s.chat_aktif).toUpperCase() === 'YA' ? '' : 'amber') + '">' + I(String(s.chat_aktif).toUpperCase() === 'YA' ? 'forum' : 'chat_bubble_outline') + '<div>' + (String(s.chat_aktif).toUpperCase() === 'YA' ? 'Chat <b>aktif</b> · mode: <b>' + esc(md) + '</b>' + (s.chat_mode !== 'admin' && String(s.chat_admin || 'YA').toUpperCase() !== 'TIDAK' ? ' · pelanggan bisa minta bicara dengan admin' : '') : 'Chat <b>belum aktif</b>. ' + (sa ? 'Nyalakan di pengaturan di bawah.' : 'Minta superadmin menyalakannya.')) + '</div></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('inbox') + 'Percakapan</h3><button class="btn btn-ghost btn-sm" data-rf>' + I('refresh') + 'Muat ulang</button></div><div class="pills" data-cff><button class="pill on" data-v="">Semua</button><button class="pill" data-v="admin">Menunggu admin</button><button class="pill" data-v="bot">Dijawab asisten</button></div><div class="list mt12" data-cl><div class="skel" style="height:120px"></div></div></div>' +
      (sa ? '<div class="panel"><div class="panel-h"><h3>' + I('settings') + 'Pengaturan chat</h3></div><form class="f" data-cs></form></div>' +
        '<div class="panel"><div class="panel-h"><h3>' + I('auto_awesome') + 'Kunci API AI (Google Gemini — gratis)</h3></div><div data-ck></div></div>' : '');
    const q = x => m.querySelector(x);
    let list = Store.get('a:chat', null), filt = '';
    const draw = () => {
      if (!list) return;
      const L = list.filter(c => !filt || c.status === filt);
      q('[data-cl]').innerHTML = L.length ? L.map(c => '<button class="li" style="text-align:left;width:100%" data-sesi="' + esc(c.sesi) + '"><span class="avatar-i">' + I(c.status === 'admin' ? 'support_agent' : 'smart_toy') + '</span><div class="grow"><b class="ell">' + esc(c.nama || 'Pengunjung ' + c.sesi.slice(0, 4).toUpperCase()) + '</b><div class="meta"><span class="ell">' + esc(c.ringkas || '') + '</span><span class="small muted">' + esc(tgl(c.terakhir)) + '</span>' + (c.catatan ? '<span class="small" style="color:var(--danger)">' + esc(c.catatan) + '</span>' : '') + '</div></div>' + (c.belum ? '<span class="chip chip-no">' + c.belum + ' baru</span>' : c.status === 'admin' ? '<span class="chip chip-amber">Admin</span>' : '') + '</button>').join('')
        : '<div class="empty">' + I('forum') + '<p>Belum ada percakapan.</p></div>';
    };
    const load = () => A.api('chat.list').then(r => { if (r.success && m.isConnected) { list = r.data; Store.set('a:chat', list); draw(); } else if (!r.success && !list) q('[data-cl]').innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; });
    draw(); load(); chatTimer = setInterval(() => { if (!m.isConnected) return clearInterval(chatTimer); if (!document.hidden) load(); }, 15000);
    q('[data-rf]').onclick = load;
    q('[data-cff]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; filt = b.dataset.v; m.querySelectorAll('[data-cff] .pill').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    q('[data-cl]').onclick = e => { const b = e.target.closest('[data-sesi]'); if (b) chatSheet(b.dataset.sesi, load); };
    const cs = q('[data-cs]');
    if (cs) {
      const SP = [{ k: 'chat_aktif', t: 'Aktifkan chat di situs', type: 'switch', yaTidak: 1, hint: 'Tombol chat muncul di pojok kanan bawah' },
        { k: 'chat_mode', t: 'Cara menjawab', type: 'select', opts: [['bot', 'Bot otomatis — jawab dari data toko (gratis, instan)'], ['ai', 'Asisten AI — Gemini, lebih luwes (perlu kunci API gratis)'], ['admin', 'Admin balas manual — semua pesan ke dasbor']] },
        { k: 'chat_admin', t: 'Izinkan "Bicara dengan admin"', type: 'switch', yaTidak: 1, hint: 'Di mode bot/AI pelanggan bisa beralih ke admin; admin mendapat notifikasi WA' },
        { k: 'chat_nama', t: 'Nama asisten', ph: 'Asisten ' + (s.nama_toko || 'Toko') }, { k: 'chat_sapa', t: 'Sapaan pembuka', type: 'textarea', rows: 2, ph: 'Halo! 👋 Ada yang bisa dibantu?' },
        { k: 'chat_ai_model', t: 'Model AI', ph: 'gemini-2.5-flash-lite', hint: 'Biarkan kosong untuk bawaan (paling hemat kuota gratis)' },
        { k: 'chat_ai_instruksi', t: 'Instruksi tambahan untuk AI (opsional)', type: 'textarea', rows: 3, ph: 'Mis. Ongkos custom mulai Rp150rb. Toko libur hari Minggu.' }];
      const sv = Object.assign({ chat_mode: 'bot', chat_admin: 'YA' }, s);
      cs.innerHTML = form(SP, sv) + '<button class="btn btn-ink btn-block" data-go>' + I('save') + 'Simpan Pengaturan Chat</button>';
      cs.onsubmit = async e => { e.preventDefault(); const r = await saveSet(read(cs, SP), cs.querySelector('[data-go]')); if (r.success) { A.toast('Pengaturan chat disimpan'); VIEWS.chat(m); } };
      const ck = q('[data-ck]');
      const kunci = d => { ck.innerHTML = '<p class="muted small" style="margin-top:0">Buat kunci gratis di <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> (login akun Google → <b>Create API key</b>), lalu tempel di sini. Kunci disimpan aman di server (Script Properties), tidak pernah tampil di situs.</p>' +
        '<form class="f" data-kf><div class="fld"><label>Kunci API</label><input name="key" autocomplete="off" placeholder="' + (d && d.ada ? esc(d.mask) + ' (tersimpan — isi untuk mengganti)' : 'AIza…') + '"></div><div class="row wrap" style="gap:8px"><button class="btn btn-ink btn-sm" data-sv>' + I('key') + 'Simpan kunci</button>' + (d && d.ada ? '<button type="button" class="btn btn-ghost btn-sm" data-uji>' + I('science') + 'Uji AI</button><button type="button" class="btn btn-ghost btn-sm" data-hps style="color:var(--danger)">' + I('delete') + 'Hapus</button>' : '') + '</div></form><div data-hasil class="mt8"></div>' +
        '<p class="muted small">Kuota gratis Gemini terbatas per menit/hari. Bila kuota habis, chat otomatis memakai bot data toko. Pada paket gratis, Google dapat memakai isi percakapan untuk meningkatkan layanannya — jangan minta data pribadi sensitif di chat.</p>';
        const kf = ck.querySelector('[data-kf]');
        kf.onsubmit = async e => { e.preventDefault(); const v = kf.key.value.trim(); if (!v) return; const r = await call('chat.ai', { key: v }, kf.querySelector('[data-sv]')); if (r.success) kunci(r.data); };
        const u = ck.querySelector('[data-uji]'); if (u) u.onclick = async () => { const r = await call('chat.ai', { uji: 'Berapa harga emas 24K hari ini dan di mana alamat toko?' }, u, { silent: true }); if (r.success && r.data.uji) ck.querySelector('[data-hasil]').innerHTML = r.data.uji.ok ? '<div class="note">' + I('smart_toy') + '<div><b>Jawaban AI:</b><br>' + esc(r.data.uji.teks).replace(/\n/g, '<br>') + '</div></div>' : '<div class="note red">' + I('error') + '<div>AI gagal: ' + esc(r.data.uji.err) + '</div></div>'; };
        const h = ck.querySelector('[data-hps]'); if (h) h.onclick = async () => { if (!await A.confirm('Hapus kunci API AI?', 'Hapus', true)) return; const r = await call('chat.ai', { key: '__HAPUS__' }, h); if (r.success) kunci(r.data); };
      };
      A.api('chat.ai', {}).then(r => kunci(r.success ? r.data : null));
    }
  };
  function chatSheet(sesi, done) {
    clearInterval(chatSheet._t);
    const o = A.sheet('<div class="adm-chat"><div class="ac-info" data-ai></div><div class="ac-body" data-ab><div class="skel" style="height:160px"></div></div>' +
      '<form class="ac-in" data-af><textarea name="t" rows="2" placeholder="Tulis balasan…" maxlength="1500"></textarea><button class="btn btn-ink" data-go>' + I('send') + 'Kirim</button></form>' +
      '<div class="row wrap mt8" style="gap:6px" data-aa></div></div>', { title: 'Percakapan', lg: true });
    const box = o.querySelector('.adm-chat'), body = box.querySelector('[data-ab]');
    const fmt = t => esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
    let sesiData = null, n = -1;
    const draw = d => {
      sesiData = d.sesi;
      box.querySelector('[data-ai]').innerHTML = '<b>' + esc(d.sesi.nama || 'Pengunjung') + '</b>' + (d.sesi.hp ? ' · <a href="' + esc(A.waUrl(d.sesi.hp, '')) + '" target="_blank" rel="noopener">' + esc(hp08(d.sesi.hp)) + '</a>' : '') + ' · ' + (d.sesi.status === 'admin' ? '<span class="chip chip-amber">Ditangani admin</span>' : '<span class="chip">Dijawab asisten</span>');
      if (d.pesan.length !== n) { n = d.pesan.length; body.innerHTML = d.pesan.map(x => '<div class="cm ' + (x.dari === 'tamu' ? 'bt' : 'me') + '"><small>' + esc(x.dari === 'tamu' ? 'Pelanggan' : x.dari === 'admin' ? (x.admin || 'Admin') : x.dari === 'ai' ? 'Asisten AI' : 'Bot') + ' · ' + esc(tgl(x.waktu)) + '</small><div class="cb">' + fmt(x.teks) + '</div></div>').join('') || '<p class="muted small">Belum ada pesan.</p>'; body.scrollTop = body.scrollHeight; }
      box.querySelector('[data-aa]').innerHTML = (d.sesi.hp ? '<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="' + esc(A.waUrl(d.sesi.hp, 'Halo ' + (d.sesi.nama || '') + ', ini admin ' + ((B().settings || {}).nama_toko || '') + ' menindaklanjuti chat Anda di situs kami.')) + '">' + I('chat') + 'Lanjut di WhatsApp</a>' : '') +
        (d.sesi.status === 'admin' ? '<button class="btn btn-ghost btn-sm" data-tt>' + I('smart_toy') + 'Selesai — kembalikan ke asisten</button>' : '') + '<button class="btn btn-ghost btn-sm" data-hh style="color:var(--danger)">' + I('delete') + 'Hapus</button>';
    };
    const ambil = () => A.api('chat.baca', { sesi }).then(r => { if (r.success && box.isConnected) draw(r.data); else if (!box.isConnected) clearInterval(chatSheet._t); });
    ambil(); chatSheet._t = setInterval(() => { if (!box.isConnected) { clearInterval(chatSheet._t); done && done(); return; } if (!document.hidden) ambil(); }, 5000);
    const f = box.querySelector('[data-af]');
    f.onsubmit = async e => { e.preventDefault(); const t = f.t.value.trim(); if (!t) return; const r = await call('chat.balas', { sesi, teks: t }, f.querySelector('[data-go]'), { silent: true }); if (r.success) { f.t.value = ''; ambil(); } };
    f.t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && innerWidth > 700) { e.preventDefault(); f.requestSubmit(); } });
    box.querySelector('[data-aa]').onclick = async e => {
      if (e.target.closest('[data-tt]')) { const r = await call('chat.tutup', { sesi }, e.target.closest('button')); if (r.success) ambil(); }
      if (e.target.closest('[data-hh]')) { if (!await A.confirm('Hapus percakapan ini?', 'Hapus', true)) return; const r = await call('chat.hapus', { sesi }, e.target.closest('button')); if (r.success) { o.close(); done && done(); } }
    };
  }

  /* ======================= POSTER & WIDGET HALAMAN ======================= */
  VIEWS.halaman = function (m) {
    const s = vals();
    const W = [{ k: 'kat_harga_tampil', t: 'Tampilkan widget harga emas di Katalog', type: 'switch', yaTidak: 1, hint: 'Kartu ringkas harga per gram di atas daftar produk' },
      { k: 'kat_harga_kadar', t: 'Kadar yang tampil (maks. 6)', hint: 'Pisahkan koma, urutan sesuai keinginan. Mis. 24K, 22K, 18K, 17K' },
      { k: 'flash_di_katalog', t: 'Banner Flash Sale di Katalog', type: 'switch', yaTidak: 1, hint: 'Hanya muncul saat Flash Sale sedang/akan berlangsung' },
      { k: 'flash_di_galeri', t: 'Banner Flash Sale di Galeri', type: 'switch', yaTidak: 1 }];
    const kd = ((B().emas || {}).kadar || []).map(k => k.kode);
    m.innerHTML = head('Poster & Widget Halaman') +
      '<div class="panel"><div class="panel-h"><h3>' + I('widgets') + 'Widget & banner promo</h3></div><form class="f" data-w>' + form(W, s) +
      (kd.length ? '<div class="row wrap" style="gap:6px">' + kd.map(k => '<button type="button" class="chip" data-kd="' + esc(k) + '">+ ' + esc(k) + '</button>').join('') + '</div>' : '') +
      '<button class="btn btn-ink btn-block mt8" data-go>' + I('save') + 'Simpan Widget</button></form></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('wallpaper') + 'Poster di atas halaman</h3></div><p class="muted small" style="margin-top:0">Pasang gambar promo/pengumuman di bagian atas halaman fitur. Ukuran ideal 1200×500 px (melebar). Nyalakan hanya yang diperlukan.</p><div class="pst-list" data-pl></div></div>';
    const wf = m.querySelector('[data-w]');
    wf.onclick = e => { const b = e.target.closest('[data-kd]'); if (!b) return; const i = wf.querySelector('[name="kat_harga_kadar"]'), cur = i.value.split(',').map(x => x.trim()).filter(Boolean); if (cur.indexOf(b.dataset.kd) < 0 && cur.length < 6) cur.push(b.dataset.kd); i.value = cur.join(', '); };
    wf.onsubmit = async e => { e.preventDefault(); const r = await saveSet(read(wf, W), wf.querySelector('[data-go]')); if (r.success) A.toast('Widget disimpan'); };
    const pl = m.querySelector('[data-pl]');
    pl.innerHTML = A.POSTER_PAGES.map(([pg, nm]) => { const k = 'poster_' + pg.replace(/-/g, '_'), on = String(s[k + '_on']).toUpperCase() === 'YA';
      return '<details class="pst"' + (on ? ' open' : '') + '><summary><span class="pst-th" style="background-image:url(\'' + esc(img(s[k + '_img'] || '', 200)) + '\')">' + (s[k + '_img'] ? '' : I('image')) + '</span><span class="grow"><b>' + esc(nm) + '</b><small>' + (on ? 'Tampil' : 'Tidak tampil') + '</small></span><span class="chip ' + (on ? 'chip-ok' : '') + '">' + (on ? 'ON' : 'OFF') + '</span></summary>' +
        '<form class="f" data-pg="' + pg + '">' + form([{ k: k + '_on', t: 'Tampilkan poster', type: 'switch', yaTidak: 1 }, { k: k + '_img', t: 'Gambar poster', type: 'image', folder: 'Banner' }, { k: k + '_link', t: 'Saat diklik (opsional)', ph: '#/flash-sale atau https://…', hint: 'Kosongkan bila poster hanya pengumuman' }], s) +
        '<button class="btn btn-ink btn-sm" data-go>' + I('save') + 'Simpan</button></form></details>'; }).join('');
    pl.querySelectorAll('form[data-pg]').forEach(f => { bindUploads(f); f.onsubmit = async e => { e.preventDefault(); const k = 'poster_' + f.dataset.pg.replace(/-/g, '_');
      const spec = [{ k: k + '_on', type: 'switch', yaTidak: 1 }, { k: k + '_img' }, { k: k + '_link' }], d = read(f, spec);
      if (String(d[k + '_on']).toUpperCase() === 'YA' && !d[k + '_img']) return A.toast('Unggah gambar poster dulu', 'err');
      const r = await saveSet(d, f.querySelector('[data-go]')); if (r.success) { A.toast('Poster disimpan'); VIEWS.halaman(m); } }; });
  };
  /* ======================= v7: BERANDA DESKTOP & HALAMAN INFO ======================= */
  VIEWS.info = function (m) {
    const s = vals(), D = A.INFO_DEF || {};
    const L = [{ k: 'desktop_landing', t: 'Aktifkan beranda khusus desktop (layar ≥ 1024 px)', type: 'switch', yaTidak: 1, hint: 'Tampilan HP tidak berubah. Saat dimatikan, PC memakai tampilan link bio biasa.' },
      { k: 'dl_judul', t: 'Judul besar', ph: s.nama_toko || 'Nama toko' }, { k: 'dl_sub', t: 'Kalimat pembuka', type: 'textarea', rows: 2, ph: s.tagline || '' },
      { k: 'info_tentang_ringkas', t: 'Ringkasan toko (footer & jawaban chat)', type: 'textarea', rows: 2 }];
    const P = [['tentang', 'Tentang Kami', 'storefront'], ['syarat', 'Syarat & Ketentuan', 'gavel'], ['privasi', 'Kebijakan Privasi', 'shield']];
    m.innerHTML = head('Beranda Desktop & Info') +
      '<div class="panel"><div class="panel-h"><h3>' + I('desktop_windows') + 'Beranda desktop profesional</h3><a class="btn btn-soft btn-sm" href="../#/" target="_blank" rel="noopener">' + I('open_in_new') + 'Lihat</a></div><form class="f" data-l>' + form(L, s) + '<button class="btn btn-ink btn-block mt8" data-go>' + I('save') + 'Simpan</button></form></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('article') + 'Halaman info</h3></div><p class="muted small" style="margin-top:0">Format sederhana: baris diawali <b>## </b> = judul, <b>- </b> = poin. Kata {toko}, {wa}, {alamat} terisi otomatis. Kosongkan untuk memakai teks bawaan.</p>' +
      '<div class="row wrap" style="gap:6px;margin-bottom:8px">' + form([{ k: 'info_tautan_tampil', t: 'Tautan info di bawah link bio (HP)', type: 'switch', yaTidak: 1 }], { info_tautan_tampil: s.info_tautan_tampil || 'YA' }) + '</div>' +
      P.map(([k, n, ic]) => '<details class="pst"><summary><span class="pst-th">' + I(ic) + '</span><span class="grow"><b>' + esc(s['info_' + k + '_judul'] || n) + '</b><small class="muted"> · ' + (s['info_' + k] ? 'teks sendiri' : 'teks bawaan') + '</small></span>' + I('expand_more') + '</summary>' +
        '<form class="f" data-ik="' + k + '">' + form([{ k: 'info_' + k + '_judul', t: 'Judul halaman', ph: n }].concat(k === 'tentang' ? [{ k: 'info_tentang_foto', t: 'Foto toko (opsional)', type: 'image', folder: 'Banner' }] : [{ k: 'info_' + k + '_tgl', t: 'Tanggal berlaku', ph: 'mis. 10 Desember 2026', half: 1 }]).concat([{ k: 'info_' + k, t: 'Isi halaman', type: 'textarea', rows: 12 }]), Object.assign({}, s, { ['info_' + k]: s['info_' + k] || D[k] || '' })) +
        '<div class="row" style="gap:8px"><button class="btn btn-ink btn-sm" data-go>' + I('save') + 'Simpan</button><button type="button" class="btn btn-soft btn-sm" data-def>' + I('restart_alt') + 'Pakai teks bawaan</button><a class="btn btn-soft btn-sm" href="../#/' + k + '" target="_blank" rel="noopener">' + I('visibility') + 'Lihat</a></div></form></details>').join('') + '</div>';
    const BB = [{ k: 'buyback_pot_baik', t: 'Potongan nota — kondisi mulus (%)', ph: '8', half: 1 }, { k: 'buyback_pot_pakai', t: 'Potongan nota — ada bekas pakai (%)', ph: '10', half: 1 },
      { k: 'buyback_kebijakan', t: 'Teks ketentuan buyback sendiri (opsional)', type: 'textarea', rows: 5, hint: 'Kosongkan untuk memakai teks bawaan yang rapi (3 poin + penjelasan) di halaman Jual Emas' }];
    m.insertAdjacentHTML('beforeend', '<div class="panel"><div class="panel-h"><h3>' + I('currency_exchange') + 'Ketentuan & kalkulator buyback nota</h3><a class="btn btn-soft btn-sm" href="../#/jual-emas" target="_blank" rel="noopener">' + I('visibility') + 'Lihat</a></div><form class="f" data-bb>' + form(BB, { buyback_pot_baik: s.buyback_pot_baik || '8', buyback_pot_pakai: s.buyback_pot_pakai || '10', buyback_kebijakan: s.buyback_kebijakan || '' }) + '<button class="btn btn-ink btn-block" data-go>' + I('save') + 'Simpan</button></form></div>');
    const bbf = m.querySelector('[data-bb]'); bbf.onsubmit = async e => { e.preventDefault(); const d = read(bbf, BB); if (!(+d.buyback_pot_baik >= 0 && +d.buyback_pot_pakai >= +d.buyback_pot_baik && +d.buyback_pot_pakai <= 50)) return A.toast('Isi persen 0–50, dan potongan "bekas pakai" ≥ "mulus"', 'err'); const r = await saveSet(d, bbf.querySelector('[data-go]')); if (r.success) A.toast('Ketentuan buyback disimpan'); };
    const lf = m.querySelector('[data-l]');
    lf.onsubmit = async e => { e.preventDefault(); const r = await saveSet(read(lf, L), lf.querySelector('[data-go]')); if (r.success) A.toast('Beranda desktop disimpan'); };
    const tt = m.querySelector('[name="info_tautan_tampil"]'); if (tt) tt.onchange = () => saveSet({ info_tautan_tampil: tt.checked ? 'YA' : 'TIDAK' });
    m.querySelectorAll('form[data-ik]').forEach(f => { bindUploads(f); const k = f.dataset.ik;
      f.querySelector('[data-def]').onclick = () => { f.querySelector('[name="info_' + k + '"]').value = D[k] || ''; A.toast('Teks bawaan dimuat — tekan Simpan'); };
      f.onsubmit = async e => { e.preventDefault(); const sp = [{ k: 'info_' + k + '_judul' }, { k: 'info_tentang_foto' }, { k: 'info_' + k + '_tgl' }, { k: 'info_' + k }], d = read(f, sp);
        if (d['info_' + k] === (D[k] || '')) d['info_' + k] = '';
        const r = await saveSet(d, f.querySelector('[data-go]')); if (r.success) A.toast('Halaman disimpan'); }; });
  };
  /* ======================= v7: KARTU STEMPEL (kasir + pelanggan + pengaturan) ======================= */
  let stpTab = 'kasir', stpScan = null, stpSel = null, stpF = 'semua', stpJenisIdx = 0;
  const situsDasar = () => { const h = location.href.split('#')[0].split('?')[0]; return /\/admin\/?(index\.html)?$/.test(h) ? h.replace(/admin\/?(index\.html)?$/, '') : /\/p\/admin(\.html)?$/.test(h) ? location.origin + '/' : h.replace(/[^/]*$/, ''); };
  const dots = (st, cfg) => { const hd = {}; (cfg.hadiah || []).forEach(h => hd[h.n] = 1); return '<div class="kas-dots">' + Array.from({ length: cfg.slot }, (x, i) => '<i class="' + (i < st.saldo ? 'on' : '') + (hd[i + 1] ? ' gift' : '') + '">' + (hd[i + 1] ? I('redeem') : i < st.saldo ? I('check') : '') + '</i>').join('') + '</div>'; };
  function stopScan() { if (stpScan) { try { stpScan.stop(); } catch (e) { } stpScan = null; } }
  VIEWS.stempel = function (m) {
    stopScan();
    const tabs = [['kasir', 'Scan & Stempel', 'qr_code_scanner'], ['pelanggan', 'Pelanggan & Sapa', 'groups']].concat(isSA() ? [['setelan', 'Pengaturan & QR Toko', 'settings']] : []);
    if (!tabs.some(t => t[0] === stpTab)) stpTab = 'kasir';
    m.innerHTML = head('Kartu Stempel') + '<div class="tabs" role="tablist">' + tabs.map(t => '<button data-t="' + t[0] + '"' + (t[0] === stpTab ? ' class="on"' : '') + '>' + I(t[2]) + t[1] + '</button>').join('') + '</div><div data-tb></div>';
    m.querySelector('.tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; stpTab = b.dataset.t; stopScan(); m.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); tab(); };
    const tab = () => { const box = m.querySelector('[data-tb]'); ({ kasir: stpKasir, pelanggan: stpPelanggan, setelan: stpSetelan })[stpTab](box, m); };
    tab();
  };
  function stpKasir(box) {
    const s = vals();
    if (String(s.stempel_aktif).toUpperCase() !== 'YA') { box.innerHTML = '<div class="note">' + I('info') + '<div>Program kartu stempel belum aktif. ' + (isSA() ? 'Aktifkan di tab <b>Pengaturan & QR Toko</b>.' : 'Minta superadmin mengaktifkan.') + '</div></div>'; return; }
    box.innerHTML = '<div class="panel"><div class="panel-h"><h3>' + I('qr_code_scanner') + 'Scan QR kartu pelanggan</h3></div>' +
      '<div data-cam></div><button class="btn btn-ink btn-block" data-cambtn>' + I('photo_camera') + 'Buka kamera & scan</button>' +
      '<form class="row mt12" data-cari style="gap:8px"><input class="inp grow" name="q" placeholder="Atau ketik no. HP / nama pelanggan" autocomplete="off" style="min-width:0"><button class="btn btn-soft" data-go>' + I('search') + 'Cari</button></form>' +
      '<p class="muted small" style="margin:8px 0 0">Pelanggan baru? Minta scan <b>QR Toko</b> di meja kasir, daftar, lalu tunjukkan QR kartunya.</p></div><div data-hasil></div>';
    const hasil = box.querySelector('[data-hasil]');
    const tampil = (list, cfg) => {
      if (!list.length) { hasil.innerHTML = '<div class="empty">' + I('person_search') + '<p>Pelanggan tidak ditemukan. Pastikan sudah daftar member.</p></div>'; return; }
      if (list.length === 1) return panelMember(hasil, list[0], cfg);
      hasil.innerHTML = '<div class="panel"><div class="list">' + list.map((x, i) => '<button class="li" data-i="' + i + '"><span class="avatar-i">' + I('person') + '</span><div class="grow"><b class="ell">' + esc(x.nama) + '</b><div class="meta">' + esc(x.hp) + ' · ' + x.state.saldo + '/' + cfg.slot + ' stempel</div></div>' + I('chevron_right') + '</button>').join('') + '</div></div>';
      hasil.querySelectorAll('[data-i]').forEach(b => b.onclick = () => panelMember(hasil, list[+b.dataset.i], cfg));
    };
    const cari = async (data, btn) => { const r = await call('stp.cari', data, btn, { silent: 1 }); if (r.success) tampil(r.data.hasil, r.data.cfg); };
    const f = box.querySelector('[data-cari]');
    f.onsubmit = e => { e.preventDefault(); const q = f.q.value.trim(); if (q.length < 3) return A.toast('Ketik minimal 3 huruf/angka', 'err'); cari({ q }, f.querySelector('[data-go]')); };
    box.querySelector('[data-cambtn]').onclick = async ev => {
      const b = ev.currentTarget; if (stpScan) { stopScan(); box.querySelector('[data-cam]').innerHTML = ''; b.innerHTML = I('photo_camera') + 'Buka kamera & scan'; return; }
      b.innerHTML = I('stop_circle') + 'Tutup kamera';
      stpScan = await mulaiScan(box.querySelector('[data-cam]'), kode => { stopScan(); box.querySelector('[data-cam]').innerHTML = ''; b.innerHTML = I('photo_camera') + 'Scan pelanggan berikutnya'; if (navigator.vibrate) navigator.vibrate(60); cari({ kode }); });
      if (!stpScan) b.innerHTML = I('photo_camera') + 'Buka kamera & scan';
    };
    if (stpSel) { const x = stpSel; stpSel = null; cari({ q: x }); }
  }
  /* pemindai QR: BarcodeDetector (Android/Chrome) → cadangan jsQR (iPhone) */
  async function mulaiScan(wrap, onKode) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { A.toast('Kamera tidak tersedia di perangkat/browser ini. Gunakan pencarian nomor HP.', 'err'); return null; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); }
    catch (e) { A.toast('Izin kamera ditolak. Izinkan kamera di browser, atau cari dengan nomor HP.', 'err'); return null; }
    wrap.innerHTML = '<div class="kas-scan mt8"><video playsinline muted autoplay></video></div><p class="muted small center" style="margin:6px 0 10px">Arahkan ke QR di HP pelanggan</p>';
    const v = wrap.querySelector('video'); v.srcObject = stream; try { await v.play(); } catch (e) { }
    let aktif = true, det = null;
    if ('BarcodeDetector' in window) { try { det = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { det = null; } }
    if (!det && !window.jsQR) await new Promise(r => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js'; s.onload = s.onerror = r; document.head.appendChild(s); });
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    const loop = async () => {
      if (!aktif) return;
      try {
        let teks = '';
        if (det) { const r = await det.detect(v); if (r && r[0]) teks = r[0].rawValue; }
        else if (window.jsQR && v.videoWidth) { cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0); const q = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height); if (q) teks = q.data; }
        if (teks) { if (/STP\./.test(teks)) { aktif = false; onKode(teks); return; } A.toast('Itu bukan QR kartu stempel', 'err'); }
      } catch (e) { }
      setTimeout(loop, 220);
    };
    loop();
    return { stop() { aktif = false; stream.getTracks().forEach(t => t.stop()); } };
  }
  function panelMember(box, x, cfg) {
    const st = x.state, ini = String(x.nama || '?').trim().charAt(0).toUpperCase();
    box.innerHTML = '<div class="panel"><div class="kas-mem"><span class="av">' + esc(ini) + '</span><div class="grow"><b style="font:700 16px var(--f-head)">' + esc(x.nama) + '</b><div class="muted small">' + esc(x.hp) + ' · ' + (st.terakhir ? 'terakhir ' + (st.hari === 0 ? 'hari ini' : st.hari + ' hari lalu') : 'belum pernah') + ' · ' + (st.kunjungan || 0) + ' kunjungan</div></div>' +
      '<div style="text-align:right"><b style="font:800 26px var(--f-head);color:var(--amber-ink)">' + st.saldo + '</b><span class="muted">/' + cfg.slot + '</span></div></div>' + dots(st, cfg) +
      (st.siap.length ? '<div class="note ok">' + I('celebration') + '<div><b>Hadiah siap ditukar</b><div class="row wrap mt8" style="gap:6px">' + st.siap.map(h => '<button class="btn btn-amber btn-sm" data-tukar="' + h.n + '">' + I('redeem') + 'Tukar: ' + esc(h.label) + '</button>').join('') + '</div></div></div>'
        : st.berikut ? '<p class="muted small" style="margin:0 0 10px">Tinggal <b>' + st.berikut.sisa + '</b> stempel lagi → ' + esc(st.berikut.label) + '</p>' : '') +
      '<div class="muted small" style="margin-top:6px">Jenis transaksi</div><div class="kas-jenis" data-jenis>' + (cfg.jenis || ['Belanja perhiasan']).map((j, i) => '<button type="button" data-j="' + esc(j) + '"' + (i === (stpJenisIdx < (cfg.jenis || []).length ? stpJenisIdx : 0) ? ' class="on"' : '') + '>' + esc(j) + '</button>').join('') + '</div>' +
      '<div class="row" style="gap:8px;margin-top:8px"><select class="inp" data-jml style="width:84px">' + [1, 2, 3].map(n => '<option value="' + n + '">+' + n + '</option>').join('') + '</select><input class="inp grow" data-cat placeholder="Catatan (opsional, mis. no. nota)" style="min-width:0"></div>' +
      '<button class="btn btn-amber btn-block btn-lg mt8" data-plus>' + I('add_circle') + 'Tambah Stempel</button>' +
      '<div class="row wrap mt8" style="gap:6px"><button class="btn btn-ghost btn-sm" data-rw>' + I('history') + 'Riwayat</button>' + (isSA() ? '<button class="btn btn-ghost btn-sm" data-kor>' + I('edit_note') + 'Koreksi / pindah kartu kertas</button>' : '') + waBtn(x.hp, 'Halo kak ' + String(x.nama).split(' ')[0] + ', terima kasih sudah berbelanja di ' + ((B().settings || {}).nama_toko || '') + '. Kartu stempel kakak sekarang ' + st.saldo + '/' + cfg.slot + '.', 'Kirim info') + '</div></div>';
    const plus = async (paksa) => {
      const btn = box.querySelector('[data-plus]');
      const jb = box.querySelector('[data-jenis] .on');
      const r = await A.api('stp.tambah', { member_id: x.id, jumlah: +box.querySelector('[data-jml]').value, catatan: box.querySelector('[data-cat]').value, transaksi: jb ? jb.dataset.j : '', paksa: !!paksa });
      if (!r.success) {
        if (r.data && r.data.code === 'JEDA') { if (await A.confirm(r.message + '\n\nTetap tambahkan stempel?', 'Ya, ada transaksi baru')) plus(true); return; }
        return A.toast(r.message, 'err');
      }
      if (A.sound) A.sound('ok'); if (navigator.vibrate) navigator.vibrate([25, 45, 110]);
      A.toast('✓ ' + r.message + (r.data.hadiahBaru.length ? ' · 🎁 hadiah terbuka!' : ''));
      x.state = r.data.state; panelMember(box, x, cfg); btn.blur();
    };
    box.querySelector('[data-plus]').onclick = () => plus(false);
    box.querySelectorAll('[data-j]').forEach((b, i) => b.onclick = () => { stpJenisIdx = i; box.querySelectorAll('[data-j]').forEach(z => z.classList.toggle('on', z === b)); });
    box.querySelectorAll('[data-tukar]').forEach(b => b.onclick = async () => {
      const h = st.siap.find(z => z.n === +b.dataset.tukar);
      if (!(await A.confirm('Tukar hadiah "' + h.label + '" untuk ' + x.nama + '?' + (h.n >= cfg.slot ? '\nKartu akan dimulai dari awal.' : ''), 'Tukar sekarang'))) return;
      const r = await call('stp.tukar', { member_id: x.id, n: h.n }, b); if (r.success) { x.state = r.data.state; panelMember(box, x, cfg); }
    });
    box.querySelector('[data-rw]').onclick = async () => {
      const r = await A.api('stp.riwayat', { member_id: x.id }); if (!r.success) return A.toast(r.message, 'err');
      A.sheet('<div class="list">' + (r.data.riwayat.length ? r.data.riwayat.map(z => '<div class="li"><span class="avatar-i">' + I(z.jenis === 'TUKAR' ? 'redeem' : z.jenis === 'KOREKSI' ? 'edit_note' : 'add_circle') + '</span><div class="grow"><b class="ell">' + (z.jenis === 'TUKAR' ? 'Tukar: ' + esc(z.hadiah) : (z.jumlah > 0 ? '+' : '') + z.jumlah + ' stempel' + (z.jenis === 'KOREKSI' ? ' (koreksi)' : z.transaksi ? ' · ' + esc(z.transaksi) : '')) + '</b><div class="meta">' + esc([new Date(z.waktu).toLocaleString('id-ID'), z.kasir, z.cabang, z.catatan].filter(Boolean).join(' · ')) + '</div></div></div>').join('') : '<div class="empty"><p>Belum ada riwayat.</p></div>') + '</div>', { title: 'Riwayat · ' + x.nama });
    };
    const kb = box.querySelector('[data-kor]'); if (kb) kb.onclick = () => {
      const o = A.sheet('<form class="f"><p class="muted" style="margin:0">Tambah (mis. <b>6</b>) atau kurangi (mis. <b>-1</b>) stempel. Untuk memindahkan kartu kertas lama, isi jumlah stempelnya & tulis alasannya.</p><div class="fld"><label>Jumlah</label><input name="jumlah" inputmode="numeric" required></div><div class="fld"><label>Alasan (wajib)</label><input name="catatan" required placeholder="Pindahan kartu kertas"></div><button class="btn btn-ink btn-block" data-s>' + I('save') + 'Simpan koreksi</button></form>', { title: 'Koreksi stempel' });
      const f = o.querySelector('form'); f.onsubmit = async e => { e.preventDefault(); const r = await call('stp.koreksi', { member_id: x.id, jumlah: f.jumlah.value, catatan: f.catatan.value }, f.querySelector('[data-s]')); if (r.success) { o.close(); x.state = r.data.state; panelMember(box, x, cfg); } };
    };
  }
  async function stpPelanggan(box, m) {
    box.innerHTML = '<div class="skel" style="height:220px"></div>';
    const r = await A.api('stp.daftar', {}); if (!box.isConnected) return;
    if (!r.success) { box.innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; return; }
    const d = r.data, k = d.ringkas, mx = Math.max(1, ...d.harian.map(x => x.n));
    box.innerHTML = '<div class="kpis"><div class="kpi dark"><span>' + I('loyalty') + 'Pemegang kartu</span><b>' + k.pemegang + '</b><small>pelanggan aktif</small></div><div class="kpi"><span>' + I('hourglass_bottom') + 'Lama tak mampir</span><b>' + k.lama + '</b><small>≥ ' + d.cfg.lamaHari + ' hari</small></div>' +
      '<div class="kpi"><span>' + I('redeem') + 'Hadiah siap</span><b>' + k.siap + '</b><small>belum ditukar</small></div><div class="kpi"><span>' + I('add_circle') + 'Stempel bulan ini</span><b>' + k.stempelBulan + '</b><small>' + k.tukarBulan + ' hadiah ditukar</small></div></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('bar_chart') + 'Stempel per hari (14 hari)</h3></div><div class="kas-bars">' + d.harian.map(x => '<div title="' + esc(x.tgl) + ': ' + x.n + '"><b>' + (x.n || '') + '</b><i style="height:' + Math.round(x.n / mx * 64) + 'px"></i><small>' + x.tgl.slice(8) + '</small></div>').join('') + '</div></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('groups') + 'Pelanggan</h3></div><div class="row wrap" style="gap:6px;margin-bottom:10px">' + [['semua', 'Semua'], ['lama', 'Lama tidak mampir'], ['siap', 'Hadiah siap']].map(f => '<button class="chip' + (f[0] === stpF ? ' on' : '') + '" data-f="' + f[0] + '">' + f[1] + '</button>').join('') + '<input class="inp" data-q placeholder="Cari nama / HP" style="flex:1;min-width:140px;width:auto"></div><div class="list" data-l></div></div>';
    const draw = () => {
      const q = box.querySelector('[data-q]').value.toLowerCase();
      const L = d.rows.filter(x => (stpF === 'semua' || (stpF === 'lama' ? x.lama : x.state.siap.length)) && (!q || (x.nama + ' ' + x.hp).toLowerCase().indexOf(q) > -1));
      box.querySelector('[data-l]').innerHTML = L.length ? L.slice(0, 300).map(x => '<div class="li"><span class="avatar-i"' + (x.lama ? ' style="background:var(--danger-soft);color:var(--danger)"' : '') + '>' + I(x.lama ? 'hourglass_bottom' : x.state.siap.length ? 'redeem' : 'person') + '</span><div class="grow"><b class="ell">' + esc(x.nama) + '</b><div class="meta">' + x.state.saldo + '/' + d.cfg.slot + ' stempel · ' + (x.state.hari === null ? 'belum ada kunjungan' : x.state.hari === 0 ? 'mampir hari ini' : x.state.hari + ' hari lalu') + (x.state.berikut ? ' · kurang ' + x.state.berikut.sisa + ' → ' + esc(x.state.berikut.label) : '') + '</div></div>' +
        '<div class="row" style="gap:6px">' + waBtn(x.hp, x.sapa, 'Sapa') + '<button class="btn btn-ghost btn-sm" data-buka="' + esc(x.hp) + '">' + I('open_in_new') + '</button></div></div>').join('') : '<div class="empty">' + I('groups') + '<p>Belum ada pelanggan di daftar ini.</p></div>';
      box.querySelectorAll('[data-buka]').forEach(b => b.onclick = () => { stpSel = b.dataset.buka; stpTab = 'kasir'; VIEWS.stempel(m); });
    };
    box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { stpF = b.dataset.f; box.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    box.querySelector('[data-q]').oninput = draw; draw();
  }
  function stpSetelan(box) {
    const s = Object.assign({ stempel_model: 'metal', stempel_aksen: '#D4AF37', stempel_sub: 'LOYALTY PASS', stempel_jenis: 'Belanja perhiasan\nCuci emas\nBeli kotak perhiasan\nServis / patri perhiasan\nJual emas (buyback)\nLainnya', stempel_aktif: 'TIDAK', stempel_judul: 'Kartu Stempel Digital', stempel_hadiah: '5|Gratis cuci emas\n10|Potongan 10% perhiasan\n15|Souvenir eksklusif', stempel_jeda_jam: '12', stempel_lama_hari: '21', stempel_ikon: 'diamond', stempel_warna: '#7A1F2B',
      stempel_info: 'Dapatkan 1 stempel setiap transaksi. Tunjukkan QR kartu ini ke kasir.', stempel_sapa: 'Halo kak {nama} 👋\nKami kangen nih di {toko}. Kartu stempel kakak sudah {saldo}/{slot} — tinggal {sisa} stempel lagi untuk dapat *{hadiah}* 🎁\nYuk mampir lagi ya!', stempel_notif: 'TIDAK' }, vals());
    ['stempel_hadiah', 'stempel_sapa', 'stempel_info', 'stempel_judul'].forEach(k => { if (!vals()[k]) s[k] = s[k]; });
    const SP = [{ k: 'stempel_aktif', t: 'Aktifkan program kartu stempel', type: 'switch', yaTidak: 1, hint: 'Menu Kartu Stempel muncul untuk pelanggan' },
      { k: 'stempel_judul', t: 'Nama program', half: 1 }, { k: 'stempel_ikon', t: 'Ikon stempel', type: 'select', half: 1, opts: [['diamond', 'Berlian'], ['star', 'Bintang'], ['favorite', 'Hati'], ['workspace_premium', 'Medali'], ['auto_awesome', 'Kilau'], ['local_florist', 'Bunga']] },
      { k: 'stempel_hadiah', t: 'Hadiah (satu per baris: jumlah|hadiah)', type: 'textarea', rows: 4, hint: 'Contoh 5|Gratis cuci emas. Angka terbesar = jumlah kotak di kartu (maks. 30); kartu mulai baru setelah hadiah terakhir ditukar.' },
      { k: 'stempel_jeda_jam', t: 'Batas stempel per pelanggan', type: 'select', half: 1, opts: [['0', 'Tanpa batas'], ['6', '1× per 6 jam'], ['12', '1× per 12 jam'], ['20', '1× per hari']] },
      { k: 'stempel_lama_hari', t: 'Dianggap "lama tidak mampir"', type: 'select', half: 1, opts: ['14', '21', '30', '45', '60'].map(x => [x, x + ' hari'])  },
      { k: 'stempel_sub', t: 'Tulisan kecil di depan kartu', ph: 'LOYALTY PASS', half: 1 }, { k: 'stempel_model', t: 'Model kartu', type: 'select', half: 1, opts: [['metal', 'Metal'], ['glossy', 'Glossy'], ['flat', 'Flat'], ['gambar', 'Gambar kustom']] },
      { k: 'stempel_warna', t: 'Warna utama (hex)', ph: '#7A1F2B', half: 1 }, { k: 'stempel_aksen', t: 'Warna aksen (hex)', ph: '#D4AF37', half: 1 },
      { k: 'stempel_bg_depan', t: 'Gambar latar sisi depan (model Gambar kustom)', type: 'image', folder: 'Banner', hint: 'Ukuran ideal 1600 × 1009 px' },
      { k: 'stempel_bg_belakang', t: 'Gambar latar sisi belakang', type: 'image', folder: 'Banner', hint: 'Bagian stempel — pilih gambar yang tidak ramai' },
      { k: 'stempel_jenis', t: 'Jenis transaksi (satu per baris)', type: 'textarea', rows: 5, hint: 'Dipilih kasir saat memberi stempel & tampil di riwayat pelanggan' },
      { k: 'stempel_notif', t: 'Kirim WA otomatis ke pelanggan saat dapat stempel', type: 'switch', yaTidak: 1, hint: 'Butuh WhatsApp (Fonnte) aktif' },
      { k: 'stempel_info', t: 'Keterangan di kartu', type: 'textarea', rows: 2 },
      { k: 'stempel_sapa', t: 'Template pesan "Sapa" (pelanggan lama tidak mampir)', type: 'textarea', rows: 4, hint: 'Kata otomatis: {nama} {toko} {saldo} {slot} {sisa} {hadiah}' }];
    const url = situsDasar() + '#/stempel';
    box.innerHTML = '<div class="panel"><div class="panel-h"><h3>' + I('style') + 'Desain kartu</h3></div><div class="stp-prev-adm" data-pv></div>' +
      '<div class="muted small">Model kartu</div><div class="lc-models">' + [['metal', 'Metal'], ['glossy', 'Glossy'], ['flat', 'Flat'], ['gambar', 'Gambar']].map(x => '<button type="button" data-model="' + x[0] + '"><i></i>' + x[1] + '</button>').join('') + '</div>' +
      '<div class="muted small">Warna siap pakai</div><div class="lc-presets">' + Object.entries(A.STEMPEL_PRESET || {}).map(([k, v]) => '<button type="button" data-pre="' + k + '" title="' + k + '" style="background:linear-gradient(135deg,' + v[0] + ' 50%,' + v[1] + ' 50%)"></button>').join('') + '</div>' +
      '<p class="muted small" style="margin:0">Atur lebih lanjut (warna hex, gambar latar) di form Pengaturan kartu di bawah. Tekan Simpan setelah selesai.</p></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('settings') + 'Pengaturan kartu</h3><a class="btn btn-soft btn-sm" href="' + esc(url) + '" target="_blank" rel="noopener">' + I('visibility') + 'Lihat kartu</a></div><form class="f" data-s>' + form(SP, s) + '<button class="btn btn-ink btn-block mt8" data-go>' + I('save') + 'Simpan</button></form></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('qr_code_2') + 'QR Toko untuk meja kasir</h3><button class="btn btn-soft btn-sm" data-print>' + I('print') + 'Cetak</button></div><p class="muted small" style="margin-top:0">Cetak & pasang di meja kasir. Pelanggan scan → daftar member → kartu stempel digital langsung jadi.</p>' +
      '<div class="stp-poster" data-poster><small style="letter-spacing:.1em;text-transform:uppercase;opacity:.7">' + esc(s.nama_toko || '') + '</small><h3>' + esc(s.stempel_judul) + '</h3><div style="opacity:.85;font-size:13px">Scan untuk daftar & kumpulkan stempel tiap belanja</div><div class="q">' + (window.QR ? QR.svg(url, { ecl: 'M' }) : '') + '</div><div style="font-size:12px;opacity:.75">' + esc(url.replace(/^https?:\/\//, '')) + '</div></div></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('help') + 'Panduan singkat kasir</h3></div><ol class="muted small" style="margin:0;padding-left:18px;line-height:1.8"><li>Pelanggan baru scan <b>QR Toko</b> → daftar dengan nama & WhatsApp.</li><li>Saat bayar, buka <b>Kartu Stempel → Scan & Stempel</b>, scan QR di HP pelanggan → <b>Tambah Stempel</b>.</li><li>Jika hadiah terbuka, tombol <b>Tukar</b> muncul → klik setelah hadiah diberikan.</li><li>Pemilik memantau tab <b>Pelanggan & Sapa</b> → tekan <b>Sapa</b> untuk mengirim pesan WhatsApp siap kirim.</li><li>Kartu kertas lama? Gunakan <b>Koreksi</b> untuk memindahkan jumlah stempelnya.</li></ol></div>';
    const f = box.querySelector('[data-s]');
    bindUploads(f);
    const fv = k => { const x = f.querySelector('[name="' + k + '"]'); return x ? x.value : ''; };
    const pratinjau = () => {
      if (!A.kartuStempel) return;
      const hd = []; String(fv('stempel_hadiah')).split('\n').forEach(b => { const mm = b.trim().match(/^(\d{1,2})\s*[|:=-]\s*(.+)$/); if (mm) hd.push({ n: +mm[1], label: mm[2] }); }); hd.sort((a, b) => a.n - b.n);
      const slot = Math.max(5, Math.min(30, (hd[hd.length - 1] || { n: 10 }).n));
      const d = { cfg: { slot, hadiah: hd, ikon: fv('stempel_ikon') || 'diamond', warna: fv('stempel_warna') || '#7A1F2B', aksen: fv('stempel_aksen') || '#D4AF37', model: fv('stempel_model') || 'metal', sub: fv('stempel_sub') || 'LOYALTY PASS',
        judul: fv('stempel_judul'), info: fv('stempel_info'), toko: s.nama_toko, logo: s.logo_url, bgDepan: fv('stempel_bg_depan'), bgBelakang: fv('stempel_bg_belakang') },
        state: { saldo: Math.max(0, slot - 2), ditukar: [], siap: [] }, member: { nama: 'Rina Wulandari' }, kode: 'STP.CONTOH', kodePendek: 'LRVA-KUSA' };
      const pv = box.querySelector('[data-pv]'), b = !!pv.querySelector('.lc.flip'); pv.innerHTML = A.kartuStempel(d, { belakang: b }); A.bindKartu(pv);
      box.querySelectorAll('[data-model]').forEach(x => x.classList.toggle('on', x.dataset.model === d.cfg.model));
      box.querySelectorAll('[data-pre]').forEach(x => { const v = A.STEMPEL_PRESET[x.dataset.pre]; x.classList.toggle('on', v[0].toLowerCase() === String(d.cfg.warna).toLowerCase()); });
    };
    const setF = (k, v) => { const x = f.querySelector('[name="' + k + '"]'); if (x) { x.value = v; x.dispatchEvent(new Event('change', { bubbles: true })); } };
    box.querySelectorAll('[data-model]').forEach(b => b.onclick = () => { setF('stempel_model', b.dataset.model); pratinjau(); });
    box.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { const v = A.STEMPEL_PRESET[b.dataset.pre]; setF('stempel_warna', v[0]); setF('stempel_aksen', v[1]); pratinjau(); });
    f.addEventListener('input', pratinjau); f.addEventListener('change', pratinjau); pratinjau();
    f.onsubmit = async e => { e.preventDefault(); const d = read(f, SP);
      if (!String(d.stempel_hadiah).split('\n').some(b => /^\s*\d{1,2}\s*[|:=-]\s*\S/.test(b))) return A.toast('Isi minimal satu hadiah, format 5|Gratis cuci emas', 'err');
      const r = await saveSet(d, f.querySelector('[data-go]')); if (r.success) A.toast('Pengaturan kartu stempel disimpan'); };
    box.querySelector('[data-print]').onclick = () => {
      const w = window.open('', '_blank'); if (!w) return A.toast('Izinkan pop-up untuk mencetak', 'err');
      w.document.write('<!doctype html><meta charset="utf-8"><title>QR Kartu Stempel</title><style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0}.p{width:320px;padding:28px;border-radius:24px;text-align:center;color:#FFF7E6;background:#2B2113;-webkit-print-color-adjust:exact;print-color-adjust:exact}.p h3{color:#fff;font-size:22px;margin:6px 0}.q{background:#fff;padding:12px;border-radius:16px;margin:14px auto;width:230px}.q svg{width:100%;height:auto;display:block}</style><div class="p">' + box.querySelector('[data-poster]').innerHTML + '</div><script>setTimeout(function(){print()},300)<\/script>');
      w.document.close();
    };
  }

  /* ======================= v7: JADWAL SHARE WHATSAPP ======================= */
  const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const SUMBER = { produk: ['diamond', 'Produk'], galeri: ['photo_library', 'Foto galeri'], promo: ['campaign', 'Promo / slide'], teks: ['notes', 'Teks saja'] };
  let jdwData = null;
  VIEWS.jadwal = async function (m) {
    m.innerHTML = head('Jadwal Share WhatsApp') + '<div data-jb><div class="skel" style="height:260px"></div></div>';
    const r = await A.api('jdw.data'); if (!m.isConnected) return;
    if (!r.success) { m.querySelector('[data-jb]').innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; return; }
    jdwData = r.data; jdwGambar(m);
  };
  function jdwGambar(m) {
    const d = jdwData, box = m.querySelector('[data-jb]'), gAktif = d.grup.filter(g => g.aktif !== false);
    const ringkasT = j => { let t = {}; try { t = JSON.parse(j.target || '{}'); } catch (e) { } return [(t.grup || []).length ? (t.grup || []).length + ' grup' : '', t.member ? 'maks ' + (t.member_maks || 30) + ' pelanggan' : '', String(t.manual || '').trim() ? 'nomor manual' : ''].filter(Boolean).join(' + ') || '—'; };
    const hariT = h => { const a = String(h === '' || h == null ? '0,1,2,3,4,5,6' : h).split(',').filter(x => x !== '').map(Number); return a.length === 7 ? 'Setiap hari' : a.join(',') === '1,2,3,4,5,6' ? 'Senin–Sabtu (Minggu libur)' : a.map(i => HARI[i]).join(', '); };
    const cek = [[d.token, 'Token Fonnte tersimpan', 'Isi token di WhatsApp & Notifikasi → Pengaturan'], [d.waSaklar, 'Saklar WhatsApp otomatis ON', 'Nyalakan WhatsApp di WhatsApp & Notifikasi'],
      [d.pemicu, 'Pemicu latar (pasangTrigger) aktif', 'Di editor Apps Script jalankan fungsi pasangTrigger sekali'], [String(d.set.aktif).toUpperCase() === 'YA', 'Mesin jadwal ON', 'Nyalakan di panel Mesin jadwal di bawah']];
    box.innerHTML = '<div class="panel"><div class="panel-h"><h3>' + I('fact_check') + 'Cek kesiapan</h3><a class="btn btn-soft btn-sm" href="#/notif">' + I('forum') + 'WhatsApp & Notifikasi</a></div><div class="list">' +
      cek.map(c => '<div class="li"><span class="avatar-i" style="background:' + (c[0] ? 'var(--ok-soft);color:var(--ok)' : 'var(--danger-soft);color:var(--danger)') + '">' + I(c[0] ? 'check_circle' : 'error') + '</span><div class="grow"><b>' + c[1] + '</b>' + (c[0] ? '' : '<div class="meta">' + c[2] + '</div>') + '</div></div>').join('') + '</div>' +
      (d.antri ? '<p class="muted small" style="margin:8px 0 0">' + d.antri + ' pesan jadwal masih antre — dikirim bertahap tiap menit.</p>' : '') +
      ((d.gagal || []).length ? '<div class="note red mt8">' + I('error') + '<div><b>Pengiriman terakhir gagal</b>' + d.gagal.map(x => '<div class="small">' + esc(x.tujuan) + ': ' + esc(x.respon || '-') + '</div>').join('') + '<div class="small mt8">Cek status perangkat di Fonnte (harus <i>connect</i>) & kuota paket. Bila paket tidak mendukung gambar, pesan otomatis dikirim ulang sebagai teks.</div></div></div>' : '') + '</div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('schedule_send') + 'Mesin jadwal</h3><span class="chip">' + esc(d.zona) + ' · ' + esc(d.kini) + '</span></div><form class="f" data-set>' +
      form([{ k: 'aktif', t: 'Jalankan semua jadwal otomatis', type: 'switch', yaTidak: 1, hint: 'Dicek tiap menit oleh pemicu latar (pasangTrigger)' }, { k: 'url_situs', t: 'Alamat situs untuk link di pesan', ph: 'https://namatoko.com/', hint: 'Terisi otomatis; ubah bila memakai domain/Blogger sendiri' }, { k: 'libur_tgl', t: 'Tanggal libur (tidak kirim)', ph: '2026-12-25, 2027-01-01', hint: 'Format TTTT-BB-HH, pisahkan koma' }],
        { aktif: d.set.aktif, url_situs: d.set.url_situs || situsDasar(), libur_tgl: d.set.libur_tgl }) + '<button class="btn btn-ink btn-block" data-go>' + I('save') + 'Simpan</button></form></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('event_repeat') + 'Jadwal (' + d.jadwal.length + ')</h3><button class="btn btn-amber btn-sm" data-add>' + I('add') + 'Jadwal baru</button></div>' +
      (d.jadwal.length ? '' : '<div class="row wrap" style="gap:6px;margin-bottom:8px"><span class="muted small">Buat cepat:</span><button class="chip" data-cepat="pagi">Pagi 08:00 · 3 produk acak</button><button class="chip" data-cepat="siang">Siang 12:00 · 2 produk</button><button class="chip" data-cepat="sore">Sore 16:00 · 2 foto galeri</button></div>') +
      '<div class="list">' + (d.jadwal.length ? d.jadwal.slice().sort((a, b) => String(a.jam).localeCompare(String(b.jam))).map(j => '<div class="li" style="align-items:flex-start"><span class="avatar-i">' + I(SUMBER[j.sumber] ? SUMBER[j.sumber][0] : 'send') + '</span><div class="grow" style="min-width:0"><b class="ell">' + esc(j.jam) + ' · ' + esc(j.nama) + (j.aktif === false ? ' <span class="chip chip-no">nonaktif</span>' : '') + '</b>' +
        '<div class="meta">' + esc(hariT(j.hari)) + ' · ' + j.jumlah + ' ' + esc((SUMBER[j.sumber] || ['', j.sumber])[1].toLowerCase()) + ' (' + esc(j.mode) + ') → ' + esc(ringkasT(j)) + '</div>' + (j.terakhir_hasil ? '<div class="meta">' + esc(j.terakhir_hasil) + '</div>' : '') +
        '<div class="row wrap mt8" style="gap:6px"><button class="btn btn-soft btn-sm" data-ed="' + esc(j.id) + '">' + I('edit') + 'Ubah</button><button class="btn btn-wa btn-sm" data-run="' + esc(j.id) + '">' + I('send') + 'Kirim sekarang</button><button class="btn btn-ghost btn-sm" data-uji="' + esc(j.id) + '">' + I('science') + 'Uji ke 1 nomor</button><button class="btn btn-ghost btn-sm" data-del="' + esc(j.id) + '" aria-label="Hapus">' + I('delete') + '</button></div></div></div>').join('')
        : '<div class="empty">' + I('event_repeat') + '<p>Belum ada jadwal. Contoh: setiap pagi 3 produk ke 5 grup promosi.</p></div>') + '</div></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('groups') + 'Grup WhatsApp (' + gAktif.length + ' aktif)</h3><button class="btn btn-soft btn-sm" data-ambil>' + I('sync') + 'Ambil grup dari Fonnte</button></div>' +
      '<p class="muted small" style="margin-top:0">Nomor WhatsApp yang tersambung di Fonnte harus sudah menjadi anggota grup. Hanya grup yang dicentang yang bisa dipilih di jadwal.</p>' +
      '<div class="list">' + (d.grup.length ? d.grup.map(g => '<label class="li"><input type="checkbox" data-g="' + esc(g.id) + '"' + (g.aktif !== false ? ' checked' : '') + '><div class="grow" style="min-width:0"><b class="ell">' + esc(g.nama) + '</b><div class="meta ell">' + esc(g.id) + '</div></div><button type="button" class="btn btn-ghost btn-sm" data-gdel="' + esc(g.id) + '" aria-label="Hapus">' + I('close') + '</button></label>').join('') : '<div class="empty"><p>Belum ada grup. Tekan "Ambil grup dari Fonnte".</p></div>') + '</div>' +
      '<details class="mt8"><summary class="muted small">Tambah ID grup manual</summary><form class="row mt8" data-gadd style="gap:6px"><input name="id" placeholder="1203630xxxxxxx@g.us" class="inp grow" style="min-width:0"><input name="nama" placeholder="Nama grup" class="inp grow" style="min-width:0"><button class="btn btn-soft btn-sm">' + I('add') + '</button></form></details></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('article') + 'Template pesan</h3><button class="btn btn-soft btn-sm" data-tnew>' + I('add') + 'Template baru</button></div><div class="list">' +
      d.template.map(t => '<div class="li" style="align-items:flex-start"><span class="avatar-i">' + I((SUMBER[t.sumber] || ['notes'])[0]) + '</span><div class="grow" style="min-width:0"><b class="ell">' + esc(t.nama) + (t.bawaan ? ' <span class="chip">bawaan</span>' : '') + '</b><div class="meta" style="white-space:pre-line;max-height:4.4em;overflow:hidden">' + esc(t.isi) + '</div></div><button class="btn btn-ghost btn-sm" data-ted="' + esc(t.id) + '">' + I('edit') + '</button></div>').join('') + '</div></div>';
    const sf = box.querySelector('[data-set]');
    sf.onsubmit = async e => { e.preventDefault(); const v = read(sf, [{ k: 'aktif', type: 'switch', yaTidak: 1 }, { k: 'url_situs' }, { k: 'libur_tgl' }]); const r = await call('jdw.setelan', v, sf.querySelector('[data-go]'), { silent: 1 }); if (r.success) { jdwData = r.data; A.toast('Disimpan'); jdwGambar(m); } };
    box.querySelector('[data-add]').onclick = () => jdwEditor(m, null);
    box.querySelectorAll('[data-cepat]').forEach(b => b.onclick = () => jdwEditor(m, { pagi: { nama: 'Promosi pagi', jam: '08:00', sumber: 'produk', jumlah: 3 }, siang: { nama: 'Promosi siang', jam: '12:00', sumber: 'produk', jumlah: 2 }, sore: { nama: 'Galeri sore', jam: '16:00', sumber: 'galeri', jumlah: 2 } }[b.dataset.cepat]));
    box.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => jdwEditor(m, d.jadwal.find(j => j.id === b.dataset.ed)));
    box.querySelectorAll('[data-run]').forEach(b => b.onclick = async () => { if (!(await A.confirm('Kirim jadwal ini sekarang ke semua tujuannya?', 'Kirim'))) return; const r = await call('jdw.jalankan', { id: b.dataset.run }, b); if (r.success) VIEWS.jadwal(m); });
    box.querySelectorAll('[data-uji]').forEach(b => b.onclick = async () => { const o = A.sheet('<form class="f"><div class="fld"><label>Nomor WhatsApp untuk uji</label><input name="hp" inputmode="tel" placeholder="08xxxxxxxxxx" value="' + esc((A.user && A.user.no_wa) || '') + '" required></div><button class="btn btn-wa btn-block" data-s>' + I('send') + 'Kirim uji</button></form>', { title: 'Uji kirim' }); const f = o.querySelector('form'); f.onsubmit = async e => { e.preventDefault(); const r = await call('jdw.jalankan', { id: b.dataset.uji, uji: f.hp.value }, f.querySelector('[data-s]')); if (r.success) o.close(); }; });
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!(await A.confirm('Hapus jadwal ini?', 'Hapus', true))) return; const r = await call('jdw.hapus', { id: b.dataset.del }, b, { silent: 1 }); if (r.success) { jdwData = r.data; jdwGambar(m); } });
    box.querySelector('[data-ambil]').onclick = async e => { const r = await call('grup.ambil', {}, e.currentTarget, { silent: 1 }); if (r.success) { jdwData = r.data; A.toast(r.data.grup.length + ' grup tersimpan'); jdwGambar(m); } };
    box.querySelectorAll('[data-g]').forEach(c => c.onchange = async () => { const g = d.grup.find(x => x.id === c.dataset.g); const r = await call('grup.simpan', Object.assign({}, g, { aktif: c.checked }), null, { silent: 1 }); if (r.success) jdwData = r.data; });
    box.querySelectorAll('[data-gdel]').forEach(b => b.onclick = async e => { e.preventDefault(); const r = await call('grup.hapus', { id: b.dataset.gdel }, b, { silent: 1 }); if (r.success) { jdwData = r.data; jdwGambar(m); } });
    const ga = box.querySelector('[data-gadd]'); ga.onsubmit = async e => { e.preventDefault(); const r = await call('grup.simpan', { id: ga.id.value.trim(), nama: ga.nama.value.trim() }, null, { silent: 1 }); if (r.success) { jdwData = r.data; jdwGambar(m); } };
    box.querySelector('[data-tnew]').onclick = () => tplEditor(m, null);
    box.querySelectorAll('[data-ted]').forEach(b => b.onclick = () => tplEditor(m, d.template.find(t => t.id === b.dataset.ted)));
  }
  function jdwEditor(m, j) {
    const d = jdwData, baru = !j || !j.id; j = Object.assign({ nama: '', aktif: true, hari: '1,2,3,4,5,6', jam: '08:00', sumber: 'produk', filter: '', jumlah: 3, mode: 'acak', template_id: '', lampir_gambar: true }, j || {});
    let t = {}; try { t = JSON.parse(j.target || '{}'); } catch (e) { }
    const hs = String(j.hari === '' ? '0,1,2,3,4,5,6' : j.hari).split(',');
    const o = A.sheet('<form class="f jdw-ed">' +
      '<div class="f2"><div class="fld"><label>Nama jadwal</label><input name="nama" value="' + esc(j.nama) + '" placeholder="Promosi pagi"></div><div class="fld"><label>Jam kirim</label><input name="jam" type="time" value="' + esc(j.jam) + '" required></div></div>' +
      '<div class="fld"><label>Hari</label><div class="row wrap" style="gap:6px">' + HARI.map((h, i) => '<label class="chip"><input type="checkbox" name="hari" value="' + i + '"' + (hs.indexOf(String(i)) > -1 ? ' checked' : '') + '> ' + h + '</label>').join('') + '</div><div class="hint">Hapus centang Minggu untuk libur di hari Minggu.</div></div>' +
      '<div class="f2"><div class="fld"><label>Yang dibagikan</label><select name="sumber">' + Object.keys(SUMBER).map(k => '<option value="' + k + '"' + (k === j.sumber ? ' selected' : '') + '>' + SUMBER[k][1] + '</option>').join('') + '</select></div>' +
      '<div class="fld"><label>Jumlah per kirim</label><select name="jumlah">' + [1, 2, 3, 4, 5, 6, 8, 10].map(n => '<option' + (n === +j.jumlah ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div></div>' +
      '<div class="f2"><div class="fld"><label>Cara memilih</label><select name="mode">' + [['acak', 'Acak (tidak mengulang yang baru dikirim)'], ['terbaru', 'Terbaru dulu'], ['bergilir', 'Bergilir berurutan']].map(x => '<option value="' + x[0] + '"' + (x[0] === j.mode ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div>' +
      '<div class="fld"><label>Saring (opsional)</label><input name="filter" value="' + esc(j.filter) + '" placeholder="mis. Cincin, 24K, custom"></div></div>' +
      '<div class="fld"><label>Template pesan</label><select name="template_id"></select></div>' +
      '<div class="fld"><label>Tujuan: grup WhatsApp</label><div style="max-height:220px;overflow:auto">' + (d.grup.filter(g => g.aktif !== false).map(g => '<label class="jdw-g"><input type="checkbox" name="grup" value="' + esc(g.id) + '"' + ((t.grup || []).indexOf(g.id) > -1 ? ' checked' : '') + '><span class="grow ell">' + esc(g.nama) + '</span></label>').join('') || '<p class="muted small" style="margin:6px">Belum ada grup aktif — ambil dari Fonnte dulu.</p>') + '</div></div>' +
      '<label class="row" style="justify-content:space-between;padding:6px 0"><span><b style="font:600 14px var(--f-body)">Kirim juga ke pelanggan member</b><div class="hint">Dipilih acak tiap kirim; pelanggan yang minta berhenti (opt-out CRM) dilewati</div></span><span class="switch"><input type="checkbox" name="member"' + (t.member ? ' checked' : '') + '><i></i></span></label>' +
      '<div class="fld"><label>Maks. pelanggan per kirim</label><select name="member_maks">' + [10, 20, 30, 50, 100, 200].map(n => '<option' + (n === (+t.member_maks || 30) ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
      '<div class="fld"><label>Nomor manual (opsional)</label><textarea name="manual" rows="2" placeholder="0812…, 0813…">' + esc(t.manual || '') + '</textarea></div>' +
      '<label class="row" style="justify-content:space-between;padding:6px 0"><span><b style="font:600 14px var(--f-body)">Lampirkan gambar produk/galeri</b><div class="hint">Gambar tampil di grup & chat pelanggan. Butuh paket Fonnte yang mendukung lampiran.</div></span><span class="switch"><input type="checkbox" name="lampir"' + (j.lampir_gambar !== false ? ' checked' : '') + '><i></i></span></label>' +
      '<label class="row" style="justify-content:space-between;padding:6px 0"><b style="font:600 14px var(--f-body)">Jadwal aktif</b><span class="switch"><input type="checkbox" name="aktif"' + (j.aktif !== false ? ' checked' : '') + '><i></i></span></label>' +
      '<button type="button" class="btn btn-soft btn-block" data-prv>' + I('preview') + 'Pratinjau pesan</button><div data-pv></div>' +
      '<button class="btn btn-ink btn-block mt8" data-s>' + I('save') + 'Simpan jadwal</button></form>', { title: baru ? 'Jadwal baru' : 'Ubah jadwal', lg: 1 });
    const f = o.querySelector('form'), tsel = f.querySelector('[name=template_id]');
    const isiT = () => { const s = f.sumber.value, L = d.template.filter(x => x.sumber === s).concat(d.template.filter(x => x.sumber !== s)); tsel.innerHTML = L.map(x => '<option value="' + esc(x.id) + '"' + (x.id === j.template_id ? ' selected' : '') + '>' + esc(x.nama) + (x.sumber !== s ? ' (' + SUMBER[x.sumber][1] + ')' : '') + '</option>').join(''); };
    isiT(); f.sumber.onchange = isiT;
    const data = () => ({ id: baru ? '' : j.id, nama: f.nama.value, jam: f.jam.value, hari: [...f.querySelectorAll('[name=hari]:checked')].map(x => x.value).join(','), sumber: f.sumber.value, jumlah: +f.jumlah.value, mode: f.mode.value, filter: f.filter.value, template_id: tsel.value,
      target: { grup: [...f.querySelectorAll('[name=grup]:checked')].map(x => x.value), member: f.member.checked, member_maks: +f.member_maks.value, manual: f.manual.value }, lampir_gambar: f.lampir.checked, aktif: f.aktif.checked });
    f.querySelector('[data-prv]').onclick = async e => {
      const r = await call('jdw.pratinjau', data(), e.currentTarget, { silent: 1 }); if (!r.success) return;
      f.querySelector('[data-pv]').innerHTML = '<p class="muted small">' + r.data.kandidat + ' isi tersedia untuk dibagikan.</p>' + r.data.contoh.map(c => '<div class="wa-prev">' + (c.gambar && f.lampir.checked ? '<img src="' + esc(c.gambar) + '" alt="">' : '') + '<div>' + esc(c.teks).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>') + '</div></div>').join('');
    };
    f.onsubmit = async e => { e.preventDefault(); const v = data(); if (!v.hari) return A.toast('Pilih minimal satu hari', 'err');
      const r = await call('jdw.simpan', v, f.querySelector('[data-s]'), { silent: 1 }); if (r.success) { jdwData = r.data; o.close(); A.toast('Jadwal disimpan'); jdwGambar(m); } };
  }
  function tplEditor(m, t) {
    t = t || { nama: '', sumber: 'produk', isi: '' };
    const PH = ['{salam}', '{judul}', '{detail}', '{harga}', '{link}', '{toko}', '{wa}', '{jenis}', '{nama}', '{hari}', '{tanggal}'];
    const o = A.sheet('<form class="f"><div class="f2"><div class="fld"><label>Nama template</label><input name="nama" value="' + esc(t.nama) + '" required></div><div class="fld"><label>Untuk</label><select name="sumber">' + Object.keys(SUMBER).map(k => '<option value="' + k + '"' + (k === t.sumber ? ' selected' : '') + '>' + SUMBER[k][1] + '</option>').join('') + '</select></div></div>' +
      '<div class="fld"><label>Isi pesan</label><textarea name="isi" rows="9" required>' + esc(t.isi) + '</textarea><div class="row wrap mt8" style="gap:4px">' + PH.map(p => '<button type="button" class="chip" data-ph="' + p + '">' + p + '</button>').join('') + '</div><div class="hint">*teks* = tebal di WhatsApp. {salam} = Selamat pagi/siang/sore otomatis. {nama} = nama pelanggan (untuk grup: "kak").</div></div>' +
      '<div class="row" style="gap:8px"><button class="btn btn-ink grow" data-s>' + I('save') + 'Simpan</button>' + (t.id ? '<button type="button" class="btn btn-ghost" data-h>' + I('delete') + (t.bawaan ? 'Sembunyikan' : 'Hapus') + '</button>' : '') + '</div></form>', { title: t.id ? 'Ubah template' : 'Template baru', lg: 1 });
    const f = o.querySelector('form');
    f.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { const a = f.isi, p = a.selectionStart || a.value.length; a.value = a.value.slice(0, p) + b.dataset.ph + a.value.slice(p); a.focus(); });
    f.onsubmit = async e => { e.preventDefault(); const r = await call('tpl.simpan', { id: t.id || '', nama: f.nama.value, sumber: f.sumber.value, isi: f.isi.value }, f.querySelector('[data-s]'), { silent: 1 }); if (r.success) { jdwData = r.data; o.close(); jdwGambar(m); } };
    const h = f.querySelector('[data-h]'); if (h) h.onclick = async () => { const r = await call('tpl.hapus', { id: t.id }, h, { silent: 1 }); if (r.success) { jdwData = r.data; o.close(); jdwGambar(m); } };
  }
  /* ======================= v8: LINK PRATINJAU (Open Graph) ======================= */
  VIEWS.og = async function (m) {
    m.innerHTML = head('Link Pratinjau') + '<div data-ob><div class="skel" style="height:240px"></div></div>';
    const r = await A.api('og.data'); if (!m.isConnected) return;
    const box = m.querySelector('[data-ob]');
    if (!r.success) { box.innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; return; }
    const d = r.data, siap = d.aktif === 'YA' && d.token && d.repo;
    box.innerHTML = '<div class="og-demo"><div class="og-bubble"><div class="og-card"><div class="og-img">' + I('image') + '</div><div class="og-tx"><b>Cincin Emas 24K Motif Daun — Rp2.450.000</b><span>Cincin · 24K · 2,1 gr • ' + esc((B().settings || {}).nama_toko || 'Toko Emas') + '</span><small>' + esc((d.base || 'namaanda.github.io/toko-link/').replace(/^https?:\/\//, '')) + '</small></div></div><span class="og-url">' + esc(d.base || 'https://…/produk/…') + '</span></div>' +
      '<p class="muted small">Seperti Shopee: setiap produk, foto galeri & halaman punya <b>gambar, judul, harga & deskripsi sendiri</b> saat link dibagikan ke WhatsApp, Facebook, Telegram atau X.</p></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I(siap ? 'check_circle' : 'settings') + 'Status: ' + (siap ? 'aktif' : 'belum aktif') + '</h3>' + (siap ? '<button class="btn btn-amber btn-sm" data-sync>' + I('sync') + 'Sinkronkan sekarang</button>' : '') + '</div>' +
      (d.terakhir ? '<p class="muted small" style="margin-top:0">Terakhir diperbarui ' + esc(new Date(d.terakhir).toLocaleString('id-ID')) + '. Perubahan produk/galeri ikut otomatis tiap ±10 menit.</p>' : '') +
      (d.galat ? '<div class="note red">' + I('error') + '<div>' + esc(d.galat) + '</div></div>' : '') +
      (siap && d.contoh && d.contoh.url ? '<div class="row wrap" style="gap:6px"><a class="btn btn-soft btn-sm" target="_blank" rel="noopener" href="' + esc(d.contoh.url) + '">' + I('open_in_new') + 'Contoh: ' + esc(d.contoh.nama) + '</a><a class="btn btn-soft btn-sm" target="_blank" rel="noopener" href="https://developers.facebook.com/tools/debug/?q=' + encodeURIComponent(d.contoh.url) + '">' + I('bug_report') + 'Cek pratinjau (Facebook Debugger)</a></div>' : '') + '</div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('tune') + 'Pengaturan</h3></div><form class="f" data-f>' +
      form([{ k: 'aktif', t: 'Aktifkan link pratinjau', type: 'switch', yaTidak: 1 },
        { k: 'repo', t: 'Repo GitHub khusus bagikan', ph: 'nabirekreatif/emaskotabali-link', hint: 'Repo BARU & terpisah dari repo aplikasi (lihat panduan di bawah)' },
        { k: 'token', t: 'Token GitHub (fine-grained)', ph: d.token ? 'Tersimpan: ' + d.token + ' — kosongkan bila tidak diganti' : 'github_pat_…', hint: 'Disimpan aman di server (Script Properties), tidak pernah tampil di situs' },
        { k: 'branch', t: 'Branch', ph: 'main', half: 1 }, { k: 'base', t: 'Alamat halaman bagikan (opsional)', ph: 'otomatis: https://pemilik.github.io/nama-repo/', half: 1 },
        { k: 'judul', t: 'Judul saat link beranda dibagikan', ph: ((B().settings || {}).nama_toko || 'Toko') + ' — Toko Emas & Perhiasan' },
        { k: 'deskripsi', t: 'Deskripsi singkat', type: 'textarea', rows: 2 }, { k: 'cover', t: 'Gambar sampul (1200×630)', type: 'image', folder: 'Banner', hint: 'Kosong = gambar slide promo pertama' }],
        { aktif: d.aktif, repo: d.repo, branch: d.branch, base: d.base && !/github\.io/.test(d.base) ? d.base : '', judul: d.judul, deskripsi: d.deskripsi, cover: d.cover }) +
      '<button class="btn btn-ink btn-block" data-go>' + I('save') + 'Simpan</button></form></div>' +
      '<div class="panel"><div class="panel-h"><h3>' + I('school') + 'Panduan sekali pasang (±5 menit)</h3></div><ol class="og-steps">' +
      '<li>Di GitHub buat repository baru, mis. <b>emaskotabali-link</b> → <b>Public</b> → centang <b>Add a README file</b> → Create.</li>' +
      '<li>Repo itu → <b>Settings → Pages</b> → Source: <b>Deploy from a branch</b> → <b>main / (root)</b> → Save.</li>' +
      '<li>Buka <b>github.com/settings/personal-access-tokens/new</b> (Fine-grained) → Repository access: <b>Only select repositories</b> → pilih repo tadi → Permissions: <b>Contents: Read and write</b> → Generate → salin token.</li>' +
      '<li>Isi form di atas: repo <code>pemilik/emaskotabali-link</code> + token → aktifkan → Simpan → <b>Sinkronkan sekarang</b>.</li>' +
      '<li>Tunggu ±1 menit, lalu bagikan produk dari situs: link otomatis memakai halaman berpratinjau.</li></ol>' +
      '<p class="muted small">Kenapa repo terpisah? Supaya tidak bentrok dengan <i>git push</i> aplikasi Anda dan tidak menyentuh berkas berlisensi. Link beranda aplikasi (domain utama) memakai gambar <code>assets/og-cover.jpg</code> & judul di <code>index.html</code>.</p></div>';
    const f = box.querySelector('[data-f]');
    f.onsubmit = async e => { e.preventDefault(); const v = read(f, [{ k: 'aktif', type: 'switch', yaTidak: 1 }, { k: 'repo' }, { k: 'token' }, { k: 'branch' }, { k: 'base' }, { k: 'judul' }, { k: 'deskripsi' }, { k: 'cover' }]);
      const rr = await call('og.simpan', v, f.querySelector('[data-go]'), { silent: 1 }); if (rr.success) { A.toast('Disimpan'); if (A.refreshBoot) A.refreshBoot(); VIEWS.og(m); } };
    bindUploads(f);
    const sb = box.querySelector('[data-sync]'); if (sb) sb.onclick = async () => { const rr = await call('og.sinkron', {}, sb); if (rr.success) VIEWS.og(m); };
  };
  /* ======================= TOKO EMAS: SEWA ======================= */
  let sewaF = '';
  const SEWA_ST = ['Menunggu', 'Disetujui', 'Berjalan', 'Selesai', 'Batal'];
  VIEWS.sewa = function (m) {
    m.innerHTML = head('Sewa Perhiasan', '<a class="btn btn-ghost btn-sm" href="' + SITUS() + '#/katalog/' + encodeURIComponent('k:Sewa Pengantin') + '" target="_blank">' + I('open_in_new') + 'Katalog sewa</a>') +
      '<div class="pills" data-sf>' + [['', 'Semua']].concat(SEWA_ST.map(x => [x, x])).map(x => '<button class="pill' + (x[0] === sewaF ? ' on' : '') + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div><div class="list mt12" data-sl><div class="skel" style="height:140px"></div></div>' +
      '<div class="note mt12">' + I('info') + '<div>Pengajuan masuk dari member yang sudah unggah KTP. Status <b>Disetujui / Batal / Selesai</b> otomatis dikabarkan lewat WhatsApp (bila notifikasi WA aktif). Tombol <b>Kabari</b> membuka WhatsApp dengan pesan siap kirim — pakai bila notifikasi otomatis belum aktif/gagal.</div></div>';
    let list = Store.get('a:sewa', null);
    const draw = () => { const b = m.querySelector('[data-sl]'); if (!b || !list) return; const L = list.filter(x => !sewaF || x.status === sewaF);
      b.innerHTML = L.length ? L.map(x => '<div class="li"><span class="avatar-i">' + I('event_available') + '</span><div class="grow"><b class="ell">' + esc(x.produk_nama) + '</b><div class="meta"><span class="mono">' + esc(x.kode) + '</span><span>' + esc(x.member_nama) + ' · <a href="https://wa.me/' + esc(A.hp62(x.member_hp)) + '" target="_blank" rel="noopener">' + esc(hp08(x.member_hp)) + '</a></span><span>Mulai ' + esc(String(x.mulai).slice(0, 10)) + ' · ' + esc(x.durasi) + ' ' + (x.satuan === 'paket' ? 'paket' : 'hari') + '</span><b>' + rp(x.total) + '</b>' + (Number(x.deposit) ? '<span class="small">+ deposit ' + rp(x.deposit) + '</span>' : '') + (isSA() ? '<span class="chip">' + cabNama(x.cabang) + '</span>' : '') + '</div>' + (x.catatan ? '<div class="small muted mt8">“' + esc(x.catatan) + '”</div>' : '') + '</div>' +
        '<div class="acts"><select data-st="' + esc(x.id) + '" aria-label="Status">' + SEWA_ST.map(s => '<option' + (s === x.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select>' + waBtn(x.member_hp, PESAN.sewa(x), 'Kabari') + '</div></div>').join('') : '<div class="empty">' + I('event_available') + '<p>Belum ada pengajuan sewa.</p></div>'; };
    draw();
    A.api('sewa.list').then(r => { if (r.success) { list = r.data; Store.set('a:sewa', list); draw(); } else if (!list) m.querySelector('[data-sl]').innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; });
    m.querySelector('[data-sf]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; sewaF = b.dataset.v; m.querySelectorAll('[data-sf] .pill').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    m.querySelector('[data-sl]').onchange = async e => { const t = e.target.closest('[data-st]'); if (!t) return; const x = list.find(y => y.id === t.dataset.st), prev = x.status; x.status = t.value;
      const r = await call('sewa.status', { id: x.id, status: t.value }); if (!r.success) { x.status = prev; draw(); } else Store.set('a:sewa', list); };
  };

  /* ======================= TOKO EMAS: MEMBER ======================= */
  let memQ = '', memF = '';
  const MST = { belum: ['Belum', ''], menunggu: ['Menunggu', 'chip-amber'], terverifikasi: ['OK', 'chip-ok'], disetujui: ['Disetujui', 'chip-ok'], ditolak: ['Ditolak', 'chip-no'] };
  const mchip = (lbl, s) => '<span class="chip ' + ((MST[s] || MST.belum)[1]) + '">' + lbl + ': ' + (MST[s] || MST.belum)[0] + '</span>';
  VIEWS.member = function (m) {
    m.innerHTML = head('Member') + '<div class="search" style="margin-top:0">' + I('search') + '<input type="search" placeholder="Cari nama / nomor HP…" value="' + esc(memQ) + '" data-q></div>' +
      '<div class="pills mt12" data-mf>' + [['', 'Semua'], ['perlu', 'Perlu verifikasi'], ['disetujui', 'Izin event disetujui'], ['hitam', 'Daftar hitam'], ['nonaktif', 'Nonaktif']].map(x => '<button class="pill' + (x[0] === memF ? ' on' : '') + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div><div class="list mt12" data-ml><div class="skel" style="height:140px"></div></div>';
    let list = Store.get('a:member', null);
    const draw = () => { const b = m.querySelector('[data-ml]'); if (!b || !list) return; const q = memQ.toLowerCase();
      const L = list.filter(x => (!q || (x.nama + ' ' + x.hp).toLowerCase().indexOf(q) > -1) && (!memF || (memF === 'perlu' ? (x.ktp === 'menunggu' || x.nota === 'menunggu' || x.lelang === 'menunggu') : memF === 'disetujui' ? x.lelang === 'disetujui' : memF === 'hitam' ? !!x.blacklist : !x.aktif)));
      b.innerHTML = (L.length ? L.map(x => '<button class="li' + (x.aktif ? '' : ' off') + '" data-id="' + esc(x.id) + '" style="width:100%;text-align:left"><span class="avatar-i">' + esc((x.nama || '?').slice(0, 1).toUpperCase()) + '</span><div class="grow"><b class="ell">' + esc(x.nama) + '</b><div class="meta"><span>' + esc(hp08(x.hp)) + '</span>' + mchip('KTP', x.ktp) + mchip('Nota', x.nota) + mchip('Izin event', x.lelang) + (x.blacklist ? '<span class="chip chip-no">' + I('block') + 'Daftar hitam</span>' : '') + (x.ikut_sosmed && x.ig ? '<span class="chip chip-ok">IG ' + esc(x.ig) + '</span>' : '') + '</div></div>' + I('chevron_right') + '</button>').join('') : '<div class="empty">' + I('group') + '<p>Belum ada member.</p></div>') + '<p class="muted small center">' + L.length + ' dari ' + list.length + ' member</p>'; };
    draw();
    const load = () => A.api('member.list').then(r => { if (r.success) { list = r.data; Store.set('a:member', list); draw(); } else if (!list) m.querySelector('[data-ml]').innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; });
    load();
    const qi = m.querySelector('[data-q]'); qi.addEventListener('input', A.debounce(() => { memQ = qi.value; draw(); }, 200));
    m.querySelector('[data-mf]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; memF = b.dataset.v; m.querySelectorAll('[data-mf] .pill').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    m.querySelector('[data-ml]').onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; memberSheet(list.find(x => x.id === b.dataset.id), x => { Object.assign(list.find(y => y.id === x.id), x); Store.set('a:member', list); draw(); }); };
  };
  function memberSheet(x, done) {
    const sel = (n, v, opts) => '<select name="' + n + '">' + opts.map(o => '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
    const DOC = [['belum', 'Belum'], ['menunggu', 'Menunggu'], ['terverifikasi', 'Terverifikasi'], ['ditolak', 'Ditolak']];
    const o = A.sheet('<form class="f" novalidate><div class="row"><span class="avatar-i">' + esc((x.nama || '?').slice(0, 1)) + '</span><div class="grow"><b>' + esc(x.nama) + '</b><div class="muted small">' + esc(hp08(x.hp)) + ' · daftar ' + esc(tgl(x.dibuat)) + (x.login_terakhir ? ' · login ' + esc(tgl(x.login_terakhir)) : '') + '</div></div>' + waBtn(x.hp, PESAN.member(x), 'Kabari') + '</div>' +
      '<div class="docs mt12"><div class="doc-pv" data-doc="ktp">' + (x.adaKtp ? '<button type="button" class="btn btn-ghost btn-sm">' + I('visibility') + 'Lihat KTP</button>' : '<span class="muted small">KTP belum diunggah</span>') + '</div><div class="doc-pv" data-doc="nota">' + (x.adaNota ? '<button type="button" class="btn btn-ghost btn-sm">' + I('visibility') + 'Lihat nota</button>' : '<span class="muted small">Nota belum diunggah</span>') + '</div></div>' +
      '<p class="small mt8">Instagram: <b>' + esc(x.ig || '-') + '</b> · ' + (x.ikut_sosmed ? 'menyatakan sudah follow' : 'belum menyatakan follow') + '</p>' +
      '<div class="f2"><div class="fld"><label>Status KTP</label>' + sel('ktp', x.ktp, DOC) + '</div><div class="fld"><label>Status nota</label>' + sel('nota', x.nota, DOC) + '</div></div>' +
      '<div class="fld"><label>Izin ikut Flash Sale & Lelang Live</label>' + sel('lelang', x.lelang, [['belum', 'Belum'], ['menunggu', 'Menunggu'], ['disetujui', 'Disetujui'], ['ditolak', 'Ditolak']]) + '</div>' +
      '<div class="fld"><label>Catatan untuk member</label><input name="catatan" value="' + esc(x.catatan || '') + '" placeholder="mis. Foto KTP buram, mohon unggah ulang"></div>' +
      '<label class="row" style="justify-content:space-between;padding:6px 0"><span><b style="font:600 14px var(--f-body);color:var(--danger)">Daftar hitam Lelang Live</b><div class="muted small">Otomatis aktif bila pemenang tidak menebus. Matikan untuk memberi kesempatan lagi.</div></span><span class="switch"><input type="checkbox" name="blacklist"' + (x.blacklist ? ' checked' : '') + '><i></i></span></label>' +
      '<label class="row" style="justify-content:space-between;padding:6px 0"><b style="font:600 14px var(--f-body)">Akun aktif</b><span class="switch"><input type="checkbox" name="aktif"' + (x.aktif ? ' checked' : '') + '><i></i></span></label>' +
      '<div class="row mt8 wrap"><button type="button" class="btn btn-ghost" data-rs>' + I('lock_reset') + 'Reset sandi</button><button class="btn btn-ink grow" data-go>' + I('save') + 'Simpan</button></div>' +
      '<button type="button" class="btn btn-soft btn-block mt8" data-ok>' + I('verified') + 'Setujui semua (KTP, nota & izin event)</button></form>', { title: 'Verifikasi Member', lg: true });
    const f = o.querySelector('form');
    o.querySelectorAll('[data-doc] button').forEach(b => b.onclick = async () => { const box = b.parentNode, j = box.dataset.doc; busy(b, true, 'Memuat…');
      const r = await A.api('member.file', { id: x.id, jenis: j }); if (!r.success) { busy(b, false); return A.toast(r.message, 'err'); }
      box.innerHTML = '<img src="data:' + esc(r.data.mime) + ';base64,' + r.data.base64 + '" alt="' + j + '" style="width:100%;border-radius:12px;border:1px solid var(--line)">'; });
    f.querySelector('[data-ok]').onclick = () => { ['ktp', 'nota'].forEach(n => f[n].value = 'terverifikasi'); f.lelang.value = 'disetujui'; f.catatan.value = ''; f.requestSubmit(); };
    f.querySelector('[data-rs]').onclick = async e => { if (!await A.confirm('Buat sandi sementara untuk ' + x.nama + '?', 'Reset')) return; const r = await call('member.reset', { id: x.id }, e.currentTarget); if (r.success && r.data.sandi) A.sheet('<div class="center"><p>Sandi sementara untuk <b>' + esc(x.nama) + '</b>:</p><div class="kode mono">' + esc(r.data.sandi) + '</div><p class="muted small">WhatsApp otomatis belum aktif — sampaikan langsung ke member. Member wajib menggantinya setelah masuk.</p></div>', { title: 'Sandi Sementara', center: true }); };
    f.onsubmit = async e => { e.preventDefault(); const r = await call('member.verif', { id: x.id, ktp: f.ktp.value, nota: f.nota.value, lelang: f.lelang.value, catatan: f.catatan.value, aktif: f.aktif.checked, blacklist: f.blacklist.checked }, f.querySelector('[data-go]')); if (r.success) { done(r.data); o.close(); } };
  }

  /* ======================= TAMPILAN: Bagian · Header & Navigasi · Warna & Tema · Teks & Label ======================= */
  const GAYA_SOS = [['tombol', 'Tombol lebar'], ['bulat', 'Ikon bulat']];
  const HIDE = 'Isi tanda - (minus) untuk menyembunyikan';
  const vals = () => Object.assign({}, A.TXT_DEF, { sosmed_gaya: 'tombol', produk_judul: 'Produk Pilihan', produk_jumlah: '10' }, B().settings || {});
  async function saveSet(obj, btn) {
    const r = await call('saveSettings', { settings: obj }, btn);
    if (r.success) { A.admin.settings = r.data.settings; setBoot(A.admin); refreshPublic(); }
    return r;
  }
  const SEC_INFO = {
    profil: { i: 'account_circle', d: 'Logo, nama usaha, tagline, jam buka', spec: [{ k: 'nama_toko', t: 'Nama usaha' }, { k: 'nama_pendek', t: 'Nama aplikasi di layar HP', hint: 'Nama di bawah ikon setelah dipasang. Maks. ±12 huruf agar tidak terpotong launcher HP.' }, { k: 'tagline', t: 'Tagline' }, { k: 'logo_url', t: 'Logo (kosong = logo bawaan)', type: 'image', folder: 'Logo' }, { k: 'status_buka', t: 'Teks jam buka', hint: HIDE }] },
    hero: { i: 'view_carousel', d: 'Foto promo bergeser otomatis', link: 'banner', linkT: 'Kelola Slide Hero' },
    promo: { i: 'redeem', d: 'Kartu promo / pengumuman', spec: [{ k: 'pengumuman_aktif', t: 'Tampilkan kartu promo', type: 'switch', yaTidak: 1 }, { k: 'pengumuman_label', t: 'Label kecil' }, { k: 'pengumuman_judul', t: 'Judul' }, { k: 'pengumuman_teks', t: 'Isi', type: 'textarea', rows: 2 }] },
    menu: { i: 'apps', d: 'Tombol menu link bio (Katalog, Rekening, menu buatan sendiri…)', spec: [{ k: 'menu_bayar_chip', t: 'Label hijau pada tombol Rekening & QRIS', hint: HIDE }], tab: 'menu', tabT: 'Kelola daftar menu (tab Menu)' },
    faq: { i: 'quiz', d: 'Tanya jawab yang sering ditanyakan', faq: 1 },
    harga_emas: { i: 'monitoring', d: 'Kartu harga emas hari ini (kadar pilihan)', spec: [{ k: 'harga_judul', t: 'Judul' }, { k: 'harga_sub', t: 'Keterangan halaman harga', type: 'textarea', rows: 2 }, { k: 'harga_bio_kadar', t: 'Kadar yang tampil di kartu (maks. 4)', hint: 'Pisahkan koma, mis. 24K,22K,18K,17K' }], link: 'emas', linkT: 'Atur harga emas' },
    lelang: { i: 'gavel', d: 'Banner event Lelang Live & Flash Sale (tampil otomatis saat ada event)', link: 'bid', linkT: 'Atur Lelang Live' },
    kategori_grid: { i: 'apps', d: 'Menu kategori bergaya aplikasi — 4 kolom × 2 baris, bisa digeser', kg: 1 },
    galeri: { i: 'photo_library', d: 'Cuplikan foto semua galeri (acak, efek berjalan)', spec: [{ k: 'galeri_bio_judul', t: 'Judul bagian' },
      { k: 'galeri_bio_efek', t: 'Efek tampilan', type: 'select', opts: [['jalan', 'Berjalan (2 baris bergeser)'], ['muncul', 'Grid + efek muncul'], ['diam', 'Grid diam']], half: 1 }, { k: 'galeri_bio_jumlah', t: 'Jumlah foto', type: 'select', opts: ['4', '8', '12', '16'], half: 1 },
      { k: 'galeri_bio_acak', t: 'Urutan foto acak setiap dibuka', type: 'switch', yaTidak: 1 }], link: 'galeri', linkT: 'Kelola foto galeri' },
    produk: { i: 'view_week', d: 'Slide produk acak + Lihat semua', spec: [{ k: 'produk_judul', t: 'Judul slide' }, { k: 'produk_jumlah', t: 'Jumlah produk', type: 'select', opts: ['4', '6', '8', '10', '12', '16', '20'] }, { k: 'label_promo', t: 'Label produk diskon' }, { k: 'teks_lihat_semua', t: 'Teks tombol "Lihat semua"' }] },
    sosmed: { i: 'public', d: 'Tautan sosial media', spec: [{ k: 'sosmed_judul', t: 'Judul bagian', hint: HIDE }, { k: 'sosmed_gaya', t: 'Gaya tampilan', type: 'select', opts: GAYA_SOS }], link: 'cabang', linkT: 'Kelola tautan sosial media' },
    cabang: { i: 'storefront', d: 'Lokasi toko & kontak WhatsApp', spec: [{ k: 'cabang_judul', t: 'Judul bagian' }, { k: 'cabang_jumlah', t: 'Jumlah lokasi di link bio', type: 'select', opts: ['1', '2', '3', '4', '6'] }, { k: 'teks_chat', t: 'Teks tombol chat', half: 1 }, { k: 'teks_maps', t: 'Teks tombol peta', half: 1 }], link: 'cabang', linkT: 'Kelola daftar lokasi' }
  };
  let tampTab = 'bagian';
  VIEWS.tampilan = function (m, fr, sub) {
    const TT = TAMP_TABS.map(t => t[0]);
    if (TT.includes(sub)) tampTab = sub;
    if (isHP() && !sub) {   // HP: daftar pilihan dulu, lalu buka sub-halaman (ada tombol kembali)
      m.innerHTML = head('Tampilan Link Bio') + '<div class="adm-tiles one">' + TAMP_TABS.map(t => '<a href="#/tampilan/' + t[0] + '" data-t="' + t[0] + '">' + I(t[2]) + '<b>' + esc(t[1]) + '</b><small>' + esc(t[3]) + '</small>' + I('chevron_right') + '</a>').join('') + '</div>' +
        '<a class="btn btn-ghost btn-block mt16" href="' + SITUS() + '" target="_blank">' + I('open_in_new') + 'Lihat hasilnya di Link Bio</a>';
      return;
    }
    m.innerHTML = head(isHP() ? (TAMP_TABS.find(t => t[0] === tampTab) || [])[1] || 'Tampilan' : 'Tampilan Link Bio', '<a class="btn btn-ghost btn-sm" href="' + SITUS() + '" target="_blank">' + I('open_in_new') + 'Lihat Link Bio</a>') +
      '<div class="tabs tamp-tabs" role="tablist">' + TAMP_TABS.map(t => '<button data-t="' + t[0] + '"' + (t[0] === tampTab ? ' class="on"' : '') + '>' + t[1] + '</button>').join('') + '</div><div data-tb></div>';
    m.querySelector('.tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; tampTab = b.dataset.t; m.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); try { history.replaceState(null, '', '#/tampilan/' + tampTab); } catch (er) { } view2 = tampTab; tab(); };
    const tab = () => { const box = m.querySelector('[data-tb]'); ({ bagian: tabBagian, menu: tabMenu, header: tabHeader, warna: tabWarna, teks: tabTeks })[tampTab](box); };
    tab();
  };
  A.tampGo = t => { if (isHP()) location.hash = '#/tampilan/' + t; else { const b = document.querySelector('.tabs [data-t="' + t + '"]'); if (b) b.click(); else location.hash = '#/tampilan/' + t; } };
  function pickIcon(cur, done) {
    const o = A.sheet('<div class="icon-pick">' + A.ICON_SET.map(n => '<button type="button" data-ic="' + n + '"' + (n === cur ? ' class="on"' : '') + ' aria-label="' + n + '">' + I(n) + '</button>').join('') + '</div>', { title: 'Pilih ikon' });
    o.addEventListener('click', e => { const b = e.target.closest('[data-ic]'); if (b) { o.close(); done(b.dataset.ic); } });
  }
  /* field ikon pada form generik */
  function bindIconFields(root) {
    root.querySelectorAll('[data-iconf]').forEach(b => b.onclick = () => { const inp = root.querySelector('[name="' + b.dataset.iconf + '"]'); pickIcon(inp.value, n => { inp.value = n; b.innerHTML = I(n) + '<span>Ganti ikon</span>'; }); });
  }
  function editSection(s) {
    const inf = SEC_INFO[s.id] || {};
    if (inf.faq) return editFaq(s);
    if (inf.kg) return editKg();
    const o = A.sheet('<form class="f">' + (inf.spec ? form(inf.spec, vals()) : '') + (s.id === 'sosmed' ? '<div class="sos-prev" data-sp></div>' : '') +
      (inf.link ? '<a class="btn btn-ghost" href="#/' + inf.link + '" data-lk>' + I('open_in_new') + esc(inf.linkT) + '</a>' : '') +
      (inf.tab ? '<button type="button" class="btn btn-amber" data-tabgo="' + inf.tab + '">' + I('apps') + esc(inf.tabT) + '</button>' : '') +
      (inf.spec ? '<div class="row"><button type="button" class="btn btn-ghost" data-x>Batal</button><button class="btn btn-ink grow" data-save>' + I('save') + 'Simpan</button></div>' : '') + '</form>', { title: s.nama_bagian });
    const f = o.querySelector('form'); bindUploads(f); bindIconFields(f);
    const lk = o.querySelector('[data-lk]'); if (lk) lk.onclick = () => o.close();
    const tg = o.querySelector('[data-tabgo]'); if (tg) tg.onclick = () => { o.close(); A.tampGo(tg.dataset.tabgo); };
    const sp = o.querySelector('[data-sp]');
    const drawSp = () => { if (!sp) return; sp.className = 'sos-prev soc-wrap ' + f.sosmed_gaya.value; sp.innerHTML = '<div class="' + (f.sosmed_gaya.value === 'bulat' ? 'socs-r' : 'socs-b') + '">' + A.sosmedList((B().socials || []).filter(x => x.aktif !== false).slice(0, 4), f.sosmed_gaya.value) + '</div>'; };
    if (sp) { f.sosmed_gaya.onchange = drawSp; drawSp(); }
    f.onsubmit = async e => { e.preventDefault(); const r = await saveSet(read(f, inf.spec), f.querySelector('[data-save]')); if (r.success) o.close(); };
  }
  function tabBagian(box) {
    const secs = (B().sections || []).slice();
    box.innerHTML = '<div class="note">' + I('info') + '<div>Geser urutan dengan ▲▼, nyalakan/matikan dengan saklar, lalu ketuk <b>Atur</b> untuk mengubah isi bagian.</div></div>' +
      '<div class="panel"><div class="panel-h"><h3>Bagian Link Bio</h3><button class="btn btn-ink btn-sm" data-sv-order disabled>' + I('save') + 'Simpan Urutan</button></div><div class="order" data-order></div></div>';
    const list = box.querySelector('[data-order]'), sv = box.querySelector('[data-sv-order]');
    const dirty = () => { sv.disabled = false; sv.classList.add('btn-amber'); sv.classList.remove('btn-ink'); };
    const draw = () => {
      list.innerHTML = secs.map((s, i) => { const inf = SEC_INFO[s.id] || {};
        return '<div class="sec-row' + (s.tampil ? '' : ' off') + '"><span class="num">' + (i + 1) + '</span><span class="avatar-i">' + I(inf.i || 'widgets') + '</span>' +
          '<div class="grow"><b>' + esc(s.nama_bagian) + '</b><span class="muted small ell" style="display:block">' + esc(inf.d || '') + '</span></div>' +
          '<div class="acts"><button class="icon-btn" data-u="' + i + '" aria-label="Naik"' + (i ? '' : ' disabled') + '>' + I('arrow_upward') + '</button><button class="icon-btn" data-dn="' + i + '" aria-label="Turun"' + (i < secs.length - 1 ? '' : ' disabled') + '>' + I('arrow_downward') + '</button>' +
          '<label class="switch" title="Tampilkan"><input type="checkbox" data-t="' + i + '"' + (s.tampil ? ' checked' : '') + ' aria-label="Tampilkan ' + esc(s.nama_bagian) + '"><i></i></label>' +
          '<button class="btn btn-ghost btn-xs" data-ed="' + i + '">' + I('edit') + 'Atur</button></div></div>'; }).join('');
    };
    list.onclick = e => {
      const u = e.target.closest('[data-u]'), d = e.target.closest('[data-dn]'), ed = e.target.closest('[data-ed]');
      if (u) { const i = +u.dataset.u;[secs[i - 1], secs[i]] = [secs[i], secs[i - 1]]; draw(); dirty(); }
      if (d) { const i = +d.dataset.dn;[secs[i + 1], secs[i]] = [secs[i], secs[i + 1]]; draw(); dirty(); }
      if (ed) editSection(secs[+ed.dataset.ed]);
    };
    list.onchange = e => { const t = e.target.closest('[data-t]'); if (t) { secs[+t.dataset.t].tampil = t.checked; draw(); dirty(); } };
    draw();
    sv.onclick = async ev => { const r = await call('saveSections', { sections: secs.map(s => ({ id: s.id, tampil: s.tampil })) }, ev.currentTarget); if (r.success) { A.admin.sections = r.data.sections; setBoot(A.admin); refreshPublic(); sv.disabled = true; sv.classList.remove('btn-amber'); sv.classList.add('btn-ink'); } };
  }
  /* ======================= MENU (registri) + editor tombol header/navigasi ======================= */
  const PAGES_OPT = [['katalog', 'Katalog produk'], ['bayar', 'Rekening & QRIS'], ['layanan', 'Layanan'], ['lokasi', 'Lokasi Toko'], ['bio', 'Beranda (link bio)'], ['#/harga-emas', 'Harga Emas Hari Ini'], ['#/jual-emas', 'Jual Emas'], ['#/galeri/custom', 'Galeri Custom'], ['#/galeri/po', 'Galeri Pre-Order'], ['#/lelang', 'Lelang'], ['#/akun', 'Akun Member']];
  const BASE_IDS = ['katalog', 'bayar', 'layanan', 'lokasi'];
  function linkDesc(m) {
    const l = String(m.link || '');
    const pg = PAGES_OPT.find(x => x[0] === l); if (pg) return 'Halaman ' + pg[1];
    if (/^aksi:/.test(l)) return ({ menu: 'Buka lembar Menu', cs: 'Chat admin (WhatsApp)', install: 'Pasang aplikasi (muncul bila bisa dipasang)', tema: 'Ganti mode gelap / terang', share: 'Bagikan link + QR Code' })[l.slice(5)] || l;
    if (/^kat:/.test(l)) return 'Kategori katalog: ' + l.slice(4);
    if (/^cari:/.test(l)) return 'Cari di katalog: "' + l.slice(5) + '"';
    if (/^#\//.test(l)) return 'Halaman ' + l;
    if (/^#./.test(l)) return 'Cari di katalog: "' + l.slice(1) + '"';
    return 'Link: ' + l;
  }
  function jenisOf(l) { l = String(l || ''); if (PAGES_OPT.some(x => x[0] === l)) return 'hal'; if (/^kat:/.test(l)) return 'kat'; if (/^cari:/.test(l)) return 'cari'; return 'url'; }
  function editMenu(m, isNew, done) {
    const base = !isNew && !m.custom && BASE_IDS.indexOf(m.id) > -1, j = jenisOf(m.link);
    const kats = A.kategori();
    const o = A.sheet('<form class="f">' +
      '<label class="fld"><span>Nama menu</span><input class="inp" name="label" required maxlength="60" value="' + esc(m.label || '') + '" placeholder="Contoh: iPhone"></label>' +
      '<label class="fld"><span>Keterangan kecil (opsional)</span><input class="inp" name="sub" maxlength="90" value="' + esc(m.sub || '') + '" placeholder="Contoh: Semua seri iPhone original"></label>' +
      '<div class="fld"><span>Ikon</span><input type="hidden" name="icon" value="' + esc(m.icon || 'apps') + '"><button type="button" class="btn btn-ghost btn-sm" data-iconf="icon">' + I(m.icon || 'apps') + '<span>Ganti ikon</span></button></div>' +
      (m.kg ? form([{ k: 'img', t: 'Gambar ilustrasi (opsional — menggantikan ikon)', type: 'image', folder: 'Logo', hint: 'PNG transparan persegi ±160 px paling bagus. Kosongkan untuk memakai ikon.' }], m) : '') +
      (base ? '<div class="note">' + I('link') + '<div>Tujuan: <b>' + esc(linkDesc(m)) + '</b> (menu bawaan).</div></div>' :
        '<label class="fld"><span>Tujuan saat diklik</span><select class="inp" name="jenis">' + [['hal', 'Halaman di situs'], ['kat', 'Kategori katalog'], ['cari', 'Cari kata di katalog'], ['url', 'Link custom (#kata atau URL)']].map(x => '<option value="' + x[0] + '"' + (x[0] === j ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' +
        '<label class="fld" data-j="hal"><span>Halaman</span><select class="inp" name="hal">' + PAGES_OPT.map(x => '<option value="' + x[0] + '"' + (x[0] === m.link ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' +
        '<label class="fld" data-j="kat"><span>Kategori</span><select class="inp" name="kat">' + kats.map(c => '<option' + ('kat:' + c === m.link ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select><small class="muted">Daftar kategori diatur di tab Teks &amp; Label.</small></label>' +
        '<label class="fld" data-j="cari"><span>Kata yang dicari</span><input class="inp" name="cari" value="' + esc(j === 'cari' ? String(m.link).slice(5) : '') + '" placeholder="Contoh: iphone"></label>' +
        '<label class="fld" data-j="url"><span>Link custom</span><input class="inp" name="url" inputmode="url" autocapitalize="off" value="' + esc(j === 'url' ? m.link || '' : '') + '" placeholder="#iphone  atau  contohdomain.com/iphone"><small class="muted"><b>#kata</b> = buka katalog dengan pencarian kata itu. Alamat web (contohdomain.com/…) dibuka di tab baru.</small></label>') +
      '<div class="note" data-prev></div>' +
      '<div class="row"><button type="button" class="btn btn-ghost" data-x>Batal</button><button class="btn btn-ink grow" data-save>' + I('save') + (isNew ? 'Tambah Menu' : 'Simpan') + '</button></div></form>', { title: isNew ? 'Tambah Menu' : 'Ubah Menu' });
    const f = o.querySelector('form'); bindIconFields(f); if (m.kg) bindUploads(f);
    const linkNow = () => { if (base) return m.link; const jj = f.jenis.value; return jj === 'hal' ? f.hal.value : jj === 'kat' ? 'kat:' + f.kat.value : jj === 'cari' ? 'cari:' + f.cari.value.trim() : f.url.value.trim(); };
    const sync = () => { if (!base) f.querySelectorAll('[data-j]').forEach(x => { x.hidden = x.dataset.j !== f.jenis.value; }); const L = A.menuLink({ link: linkNow() }); f.querySelector('[data-prev]').innerHTML = I('visibility') + '<div>Saat diklik: <b>' + esc(linkDesc({ link: linkNow() })) + '</b><br><span class="muted small mono">' + esc(L.href) + '</span></div>'; };
    f.addEventListener('input', sync); f.addEventListener('change', sync); sync();
    f.onsubmit = e => {
      e.preventDefault();
      const link = linkNow();
      if (!f.label.value.trim()) return A.toast('Nama menu wajib diisi', 'err');
      if (!base && (!link || link === 'cari:' || link === 'kat:')) return A.toast('Isi tujuan menu terlebih dahulu', 'err');
      Object.assign(m, { label: f.label.value.trim(), sub: f.sub.value.trim(), icon: f.icon.value || 'apps', link }); if (m.kg) m.img = (f.querySelector('[name="img"]') || {}).value || '';
      o.close(); done(m);
    };
  }
  function tabMenu(box) {
    let menus = A.menuItems().map(x => Object.assign({}, x));
    box.innerHTML = '<div class="note">' + I('info') + '<div>Semua menu link bio ada di sini. <b>Saklar</b> = tampil/sembunyi di link bio &amp; lembar Menu. Tambah menu sendiri (misalnya kategori <b>iPhone</b>) cukup dengan memilih ikon dan tujuan link. Menu yang dibuat bisa dipasang di <b>navigasi bawah</b> dan <b>tombol header</b> (tab Header &amp; Navigasi). Perubahan langsung tersimpan.</div></div>' +
      '<div class="panel"><div class="panel-h"><h3>Daftar Menu</h3><button class="btn btn-amber btn-sm" data-add>' + I('add') + 'Tambah Menu</button></div><div data-ml></div></div>';
    const ml = box.querySelector('[data-ml]');
    const save = A.debounce(async () => { await saveSet({ menu_items: JSON.stringify(menus.map(x => ({ id: x.id, label: x.label, sub: x.sub || '', icon: x.icon, link: x.link, tampil: !!x.tampil, custom: x.custom ? 1 : undefined }))) }); }, 450);
    const draw = () => {
      ml.innerHTML = menus.length ? menus.map((m, i) => '<div class="li menu-row' + (m.tampil ? '' : ' off') + '"><span class="avatar-i">' + I(m.icon || 'apps') + '</span><div class="grow"><b class="ell">' + esc(m.label) + ' <span class="chip' + (m.custom ? ' chip-amber' : '') + '">' + (m.custom ? 'Buatan sendiri' : 'Bawaan') + '</span></b><div class="meta ell">' + esc(linkDesc(m)) + '</div></div>' +
        '<div class="acts"><button class="icon-btn" data-u="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naik">' + I('arrow_upward') + '</button><label class="switch" title="Tampilkan"><input type="checkbox" data-t="' + i + '"' + (m.tampil ? ' checked' : '') + ' aria-label="Tampilkan ' + esc(m.label) + '"><i></i></label>' +
        '<button class="icon-btn" data-e="' + i + '" aria-label="Ubah">' + I('edit') + '</button>' + (m.custom ? '<button class="icon-btn danger" data-d="' + i + '" aria-label="Hapus">' + I('delete') + '</button>' : '') + '</div></div>').join('')
        : '<div class="empty">' + I('apps') + '<p>Belum ada menu.</p></div>';
    };
    ml.onclick = async e => {
      const u = e.target.closest('[data-u]'), ed = e.target.closest('[data-e]'), d = e.target.closest('[data-d]');
      if (u) { const i = +u.dataset.u; [menus[i - 1], menus[i]] = [menus[i], menus[i - 1]]; draw(); save(); }
      if (ed) editMenu(menus[+ed.dataset.e], false, () => { draw(); save(); });
      if (d) { const m = menus[+d.dataset.d]; if (await A.confirm('Hapus menu "' + m.label + '"? Menu ini juga hilang dari navigasi/header bila dipasang.', 'Hapus', true)) { menus.splice(+d.dataset.d, 1); draw(); save(); } }
    };
    ml.onchange = e => { const t = e.target.closest('[data-t]'); if (t) { menus[+t.dataset.t].tampil = t.checked; draw(); save(); } };
    box.querySelector('[data-add]').onclick = () => editMenu({ id: 'm' + Date.now().toString(36), icon: 'sell', link: 'kat:' + (A.kategori()[0] || ''), tampil: true, custom: 1 }, true, m => { menus.push(m); draw(); save(); });
    draw();
  }
  /* editor tombol (header maks 2, navigasi maks 5) */
  function btnEditor(el, list, max, onChange) {
    const nm = id => { const m = A.menuById(id); return m ? (m.sys ? ({ bio: 'Beranda', menu: 'Menu (semua menu)', cs: 'Chat CS', install: 'Install aplikasi', tema: 'Mode gelap/terang', share: 'Bagikan' })[id] : m.label) : id; };
    const draw = () => {
      const on = list.filter(x => x.tampil).length;
      el.innerHTML = '<div class="muted small" style="margin:-2px 0 8px">' + on + ' dari maks. ' + max + ' tombol aktif</div>' + list.map((x, i) => { const m = A.menuById(x.id) || {};
        return '<div class="nav-row' + (x.tampil ? '' : ' off') + '"><button type="button" class="ico" data-ic="' + i + '" aria-label="Ganti ikon">' + I(x.icon || m.icon || 'apps') + '</button><div class="grow"><input class="inp" data-lb="' + i + '" value="' + esc(x.label || '') + '" placeholder="' + esc(m.id === 'tema' ? '(ikon saja)' : A.shortLabel(m)) + '" aria-label="Nama tombol"' + (m.id === 'tema' ? ' disabled' : '') + '><span class="muted tiny">' + esc(nm(x.id)) + (m.custom ? ' · buatan sendiri' : '') + '</span></div>' +
          '<div class="acts row" style="gap:4px"><button type="button" class="icon-btn" data-u="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naik">' + I('arrow_upward') + '</button><label class="switch"><input type="checkbox" data-t="' + i + '"' + (x.tampil ? ' checked' : '') + (!x.tampil && on >= max ? ' disabled' : '') + ' aria-label="Tampilkan"><i></i></label></div></div>'; }).join('');
      onChange();
    };
    el.onclick = e => { const u = e.target.closest('[data-u]'), ic = e.target.closest('[data-ic]'); if (u) { const i = +u.dataset.u; [list[i - 1], list[i]] = [list[i], list[i - 1]]; draw(); } if (ic) { const i = +ic.dataset.ic; pickIcon(list[i].icon || (A.menuById(list[i].id) || {}).icon, n => { list[i].icon = n; draw(); }); } };
    el.onchange = e => { const t = e.target.closest('[data-t]'); if (!t) return; const i = +t.dataset.t; if (t.checked && list.filter(x => x.tampil).length >= max) { t.checked = false; return A.toast('Maksimal ' + max + ' tombol aktif. Matikan salah satu dulu.', 'err'); } list[i].tampil = t.checked; draw(); };
    el.oninput = e => { const l = e.target.closest('[data-lb]'); if (l) { list[+l.dataset.lb].label = l.value; onChange(); } };
    draw();
  }
  const HDR_SPEC = [{ k: 'header_tampil', t: 'Tampilkan header (bilah atas)', type: 'switch', yaTidak: 1 }, { k: 'header_logo_url', t: 'Logo header (kosong = logo profil)', type: 'image', folder: 'Logo' },
    { k: 'header_nama', t: 'Nama di header', ph: 'Kosong = nama usaha' }, { k: 'header_tampil_nama', t: 'Tampilkan nama di sebelah logo', type: 'switch', yaTidak: 1 },
    { sec: 'Navigasi' }, { k: 'navbawah_tampil', t: 'Navigasi bawah di smartphone', type: 'switch', yaTidak: 1 }, { k: 'navatas_tampil', t: 'Menu navigasi di header (desktop)', type: 'switch', yaTidak: 1 }];
  function tabHeader(box) {
    const nav = A.navItems().map(x => Object.assign({}, x)), hdr = A.headerItems().map(x => Object.assign({}, x));
    box.innerHTML = '<div class="two"><div><form class="panel f" data-h>' + form(HDR_SPEC, vals()) + '</form>' +
      '<div class="panel mt16"><div class="panel-h"><h3>Tombol di header</h3></div><p class="muted small" style="margin:-4px 0 10px">Maksimal <b>2</b> tombol aktif di kanan atas. Tombol Install otomatis hilang bila aplikasi sudah terpasang.</p><div data-hb></div></div></div>' +
      '<div><div class="panel"><div class="panel-h"><h3>Tombol navigasi bawah</h3></div><p class="muted small" style="margin:-4px 0 10px">Maksimal <b>5</b> tombol aktif. Menu buatan sendiri dari tab <b>Menu</b> juga bisa dipasang di sini.</p><div data-nav></div></div>' +
      '<div class="panel mt16"><h3 style="font:700 15px var(--f-head);margin-bottom:10px">Pratinjau</h3><div class="prev-phone" data-tpv></div></div></div></div>' +
      '<button class="btn btn-ink mt16" data-save>' + I('save') + 'Simpan Header & Navigasi</button>';
    const f = box.querySelector('[data-h]'); bindUploads(f);
    const drawPv = () => {
      const d = read(f, HDR_SPEC), st = vals(), lg = d.header_logo_url || st.logo_url;
      const hb = hdr.filter(x => x.tampil).map(x => { const m = A.menuById(x.id) || {}; return '<span class="chip' + (m.id === 'cs' ? ' chip-ok' : m.id === 'install' ? ' chip-amber' : '') + '">' + I(x.icon || m.icon) + (m.id === 'tema' ? '' : esc(x.label || (m.id === 'cs' ? A.T('tombol_cs_teks') : m.id === 'install' ? A.T('tombol_install_teks') : A.shortLabel(m)))) + '</span>'; }).join('');
      box.querySelector('[data-tpv]').innerHTML = (d.header_tampil === 'YA' ? '<div class="ph-top"><img src="' + esc(lg ? img(lg, 80) : A.base + 'assets/logo.png') + '" alt="">' + (d.header_tampil_nama === 'YA' ? '<b style="font:800 14px var(--f-head)">' + esc(d.header_nama || st.nama_toko || 'Bio Link') + '</b>' : '') + '<span class="right row" style="gap:4px">' + hb + '</span></div>' : '<div class="ph-top muted small">Header disembunyikan</div>') +
        '<div class="ph-body"><div class="skel" style="height:56px"></div><div class="skel" style="height:34px"></div><div class="skel" style="height:34px"></div></div>' +
        (d.navbawah_tampil === 'YA' && nav.some(x => x.tampil) ? '<div class="ph-nav">' + nav.filter(x => x.tampil).map(x => { const m = A.menuById(x.id) || {}; return '<span>' + I(x.icon || m.icon) + esc(x.label || A.shortLabel(m)) + '</span>'; }).join('') + '</div>' : '<div class="ph-nav muted">Navigasi bawah disembunyikan</div>');
    };
    btnEditor(box.querySelector('[data-hb]'), hdr, 2, () => drawPv && box.querySelector('[data-tpv]') && drawPv());
    btnEditor(box.querySelector('[data-nav]'), nav, 5, () => drawPv && box.querySelector('[data-tpv]') && drawPv());
    f.addEventListener('input', A.debounce(drawPv, 120)); f.addEventListener('change', drawPv);
    drawPv();
    const pack = l => JSON.stringify(l.map(x => ({ id: x.id, label: String(x.label || '').trim(), icon: x.icon || '', tampil: !!x.tampil })));
    box.querySelector('[data-save]').onclick = e => saveSet(Object.assign(read(f, HDR_SPEC), { nav_items: pack(nav), header_items: pack(hdr) }), e.currentTarget);
  }
  /* editor FAQ */
  function editFaq(s) {
    let items = []; try { items = JSON.parse(A.T('faq_items')) || []; } catch (e) { }
    const o = A.sheet('<form class="f">' + form([{ k: 'faq_judul', t: 'Judul bagian', hint: HIDE }], vals()) + '<div data-fq></div>' +
      '<button type="button" class="btn btn-ghost" data-addq>' + I('add') + 'Tambah pertanyaan</button>' +
      '<div class="row"><button type="button" class="btn btn-ghost" data-x>Batal</button><button class="btn btn-ink grow" data-save>' + I('save') + 'Simpan FAQ</button></div></form>', { title: s.nama_bagian, lg: true });
    const f = o.querySelector('form'), box = o.querySelector('[data-fq]');
    const keep = () => box.querySelectorAll('[data-qi]').forEach(r => { const i = +r.dataset.qi; items[i] = { q: r.querySelector('[data-q]').value, a: r.querySelector('[data-a]').value }; });
    const draw = () => {
      box.innerHTML = items.map((x, i) => '<div class="faq-ed" data-qi="' + i + '"><div class="row" style="gap:6px"><b class="num">' + (i + 1) + '</b><input class="inp grow" data-q maxlength="200" placeholder="Pertanyaan" value="' + esc(x.q || '') + '" aria-label="Pertanyaan ' + (i + 1) + '">' +
        '<button type="button" class="icon-btn" data-qu="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naik">' + I('arrow_upward') + '</button><button type="button" class="icon-btn danger" data-qd="' + i + '" aria-label="Hapus">' + I('delete') + '</button></div>' +
        '<textarea class="inp" data-a rows="3" maxlength="1200" placeholder="Jawaban" aria-label="Jawaban ' + (i + 1) + '">' + esc(x.a || '') + '</textarea></div>').join('') || '<div class="empty">' + I('quiz') + '<p>Belum ada pertanyaan.</p></div>';
    };
    box.onclick = e => { const u = e.target.closest('[data-qu]'), d = e.target.closest('[data-qd]'); if (!u && !d) return; keep(); if (u) { const i = +u.dataset.qu; [items[i - 1], items[i]] = [items[i], items[i - 1]]; } if (d) items.splice(+d.dataset.qd, 1); draw(); };
    o.querySelector('[data-addq]').onclick = () => { keep(); items.push({ q: '', a: '' }); draw(); const q = box.querySelectorAll('[data-q]'); q[q.length - 1].focus(); };
    draw();
    f.onsubmit = async e => { e.preventDefault(); keep(); const clean = items.filter(x => String(x.q || '').trim()).map(x => ({ q: x.q.trim(), a: String(x.a || '').trim() }));
      const r = await saveSet(Object.assign(read(f, [{ k: 'faq_judul' }]), { faq_items: JSON.stringify(clean) }), f.querySelector('[data-save]')); if (r.success) o.close(); };
  }
  const WARNA = [['warna_aksen', 'Warna utama (tombol & aksen)'], ['warna_aksen_teks', 'Teks di atas warna utama'], ['warna_harga', 'Harga & sorotan'], ['warna_teks', 'Teks utama'], ['warna_teks2', 'Teks keterangan'],
    ['warna_latar', 'Latar halaman'], ['warna_kartu', 'Latar kartu'], ['warna_garis', 'Garis tepi'], ['warna_header', 'Latar header'], ['warna_wa', 'Tombol WhatsApp'], ['warna_sosmed', 'Tombol sosial media']];
  const PRESET = [['Amber (bawaan)', '#F9B54C', '#0B0B0C', '#825500'], ['Biru', '#2563EB', '#FFFFFF', '#1D4ED8'], ['Hijau', '#16A34A', '#FFFFFF', '#15803D'], ['Merah', '#DC2626', '#FFFFFF', '#B91C1C'],
    ['Ungu', '#7C3AED', '#FFFFFF', '#6D28D9'], ['Pink', '#EC4899', '#FFFFFF', '#BE185D'], ['Oranye', '#F97316', '#FFFFFF', '#C2410C'], ['Monokrom', '#111111', '#FFFFFF', '#111111']];
  function tabWarna(box) {
    const v = vals();
    box.innerHTML = '<div class="panel"><div class="panel-h"><h3>Pilihan cepat</h3></div><div class="presets">' + PRESET.map((p, i) => '<button type="button" class="preset" data-pr="' + i + '"><i style="background:' + p[1] + '"></i>' + p[0] + '</button>').join('') + '</div></div>' +
      '<div class="two"><div class="panel"><div class="panel-h"><h3>Atur warna</h3><button type="button" class="btn btn-ghost btn-xs" data-reset>' + I('refresh') + 'Kembalikan bawaan</button></div><div class="colors-grid">' +
      WARNA.map(w => '<label class="cpick"><input type="color" data-c="' + w[0] + '" value="' + esc(String(v[w[0]] || A.TXT_DEF[w[0]]).toLowerCase()) + '"><span>' + esc(w[1]) + '<small data-cv="' + w[0] + '">' + esc(v[w[0]] || A.TXT_DEF[w[0]]) + '</small></span></label>').join('') + '</div>' +
      '<form class="f mt16" data-tm>' + form([{ k: 'tema_bawaan', t: 'Tema bawaan untuk pengunjung', type: 'select', opts: [['terang', 'Terang'], ['gelap', 'Gelap'], ['sistem', 'Ikuti pengaturan HP pengunjung']] }], v) + '<p class="muted small" style="margin:0">Tombol mode gelap dipasang lewat tab <b>Header &amp; Navigasi</b> (tombol header atau navigasi bawah) dan selalu ada di lembar Menu.</p></form></div>' +
      '<div class="panel"><h3 style="font:700 15px var(--f-head);margin-bottom:10px">Pratinjau</h3><div class="prev-phone" data-tpv></div></div></div>' +
      '<button class="btn btn-ink mt16" data-save>' + I('save') + 'Simpan Warna & Tema</button>';
    const pv = box.querySelector('[data-tpv]');
    const cur = () => { const o = {}; box.querySelectorAll('[data-c]').forEach(c => { o[c.dataset.c] = c.value.toUpperCase(); }); return o; };
    const drawPv = () => {
      const c = cur();
      pv.style.cssText = '--amber:' + c.warna_aksen + ';--on-amber:' + c.warna_aksen_teks + ';--amber-ink:' + c.warna_harga + ';--ink:' + c.warna_teks + ';--ink-2:' + c.warna_teks2 + ';--canvas:' + c.warna_latar + ';--surface:' + c.warna_kartu + ';--line:' + c.warna_garis + ';--hdr:' + c.warna_header + ';--wa:' + c.warna_wa + ';--sos:' + c.warna_sosmed + ';color:var(--ink)';
      pv.innerHTML = '<div class="ph-top"><img src="' + A.base + 'assets/logo.png" alt=""><b style="font:800 14px var(--f-head)">' + esc(v.nama_toko || 'Bio Link') + '</b><span class="right chip chip-ok">CS</span></div>' +
        '<div class="ph-body"><div class="tile main" style="padding:12px"><span class="ic" style="width:40px;height:40px">' + I('smartphone') + '</span><span class="grow"><h3 style="font-size:14px">Katalog</h3><p>Contoh teks keterangan</p></span></div>' +
        '<div class="pcard" style="cursor:default"><div class="pbody"><span class="pmeta">Merek • Baru</span><b class="pname">Contoh ' + esc(A.T('kata_produk')) + '</b><div class="price">Rp 1.250.000</div><span class="btn btn-wa" style="min-height:36px">' + esc(A.T('tombol_pesan')) + '</span></div></div>' +
        '<div class="row"><span class="btn btn-amber btn-sm grow">Tombol utama</span><span class="soc-btn" style="min-height:40px;padding:6px 12px;flex:1"><b style="font-size:13px">Instagram</b></span></div></div>';
    };
    box.querySelectorAll('[data-c]').forEach(c => c.addEventListener('input', () => { box.querySelector('[data-cv="' + c.dataset.c + '"]').textContent = c.value.toUpperCase(); drawPv(); }));
    box.querySelector('.presets').onclick = e => { const b = e.target.closest('[data-pr]'); if (!b) return; const p = PRESET[+b.dataset.pr]; [['warna_aksen', p[1]], ['warna_aksen_teks', p[2]], ['warna_harga', p[3]]].forEach(x => { const c = box.querySelector('[data-c="' + x[0] + '"]'); c.value = x[1].toLowerCase(); c.dispatchEvent(new Event('input')); }); };
    box.querySelector('[data-reset]').onclick = () => { WARNA.forEach(w => { const c = box.querySelector('[data-c="' + w[0] + '"]'); c.value = A.TXT_DEF[w[0]].toLowerCase(); c.dispatchEvent(new Event('input')); }); };
    drawPv();
    const tm = box.querySelector('[data-tm]');
    box.querySelector('[data-save]').onclick = e => saveSet(Object.assign(cur(), read(tm, [{ k: 'tema_bawaan' }])), e.currentTarget);
  }
  const TEKS_GRUP = [
    ['Katalog & produk', 'smartphone', [{ k: 'katalog_judul', t: 'Judul halaman katalog' }, { k: 'katalog_sub', t: 'Subjudul katalog' }, { k: 'kata_produk', t: 'Sebutan barang', ph: 'produk / menu / layanan / unit', half: 1 }, { k: 'katalog_cari', t: 'Teks kolom cari', half: 1 },
      { k: 'kategori_list', t: 'Daftar kategori (pisahkan dengan koma)', type: 'textarea', rows: 2, hint: 'Contoh usaha kuliner: Makanan, Minuman, Paket Hemat. Produk lama dengan kategori yang dihapus tetap tampil di "Semua" — ubah kategorinya di menu Produk.' },
      { k: 'label_semua', t: 'Label "Semua"', half: 1 }, { k: 'label_semua_cabang', t: 'Label "Semua cabang"', half: 1 }, { k: 'label_lokasi_filter', t: 'Judul filter lokasi', half: 1 }, { k: 'label_promo', t: 'Label diskon', half: 1 },
      { k: 'label_tersedia', t: 'Label tersedia', half: 1 }, { k: 'label_habis', t: 'Label habis', half: 1 }, { k: 'tombol_pesan', t: 'Tombol pesan', half: 1 }, { k: 'tombol_habis', t: 'Tombol saat habis', half: 1 },
      { k: 'katalog_trust_tampil', t: 'Tampilkan kartu jaminan', type: 'switch', yaTidak: 1 }, { k: 'katalog_trust_judul', t: 'Judul kartu jaminan' }, { k: 'katalog_trust_sub', t: 'Isi kartu jaminan' },
      { k: 'cta_tampil', t: 'Tampilkan kartu bantuan di bawah katalog', type: 'switch', yaTidak: 1 }, { k: 'cta_judul', t: 'Judul kartu bantuan' }, { k: 'cta_teks', t: 'Isi kartu bantuan', type: 'textarea', rows: 2 }]],
    ['Detail produk & label spesifikasi', 'list_alt', [{ k: 'label_merek', t: 'Label "Merek"', half: 1, hint: HIDE }, { k: 'label_ram', t: 'Label "RAM"', half: 1, hint: HIDE }, { k: 'label_memori', t: 'Label "Memori"', half: 1, hint: HIDE }, { k: 'label_warna', t: 'Label "Warna/Varian"', half: 1, hint: HIDE },
      { k: 'label_kondisi', t: 'Label "Kondisi"', half: 1, hint: HIDE }, { k: 'label_garansi', t: 'Label "Garansi"', half: 1, hint: HIDE }, { k: 'label_kelengkapan', t: 'Label "Kelengkapan"', half: 1, hint: HIDE }, { k: 'detail_kelengkapan_judul', t: 'Judul daftar kelengkapan', half: 1 },
      { k: 'detail_spek_judul', t: 'Judul kotak spesifikasi', half: 1 }, { k: 'detail_tombol', t: 'Tombol pesan di detail', half: 1 }, { k: 'detail_jaminan1', t: 'Jaminan 1', half: 1, hint: HIDE }, { k: 'detail_jaminan2', t: 'Jaminan 2', half: 1, hint: HIDE },
      { k: 'teks_pesan_wa', t: 'Pesan WhatsApp otomatis', type: 'textarea', rows: 3, hint: 'Variabel: {toko} {cabang} {produk} {varian} {warna} {harga} {kategori} {link}' }]],
    ['Keranjang pesanan (pesan banyak menu sekaligus)', 'shopping_bag', [{ k: 'keranjang_aktif', t: 'Aktifkan keranjang (tombol + Tambah di setiap menu)', type: 'switch', yaTidak: 1, hint: 'Bila mati, tombol menu langsung membuka WhatsApp per item' },
      { k: 'kartu_badge', t: 'Tampilkan label (Best Seller, Pedas, Baru…) di kartu', type: 'switch', yaTidak: 1 },
      { k: 'tombol_tambah', t: 'Teks tombol tambah', half: 1 }, { k: 'keranjang_judul', t: 'Judul keranjang', half: 1 },
      { k: 'keranjang_jenis', t: 'Jenis pesanan (pisahkan dengan koma)', hint: 'Contoh: Makan di tempat, Bawa pulang, Diantar. Pilihan yang memuat kata "antar" meminta alamat.' },
      { k: 'keranjang_catatan', t: 'Catatan di bawah total', type: 'textarea', rows: 2, hint: HIDE },
      { k: 'teks_pesan_keranjang', t: 'Format pesan WhatsApp keranjang', type: 'textarea', rows: 5, hint: 'Variabel: {toko} {cabang} {daftar} {total} {jenis} {nama} {alamat} {catatan}' }]],
    ['Halaman rekening & QRIS', 'account_balance_wallet', [{ k: 'bayar_judul', t: 'Judul' }, { k: 'bayar_sub', t: 'Subjudul' }, { k: 'bayar_peringatan_judul', t: 'Judul peringatan' }, { k: 'catatan_pembayaran', t: 'Isi peringatan', type: 'textarea', rows: 3 }, { k: 'bayar_konfirmasi_judul', t: 'Judul konfirmasi' }, { k: 'bayar_konfirmasi_teks', t: 'Teks konfirmasi', type: 'textarea', rows: 2 }]],
    ['Halaman layanan', 'build_circle', [{ k: 'layanan_judul', t: 'Judul' }, { k: 'layanan_sub', t: 'Subjudul' }, { k: 'layanan_tips', t: 'Kotak tips', type: 'textarea', rows: 2, hint: HIDE }]],
    ['Halaman lokasi', 'location_on', [{ k: 'lokasi_judul', t: 'Judul' }, { k: 'lokasi_sub', t: 'Subjudul' }, { k: 'lokasi_cari', t: 'Teks kolom cari' }, { k: 'teks_chat', t: 'Teks tombol chat', half: 1 }, { k: 'teks_maps', t: 'Teks tombol peta', half: 1 }]],
    ['Footer & SEO', 'web', [{ k: 'jaminan', t: 'Baris jaminan', hint: HIDE }, { k: 'teks_footer', t: 'Teks footer', hint: HIDE }, { k: 'meta_deskripsi', t: 'Deskripsi untuk Google & pratinjau WhatsApp', type: 'textarea', rows: 2 }]]];
  function tabTeks(box) {
    const v = vals();
    box.innerHTML = '<div class="note">' + I('info') + '<div>Sesuaikan semua tulisan dengan jenis usaha Anda (toko HP, kuliner, fesyen, jasa, dll). Kosongkan kolom untuk kembali ke teks bawaan.</div></div>' +
      TEKS_GRUP.map((g, i) => '<details class="panel acc"' + (i === 0 ? ' open' : '') + '><summary><span class="avatar-i">' + I(g[1]) + '</span><b>' + esc(g[0]) + '</b>' + I('expand_more') + '</summary><form class="f mt12" data-g="' + i + '">' + form(g[2], v) + '<button class="btn btn-ink" style="justify-self:start" data-save>' + I('save') + 'Simpan</button></form></details>').join('');
    box.querySelectorAll('[data-g]').forEach(f => f.onsubmit = async e => { e.preventDefault(); const spec = TEKS_GRUP[+f.dataset.g][2], d = read(f, spec); Object.keys(d).forEach(k => { if (d[k] === A.TXT_DEF[k]) d[k] = ''; }); await saveSet(d, f.querySelector('[data-save]')); });
  }

  /* ======================= LIST GENERIK (banner, rekening, sosmed, layanan) ======================= */
  function crudList(m, cfg) {
    const rows = (B()[cfg.key] || []).slice().sort((a, b) => (a.urutan || 0) - (b.urutan || 0));
    m.innerHTML = head(cfg.title, cfg.noAdd ? '' : '<button class="btn btn-amber btn-sm" data-add>' + I('add') + esc(cfg.addText || 'Tambah') + '</button>') + (cfg.top ? cfg.top() : '') + '<div class="list mt12" data-l></div>';
    const box = m.querySelector('[data-l]');
    const draw = () => {
      box.innerHTML = rows.length ? rows.map((r, i) => '<div class="li' + (r.aktif === false ? ' off' : '') + '">' + cfg.item(r) + '<div class="acts">' +
        (cfg.order ? '<button class="icon-btn" data-u="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naik">' + I('arrow_upward') + '</button>' : '') +
        (cfg.noActive ? '' : '<label class="switch"><input type="checkbox" data-a="' + i + '"' + (r.aktif !== false ? ' checked' : '') + ' aria-label="Aktif"><i></i></label>') +
        '<button class="icon-btn" data-e="' + i + '" aria-label="Ubah">' + I('edit') + '</button>' + (cfg.noDel ? '' : '<button class="icon-btn" data-d="' + i + '" aria-label="Hapus" style="color:var(--danger)">' + I('delete') + '</button>') + '</div></div>').join('') : '<div class="empty">' + I('inbox') + '<p>Belum ada data.</p></div>';
    };
    const save = async (rec, btn) => { const r = await call(cfg.save, rec, btn); if (r.success) { const i = rows.findIndex(x => x.id === r.data.id); if (i > -1) rows[i] = r.data; else rows.push(r.data); A.admin[cfg.key] = rows; setBoot(A.admin); draw(); refreshPublic(); } return r; };
    const edit = rec => {
      const o = A.sheet('<form class="f">' + form(cfg.spec, cfg.toForm ? cfg.toForm(rec || cfg.def || {}) : (rec || cfg.def || {})) + '<div class="row"><button type="button" class="btn btn-ghost" data-x>Batal</button><button class="btn btn-ink grow" data-save>' + I('save') + 'Simpan</button></div></form>', { title: rec ? 'Ubah' : (cfg.addText || 'Tambah'), lg: cfg.lg });
      const f = o.querySelector('form'); bindUploads(f); bindIconFields(f); if (cfg.onForm) cfg.onForm(f);
      f.onsubmit = async e => { e.preventDefault(); const d = read(f, cfg.spec); if (cfg.prep) { const er = cfg.prep(d); if (er) return A.toast(er, 'err'); } const fid = f.querySelector('[data-file-id]'); if (fid) d.file_id = fid.dataset.fileId; if (rec) d.id = rec.id; const r = await save(d, f.querySelector('[data-save]')); if (r.success) o.close(); };
    };
    box.onclick = async e => {
      const ed = e.target.closest('[data-e]'), del = e.target.closest('[data-d]'), up = e.target.closest('[data-u]');
      if (ed) edit(rows[+ed.dataset.e]);
      if (del) { const r0 = rows[+del.dataset.d]; if (!await A.confirm('Hapus data ini?', 'Hapus', true)) return; const r = await call(cfg.del, { id: r0.id }); if (r.success) { rows.splice(rows.indexOf(r0), 1); A.admin[cfg.key] = rows; setBoot(A.admin); draw(); refreshPublic(); } }
      if (up) { const i = +up.dataset.u, a = rows[i - 1], b = rows[i]; const ua = a.urutan, ub = b.urutan; a.urutan = ub === ua ? ua + 1 : ub; b.urutan = ua; rows[i - 1] = b; rows[i] = a; draw(); await A.api(cfg.save, { id: a.id, urutan: a.urutan }); await A.api(cfg.save, { id: b.id, urutan: b.urutan }); setBoot(A.admin); refreshPublic(); }
    };
    box.onchange = async e => { const t = e.target.closest('[data-a]'); if (!t) return; const r0 = rows[+t.dataset.a], prev = r0.aktif; r0.aktif = t.checked; draw(); const r = await A.api(cfg.save, { id: r0.id, aktif: t.checked }); if (!r.success) { r0.aktif = prev; draw(); A.toast(r.message, 'err'); } else { setBoot(A.admin); refreshPublic(); } };
    const add = m.querySelector('[data-add]'); if (add) add.onclick = () => edit(null);
    draw();
    if (cfg.after) cfg.after(m);
  }
  const TUJUAN = [['katalog', 'Katalog'], ['pembayaran', 'Rekening & QRIS'], ['layanan', 'Layanan'], ['lokasi', 'Lokasi Toko']];
  const TUJUAN_SLIDE = TUJUAN.concat([['kat', 'Kategori katalog…'], ['url', 'Link manual (URL)…'], ['none', 'Tanpa link']]);
  const modeTujuan = t => !t || t === 'none' ? 'none' : /^https?:/i.test(t) ? 'url' : /^kat:/.test(t) ? 'kat' : t;
  VIEWS.banner = m => crudList(m, {
    title: 'Slide Hero / Timeline Promo', key: 'banners', save: 'saveBanner', del: 'deleteBanner', addText: 'Tambah Slide', order: 1, lg: 1,
    top: () => '<div class="note">' + I('info') + '<div>Slide bergeser otomatis di link bio. Gunakan gambar rasio <b>16:9</b> (mis. 1600×900).</div></div>',
    spec: [{ k: 'gambar_url', t: 'Gambar slide', type: 'image', folder: 'Banner' }, { k: 'label', t: 'Label kecil', half: 1, ph: 'Promo Hari Ini' }, { k: 'tujuan_mode', t: 'Saat diklik', type: 'select', opts: TUJUAN_SLIDE, half: 1 }, { k: 'tujuan_url', t: 'Alamat link (URL)', type: 'url', ph: 'https://…' }, { k: 'tujuan_kat', t: 'Kategori', type: 'select', get opts() { return A.kategori(); } }, { k: 'judul', t: 'Judul' }, { k: 'subjudul', t: 'Subjudul' }],
    toForm: r => Object.assign({}, r, { tujuan_mode: r.id ? modeTujuan(r.tujuan_klik) : 'katalog', tujuan_url: /^https?:/i.test(r.tujuan_klik || '') ? r.tujuan_klik : '', tujuan_kat: /^kat:/.test(r.tujuan_klik || '') ? r.tujuan_klik.slice(4) : '' }),
    onForm: f => { const sel = f.querySelector('[name="tujuan_mode"]'), box = f.querySelector('[name="tujuan_url"]').closest('.fld'), kb = f.querySelector('[name="tujuan_kat"]').closest('.fld'); const upd = () => { box.hidden = sel.value !== 'url'; kb.hidden = sel.value !== 'kat'; }; sel.addEventListener('change', upd); upd(); },
    prep: d => { const md = d.tujuan_mode; let u = String(d.tujuan_url || '').trim(); if (md === 'url') { if (!u) return 'Isi alamat link (URL).'; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; d.tujuan_klik = u; } else if (md === 'kat') d.tujuan_klik = 'kat:' + (d.tujuan_kat || A.kategori()[0] || ''); else d.tujuan_klik = md === 'none' ? 'none' : md; delete d.tujuan_mode; delete d.tujuan_url; delete d.tujuan_kat; },
    item: r => '<div class="th w" style="background-image:url(\'' + esc(img(r.gambar_url, 300)) + '\')"></div><div class="grow"><b class="ell">' + esc(r.judul || '(tanpa judul)') + '</b><div class="meta">' + (r.label ? '<span class="chip chip-amber">' + esc(r.label) + '</span>' : '') + '<span>→ ' + esc(modeTujuan(r.tujuan_klik) === 'none' ? 'tanpa link' : /^kat:/.test(r.tujuan_klik) ? 'kategori ' + r.tujuan_klik.slice(4) : r.tujuan_klik) + '</span></div></div>'
  });
  VIEWS.bayar = m => crudList(m, {
    title: 'Rekening & QRIS Resmi', key: 'payments', save: 'savePayment', del: 'deletePayment', addText: 'Tambah Rekening/QRIS', order: 1, def: { jenis: 'Bank', cabang: 'Umum' },
    top: () => '<form class="panel f" data-cat><div class="fld"><label>Peringatan keamanan di halaman rekening</label><textarea name="catatan_pembayaran" rows="3">' + esc((B().settings || {}).catatan_pembayaran || '') + '</textarea></div><button class="btn btn-ghost btn-sm" style="justify-self:start" data-save>' + I('save') + 'Simpan Peringatan</button></form>',
    spec: [{ k: 'jenis', t: 'Jenis', type: 'select', opts: [['Bank', 'Rekening Bank'], ['QRIS', 'QRIS']], half: 1 }, { k: 'cabang', t: 'Berlaku untuk', type: 'select', get opts() { return [['Umum', 'Semua cabang']].concat(branchOpts()); }, half: 1 },
      { k: 'nama_bank', t: 'Nama bank / judul', half: 1, ph: 'Bank Central Asia' }, { k: 'kode_bank', t: 'Kode singkat', half: 1, ph: 'BCA' }, { k: 'no_rekening', t: 'Nomor rekening', ph: 'Kosongkan untuk QRIS' },
      { k: 'atas_nama', t: 'Atas nama (A/N)' }, { k: 'gambar_qris_url', t: 'Gambar QRIS (khusus QRIS)', type: 'image', folder: 'QRIS' }, { k: 'catatan', t: 'Keterangan', ph: 'Transfer ATM / Mobile Banking' }],
    item: r => '<span class="bank-logo">' + esc(r.kode_bank || r.jenis) + '</span><div class="grow"><b class="ell">' + esc(r.nama_bank) + '</b><div class="meta"><span class="mono">' + esc(r.no_rekening || 'QRIS') + '</span><span>' + esc(r.atas_nama) + '</span>' + (r.contoh ? '<span class="chip chip-amber">Contoh</span>' : '') + '</div></div>',
    after: m => { const f = m.querySelector('[data-cat]'); f.onsubmit = async e => { e.preventDefault(); const r = await call('saveSettings', { settings: { catatan_pembayaran: f.catatan_pembayaran.value } }, f.querySelector('[data-save]')); if (r.success) { A.admin.settings = r.data.settings; setBoot(A.admin); refreshPublic(); } }; }
  });
  const LY_TEKS = [{ k: 'layanan_judul', t: 'Judul halaman' }, { k: 'layanan_sub', t: 'Subjudul' }, { k: 'layanan_tips', t: 'Kotak tips di bawah daftar', type: 'textarea', rows: 2, hint: HIDE }];
  VIEWS.layanan = function (m) {
    m.innerHTML = '<div data-ly></div><form class="panel f mt16" data-lyt><h3 style="font:700 15px var(--f-head)">Teks halaman layanan</h3>' + form(LY_TEKS, vals()) + '<button class="btn btn-ink" style="justify-self:start" data-save>' + I('save') + 'Simpan teks</button></form>';
    crudList(m.querySelector('[data-ly]'), {
      title: 'Halaman Layanan', key: 'services', save: 'saveService', del: 'deleteService', addText: 'Tambah Layanan', order: 1, lg: 1, def: { aktif: true, ikon: 'build_circle' },
      top: () => '<div class="note">' + I('info') + '<div>Tambah layanan sesuai usaha Anda (servis, pengiriman, reservasi, konsultasi, dll). Setiap layanan punya tombol WhatsApp dengan pesan otomatis. Urutkan dengan ▲.</div></div>',
      spec: [{ k: 'judul', t: 'Judul layanan', ph: 'Contoh: Pesan Antar' }, { k: 'ikon', t: 'Ikon', type: 'icon' }, { k: 'deskripsi', t: 'Deskripsi', type: 'textarea', rows: 3 },
        { k: 'template_wa', t: 'Pesan WhatsApp otomatis', type: 'textarea', rows: 3, hint: '{cabang} otomatis diganti nama cabang yang dipilih pengunjung.', ph: 'Halo Admin {cabang}, saya ingin bertanya tentang …' },
        { k: 'aktif', t: 'Tampilkan di halaman layanan', type: 'switch' }],
      item: r => '<span class="avatar-i">' + I(r.ikon || 'build_circle') + '</span><div class="grow"><b class="ell">' + esc(r.judul) + (r.aktif === false ? ' <span class="chip chip-no">Disembunyikan</span>' : '') + '</b><div class="meta ell">' + esc(r.deskripsi || '') + '</div></div>'
    });
    const f = m.querySelector('[data-lyt]');
    f.onsubmit = async e => { e.preventDefault(); const d = read(f, LY_TEKS); Object.keys(d).forEach(k => { if (d[k] === A.TXT_DEF[k]) d[k] = ''; }); await saveSet(d, f.querySelector('[data-save]')); };
  };

  /* ======================= POP-UP ======================= */
  const POP_HAL = [['katalog', 'Katalog'], ['harga-emas', 'Harga Emas'], ['jual-emas', 'Jual Emas'], ['galeri', 'Galeri'], ['flash-sale', 'Flash Sale'], ['lelang', 'Lelang Live'], ['stempel', 'Kartu Stempel'], ['ukur-cincin', 'Ukur Cincin'],
    ['akun', 'Akun Member'], ['layanan', 'Layanan'], ['lokasi', 'Lokasi Toko'], ['bayar', 'Rekening & QRIS'], ['tentang', 'Tentang Kami'], ['wa', 'Chat WhatsApp admin'], ['url', 'Link lain (URL)…'], ['none', 'Tanpa tombol']];
  const POP_SPEC = [{ k: 'popup_aktif', t: 'Pop-up promo AKTIF', type: 'switch', yaTidak: 1 }, { k: 'popup_gambar', t: 'Gambar', type: 'image', folder: 'Popup', hint: 'Persegi / 4:3 untuk gaya Kartu, potret 4:5 untuk gaya Poster' },
    { k: 'popup_label', t: 'Label kecil', ph: 'PROMO • TERBATAS', half: 1 }, { k: 'popup_judul', t: 'Judul', half: 1 }, { k: 'popup_teks', t: 'Teks', type: 'textarea', rows: 3 },
    { k: 'popup_tombol_teks', t: 'Teks tombol utama', half: 1, ph: 'Lihat sekarang' }, { k: 'popup_tombol_tujuan', t: 'Tujuan tombol utama' },
    { k: 'popup_tombol2_teks', t: 'Teks tombol kedua (opsional)', half: 1, ph: 'Chat admin' }, { k: 'popup_tombol2_tujuan', t: 'Tujuan tombol kedua' },
    { k: 'popup_tutup_teks', t: 'Teks tombol tutup', half: 1, ph: 'Nanti saja' }, { k: 'popup_gaya', t: 'Gaya tampilan', half: 1 },
    { k: 'popup_frekuensi', t: 'Seberapa sering muncul', type: 'select', half: 1, opts: [['setiap_buka', 'Setiap halaman dibuka'], ['sekali_per_sesi', 'Sekali per kunjungan'], ['sekali_sehari', '1 kali sehari'], ['setiap_3_hari', 'Sekali tiap 3 hari'], ['seminggu', 'Sekali seminggu'], ['sekali_saja', 'Hanya sekali (sampai isi diubah)']] },
    { k: 'popup_tunda', t: 'Muncul setelah', type: 'select', half: 1, opts: [['0.7', 'Langsung (±1 detik)'], ['3', '3 detik'], ['5', '5 detik'], ['10', '10 detik'], ['20', '20 detik']] },
    { k: 'popup_halaman', t: 'Tampil di halaman', type: 'select', half: 1, opts: [['bio', 'Beranda saja'], ['semua', 'Semua halaman'], ['katalog', 'Katalog'], ['harga-emas', 'Harga Emas'], ['jual-emas', 'Jual Emas'], ['bio,katalog', 'Beranda + Katalog']] },
    { k: 'popup_perangkat', t: 'Perangkat', type: 'select', half: 1, opts: [['semua', 'HP & desktop'], ['hp', 'HP saja'], ['desktop', 'Desktop saja']] },
    { k: 'popup_mulai', t: 'Mulai tampil (opsional)', type: 'datetime-local', half: 1 }, { k: 'popup_selesai', t: 'Berakhir (opsional)', type: 'datetime-local', half: 1 },
    { k: 'popup_hitung', t: 'Tampilkan hitung mundur bila ada tanggal berakhir', type: 'switch', yaTidak: 1 }];
  const GAYA = [['kartu', 'Kartu', 'Gambar di atas, teks & tombol di bawah'], ['poster', 'Poster', 'Gambar penuh bisa diklik + tombol'], ['samping', 'Samping', 'Gambar kiri, teks kanan (desktop)'], ['bawah', 'Bar bawah', 'Muncul dari bawah layar, ringkas']];
  VIEWS.popup = function (m) {
    const s = Object.assign({ popup_gaya: 'kartu', popup_frekuensi: 'sekali_per_sesi', popup_tunda: '0.7', popup_halaman: 'bio', popup_perangkat: 'semua', popup_hitung: 'YA', popup_tutup_teks: 'Nanti saja' }, B().settings || {});
    const tj = k => { const v = String(s[k] || ''); return /^https?:|^wa\.me/i.test(v) ? 'url' : (v.replace(/^#\/?/, '') || (k === 'popup_tombol_tujuan' ? 'katalog' : 'none')); };
    const selT = (k, v) => '<select class="inp" name="' + k + '__sel">' + POP_HAL.map(x => '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select><input class="inp mt8" name="' + k + '__url" placeholder="https://… atau wa.me/62…" value="' + esc(/^https?:|^wa\.me/i.test(String(s[k] || '')) ? s[k] : '') + '"' + (v === 'url' ? '' : ' hidden') + '>';
    m.innerHTML = head('Pop-up Promo') + '<div class="kpis" data-pst></div><div class="two"><form class="panel f" data-f>' + form(POP_SPEC, s) + '<button class="btn btn-ink btn-block" data-save>' + I('save') + 'Simpan Pop-up</button>' +
      '<p class="muted small mt8">Mengubah judul/gambar/teks membuat pop-up dianggap baru, jadi muncul lagi untuk semua pengunjung. Tombol "Tampilkan ulang" juga bisa dipakai tanpa mengubah isi.</p></form>' +
      '<div class="panel pop-side"><div class="panel-h"><h3>' + I('visibility') + 'Pratinjau</h3><div class="row" style="gap:6px"><button type="button" class="chip on" data-pvm="hp">HP</button><button type="button" class="chip" data-pvm="pc">Desktop</button></div></div><div class="pop-stage" data-poppv></div>' +
      '<button type="button" class="btn btn-soft btn-block mt12" data-reset>' + I('restart_alt') + 'Tampilkan ulang ke semua pengunjung</button><a class="btn btn-ghost btn-block mt8" href="../" target="_blank" rel="noopener">' + I('open_in_new') + 'Coba di situs</a></div></div>';
    const f = m.querySelector('[data-f]'), pv = m.querySelector('[data-poppv]'); bindUploads(f);
    // tujuan tombol: pilih halaman / WA / URL
    ['popup_tombol_tujuan', 'popup_tombol2_tujuan'].forEach(k => { const inp = f.querySelector('[name="' + k + '"]'); if (!inp) return; inp.type = 'hidden'; inp.insertAdjacentHTML('afterend', selT(k, tj(k)));
      const sel = f.querySelector('[name="' + k + '__sel"]'), u = f.querySelector('[name="' + k + '__url"]');
      const sync = () => { u.hidden = sel.value !== 'url'; inp.value = sel.value === 'url' ? u.value.trim() : sel.value; };
      sel.onchange = () => { sync(); draw(); }; u.oninput = () => { sync(); draw(); }; sync(); });
    // pilihan gaya bergambar
    const gi = f.querySelector('[name="popup_gaya"]'); if (gi) { gi.type = 'hidden'; gi.insertAdjacentHTML('afterend', '<div class="pop-gaya">' + GAYA.map(g => '<button type="button" data-g="' + g[0] + '"><i class="pg-' + g[0] + '"><b></b><s></s><u></u></i><span>' + g[1] + '</span></button>').join('') + '</div>');
      const mark = () => f.querySelectorAll('[data-g]').forEach(b => b.classList.toggle('on', b.dataset.g === gi.value)); f.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { gi.value = b.dataset.g; mark(); draw(); }); mark(); }
    let mode = 'hp';
    m.querySelectorAll('[data-pvm]').forEach(b => b.onclick = () => { mode = b.dataset.pvm; m.querySelectorAll('[data-pvm]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    const draw = () => {
      const d = Object.assign({}, s, read(f, POP_SPEC)); d.popup_tombol_tujuan = f.querySelector('[name="popup_tombol_tujuan"]').value; d.popup_tombol2_tujuan = f.querySelector('[name="popup_tombol2_tujuan"]').value;
      const html = A.popupHtml ? A.popupHtml(d, { imgFn: u => img(u, 600) }) : '';
      const frq = (POP_SPEC.find(x => x.k === 'popup_frekuensi').opts.find(o => o[0] === d.popup_frekuensi) || [, ''])[1];
      pv.innerHTML = '<div class="pop-dev pop-' + mode + '"><div class="pop-screen"><div class="pp-ov-prev pp-ov-' + esc(d.popup_gaya || 'kartu') + '"><div class="sheet' + (d.popup_gaya === 'bawah' ? '' : ' center') + '"><span class="icon-btn popup-x">' + I('close') + '</span>' + html + '</div></div></div></div>' +
        '<div class="pop-meta"><span class="chip ' + (d.popup_aktif === 'YA' ? 'chip-ok' : 'chip-no') + '">' + (d.popup_aktif === 'YA' ? 'Aktif' : 'Nonaktif') + '</span><span class="chip">' + esc(frq) + '</span>' + (d.popup_selesai ? '<span class="chip">s/d ' + esc(new Date(d.popup_selesai).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</span>' : '') + '</div>';
      pv.querySelectorAll('a').forEach(a => a.onclick = e => e.preventDefault());
    };
    f.addEventListener('input', A.debounce(draw, 150)); f.addEventListener('change', draw); draw();
    f.onsubmit = async e => { e.preventDefault(); const d = read(f, POP_SPEC); d.popup_tombol_tujuan = f.querySelector('[name="popup_tombol_tujuan"]').value; d.popup_tombol2_tujuan = f.querySelector('[name="popup_tombol2_tujuan"]').value;
      if (d.popup_mulai && d.popup_selesai && d.popup_selesai <= d.popup_mulai) return A.toast('Waktu berakhir harus setelah waktu mulai', 'err');
      if (/^url$/.test(d.popup_tombol_tujuan) || (f.querySelector('[name="popup_tombol_tujuan__sel"]').value === 'url' && !/^(https?:\/\/|wa\.me\/)/i.test(d.popup_tombol_tujuan))) return A.toast('Isi link tombol utama, diawali https://', 'err');
      const r = await call('saveSettings', { settings: d }, f.querySelector('[data-save]')); if (r.success) { A.admin.settings = r.data.settings; Object.assign(s, d); setBoot(A.admin); refreshPublic(); } };
    m.querySelector('[data-reset]').onclick = async e => { const r = await call('saveSettings', { settings: { popup_versi: String(Date.now()) } }, e.currentTarget); if (r.success) { A.admin.settings = r.data.settings; refreshPublic(); A.toast('Pop-up akan tampil lagi untuk semua pengunjung'); } };
    A.api('stats', { hari: 30 }).then(r => { const box = m.querySelector('[data-pst]'); if (!r.success || !box) return; const t = r.data.total || {}, l = t.popup_lihat || 0, k = t.popup_klik || 0;
      box.innerHTML = '<div class="kpi"><span>' + I('visibility') + 'Dilihat (30 hari)</span><b>' + l + '</b></div><div class="kpi"><span>' + I('ads_click') + 'Tombol diklik</span><b>' + k + '</b></div><div class="kpi"><span>' + I('percent') + 'Rasio klik</span><b>' + (l ? Math.round(k / l * 100) : 0) + '%</b></div>'; });
  };

  /* ======================= CABANG & SOSMED ======================= */
  const BR_SPEC = [{ k: 'nama', t: 'Nama lokasi', half: 1, ph: 'Cabang Nabire' }, { k: 'kota', t: 'Nama singkat (untuk tombol)', half: 1, ph: 'Nabire' }, { k: 'nomor_wa', t: 'Nomor WhatsApp admin', ph: '0821…' }, { k: 'alamat', t: 'Alamat', type: 'textarea', rows: 2 }, { k: 'jam_buka', t: 'Jam buka', half: 1 },
    { k: 'link_maps', t: 'Link Google Maps', half: 1, ph: 'https://maps.app.goo.gl/…' }, { k: 'embed_maps', t: 'Peta mini (tempel kode embed/iframe atau URL)', type: 'textarea', rows: 2, hint: 'Google Maps → Bagikan → Sematkan peta → Salin HTML, lalu tempel di sini.' }, { k: 'aktif', t: 'Tampilkan cabang', type: 'switch' }];
  VIEWS.cabang = function (m) {
    m.innerHTML = '<div data-br></div><div data-soc></div>';
    crudList(m.querySelector('[data-br]'), { title: 'Lokasi Toko / Cabang', key: 'branches', save: 'saveBranch', del: 'deleteBranch', addText: 'Tambah Lokasi', order: 1, lg: 1,
      top: () => '<div class="note">' + I('info') + '<div>Tambah lokasi sebanyak yang dibutuhkan. Setiap lokasi punya nomor WhatsApp admin, alamat, jam buka & peta sendiri. Bagian lokasi di link bio dan halaman <b>Lokasi</b> (dengan pencarian) mengikuti daftar ini.</div></div>',
      spec: BR_SPEC, def: { aktif: true },
      item: r => '<span class="avatar-i">' + I('storefront') + '</span><div class="grow"><b class="ell">' + esc(r.nama) + '</b><div class="meta"><span class="mono">' + esc(r.nomor_wa) + '</span><span class="ell">' + esc(r.alamat || '') + '</span></div></div>' });
    const gw = document.createElement('div'); gw.className = 'panel'; m.querySelector('[data-soc]').appendChild(gw);
    const gaya0 = (B().settings || {}).sosmed_gaya === 'bulat' ? 'bulat' : 'tombol';
    gw.innerHTML = '<div class="panel-h"><h3>Gaya tampilan sosial media</h3><div class="seg" data-gy>' + GAYA_SOS.map(x => '<button data-v="' + x[0] + '"' + (x[0] === gaya0 ? ' class="on"' : '') + '>' + x[1] + '</button>').join('') + '</div></div><div class="sos-prev" data-sp></div>';
    const drawG = v => { const sp = gw.querySelector('[data-sp]'); sp.className = 'sos-prev soc-wrap ' + v; sp.innerHTML = '<div class="' + (v === 'bulat' ? 'socs-r' : 'socs-b') + '">' + (A.sosmedList ? A.sosmedList((B().socials || []).filter(x => x.aktif !== false), v) : '') + '</div>'; };
    drawG(gaya0);
    gw.querySelector('[data-gy]').onclick = async e => { const b = e.target.closest('[data-v]'); if (!b) return; gw.querySelectorAll('[data-gy] button').forEach(x => x.classList.toggle('on', x === b)); drawG(b.dataset.v); await saveSet({ sosmed_gaya: b.dataset.v }); };
    const soc = document.createElement('div'); m.querySelector('[data-soc]').appendChild(soc);
    crudList(soc, { title: 'Sosial Media Resmi', key: 'socials', save: 'saveSocial', del: 'deleteSocial', addText: 'Tambah Kanal', order: 1, def: { platform: 'Instagram' },
      spec: [{ k: 'platform', t: 'Platform', type: 'select', opts: ['TikTok', 'Instagram', 'Facebook', 'WhatsApp', 'YouTube', 'Shopee', 'Tokopedia', 'Website'] },
        { k: 'url', t: 'Username atau tautan', type: 'url', ph: '@namaakun atau https://…', hint: 'Cukup ketik @username — tautan lengkap dibuat otomatis. WhatsApp: kosongkan untuk pilihan admin Nabire/Serui.' },
        { k: 'label', t: 'Teks kecil di bawah nama (opsional)', ph: 'Otomatis dari username' }],
      onForm: f => {
        const u = f.querySelector('[name="url"]'), sel = f.querySelector('[name="platform"]'), wrap = document.createElement('div'); wrap.className = 'url-row';
        u.parentNode.insertBefore(wrap, u); wrap.appendChild(u);
        if (navigator.clipboard && navigator.clipboard.readText) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost btn-sm'; b.innerHTML = I('content_paste') + 'Tempel'; wrap.appendChild(b); b.onclick = async () => { try { u.value = (await navigator.clipboard.readText()).trim(); u.dispatchEvent(new Event('input')); } catch (e) { A.toast('Izinkan akses papan klip, atau tempel manual (tekan lama di kolom)', 'info'); u.focus(); } }; }
        const pv = document.createElement('div'); pv.className = 'hint'; pv.style.wordBreak = 'break-all'; wrap.parentNode.appendChild(pv);
        const upd = () => { const r = normSoc(sel.value, u.value); pv.innerHTML = r.url ? 'Tautan: <b>' + esc(r.url === '#wa' ? 'Pilih admin Nabire / Serui' : r.url) + '</b>' : ''; };
        u.addEventListener('input', upd); sel.addEventListener('change', upd); upd();
      },
      prep: d => { const r = normSoc(d.platform, d.url); if (!r.url) return 'Isi username atau tautan.'; d.url = r.url; if (!d.label) d.label = r.label; },
      item: r => '<span class="avatar-i">' + I('public') + '</span><div class="grow"><b>' + esc(r.platform) + '</b><div class="meta ell">' + esc(r.label) + ' · ' + esc(r.url) + '</div></div>' });
    soc.querySelector('.adm-h').style.marginTop = '24px';
  };

  /** Ubah "@username" / tautan pendek menjadi URL lengkap sesuai platform. */
  function normSoc(platform, v) {
    const k = String(platform || '').toLowerCase(); v = String(v || '').trim();
    if (k === 'whatsapp') {
      if (!v || v === '#wa') return { url: '#wa', label: 'Admin Nabire & Serui' };
      if (/^[+\d\s-]{8,}$/.test(v)) { const n = A.hp62(v); return { url: 'https://wa.me/' + n, label: A.hp08(v) }; }
    }
    if (!v) return { url: '', label: '' };
    if (/^https?:\/\//i.test(v)) { const h = v.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''); const m = h.match(/\/@?([\w.\-]+)\/?$/); return { url: v, label: m ? (/tiktok|instagram|youtube/.test(h) ? '@' : '') + m[1] : h.split('/')[0] }; }
    if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(v) && !/^@/.test(v) && /\.(com|id|net|org|co|me|app|site|store|shop|my)(\/|$)/i.test(v)) return { url: 'https://' + v, label: v.replace(/^www\./, '') };
    const h = v.replace(/^@/, '').replace(/\s+/g, '');
    const base = { tiktok: 'https://www.tiktok.com/@', instagram: 'https://www.instagram.com/', facebook: 'https://www.facebook.com/', youtube: 'https://www.youtube.com/@', shopee: 'https://shopee.co.id/', tokopedia: 'https://www.tokopedia.com/', website: 'https://' }[k] || 'https://';
    return { url: base + h, label: (/tiktok|instagram|youtube/.test(k) ? '@' : '') + h };
  }

  /* ======================= PENGGUNA ======================= */
  VIEWS.pengguna = function (m) {
    const users = B().users || [];
    m.innerHTML = head('Admin & Akses', '<button class="btn btn-amber btn-sm" data-add>' + I('person_add') + 'Tambah Admin</button>') +
      '<div class="note">' + I('shield_person') + '<div><b>Superadmin</b> mengatur semuanya. <b>Admin cabang</b> hanya mengelola produk cabangnya. Isi nomor WA/email agar menerima notifikasi.</div></div>' +
      '<div class="tbl-wrap mt12"><table class="tbl"><thead><tr><th>Nama</th><th>Peran</th><th>Kontak</th><th>Login terakhir</th><th></th></tr></thead><tbody>' + users.map(u =>
        '<tr class="' + (u.aktif ? '' : 'dim') + '"><td><b>' + esc(u.nama) + '</b><div class="muted small mono">' + esc(u.username) + '</div></td><td><span class="chip ' + (u.peran === 'superadmin' ? 'chip-ink' : 'chip-amber') + '">' + (u.peran === 'superadmin' ? 'Superadmin' : 'Admin ' + cabNama(u.cabang)) + '</span>' + (u.wajib_ganti ? '<div class="tiny muted mt8">wajib ganti sandi</div>' : '') + '</td>' +
        '<td class="small">' + esc(u.no_wa || '-') + '<div class="muted">' + esc(u.email || '') + '</div></td><td class="small">' + tgl(u.login_terakhir) + '</td><td><div class="row"><button class="btn btn-ghost btn-xs" data-e="' + esc(u.id) + '">' + I('edit') + 'Ubah</button><button class="btn btn-ghost btn-xs" data-pw="' + esc(u.id) + '">' + I('lock_reset') + 'Reset</button></div></td></tr>').join('') + '</tbody></table></div>';
    const spec = isNew => [{ k: 'nama', t: 'Nama', half: 1 }, { k: 'username', t: 'Username', half: 1, ph: 'admin_nabire' }, { k: 'peran', t: 'Peran', type: 'select', opts: [['admin_cabang', 'Admin Cabang'], ['superadmin', 'Superadmin']], half: 1 },
      { k: 'cabang', t: 'Cabang / lokasi', type: 'select', opts: branchOpts(), half: 1 }, { k: 'no_wa', t: 'Nomor WhatsApp', half: 1 }, { k: 'email', t: 'Email', half: 1, type: 'email' }]
      .concat(isNew ? [{ k: 'password', t: 'Sandi sementara', hint: 'Min. 8 karakter huruf+angka. Admin wajib menggantinya saat login pertama.' }] : [{ k: 'aktif', t: 'Akun aktif', type: 'switch' }]);
    const edit = u => {
      const sp = spec(!u), o = A.sheet('<form class="f">' + form(sp, u || { peran: 'admin_cabang', cabang: (branchOpts()[0] || [''])[0], aktif: true }) + '<div class="row"><button type="button" class="btn btn-ghost" data-x>Batal</button><button class="btn btn-ink grow" data-save>Simpan</button></div></form>', { title: u ? 'Ubah Akun' : 'Tambah Admin' });
      const f = o.querySelector('form');
      f.onsubmit = async e => { e.preventDefault(); const d = read(f, sp); if (u) d.id = u.id; const r = await call('saveUser', d, f.querySelector('[data-save]')); if (r.success) { const i = users.findIndex(x => x.id === r.data.id); if (i > -1) users[i] = r.data; else users.push(r.data); A.admin.users = users; setBoot(A.admin); o.close(); VIEWS.pengguna(m); } };
    };
    m.querySelector('[data-add]').onclick = () => edit(null);
    m.querySelectorAll('[data-e]').forEach(b => b.onclick = () => edit(users.find(u => u.id === b.dataset.e)));
    m.querySelectorAll('[data-pw]').forEach(b => b.onclick = () => {
      const u = users.find(x => x.id === b.dataset.pw);
      const o = A.sheet('<form class="f"><p class="muted" style="margin:0">Atur sandi sementara untuk <b>' + esc(u.nama) + '</b>. Semua sesinya akan keluar dan ia wajib mengganti sandi saat login.</p><div class="fld"><label>Sandi sementara</label><input name="password" required minlength="8"></div><button class="btn btn-ink" data-save>Reset Sandi</button></form>', { title: 'Reset Sandi' });
      const f = o.querySelector('form'); f.onsubmit = async e => { e.preventDefault(); const r = await call('resetUserPassword', { id: u.id, password: f.password.value }, f.querySelector('[data-save]')); if (r.success) o.close(); };
    });
  };

  /* ======================= LOG ======================= */
  VIEWS.log = async function (m) {
    m.innerHTML = head('Log Aktivitas', '<button class="btn btn-ghost btn-sm" data-r>' + I('refresh') + 'Muat ulang</button>') + '<div data-b><div class="skel" style="height:200px"></div></div>';
    const load = async () => { const r = await A.api('logs'); const b = m.querySelector('[data-b]'); if (!b) return; b.innerHTML = r.success ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Target</th></tr></thead><tbody>' + r.data.map(x => '<tr><td class="small">' + tgl(x.waktu) + '</td><td>' + esc(x.username) + '</td><td><span class="chip">' + esc(x.aksi) + '</span></td><td class="small">' + esc(x.target) + ' <span class="muted">' + esc(x.detail) + '</span></td></tr>').join('') + '</tbody></table></div>' : '<div class="note red">' + esc(r.message) + '</div>'; };
    m.querySelector('[data-r]').onclick = load; load();
  };

  /* ======================= AKUN ======================= */
  VIEWS.akun = function (m) {
    const u = A.user;
    m.innerHTML = head('Akun Saya') + '<div class="two"><div class="panel"><div class="row"><span class="avatar-i" style="width:52px;height:52px;font-size:18px">' + esc((u.nama || 'A')[0]) + '</span><div><b style="font:700 16px var(--f-head)">' + esc(u.nama) + '</b><div class="muted small">' + esc(u.username) + ' · ' + (isSA() ? 'Superadmin' : 'Admin ' + cabNama(u.cabang)) + '</div></div></div>' +
      '<div class="menu-grid mt16" style="grid-template-columns:1fr"><a href="../" target="_blank">' + I('open_in_new') + 'Buka Link Bio</a><button data-nk-license>' + I('key') + 'Lisensi Template</button><button data-out>' + I('logout') + 'Keluar dari dasbor</button></div></div>' +
      '<form class="panel f"><h3 style="font:700 16px var(--f-head)">Ganti Sandi</h3>' + pwFields() + '<div class="small" style="color:var(--danger);min-height:16px" data-err></div><button class="btn btn-ink" data-go>Simpan Sandi Baru</button></form></div>';
    m.querySelector('[data-out]').onclick = () => logout('Anda telah keluar.');
    bindPw(m.querySelector('form'), r => { saveAuth(r.data.token, r.data.user, false); if (r.data.boot) setBoot(r.data.boot); m.querySelector('form').reset(); });
  };

  /* ======================= WHATSAPP & NOTIFIKASI ======================= */
  let notifTab = 'blast', aud = null, blastAuto = null;
  VIEWS.notif = function (m) {
    m.innerHTML = head('WhatsApp & Notifikasi') + '<div class="tabs" role="tablist">' + [['blast', '📣 Blast WhatsApp'], ['antrean', '📬 Antrean & Riwayat'], ['konfig', '⚙️ Konfigurasi']].map(t => '<button data-t="' + t[0] + '"' + (t[0] === notifTab ? ' class="on"' : '') + '>' + t[1] + '</button>').join('') + '</div><div data-tb></div>';
    m.querySelector('.tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; notifTab = b.dataset.t; m.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); tab(); };
    const tab = () => { clearInterval(blastAuto); const box = m.querySelector('[data-tb]'); ({ blast: tabBlast, antrean: tabQueue, konfig: tabConfig })[notifTab](box); };
    tab();
    const hb = document.createElement('div'); hb.className = 'panel nh'; hb.innerHTML = '<div class="skel" style="height:90px"></div>'; m.querySelector('.tabs').before(hb);
    notifHealth(hb, () => { const c = m.querySelector('.tabs [data-t="konfig"]'); if (c) c.click(); });
  };
  async function notifHealth(box, keKonfig) {
    const r = await A.api('notif.cek'); if (!box.isConnected) return;
    if (!r.success) { box.innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; return; }
    const d = r.data, dev = d.device && d.device.status === 'connect';
    const it = [
      [d.token, 'Token Fonnte terisi', 'Isi token dari fonnte.com di tab Konfigurasi.', d.token ? '' : '<button class="btn btn-ink btn-sm" data-h="konfig">Isi token</button>'],
      [d.waAktif, 'WhatsApp otomatis dinyalakan', 'Nyalakan saklar WhatsApp di tab Konfigurasi.', d.waAktif ? '' : '<button class="btn btn-ink btn-sm" data-h="konfig">Nyalakan</button>'],
      [!d.token || dev, 'Perangkat WhatsApp terhubung di Fonnte', 'Status perangkat: ' + esc((d.device && d.device.status) || '-') + '. Buka fonnte.com → Device → scan QR ulang.', ''],
      [d.trigger, 'Pemicu otomatis (tiap 1 menit) terpasang', 'Tanpa pemicu, lelang tidak ditutup otomatis & antrean yang tertunda tidak dikirim ulang.', d.trigger ? '' : '<button class="btn btn-ink btn-sm" data-h="trig">Pasang sekarang</button>'],
      [!d.antri, d.antri ? d.antri + ' pesan menunggu dikirim' : 'Tidak ada pesan tertunda', '', d.antri ? '<button class="btn btn-ghost btn-sm" data-h="kirim">Kirim sekarang</button>' : ''],
      [!d.gagal, d.gagal ? d.gagal + ' pesan gagal' : 'Tidak ada pesan gagal', d.gagalTerakhir.map(g => esc(g.nama || g.tujuan) + ' — ' + esc(g.respon || '?')).join('<br>'), d.gagal ? '<button class="btn btn-ghost btn-sm" data-h="ulang">Coba ulang</button>' : ''],
      [!d.mati.length, d.mati.length ? 'Notifikasi ke member dimatikan: ' + esc(d.mati.join(', ')) : 'Semua notifikasi ke member menyala', d.mati.length ? 'Nyalakan kolom WA di matriks (tab Konfigurasi).' : '', '']
    ];
    const bad = it.filter(x => !x[0]).length;
    box.innerHTML = '<div class="panel-h"><h3>' + I(bad ? 'warning' : 'verified') + 'Kesehatan notifikasi WhatsApp</h3><span class="chip ' + (bad ? 'chip-no' : 'chip-ok') + '">' + (bad ? bad + ' perlu dicek' : 'Siap') + '</span></div>' +
      '<ul class="nh-l">' + it.map(x => '<li class="' + (x[0] ? 'ok' : 'no') + '">' + I(x[0] ? 'check_circle' : 'cancel', 'fill') + '<div class="grow"><b>' + x[1] + '</b>' + (!x[0] && x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>' + x[3] + '</li>').join('') + '</ul>' +
      '<p class="muted small mt8">' + I('info') + 'Bila otomatis belum jalan, pakai tombol <b>Kabari / Kode</b> (ikon kirim) di menu Sewa, Flash Sale, Lelang Live & Member — WhatsApp terbuka dengan pesan siap kirim.</p>';
    box.onclick = async e => { const b = e.target.closest('[data-h]'); if (!b) return; const h = b.dataset.h;
      if (h === 'konfig') return keKonfig();
      const res = await call(h === 'trig' ? 'notif.trigger' : h === 'kirim' ? 'notif.processNow' : 'notif.retry', {}, b); if (res.success) notifHealth(box, keKonfig); };
  }
  function tabBlast(box) {
    box.innerHTML = '<div class="two"><div class="panel"><div class="panel-h"><h3>1. Pilih Sasaran</h3></div><div class="f">' +
      '<div class="f2"><div class="fld"><label>Sumber</label><select data-src><option value="crm">CRM Kontak</option><option value="manual">Tempel manual</option></select></div><div class="fld" data-segw><label>Segmen</label><select data-seg><option value="">Semua segmen</option>' + ['Pelanggan', 'Calon Pelanggan', 'Reseller', 'Mitra', 'Tim Internal'].map(s => '<option>' + s + '</option>').join('') + '</select></div></div>' +
      '<div class="fld" data-tagw><label>Tag (opsional)</label><input data-tag placeholder="mis. promo"></div><div class="fld" data-manw hidden><label>Nomor (satu per baris: 0812…|Nama)</label><textarea data-man rows="4" placeholder="081234567890|Budi"></textarea></div>' +
      '<div class="row wrap"><button class="btn btn-ink btn-sm" data-load>' + I('group') + 'Muat Penerima</button><button class="btn btn-ghost btn-sm" data-det>' + I('verified') + 'Deteksi Nomor WA</button></div>' +
      '<div data-ring class="row wrap"></div><label class="row small"><input type="checkbox" data-onlywa> Kirim hanya ke nomor terdeteksi WhatsApp</label><div class="tbl-wrap" style="max-height:300px;overflow:auto" data-aud><p class="muted small pad">Klik “Muat Penerima”.</p></div></div></div>' +
      '<div class="panel"><div class="panel-h"><h3>2. Tulis Pesan</h3></div><div class="f"><div class="fld"><label>Judul internal</label><input data-judul placeholder="Promo akhir bulan"></div>' +
      '<div class="row wrap">' + ['{nama}', '{toko}', '{link}'].map(v => '<button class="chip" data-var="' + v + '">' + v + '</button>').join('') + '</div><div class="fld"><textarea data-msg rows="6" placeholder="Halo {nama}! Promo spesial di {toko}…"></textarea><div class="hint">Tips anti-blokir: mulai batch 10, jeda acak ≥ 5 detik, hindari tautan sama ke ratusan orang dalam 1 jam. Tambahkan “Balas STOP untuk berhenti.”</div></div>' +
      '<div class="wa-bg"><div class="wa-preview" data-pv>Pratinjau pesan…</div></div>' +
      '<h3 style="font:700 16px var(--f-head);margin-top:8px">3. Ukuran Batch & Jeda</h3><div class="row wrap"><div class="seg" data-batch>' + [10, 20, 50].map(n => '<button data-n="' + n + '"' + (n === 10 ? ' class="on"' : '') + '>' + n + '</button>').join('') + '</div><div class="fld" style="width:140px"><input data-jeda value="5" aria-label="Jeda detik" placeholder="5 atau 3-8"></div><span class="muted small">detik jeda</span></div>' +
      '<p class="muted small" data-sum></p><button class="btn btn-wa" data-start>' + I('rocket_launch') + 'Mulai Blast</button></div></div></div><div data-active></div><div class="panel"><div class="panel-h"><h3>Riwayat Blast</h3></div><div data-hist><div class="skel" style="height:80px"></div></div></div>';
    const $b = s => box.querySelector(s);
    let batch = 10;
    const src = $b('[data-src]');
    src.onchange = () => { const man = src.value === 'manual'; $b('[data-manw]').hidden = !man; $b('[data-segw]').hidden = man; $b('[data-tagw]').hidden = man; };
    const recips = () => (aud ? aud.rows : []).filter(r => r.valid && !r.ganda && !r.optOut && (!$b('[data-onlywa]').checked || r.statusWA === 'Terdaftar') && r._on !== false);
    const sum = () => { const n = recips().length, j = String($b('[data-jeda]').value).split('-').map(Number), avg = j.length > 1 ? (j[0] + j[1]) / 2 : j[0] || 5; $b('[data-sum]').textContent = n + ' penerima → ' + Math.ceil(n / batch) + ' batch · perkiraan ±' + Math.max(1, Math.round(n * avg / 60)) + ' menit'; $b('[data-start]').innerHTML = I('rocket_launch') + 'Mulai Blast (' + n + ' nomor)'; };
    const pv = () => { const first = recips()[0] || { nama: 'Budi' }; $b('[data-pv]').textContent = ($b('[data-msg]').value || 'Pratinjau pesan…').replace(/\{nama\}/g, first.nama).replace(/\{toko\}/g, (B().settings || {}).nama_toko || 'Bio Link').replace(/\{link\}/g, location.href.split('#')[0]); };
    const drawAud = () => {
      if (!aud) return; const r = aud.ringkas;
      $b('[data-ring]').innerHTML = ['total', 'valid', 'tidakValid', 'ganda', 'terdaftarWA', 'optOut'].map(k => '<span class="chip' + (k === 'valid' ? ' chip-ok' : k === 'tidakValid' || k === 'optOut' ? ' chip-no' : '') + '">' + ({ total: 'Total', valid: 'Valid', tidakValid: 'Tidak valid', ganda: 'Ganda', terdaftarWA: 'Terdaftar WA', optOut: 'Opt-out' })[k] + ' ' + r[k] + '</span>').join('');
      $b('[data-aud]').innerHTML = '<table class="tbl"><thead><tr><th></th><th>Nama</th><th>Nomor</th><th>WA</th></tr></thead><tbody>' + aud.rows.slice(0, 500).map((x, i) => '<tr class="' + (!x.valid || x.ganda || x.optOut ? 'dim' : '') + '"><td><input type="checkbox" data-i="' + i + '"' + (x._on !== false && x.valid && !x.ganda && !x.optOut ? ' checked' : '') + (!x.valid || x.ganda || x.optOut ? ' disabled' : '') + '></td><td>' + esc(x.nama) + (x.optOut ? ' <span class="chip chip-no">opt-out</span>' : '') + '</td><td class="mono small">' + esc(x.hp) + '</td><td>' + waBadge(x.statusWA) + '</td></tr>').join('') + '</tbody></table>';
      sum(); pv();
    };
    $b('[data-aud]').onchange = e => { const c = e.target.closest('[data-i]'); if (c) { aud.rows[+c.dataset.i]._on = c.checked; sum(); } };
    $b('[data-load]').onclick = async ev => { const r = await call('wa.audience', { sumber: src.value === 'manual' ? 'manual' : 'crm', segmen: $b('[data-seg]').value, tag: $b('[data-tag]').value.trim(), manual: $b('[data-man]').value }, ev.currentTarget, { silent: 1, label: 'Memuat…' }); if (r.success) { aud = r.data; drawAud(); } };
    $b('[data-det]').onclick = async ev => {
      if (!aud) return A.toast('Muat penerima dulu', 'info');
      const nums = [...new Set(aud.rows.filter(x => x.valid && !x.statusWA).map(x => x.hp))]; if (!nums.length) return A.toast('Semua nomor sudah dicek');
      const btn = ev.currentTarget; btn.disabled = true;
      for (let i = 0; i < nums.length; i += 50) {
        btn.innerHTML = I('hourglass_top') + 'Mengecek ' + Math.min(i + 50, nums.length) + '/' + nums.length;
        const r = await A.api('wa.validate', { nomor: nums.slice(i, i + 50) });
        if (!r.success) { A.toast(r.message, 'err'); break; }
        aud.rows.forEach(x => { if (r.data.peta[x.hp]) x.statusWA = r.data.peta[x.hp]; });
        aud.ringkas.terdaftarWA = aud.rows.filter(x => x.statusWA === 'Terdaftar').length; drawAud();
      }
      btn.disabled = false; btn.innerHTML = I('verified') + 'Deteksi Nomor WA';
    };
    box.querySelectorAll('[data-var]').forEach(b => b.onclick = () => { const t = $b('[data-msg]'), s = t.selectionStart || t.value.length; t.value = t.value.slice(0, s) + b.dataset.var + t.value.slice(t.selectionEnd || s); t.focus(); pv(); });
    $b('[data-msg]').addEventListener('input', A.debounce(pv, 120));
    $b('[data-batch]').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; batch = +b.dataset.n; box.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('on', x === b)); sum(); };
    $b('[data-jeda]').addEventListener('input', sum); $b('[data-onlywa]').onchange = sum;
    $b('[data-start]').onclick = async ev => {
      const list = recips(); if (!list.length) return A.toast('Belum ada penerima valid', 'err');
      if (!$b('[data-msg]').value.trim()) return A.toast('Tulis pesan dulu', 'err');
      if (!await A.confirm('Kirim blast ke ' + list.length + ' nomor dalam batch ' + batch + '?', 'Mulai Blast')) return;
      const r = await call('wa.blastCreate', { judul: $b('[data-judul]').value, pesan: $b('[data-msg]').value, ukuranBatch: batch, jeda: $b('[data-jeda]').value.trim(), sasaran: src.value === 'manual' ? 'Manual' : ($b('[data-seg]').value || 'Semua') + ($b('[data-tag]').value ? ' #' + $b('[data-tag]').value : ''), penerima: list.map(x => ({ hp: x.hp, nama: x.nama })) }, ev.currentTarget);
      if (r.success) { activeBlast(box, r.data.blastId); hist(); }
    };
    const hist = async () => {
      const r = await A.api('wa.blastList'); const h = $b('[data-hist]'); if (!h) return;
      if (!r.success) { h.innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; return; }
      h.innerHTML = r.data.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Judul</th><th>Sasaran</th><th>Batch·jeda</th><th>Progres</th><th>Status</th><th></th></tr></thead><tbody>' + r.data.map(b => '<tr><td><b>' + esc(b.Judul) + '</b><div class="tiny muted">' + tgl(b.Tanggal) + '</div></td><td class="small">' + esc(b.Sasaran) + '</td><td class="small">' + b.UkuranBatch + ' · ' + esc(b.JedaDetik) + 's</td><td style="min-width:120px"><div class="progress"><i style="width:' + b.persen + '%"></i></div><span class="tiny muted">' + b.Terkirim + ' terkirim · ' + b.Gagal + ' gagal · ' + b.sisa + ' sisa</span></td><td><span class="chip ' + (b.Status === 'Selesai' ? 'chip-ok' : b.Status === 'Berjalan' ? 'chip-amber' : '') + '">' + esc(b.Status) + '</span></td><td>' + (b.Status === 'Berjalan' ? '<button class="btn btn-ghost btn-xs" data-mon="' + esc(b.BlastID) + '">Pantau</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="muted small">Belum ada blast.</p>';
      h.querySelectorAll('[data-mon]').forEach(b => b.onclick = () => activeBlast(box, b.dataset.mon));
      const run = r.data.find(b => b.Status === 'Berjalan'); if (run && !$b('[data-active]').innerHTML) activeBlast(box, run.BlastID);
    };
    hist();
  }
  function activeBlast(box, id) {
    const w = box.querySelector('[data-active]'); let auto = false, cd = 0;
    w.innerHTML = '<div class="panel" style="border-color:var(--wa)"><div class="panel-h"><h3>' + I('send') + ' Blast berjalan</h3><label class="row small">Otomatis <span class="switch"><input type="checkbox" data-auto><i></i></span></label></div><div class="progress"><i data-pg style="width:0"></i></div><p class="small muted" data-st>Memuat…</p>' +
      '<div class="row wrap"><button class="btn btn-wa btn-sm" data-next>' + I('play_arrow') + 'Kirim Batch Berikutnya Sekarang</button><button class="btn btn-danger btn-sm" data-stop>' + I('stop') + 'Hentikan</button></div><p class="tiny muted mt8">Server tetap mengirim 1 batch per menit walau halaman ditutup.</p></div>';
    const upd = b => { if (!b) return; w.querySelector('[data-pg]').style.width = b.persen + '%'; w.querySelector('[data-st]').textContent = b.Judul + ' — ' + b.Terkirim + ' terkirim · ' + b.Gagal + ' gagal · ' + b.sisa + ' sisa · ' + b.Status + (auto && b.Status === 'Berjalan' ? ' · batch berikut dalam ' + cd + ' dtk' : ''); if (b.Status !== 'Berjalan') { clearInterval(blastAuto); w.querySelector('[data-next]').disabled = true; w.querySelector('[data-stop]').disabled = true; } };
    let last = null;
    const next = async btn => { const r = await call('wa.blastProcess', { blastId: id }, btn, { silent: 1, label: 'Mengirim…' }); if (r.success) { last = r.data.blast; upd(last); } };
    w.querySelector('[data-next]').onclick = e => next(e.currentTarget);
    w.querySelector('[data-stop]').onclick = async e => { if (!await A.confirm('Hentikan blast? Pesan yang belum terkirim dibatalkan.', 'Hentikan', true)) return; const r = await call('wa.blastStop', { blastId: id }, e.currentTarget); if (r.success) { clearInterval(blastAuto); next(); } };
    w.querySelector('[data-auto]').onchange = e => {
      auto = e.target.checked; clearInterval(blastAuto);
      if (!auto || !last) return; const gap = () => Math.max(30, Number(last.UkuranBatch) * (String(last.JedaDetik).split('-').map(Number).reduce((a, b) => a + b, 0) / String(last.JedaDetik).split('-').length));
      cd = Math.round(gap());
      blastAuto = setInterval(() => { if (!w.isConnected) return clearInterval(blastAuto); cd--; if (cd <= 0) { cd = Math.round(gap()); next(); } else upd(last); }, 1000);
    };
    A.api('wa.blastList').then(r => { if (r.success) { last = r.data.find(b => b.BlastID === id); upd(last); } });
  }
  const waBadge = s => s === 'Terdaftar' ? '<span class="wa-badge ya">✓ WA</span>' : s === 'Tidak Terdaftar' ? '<span class="wa-badge tidak">✕ bukan WA</span>' : '<span class="wa-badge belum">? belum dicek</span>';
  function tabQueue(box) {
    let f = { status: '', kanal: '' };
    box.innerHTML = '<div class="kpis" data-k></div><div class="row wrap mt12"><select class="inp" style="width:auto" data-s><option value="">Semua status</option><option>Antri</option><option>Terkirim</option><option>Gagal</option><option>Batal</option></select><select class="inp" style="width:auto" data-c><option value="">Semua kanal</option><option>WA</option><option>EMAIL</option></select><button class="btn btn-ink btn-sm" data-now>' + I('send') + 'Proses Sekarang</button><button class="btn btn-ghost btn-sm" data-retry>' + I('replay') + 'Ulangi yang Gagal</button></div><div class="mt12" data-t><div class="skel" style="height:200px"></div></div>';
    const load = async () => {
      const r = await A.api('notif.queue', f); if (!box.isConnected) return;
      if (!r.success) { box.querySelector('[data-t]').innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; return; }
      const k = r.data.ringkas;
      box.querySelector('[data-k]').innerHTML = [['Antri', 'Menunggu', 'schedule'], ['Terkirim', 'Terkirim', 'done_all'], ['Gagal', 'Gagal', 'error'], ['Batal', 'Dibatalkan', 'block']].map(x => '<div class="kpi"><span>' + I(x[2]) + x[1] + '</span><b>' + (k[x[0]] || 0) + '</b></div>').join('');
      box.querySelector('[data-t]').innerHTML = r.data.rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Kanal</th><th>Tujuan</th><th>Event</th><th>Pesan</th><th>Status</th></tr></thead><tbody>' + r.data.rows.map(x => '<tr><td class="small">' + tgl(x.DikirimPada || x.DibuatPada) + '</td><td><span class="chip ' + (x.Kanal === 'WA' ? 'chip-ok' : 'chip-info') + '">' + esc(x.Kanal) + '</span></td><td class="small mono">' + esc(x.Tujuan) + '<div class="muted">' + esc(x.NamaPenerima) + '</div></td><td class="small">' + esc(x.Event) + '</td><td class="small" style="max-width:260px">' + esc(String(x.Pesan).slice(0, 90)) + '</td><td><span class="chip ' + (x.Status === 'Terkirim' ? 'chip-ok' : x.Status === 'Gagal' ? 'chip-no' : '') + '">' + esc(x.Status) + '</span><div class="tiny muted">' + esc(x.Respon || '') + '</div></td></tr>').join('') + '</tbody></table></div>' : '<p class="muted small">Antrean kosong.</p>';
    };
    box.querySelector('[data-s]').onchange = e => { f.status = e.target.value; load(); };
    box.querySelector('[data-c]').onchange = e => { f.kanal = e.target.value; load(); };
    box.querySelector('[data-now]').onclick = async e => { const r = await call('notif.processNow', {}, e.currentTarget, { silent: 1, label: 'Memproses…' }); if (r.success) A.toast('Diproses: ' + (r.data.dikirim || 0) + ' terkirim, ' + (r.data.gagal || 0) + ' gagal'); load(); };
    box.querySelector('[data-retry]').onclick = async e => { await call('notif.retry', {}, e.currentTarget); load(); };
    load();
  }
  function tabConfig(box) {
    box.innerHTML = '<div class="skel" style="height:300px"></div>';
    A.api('notif.config').then(r => {
      if (!box.isConnected) return; if (!r.success) { box.innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; return; }
      const c = r.data, mx = c.matriks;
      box.innerHTML = '<div class="two"><div class="panel f"><div class="panel-h"><h3>' + I('chat') + ' WhatsApp (Fonnte)</h3><label class="switch"><input type="checkbox" data-wa' + (c.waAktif ? ' checked' : '') + '><i></i></label></div>' +
        '<div class="fld"><label>Token Fonnte</label><input type="password" data-token placeholder="' + esc(c.tokenMask || 'Tempel token dari fonnte.com → Device') + '" autocomplete="off"><div class="hint">Disimpan aman di server (Script Properties), tidak pernah tampil ke pengunjung.' + (c.adaToken ? ' <a href="#" data-deltoken style="color:var(--danger)">Hapus token</a>' : '') + '</div></div>' +
        '<div class="row wrap"><button class="btn btn-ghost btn-sm" data-dev>' + I('cell_tower') + 'Cek Perangkat</button><input class="inp" style="width:170px;min-height:36px" data-tnum placeholder="08… nomor tes"><button class="btn btn-ghost btn-sm" data-twa>Kirim Tes WA</button></div><div data-devinfo class="small muted"></div>' +
        '<div class="f2"><div class="fld"><label>Batch default</label><select data-bd>' + [10, 20, 50].map(n => '<option' + (n === c.batchDefault ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div><div class="fld"><label>Jeda (detik)</label><input data-jd value="' + esc(c.jeda) + '"></div></div>' +
        '<label class="row" style="justify-content:space-between"><span class="small"><b>Deteksi otomatis</b> nomor kontak baru terdaftar WA</span><span class="switch"><input type="checkbox" data-det' + (c.deteksiOtomatis ? ' checked' : '') + '><i></i></span></label></div>' +
        '<div class="panel f"><div class="panel-h"><h3>' + I('mail') + ' Email</h3><label class="switch"><input type="checkbox" data-em' + (c.emailAktif ? ' checked' : '') + '><i></i></label></div><p class="small muted" style="margin:0">Sisa kuota email hari ini: <b>' + c.kuotaEmail + '</b> (Gmail biasa ±100/hari).</p>' +
        '<div class="fld"><label>Nama pengirim</label><input data-np value="' + esc(c.namaPengirim) + '"></div><div class="row"><input class="inp grow" style="min-height:36px" data-tem placeholder="email tes"><button class="btn btn-ghost btn-sm" data-tes>Kirim Tes</button></div>' +
        '<div class="fld"><label>URL aplikasi (untuk {link})</label><input data-url value="' + esc(c.appUrl || location.href.split('#')[0]) + '"></div><p class="small" style="margin:0">Pemicu latar: ' + (c.trigger ? '<span class="chip chip-ok">aktif tiap 1 menit</span>' : '<span class="chip chip-no">belum terpasang — jalankan pasangTrigger()</span>') + '</p></div></div>' +
        '<div class="panel"><div class="panel-h"><h3>Matriks Notifikasi Otomatis</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kejadian</th><th>Penerima</th><th>WA</th><th>Email</th><th></th></tr></thead><tbody>' +
        Object.keys(mx).map(k => '<tr><td><b>' + esc(mx[k].label) + '</b><div class="tiny muted mono">' + k + '</div></td><td class="small">' + esc(mx[k].penerima) + '</td><td><label class="switch"><input type="checkbox" data-mw="' + k + '"' + (mx[k].wa ? ' checked' : '') + '><i></i></label></td><td><label class="switch"><input type="checkbox" data-me="' + k + '"' + (mx[k].email ? ' checked' : '') + '><i></i></label></td><td><button class="btn btn-ghost btn-xs" data-ed="' + k + '">' + I('edit') + 'Ubah</button></td></tr><tr data-row="' + k + '" hidden><td colspan="5"><div class="f"><div class="fld"><label>Subjek email</label><input data-sj="' + k + '" value="' + esc(mx[k].subjek) + '"></div><div class="fld"><label>Isi pesan</label><textarea data-ps="' + k + '" rows="4">' + esc(mx[k].pesan) + '</textarea><div class="hint">Variabel: {nama} {toko} {link} {admin} {peran} {waktu} {produk} {harga} {cabang} {promo} {username} {kunjungan} {klikWa}</div></div><button class="btn btn-ghost btn-xs" style="justify-self:start" data-def="' + k + '">↺ Kembalikan bawaan</button></div></td></tr>').join('') +
        '</tbody></table></div><button class="btn btn-ink mt12" data-save>' + I('save') + 'Simpan Konfigurasi</button></div>';
      const q = s => box.querySelector(s);
      box.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const r0 = q('[data-row="' + b.dataset.ed + '"]'); r0.hidden = !r0.hidden; });
      box.querySelectorAll('[data-def]').forEach(b => b.onclick = () => { const k = b.dataset.def; q('[data-sj="' + k + '"]').value = mx[k].subjekDefault; q('[data-ps="' + k + '"]').value = mx[k].pesanDefault; });
      const dt = q('[data-deltoken]'); if (dt) dt.onclick = e => { e.preventDefault(); q('[data-token]').value = '__HAPUS__'; A.toast('Token akan dihapus saat disimpan', 'info'); };
      q('[data-dev]').onclick = async e => { const r2 = await call('wa.device', {}, e.currentTarget, { silent: 1, label: 'Mengecek…' }); if (r2.success) q('[data-devinfo]').innerHTML = 'Perangkat: <b>' + esc(r2.data.device) + '</b> · status <b>' + esc(r2.data.device_status) + '</b> · paket ' + esc(r2.data.package || '-') + ' · kuota ' + esc(r2.data.quota || '-'); };
      q('[data-twa]').onclick = e => call('wa.test', { nomor: q('[data-tnum]').value }, e.currentTarget, { label: 'Mengirim…' });
      q('[data-tes]').onclick = e => call('email.test', { email: q('[data-tem]').value }, e.currentTarget, { label: 'Mengirim…' });
      q('[data-save]').onclick = async e => {
        const matriks = {}; Object.keys(mx).forEach(k => { matriks[k] = { wa: q('[data-mw="' + k + '"]').checked, email: q('[data-me="' + k + '"]').checked, subjek: q('[data-sj="' + k + '"]').value, pesan: q('[data-ps="' + k + '"]').value }; });
        const r2 = await call('notif.configSave', { waAktif: q('[data-wa]').checked, emailAktif: q('[data-em]').checked, token: q('[data-token]').value.trim(), batchDefault: +q('[data-bd]').value, jeda: q('[data-jd]').value.trim(), deteksiOtomatis: q('[data-det]').checked, namaPengirim: q('[data-np]').value, appUrl: q('[data-url]').value.trim(), matriks }, e.currentTarget);
        if (r2.success) tabConfig(box);
      };
    });
  }

  /* ======================= CRM KONTAK ======================= */
  const crmF = { cari: '', segmen: '', statusWA: '', optOut: '', duplikat: '', masalah: '', halaman: 1, per: 50 };
  let crmSel = new Set();
  VIEWS.crm = function (m) {
    m.innerHTML = head('CRM Kontak', '<button class="btn btn-ghost btn-sm" data-sync>' + I('sync') + 'Sinkron</button><button class="btn btn-ghost btn-sm" data-imp>' + I('upload_file') + 'Import CSV</button><button class="btn btn-amber btn-sm" data-add>' + I('person_add') + 'Tambah Kontak</button>') +
      '<div class="kpis" data-kpi><div class="skel" style="height:90px"></div><div class="skel" style="height:90px"></div></div>' +
      '<div class="pills mt12" data-seg></div><div class="row wrap mt8"><div class="search grow" style="margin:0;min-width:220px">' + I('search') + '<input type="search" placeholder="Cari nama, email, nomor, tag" data-q value="' + esc(crmF.cari) + '"></div>' +
      '<select class="inp" style="width:auto" data-wa><option value="">Status WA: semua</option><option value="Terdaftar">✓ Terdaftar WA</option><option value="Tidak Terdaftar">✕ Bukan WA</option><option value="Belum">? Belum dicek</option></select><button class="btn btn-ghost btn-sm" data-exp>' + I('download') + 'Ekspor CSV</button></div>' +
      '<div data-bulk class="mt12"></div><div data-tbl class="mt12"><div class="skel" style="height:240px"></div></div>';
    const q = s => m.querySelector(s);
    q('[data-q]').addEventListener('input', A.debounce(e => { crmF.cari = e.target.value; crmF.halaman = 1; loadList(); }, 350));
    q('[data-wa]').value = crmF.statusWA; q('[data-wa]').onchange = e => { crmF.statusWA = e.target.value; crmF.halaman = 1; loadList(); };
    q('[data-sync]').onclick = async e => { await call('crm.sync', {}, e.currentTarget, { label: 'Sinkron…' }); loadAll(); };
    q('[data-add]').onclick = () => kontakForm(null, loadAll);
    q('[data-imp]').onclick = () => importKontak(loadAll);
    q('[data-exp]').onclick = async e => { const r = await call('crm.export', filt(), e.currentTarget, { silent: 1, label: 'Menyiapkan…' }); if (r.success) downloadCsv('kontak-acc-cell.csv', [['Nama', 'Email', 'WhatsApp', 'Segmen', 'Tag', 'Status WA', 'Opt-out', 'Jumlah Pesan', 'Terakhir Dihubungi']].concat(r.data.map(k => [k.nama, k.email, k.wa, k.segmen, k.tag, k.statusWA, k.optOut ? 'YA' : 'TIDAK', k.jumlahPesan, k.terakhir]))); };
    const filt = () => { const o = {}; Object.keys(crmF).forEach(k => { if (crmF[k] !== '') o[k] = crmF[k]; }); return o; };
    const loadStats = async () => {
      const c = Store.get('a:crmstats', null); if (c) drawK(c);
      const r = await A.api('crm.stats'); if (r.success) { Store.set('a:crmstats', r.data); drawK(r.data); }
    };
    const drawK = s => {
      if (!q('[data-kpi]')) return;
      q('[data-kpi]').innerHTML = [['Total Kontak', s.total, 'contacts', ''], ['WA Terverifikasi', s.waTerdaftar, 'verified', 'statusWA:Terdaftar'], ['Email Valid', s.emailValid, 'mail', ''], ['Belum Dicek WA', s.belumCek, 'help', 'statusWA:Belum'], ['Opt-out', s.optOut, 'block', 'optOut:YA'], ['Duplikat', s.duplikat, 'content_copy', 'duplikat:1']]
        .map(x => '<button class="kpi click" data-kf="' + x[3] + '"><span>' + I(x[2]) + x[0] + '</span><b>' + x[1] + '</b></button>').join('');
      q('[data-kpi]').querySelectorAll('[data-kf]').forEach(b => b.onclick = () => { ['statusWA', 'optOut', 'duplikat', 'masalah'].forEach(k => crmF[k] = ''); if (b.dataset.kf) { const [k, v] = b.dataset.kf.split(':'); crmF[k] = v; } q('[data-wa]').value = crmF.statusWA; crmF.halaman = 1; loadList(); });
      q('[data-seg]').innerHTML = '<button class="pill' + (crmF.segmen ? '' : ' on') + '" data-sg="">Semua <span class="cnt">' + s.total + '</span></button>' + Object.keys(s.segmen || {}).map(g => '<button class="pill' + (crmF.segmen === g ? ' on' : '') + '" data-sg="' + esc(g) + '">' + esc(g) + ' <span class="cnt">' + s.segmen[g] + '</span></button>').join('');
      q('[data-seg]').onclick = e => { const b = e.target.closest('[data-sg]'); if (!b) return; crmF.segmen = b.dataset.sg; crmF.halaman = 1; m.querySelectorAll('[data-sg]').forEach(x => x.classList.toggle('on', x === b)); loadList(); };
    };
    const loadList = async () => {
      const r = await A.api('crm.list', filt()); const t = q('[data-tbl]'); if (!t) return;
      if (!r.success) { t.innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; return; }
      const d = r.data;
      t.innerHTML = (d.rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th><input type="checkbox" data-all aria-label="Pilih semua"></th><th>Nama</th><th>Email</th><th>WhatsApp</th><th>Tag</th><th>Dihubungi</th><th></th></tr></thead><tbody>' + d.rows.map(k =>
        '<tr class="' + (k.duplikat || !k.wa || k.emailValid === 'TIDAK' ? 'warn' : '') + '"><td><input type="checkbox" data-sel="' + esc(k.id) + '"' + (crmSel.has(k.id) ? ' checked' : '') + '></td><td><div class="row"><span class="avatar-i">' + esc(String(k.nama || '?').slice(0, 2).toUpperCase()) + '</span><div><b>' + esc(k.nama) + '</b><div><span class="chip">' + esc(k.segmen) + '</span>' + (k.optOut ? ' <span class="chip chip-no">opt-out</span>' : '') + (k.duplikat ? ' <span class="chip chip-amber">duplikat</span>' : '') + '</div></div></div></td>' +
        '<td class="small">' + (k.email ? esc(k.email) + ' ' + (k.emailValid === 'YA' ? '✓' : '⚠') : '<span class="muted">-</span>') + '</td><td class="small"><span class="mono">' + esc(k.wa || '-') + '</span> ' + waBadge(k.statusWA) + (k.wa ? ' <a href="' + A.waUrl(k.wa) + '" target="_blank" rel="noopener" title="Chat">' + I('open_in_new') + '</a>' : '') + '</td>' +
        '<td class="small">' + esc(k.tag) + '</td><td class="small">' + (k.terakhir ? tgl(k.terakhir) : '-') + '<div class="tiny muted">' + k.jumlahPesan + ' pesan</div></td><td><button class="btn btn-ghost btn-xs" data-det="' + esc(k.id) + '">Detail</button></td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">' + I('person_search') + '<p>Tidak ada kontak. Sinkron atau import CSV pelanggan.</p></div>') +
        '<div class="pager"><span>' + d.total + ' kontak · sinkron terakhir ' + (d.terakhirSync ? tgl(new Date(d.terakhirSync).toISOString()) : 'belum') + '</span><span class="row"><button class="btn btn-ghost btn-xs" data-pg="-1"' + (d.halaman > 1 ? '' : ' disabled') + '>‹</button>Hal ' + d.halaman + ' / ' + Math.max(1, Math.ceil(d.total / d.per)) + '<button class="btn btn-ghost btn-xs" data-pg="1"' + (d.halaman * d.per < d.total ? '' : ' disabled') + '>›</button></span></div>';
      t.onclick = e => { const p = e.target.closest('[data-pg]'), dt = e.target.closest('[data-det]'); if (p) { crmF.halaman += +p.dataset.pg; loadList(); } if (dt) kontakDetail(dt.dataset.det, loadAll); };
      t.onchange = e => { const s = e.target.closest('[data-sel]'), all = e.target.closest('[data-all]'); if (all) t.querySelectorAll('[data-sel]').forEach(c => { c.checked = all.checked; c.checked ? crmSel.add(c.dataset.sel) : crmSel.delete(c.dataset.sel); }); if (s) s.checked ? crmSel.add(s.dataset.sel) : crmSel.delete(s.dataset.sel); bulk(); };
      bulk();
    };
    const bulk = () => {
      const b = q('[data-bulk]'); if (!b) return;
      if (!crmSel.size) { b.innerHTML = ''; return; }
      b.innerHTML = '<div class="bulkbar"><b>' + crmSel.size + ' dipilih</b><button class="btn btn-xs" data-b="deteksiWA">' + I('verified') + 'Deteksi WA</button><button class="btn btn-xs" data-b="tag">' + I('sell') + 'Beri Tag</button><button class="btn btn-xs" data-b="blast">' + I('campaign') + 'Blast ke Terpilih</button><button class="btn btn-xs" data-b="optout">' + I('block') + 'Opt-out</button><button class="btn btn-xs" data-b="optin">Opt-in</button><button class="btn btn-xs" data-b="hapusManual">' + I('delete') + 'Hapus</button><button class="btn btn-xs" data-b="merge">' + I('merge') + 'Gabungkan</button><button class="btn btn-xs right" data-b="clear">' + I('close') + '</button></div>';
      b.querySelector('.bulkbar').onclick = async e => {
        const x = e.target.closest('[data-b]'); if (!x) return; const aksi = x.dataset.b, ids = [...crmSel];
        if (aksi === 'clear') { crmSel.clear(); return loadList(); }
        if (aksi === 'blast') { const r = await A.api('crm.export', {}); if (!r.success) return A.toast(r.message, 'err'); const pilih = r.data.filter(k => crmSel.has(k.id) && k.wa); notifTab = 'blast'; A.go('notif'); setTimeout(() => { const box = el.querySelector('[data-tb]'); if (!box) return; box.querySelector('[data-src]').value = 'manual'; box.querySelector('[data-src]').onchange(); box.querySelector('[data-man]').value = pilih.map(k => k.wa + '|' + k.nama).join('\n'); box.querySelector('[data-load]').click(); }, 120); return; }
        if (aksi === 'merge') { if (ids.length < 2) return A.toast('Pilih minimal 2 kontak', 'info'); if (!await A.confirm('Gabungkan ' + ids.length + ' kontak ke kontak pertama yang dipilih?', 'Gabungkan')) return; const r = await call('crm.merge', { utama: ids[0], gabung: ids.slice(1) }, x); if (r.success) { crmSel.clear(); loadAll(); } return; }
        let nilai = '';
        if (aksi === 'tag') { nilai = prompt('Nama tag:'); if (!nilai) return; }
        if (aksi === 'hapusManual' && !await A.confirm('Hapus ' + ids.length + ' kontak? (kontak tim tidak terhapus)', 'Hapus', true)) return;
        const r = await call('crm.bulk', { ids, aksi, nilai }, x, { label: '…' });
        if (r.success) { if (aksi === 'hapusManual') crmSel.clear(); loadAll(); }
      };
    };
    const loadAll = () => { loadStats(); loadList(); };
    loadAll();
  };
  const KONTAK_SPEC = [{ k: 'nama', t: 'Nama', req: 1 }, { k: 'wa', t: 'WhatsApp', half: 1, ph: '0812…' }, { k: 'email', t: 'Email', half: 1, type: 'email' }, { k: 'segmen', t: 'Segmen', type: 'select', half: 1, opts: ['Pelanggan', 'Calon Pelanggan', 'Reseller', 'Mitra', 'Tim Internal'] }, { k: 'tag', t: 'Tag (pisahkan koma)', half: 1 }, { k: 'catatan', t: 'Catatan', type: 'textarea', rows: 2 }, { k: 'optOut', t: 'Opt-out (tidak ikut blast)', type: 'switch' }];
  function kontakForm(k, done) {
    const o = A.sheet('<form class="f">' + form(KONTAK_SPEC, k || { segmen: 'Pelanggan' }) + (k && k.sumber !== 'manual' ? '<div class="note">' + I('info') + '<div>Kontak tim: perubahan nama/WA/email ditulis ke data akun admin.</div></div>' : '') + '<div class="row"><button type="button" class="btn btn-ghost" data-x>Batal</button><button class="btn btn-ink grow" data-save>Simpan</button></div></form>', { title: k ? 'Ubah Kontak' : 'Tambah Kontak' });
    const f = o.querySelector('form');
    f.onsubmit = async e => { e.preventDefault(); const d = read(f, KONTAK_SPEC); if (k) d.id = k.id; const r = await call('crm.save', { kontak: d }, f.querySelector('[data-save]')); if (r.success) { o.close(); done && done(); } };
  }
  async function kontakDetail(id, done) {
    const d = A.sheet('<div class="skel" style="height:300px"></div>', { title: 'Detail Kontak', lg: true });
    const r = await A.api('crm.detail', { kontakId: id });
    if (!d.isConnected) return; const s = d.querySelector('.sheet');
    if (!r.success) { s.innerHTML = '<div class="note red">' + esc(r.message) + '</div>'; return; }
    const k = r.data.kontak;
    s.querySelector('.skel').outerHTML = '<div class="row"><span class="avatar-i" style="width:52px;height:52px">' + esc(String(k.nama).slice(0, 2).toUpperCase()) + '</span><div class="grow"><b style="font:700 17px var(--f-head)">' + esc(k.nama) + '</b><div class="muted small">' + esc(k.segmen) + ' · sumber ' + esc(k.sumber) + '</div></div><button class="btn btn-ghost btn-sm" data-ed>' + I('edit') + 'Ubah</button></div>' +
      '<div class="row wrap mt12">' + (k.wa ? '<a class="btn btn-wa btn-sm" href="' + A.waUrl(k.wa) + '" target="_blank" rel="noopener">' + I('chat') + esc(k.wa) + '</a><button class="btn btn-ghost btn-sm" data-cp>' + I('content_copy') + 'Salin nomor</button>' : '') + (k.email ? '<a class="btn btn-ghost btn-sm" href="mailto:' + esc(k.email) + '">' + I('mail') + esc(k.email) + '</a>' : '') + '</div>' +
      '<div class="row wrap mt12">' + waBadge(k.statusWA) + (k.tag ? k.tag.split(',').map(t => '<span class="chip chip-amber">' + esc(t.trim()) + '</span>').join('') : '') + (k.optOut ? '<span class="chip chip-no">Opt-out</span>' : '') + '<span class="chip">' + k.jumlahPesan + ' pesan</span></div>' +
      (k.catatan ? '<p class="small mt12" style="white-space:pre-line">' + esc(k.catatan) + '</p>' : '') +
      '<form class="panel f" data-int><b style="font:600 14px var(--f-body)">Catat interaksi</b><div class="row"><select class="inp" style="width:auto" name="kanal"><option>Telepon</option><option>WA Manual</option><option>Kunjungan</option><option>Catatan</option></select><input class="inp grow" name="ringkasan" placeholder="Ringkasan…" required></div><button class="btn btn-ink btn-sm" style="justify-self:start">Simpan</button></form>' +
      '<h4 class="mt16" style="font:700 15px var(--f-head);margin-bottom:10px">Timeline</h4>' + (r.data.timeline.length ? '<ul class="tl">' + r.data.timeline.map(t => '<li><b>' + esc(t.kanal) + '</b> · <span class="muted small">' + tgl(t.tanggal) + (t.oleh ? ' · ' + esc(t.oleh) : '') + (t.status ? ' · ' + esc(t.status) : '') + '</span><div>' + esc(t.ringkasan) + '</div></li>').join('') + '</ul>' : '<p class="muted small">Belum ada interaksi.</p>');
    const cp = s.querySelector('[data-cp]'); if (cp) cp.onclick = () => A.copy(k.wa, 'Nomor');
    s.querySelector('[data-ed]').onclick = () => { d.close(); kontakForm(k, done); };
    const fi = s.querySelector('[data-int]'); fi.onsubmit = async e => { e.preventDefault(); const r2 = await call('crm.interaksi', { kontakId: k.id, kanal: fi.kanal.value, ringkasan: fi.ringkasan.value }, fi.querySelector('button')); if (r2.success) { d.close(); kontakDetail(id, done); } };
  }
  function importKontak(done) {
    const o = A.sheet('<div class="f"><p class="muted small" style="margin:0">Kolom CSV: <b>nama, wa, email, segmen, tag</b>. Nomor 62/+62 otomatis jadi 08. Kontak ganda dilewati (aman diulang).</p><button class="btn btn-ghost btn-sm" style="justify-self:start" data-tpl>' + I('download') + 'Unduh template CSV</button><input type="file" accept=".csv,text/csv" data-file class="inp"><div data-pv class="small muted"></div><button class="btn btn-ink" data-go disabled>Import</button></div>', { title: 'Import Kontak Pelanggan' });
    let rows = [];
    o.querySelector('[data-tpl]').onclick = () => downloadCsv('template-kontak.csv', [['nama', 'wa', 'email', 'segmen', 'tag'], ['Budi Santoso', '081234567890', 'budi@email.com', 'Pelanggan', 'promo'], ['Siti', '6281298765432', '', 'Calon Pelanggan', 'iphone']]);
    o.querySelector('[data-file]').onchange = async e => { const txt = await e.target.files[0].text(); rows = csvObjects(txt); o.querySelector('[data-pv]').textContent = rows.length + ' baris terbaca. Contoh: ' + (rows[0] ? JSON.stringify(rows[0]) : '-'); o.querySelector('[data-go]').disabled = !rows.length; };
    o.querySelector('[data-go]').onclick = async e => { const r = await call('crm.import', { rows }, e.currentTarget, { label: 'Mengimpor…' }); if (r.success) { o.close(); done && done(); } };
  }

  /* ======================= MIGRASI ======================= */
  VIEWS.migrasi = function (m) {
    const SH = [['Produk', 'Produk', 1], ['Banner', 'Slide/Banner', 1], ['Pembayaran', 'Rekening & QRIS', 1], ['Cabang', 'Cabang', 1], ['Sosmed', 'Sosial media', 1], ['Layanan', 'Layanan', 1], ['CRM_Kontak', 'Kontak CRM', 1], ['Pengaturan', 'Pengaturan', 1], ['Statistik', 'Statistik', 0]];
    m.innerHTML = head('Migrasi Data') + '<div class="note">' + I('info') + '<div>Pindahkan data dari spreadsheet <b>app/katalog lama</b>. Sumber hanya <b>dibaca</b>. Kolom dikenali dari nama header (mis. "Nama Produk", "Harga Jual", "Lokasi"). Import ulang aman (tidak dobel) — jalankan lagi tepat sebelum pindah untuk menangkap data terbaru. Gunakan akun Google yang sama agar foto Drive lama tetap tampil.</div></div>' +
      '<div class="two"><div class="panel f"><h3 style="font:700 16px var(--f-head)">Dari spreadsheet lama</h3><div class="fld"><label>URL / ID spreadsheet lama</label><input data-src placeholder="https://docs.google.com/spreadsheets/d/…"></div>' +
      '<div class="fld"><span>Data yang diimpor</span><div class="pick-grid">' + SH.map(s => '<label class="pick"><input type="checkbox" data-sh="' + s[0] + '"' + (s[2] ? ' checked' : '') + '><span>' + s[1] + '</span></label>').join('') + '</div></div>' +
      '<label class="pick pick-line"><input type="checkbox" data-timpa><span>Timpa data yang sudah ada <small class="muted">(bawaan: hanya menambah yang baru)</small></span></label><div class="row"><button class="btn btn-ghost grow" data-scan>' + I('search') + 'Pindai (Dry-run)</button><button class="btn btn-ink grow" data-run>' + I('move_up') + 'Jalankan Import</button></div></div>' +
      '<div class="panel f"><h3 style="font:700 16px var(--f-head)">Import produk dari CSV</h3><p class="muted small" style="margin:0">Cocok untuk ekspor dari Excel/marketplace. Kolom minimal: <b>nama, harga</b>. Opsional: merek, kategori, ram, memori, warna, kondisi, kelengkapan, garansi, status, cabang, foto, deskripsi.</p><button class="btn btn-ghost btn-sm" style="justify-self:start" data-tpl>' + I('download') + 'Unduh template CSV</button><label class="filepick"><input type="file" accept=".csv,text/csv" data-csv>' + I('upload_file') + '<span data-cfn>Pilih file CSV…</span></label><div class="small muted" data-cpv></div><div class="row"><button class="btn btn-ghost grow" data-cscan disabled>Pindai</button><button class="btn btn-ink grow" data-crun disabled>Import CSV</button></div></div></div><div data-res></div>';
    const q = s => m.querySelector(s); let csv = [];
    const show = (r) => {
      const d = r.data, rep = d.report;
      q('[data-res]').innerHTML = '<div class="panel"><div class="panel-h"><h3>' + (d.dryRun ? 'Hasil Pindai (belum ditulis)' : 'Hasil Import') + (d.source ? ' — ' + esc(d.source.name) : '') + '</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Di app lama</th><th>Ditambah</th><th>Diperbarui</th><th>Dilewati</th></tr></thead><tbody>' + Object.keys(rep).map(k => '<tr><td><b>' + esc(k) + '</b>' + (rep[k].info ? '<div class="tiny muted">' + esc(rep[k].info) + '</div>' : '') + '</td><td>' + rep[k].source + '</td><td style="color:var(--ok);font-weight:700">' + rep[k].inserted + '</td><td>' + rep[k].updated + '</td><td class="muted">' + rep[k].skipped + '</td></tr>').join('') + '</tbody></table></div>' +
        (d.warnings && d.warnings.length ? '<div class="note amber mt12">' + I('warning') + '<ul style="margin:0;padding-left:16px">' + d.warnings.map(w => '<li>' + esc(w) + '</li>').join('') + '</ul></div>' : '') + '</div>';
    };
    const run = async (dry, btn) => {
      const sheets = [...m.querySelectorAll('[data-sh]:checked')].map(x => x.dataset.sh);
      if (!q('[data-src]').value.trim()) return A.toast('Tempel URL spreadsheet lama', 'err');
      if (!dry && !await A.confirm('Jalankan import sekarang? Data baru akan ditulis ke database.', 'Jalankan')) return;
      const r = await call('migrasi.import', { source: q('[data-src]').value.trim(), sheets, pengaturan: sheets.indexOf('Pengaturan') > -1, timpa: q('[data-timpa]').checked, dryRun: dry }, btn, { label: dry ? 'Memindai…' : 'Mengimpor…' });
      if (r.success) { show(r); if (!dry) { loadBoot(true); refreshPublic(); } }
    };
    q('[data-scan]').onclick = e => run(true, e.currentTarget); q('[data-run]').onclick = e => run(false, e.currentTarget);
    q('[data-tpl]').onclick = () => downloadCsv('template-produk.csv', [['nama', 'merek', 'kategori', 'harga', 'harga_coret', 'ram', 'memori', 'warna', 'kondisi', 'kelengkapan', 'garansi', 'status', 'cabang', 'foto', 'deskripsi'], ['Samsung Galaxy A15 6/128GB', 'Samsung', 'HP Baru', '2499000', '2699000', '6 GB', '128 GB', 'Hitam, Biru', 'Baru Segel', 'Fullset dus', 'Resmi 1 Tahun', 'Tersedia', 'Nabire', 'https://…jpg', 'Layar AMOLED 90Hz']]);
    q('[data-csv]').onchange = async e => { if (!e.target.files[0]) return; q('[data-cfn]').textContent = e.target.files[0].name; csv = csvObjects(await e.target.files[0].text()); q('[data-cpv]').textContent = csv.length + ' baris terbaca.'; q('[data-cscan]').disabled = q('[data-crun]').disabled = !csv.length; };
    const runCsv = async (dry, btn) => { const r = await call('migrasi.csvProduk', { rows: csv, dryRun: dry, timpa: q('[data-timpa]').checked }, btn, { label: '…' }); if (r.success) { show(r); if (!dry) { loadBoot(true); refreshPublic(); } } };
    q('[data-cscan]').onclick = e => runCsv(true, e.currentTarget); q('[data-crun]').onclick = e => runCsv(false, e.currentTarget);
  };

  /* ---------------- CSV ---------------- */
  function parseCsv(text) {
    text = String(text).replace(/^﻿/, ''); const sep = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    const rows = [], n = text.length; let row = [], cur = '', inQ = false;
    for (let i = 0; i < n; i++) {
      const c = text[i];
      if (inQ) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false; } else cur += c; }
      else if (c === '"') inQ = true;
      else if (c === sep) { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(x => x.trim() !== '')) rows.push(row); row = []; }
      else cur += c;
    }
    row.push(cur); if (row.some(x => x.trim() !== '')) rows.push(row);
    return rows;
  }
  function csvObjects(text) { const r = parseCsv(text); if (r.length < 2) return []; const h = r[0].map(x => x.trim().toLowerCase()); return r.slice(1).map(row => { const o = {}; h.forEach((k, i) => { if (k) o[k] = (row[i] || '').trim(); }); return o; }); }
  function downloadCsv(name, rows) {
    const s = '﻿' + rows.map(r => r.map(v => { v = String(v == null ? '' : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  A.csv = { parseCsv, csvObjects };

  /* ---------------- prefetch menu superadmin saat idle (1 panggilan batch) ---------------- */
  A.on('route', n => {
    if (n !== 'admin' || !A.token || !isSA() || A._prefetched) return; A._prefetched = true;
    (window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 3000 }) : f => setTimeout(f, 1500))(() => A.api('batch', { calls: [{ action: 'crm.stats' }, { action: 'stats', data: { hari: 7 } }] }).then(r => {
      if (!r.success) return; const d = r.data;
      if (d['crm.stats'] && d['crm.stats'].success) Store.set('a:crmstats', d['crm.stats'].data);
      if (d.stats && d.stats.success) Store.set('a:stats:' + A.user.id + ':7', { t: Date.now(), data: d.stats.data });
    }));
  });
})();
