/* ==========================================================================
 *  Bio Link WebApp — inti: API (fetch REST ke GAS), cache perangkat (SWR),
 *  router hash SPA, toast/sheet, statistik, PWA, penyesuaian bilah lisensi.
 *  © Nabire Kreatif — template berlisensi
 * ========================================================================== */
(function () {
  'use strict';
  const CFG = window.ACC_CONFIG || {};
  /* lokasi folder aplikasi (untuk URL bersih tanpa #). Skrip dari domain lain (tema Blogger) → akar situs "/" */
  const _cs = document.currentScript;
  const BASE_PATH = (function () { try { const u = new URL(_cs.src, location.href); return u.origin !== location.origin ? '/' : u.pathname.replace(/js\/core\.js$/, ''); } catch (e) { return '/'; } })();
  const GAS_URL = String(CFG.GAS_URL || '').trim();
  const LS = 'emas:v1:';
  /* bersihkan cache aplikasi lain/versi lama di domain yang sama (mis. Acc Cell / Bio Link kuliner) agar logo & data tidak tertukar */
  try { Object.keys(localStorage).forEach(k => { if (/^(acc|biolink|kuliner):v\d+:/.test(k)) localStorage.removeItem(k); }); } catch (e) { }
  const App = window.App = { mode: window.ACC_MODE === 'admin' ? 'admin' : 'public', base: window.ACC_BASE != null ? String(window.ACC_BASE) : (window.ACC_MODE === 'admin' ? '../' : (location.protocol === 'file:' ? '' : location.origin + BASE_PATH)), cfg: CFG, gas: GAS_URL, demo: !GAS_URL, pub: null, admin: null, pages: {}, cur: '', dirty: {} };

  /* ---------------- util ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const I = (n, cls) => '<span class="mi' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + n + '</span>';
  const rp = n => 'Rp ' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const hp08 = v => { let s = String(v == null ? '' : v).replace(/[^0-9+]/g, '').replace(/^\+/, ''); if (s.indexOf('62') === 0) s = '0' + s.slice(2); else if (s[0] === '8') s = '0' + s; return s; };
  const hp62 = v => { const s = hp08(v); return s ? '62' + s.slice(1) : ''; };
  const hashStr = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h + ':' + s.length; };
  const debounce = (fn, ms) => { let t; return function () { const a = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(this, a), ms); }; };
  const img = (u, w) => { u = String(u || ''); if (/lh3\.googleusercontent\.com\/d\/[^=]+$/.test(u)) return u + '=w' + (w || 800); if (u && App.base && !/^([a-z]+:|\/|data:|blob:|\.\.\/)/i.test(u)) return App.base + u; return u; };   // gambar relatif (assets/…) → folder aplikasi (juga saat dimuat dari Blogger)
  const cabNama = c => {
    if (c === 'keduanya') return App.T ? App.T('label_semua_cabang') : 'Semua cabang';
    if (c === 'semua') return 'Semua';
    const list = (App.mode === 'admin' ? (App.admin && App.admin.branches) : (App.pub && App.pub.branches)) || [];
    const b = list.find(x => String(x.id) === String(c));
    if (!b) return String(c || '');
    const pendek = String(b.nama || c).replace(/^(Cabang|Toko\s+Emas)\s+/i, '');
    // dua cabang di kota yang sama (mis. sama-sama Nabire) → pakai nama toko agar bisa dibedakan
    return b.kota && list.filter(x => String(x.kota || '').toLowerCase() === String(b.kota).toLowerCase()).length < 2 ? String(b.kota) : pendek;
  };
  const tgl = iso => { if (!iso) return '-'; const d = new Date(iso); if (isNaN(d)) return String(iso); return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
  const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2);
  Object.assign(App, { $, $$, esc, I, rp, hp08, hp62, debounce, img, cabNama, tgl, uid, hashStr });

  /* ---------------- ikon sosial media (SVG garis, jelas tanpa font) ---------------- */
  const SVG = {
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    youtube: '<path d="M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
    tiktok: '<path d="M9 12a4 4 0 1 0 4 4V2a5 5 0 0 0 5 5"/>',
    whatsapp: '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
    website: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    shopee: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    telegram: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    x: '<path d="M4 4l16 16M20 4 4 20"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    tokopedia: '<path d="m2 7 4.4-4.4A2 2 0 0 1 7.8 2h8.4a2 2 0 0 1 1.4.6L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M2 7h20v3a2 2 0 0 1-2 2 3 3 0 0 1-2-1 3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-2 1 2 2 0 0 1-2-2z"/>'
  };
  const socIcon = k => '<svg class="si" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SVG[k] || SVG.website) + '</svg>';
  App.socIcon = socIcon;
  function sosmedList(s, gaya) {
    return s.map(x => {
      const k = String(x.platform || '').toLowerCase(), wa = x.url === '#wa' || (k === 'whatsapp' && !/^https?:/.test(x.url || ''));
      const at = (wa ? 'href="#" data-wa-any' : 'href="' + esc(x.url) + '" target="_blank" rel="noopener"') + ' data-soc="' + esc(k) + '"';
      return gaya === 'bulat'
        ? '<a class="soc-r" ' + at + ' aria-label="' + esc(x.platform) + '"><span class="b">' + socIcon(k) + '</span><span class="l">' + esc(x.platform) + '</span></a>'
        : '<a class="soc-btn" ' + at + '><span class="b">' + socIcon(k) + '</span><span class="grow"><b>' + esc(x.platform) + '</b>' + (x.label ? '<small>' + esc(x.label) + '</small>' : '') + '</span>' + I('arrow_forward') + '</a>';
    }).join('');
  }
  App.sosmedList = sosmedList;

  const ICON_SET = ['storefront', 'home', 'smartphone', 'build_circle', 'qr_code_scanner', 'account_balance_wallet', 'location_on', 'map', 'menu', 'apps', 'grid_view', 'category', 'shopping_bag', 'sell', 'redeem', 'local_shipping', 'restaurant', 'local_cafe', 'checkroom', 'spa', 'directions_car', 'two_wheeler', 'school', 'medical_services', 'construction', 'support_agent', 'chat', 'call', 'info', 'photo_camera', 'event', 'favorite', 'star', 'published_with_changes', 'headphones', 'new_releases', 'recycling', 'inventory_2', 'home_repair_service', 'hotel', 'pets', 'fitness_center', 'content_cut', 'local_laundry_service', 'print', 'computer', 'diamond', 'shopping_cart', 'phone_iphone', 'phone_android', 'tablet_mac', 'watch', 'cable', 'battery_charging_full', 'sim_card', 'wifi', 'local_offer', 'percent', 'loyalty', 'campaign', 'help', 'quiz', 'link', 'language', 'payments', 'credit_card', 'receipt_long', 'schedule', 'emoji_events', 'thumb_up', 'workspace_premium', 'bolt', 'rocket_launch', 'videocam', 'music_note', 'sports_esports', 'menu_book', 'brush', 'local_florist', 'bakery_dining', 'icecream', 'lunch_dining', 'directions_bike', 'flight', 'apartment', 'handyman', 'cleaning_services', 'child_care', 'face', 'monitoring', 'gavel', 'currency_exchange', 'account_circle', 'auto_awesome', 'design_services', 'savings', 'calculate', 'trending_up', 'badge', 'card_membership', 'celebration', 'volunteer_activism', 'local_mall'];
  /* ---------------- TEKS & PENGATURAN TAMPILAN (semua bisa diubah dari dasbor) ---------------- */
  /* Tombol sistem (bisa dipasang di navigasi bawah / header) */
  const MENU_SYS = [{ id: 'bio', label: 'Beranda', icon: 'storefront', link: 'bio', sys: 1 }, { id: 'menu', label: 'Menu', icon: 'menu', link: 'aksi:menu', sys: 1 },
    { id: 'cs', label: 'CS', icon: 'chat', link: 'aksi:cs', sys: 1 }, { id: 'install', label: 'Install', icon: 'install_mobile', link: 'aksi:install', sys: 1 },
    { id: 'tema', label: 'Mode gelap', icon: 'dark_mode', link: 'aksi:tema', sys: 1 }, { id: 'share', label: 'Bagikan', icon: 'share', link: 'aksi:share', sys: 1 },
    { id: 'keranjang', label: 'Pesanan', icon: 'shopping_bag', link: 'keranjang', sys: 1 },
    { id: 'harga', label: 'Harga Emas Hari Ini', icon: 'monitoring', link: '#/harga-emas', sys: 1 }, { id: 'jualemas', label: 'Jual Emas (Buyback)', icon: 'currency_exchange', link: '#/jual-emas', sys: 1 },
    { id: 'lelang', label: 'Lelang Live', icon: 'gavel', link: '#/lelang', sys: 1 }, { id: 'flash', label: 'Flash Sale', icon: 'bolt', link: '#/flash-sale', sys: 1 }, { id: 'ukur', label: 'Ukur Cincin', icon: 'straighten', link: '#/ukur-cincin', sys: 1 }, { id: 'stempel', label: 'Kartu Stempel', icon: 'loyalty', link: '#/stempel', sys: 1 }, { id: 'tentang', label: 'Tentang Kami', icon: 'info', link: '#/tentang', sys: 1 }, { id: 'chat', label: 'Chat dengan Kami', icon: 'forum', link: '#/chat', sys: 1 }, { id: 'akun', label: 'Akun Member', icon: 'account_circle', link: '#/akun', sys: 1 },
    { id: 'galeri', label: 'Galeri Pesanan Custom', icon: 'photo_library', link: '#/galeri/custom', sys: 1 }, { id: 'galeripo', label: 'Galeri Pre-Order', icon: 'collections', link: '#/galeri/po', sys: 1 },
    { id: 'favorit', label: 'Favorit Saya', icon: 'favorite', link: '#/favorit', sys: 1 }];
  const HDR_DEF = [{ id: 'install', tampil: true }, { id: 'cs', tampil: true }, { id: 'tema', tampil: false }];
  const FAQ_DEF = [{ q: 'Bagaimana harga perhiasan dihitung?', a: 'Harga produk emas = berat (gram) × harga jual per gram sesuai kadar + ongkos pembuatan. Harga mengikuti harga emas hari ini.' },
    { q: 'Apakah menerima emas lama, patah, atau tanpa surat?', a: 'Ya. Harga final ditentukan setelah pengecekan kadar & berat di toko. Lihat menu Jual Emas untuk estimasi.' },
    { q: 'Apa syarat sewa perhiasan pengantin?', a: 'Daftar member dengan nomor HP dan unggah foto KTP. Deposit dikembalikan setelah barang kembali dalam kondisi baik.' },
    { q: 'Pembayaran bisa lewat apa saja?', a: 'Tunai, transfer bank, dan QRIS resmi. Lihat menu Rekening & QRIS — pastikan selalu atas nama toko kami.' }];
  const NAV_DEF = [{ id: 'bio', label: 'Beranda', icon: 'home', tampil: true }, { id: 'katalog', label: 'Katalog', icon: 'diamond', tampil: true },
    { id: 'harga', label: 'Harga', icon: 'monitoring', tampil: true }, { id: 'favorit', label: 'Favorit', icon: 'favorite', tampil: true },
    { id: 'akun', label: 'Akun', icon: 'account_circle', tampil: true }, { id: 'lelang', label: 'Lelang', icon: 'gavel', tampil: false }, { id: 'flash', label: 'Flash Sale', icon: 'bolt', tampil: false }, { id: 'jualemas', label: 'Jual Emas', icon: 'currency_exchange', tampil: false },
    { id: 'lokasi', label: 'Toko', icon: 'storefront', tampil: false }, { id: 'keranjang', label: 'Pesanan', icon: 'shopping_bag', tampil: false },
    { id: 'layanan', label: 'Layanan', icon: 'build_circle', tampil: false }, { id: 'bayar', label: 'Bayar', icon: 'account_balance_wallet', tampil: false },
    { id: 'menu', label: 'Lainnya', icon: 'menu', tampil: false }];
  const TXT_DEF = App.TXT_DEF = {
    header_tampil: 'YA', header_tampil_nama: 'YA', tombol_install: 'YA', tombol_install_teks: 'Install', tombol_cs: 'YA', tombol_cs_teks: 'CS',
    tombol_tema: 'YA', tema_bawaan: 'terang', faq_judul: 'Pertanyaan yang Sering Ditanyakan', faq_items: JSON.stringify(FAQ_DEF), menu_items: '', header_items: JSON.stringify(HDR_DEF), navbawah_tampil: 'YA', navatas_tampil: 'YA', nav_items: JSON.stringify(NAV_DEF),
    menu_katalog_tampil: 'YA', menu_katalog_judul: 'Katalog Perhiasan', menu_katalog_ikon: 'diamond',
    menu_bayar_tampil: 'YA', menu_bayar_judul: 'Rekening & QRIS Resmi', menu_bayar_ikon: 'account_balance_wallet', menu_bayar_chip: 'Resmi',
    menu_layanan_tampil: 'YA', menu_layanan_judul: 'Service, Patri, Cuci & Custom', menu_layanan_ikon: 'build_circle',
    menu_lokasi_tampil: 'YA', menu_lokasi_judul: 'Lokasi Toko', menu_lokasi_sub: 'Alamat, jam buka & peta semua toko', menu_lokasi_ikon: 'storefront',
    sosmed_judul: 'Ikuti Kami', cabang_judul: 'Toko & Kontak WhatsApp', cabang_jumlah: '2', teks_chat: 'Chat', teks_maps: 'Google Maps', teks_lihat_semua: 'Lihat semua',
    lokasi_judul: 'Lokasi Toko', lokasi_sub: 'Kunjungi toko kami — jam buka & petunjuk arah', lokasi_cari: 'Cari nama toko atau alamat…',
    kategori_list: 'Cincin, Kalung, Gelang, Anting & Liontin, Logam Mulia, Aksesoris, Sewa Pengantin', label_semua: 'Semua', label_semua_cabang: 'Semua toko', kata_produk: 'perhiasan', katalog_cari: 'Cari cincin, kalung, 18K…',
    label_merek: 'Model / Koleksi', label_ram: 'Ukuran', label_memori: 'Permata / Batu', label_warna: 'Pilihan Warna / Ukuran', label_kondisi: 'Label', label_kelengkapan: 'Kelengkapan', label_garansi: 'Jaminan',
    label_tersedia: 'Tersedia', label_habis: 'Terjual', tombol_pesan: 'Tanya Stok', tombol_habis: 'Terjual', label_promo: 'Promo', label_lokasi_filter: 'Toko',
    teks_pesan_wa: 'Halo {toko} {cabang}, saya tertarik dengan *{produk}* {varian}harga {harga}. Apakah masih tersedia?\n{link}',
    detail_spek_judul: 'Detail Perhiasan', detail_kelengkapan_judul: 'Kelengkapan', detail_jaminan1: 'Kadar & berat terjamin', detail_jaminan2: 'Bisa dijual kembali (buyback)', detail_tombol: 'Pesan via WhatsApp',
    katalog_trust_tampil: 'YA', katalog_trust_judul: 'Kadar Terjamin & Bersurat', katalog_trust_sub: 'Setiap perhiasan disertai surat & bisa dijual kembali',
    cta_tampil: 'YA', cta_judul: 'Ingin Model Custom?', cta_teks: 'Kami menerima pesanan perhiasan emas & perak sesuai desain Anda. Kirim foto model lewat WhatsApp.',
    bayar_judul: 'Rekening & QRIS Resmi', bayar_sub: 'Bayar aman hanya ke rekening & QRIS resmi toko', bayar_peringatan_judul: 'Perhatian Keamanan',
    bayar_konfirmasi_judul: 'Konfirmasi Bukti Transfer', bayar_konfirmasi_teks: 'Setelah transfer berhasil, kirim tangkapan layar bukti pembayaran ke admin cabang untuk verifikasi.',
    layanan_tips: 'Sertakan foto perhiasan & keterangan kadar/berat agar admin bisa memberi estimasi biaya lebih cepat.',
    warna_aksen: '#B8892B', warna_aksen_teks: '#FFFFFF', warna_teks: '#1C1712', warna_teks2: '#6F6457', warna_latar: '#FAF7F2', warna_kartu: '#FFFFFF',
    warna_garis: '#EDE4D6', warna_harga: '#8A6420', warna_wa: '#25D366', warna_sosmed: '#1C1712', warna_header: '#FFFFFF',
    keranjang_aktif: 'TIDAK', kartu_badge: 'YA', tombol_tambah: 'Tambah', keranjang_judul: 'Pesanan Saya', keranjang_jenis: 'Makan di tempat, Bawa pulang, Diantar',
    keranjang_catatan: 'Ongkir pesan antar dihitung admin sesuai jarak. Pembayaran dikonfirmasi lewat WhatsApp.',
    kat_harga_tampil: 'YA', kat_harga_kadar: '24K, 22K, 18K, 17K', flash_di_katalog: 'YA', flash_di_galeri: 'YA',
    harga_judul: 'Harga Emas Hari Ini', harga_sub: 'Harga jual & buyback per gram — acuan harga hari ini', harga_bio_kadar: '24K, 22K, 18K, 17K',
    kg_judul: '', kg_gaya: 'kartu',
    galeri_custom_judul: 'Galeri Pesanan Custom', galeri_custom_sub: 'Contoh perhiasan custom & pesanan pelanggan kami. Pilih model, lalu tanyakan lewat WhatsApp.',
    galeri_po_judul: 'Galeri Pre-Order', galeri_po_sub: 'Model perhiasan terbaru yang belum ada di toko — bisa dipesan (PO).',
    galeri_kategori: 'Cincin, Cincin Kawin, Kalung, Liontin Nama, Gelang, Anting, Set Perhiasan, Perhiasan Adat',
    galeri_layout_hp: 'grid', galeri_layout_pc: 'masonry', galeri_layouts: 'grid,mosaik,masonry,besar,rapat', galeri_jarak: 'normal', galeri_sudut: 'bulat', galeri_label: 'YA',
    galeri_bio_judul: 'Galeri putriemas.id', galeri_bio_jumlah: '8', galeri_bio_efek: 'jalan', galeri_bio_acak: 'YA',
    teks_pesan_galeri: 'Halo {toko} {cabang}, saya tertarik dengan contoh {jenis} ini ({kategori}). Bisa dibuatkan/dipesan? Mohon info kadar, berat, harga & lama pengerjaan.\nFoto: {foto}\nLihat: {link}',
    jual_judul: 'Jual Emas dengan Harga Tertinggi', jual_sub: 'Kami membeli emas perhiasan, logam mulia, emas lama, patah, rusak, hingga tanpa surat.',
    jual_poin: 'Emas perhiasan & logam mulia\nEmas lama, patah & rusak\nEmas tanpa surat\nDitimbang & dicek kadar di depan Anda\nDibayar tunai atau transfer saat itu juga',
    jual_catatan: 'Harga di atas adalah acuan awal per gram. Nilai akhir ditentukan setelah pengecekan kadar, berat & kondisi di toko.',
    teks_pesan_jual: 'Halo {toko} {cabang}, saya mau jual emas.\nKadar: {kadar}\nBerat: {berat} gram\nEstimasi: {estimasi}\nMohon info selanjutnya. Terima kasih.',
    flash_kosong_judul: 'Belum Ada Flash Sale', flash_kosong_teks: 'Flash Sale dibuka saat event spesial. Daftar member dari sekarang agar siap ambil promo.',
    bid_judul: 'Lelang Live', bid_sub: 'Tawar perhiasan pilihan mulai harga spesial. Penawar tertinggi saat waktu habis jadi pemenang.', bid_extend_menit: '2', bid_batas_jam: '3',
    bid_syarat: 'Bersedia datang ke toko & melunasi maksimal 3 jam setelah lelang ditutup\nMembawa KTP & menunjukkan kode pemenang\nPemenang yang tidak datang otomatis hangus & masuk daftar hitam lelang berikutnya',
    lelang_kosong_judul: 'Belum Ada Lelang Saat Ini', lelang_kosong_teks: 'Lelang dibuka saat event spesial seperti Jumat Berkah. Daftar member & lengkapi syarat dari sekarang agar siap ikut.',
    member_judul: 'Akun Member', member_sub: 'Daftar gratis cukup dengan nomor HP. Satu akun untuk kartu stempel digital & hadiah, promo Flash Sale, Lelang Live, dan sewa perhiasan.',
    sewa_catatan: 'Penyewaan wajib member & KTP asli saat pengambilan. Deposit dikembalikan setelah barang kembali dalam kondisi baik.',
    teks_pesan_keranjang: 'Halo {toko} {cabang}, saya mau pesan:\n{daftar}\n\n*Total: {total}*\nJenis: {jenis}\nNama: {nama}{alamat}{catatan}\n\nTerima kasih!'
  };
  const SET = () => (App.mode === 'admin' ? (App.admin && App.admin.settings) : (App.pub && App.pub.settings)) || {};
  App.T = function (k) { const v = SET()[k]; return v === undefined || v === null || String(v).trim() === '' ? (TXT_DEF[k] !== undefined ? TXT_DEF[k] : '') : String(v); };
  App.on_ = k => String(App.T(k)).toUpperCase() === 'YA';
  App.kategori = () => String(App.T('kategori_list')).split(',').map(x => x.trim()).filter(Boolean);
  App.navItems = function () {
    let a; try { a = JSON.parse(App.T('nav_items')); } catch (e) { a = null; } if (!Array.isArray(a) || !a.length) a = NAV_DEF.map(x => Object.assign({}, x));
    const all = App.allMenus ? App.allMenus() : NAV_DEF; a = a.filter(x => x && all.some(m => m.id === x.id));
    const ids = a.map(x => x.id); all.forEach(m => { if (ids.indexOf(m.id) < 0) { const d = NAV_DEF.find(n => n.id === m.id); a.push({ id: m.id, label: d ? d.label : App.shortLabel(m), icon: d ? d.icon : m.icon, tampil: false }); } });
    // keranjang/pesanan nonaktif → slot navigasinya diganti Favorit
    if (App.T('keranjang_aktif') !== 'YA') { const k = a.findIndex(x => x.id === 'keranjang' && x.tampil), f = a.findIndex(x => x.id === 'favorit'); if (k > -1 && f > -1 && !a[f].tampil) { a[k] = Object.assign({}, a[f], { tampil: true, label: 'Favorit', icon: 'favorite' }); a.splice(f, 1); } }
    let on = 0; return a.map(x => { const r = Object.assign({}, x); if (r.tampil && !App.menuOk(r)) r.tampil = false; if (r.tampil && ++on > 5) r.tampil = false; return r; });
  };
  App.ICON_SET = ICON_SET;
  const J = (k, d) => { try { const a = JSON.parse(App.T(k)); return Array.isArray(a) ? a : d; } catch (e) { return d; } };
  /* Menu isi (tombol link bio & lembar Menu) — bawaan dari pengaturan lama + menu buatan sendiri */
  App.menuBase = () => ['katalog', 'bayar', 'layanan', 'lokasi'].map(k => ({ id: k, label: App.T('menu_' + k + '_judul'), sub: SET()['menu_' + k + '_sub'] || App.T('menu_' + k + '_sub'), icon: App.T('menu_' + k + '_ikon'), link: k, tampil: App.on_('menu_' + k + '_tampil') }));
  App.menuItems = function () {
    const base = App.menuBase(), a = J('menu_items', []).filter(x => x && x.id);
    if (!a.length) return base;
    const ids = a.map(x => x.id);
    base.forEach(b => { if (ids.indexOf(b.id) < 0) a.push(Object.assign({}, b, { tampil: false })); });
    return a.map(x => { const r = Object.assign({ icon: 'apps', label: x.id }, base.find(b => b.id === x.id) && !x.custom ? { link: x.id } : {}, x); if (r.tampil && !App.menuOk(r)) r.tampil = false; return r; });
  };
  App.MENU_SYS = MENU_SYS;
  App.allMenus = () => { const a = App.menuItems(), ids = a.map(x => x.id); return a.concat(MENU_SYS.filter(x => ids.indexOf(x.id) < 0).map(x => Object.assign({}, x))); };
  App.menuOk = () => true;   // modul lain (mis. lelang) dapat menyembunyikan menu sementara
  App.menuById = id => App.allMenus().find(x => x.id === id);
  const SHORT = {}; NAV_DEF.forEach(n => { if (n.id !== 'bio' && n.id !== 'menu') SHORT[n.id] = n.label; });
  App.shortLabel = m => { if (!m) return ''; if (m.custom) return m.label; const n = J('nav_items', []).find(x => x && x.id === m.id); return (n && n.label) || SHORT[m.id] || m.label; };
  /* tautan menu → href + atribut */
  /* daftar galeri (Custom, Pre-Order, Ready Stock, Perak, + galeri buatan sendiri) */
  const GALERI_DEF = [{ id: 'custom', nama: 'Custom', judul: 'Galeri Pesanan Custom', sub: 'Contoh perhiasan custom & pesanan pelanggan kami. Pilih model, lalu tanyakan lewat WhatsApp.', icon: 'photo_library', tampil: true },
    { id: 'po', nama: 'Pre-Order', judul: 'Galeri Pre-Order', sub: 'Model perhiasan terbaru yang belum ada di toko — bisa dipesan (PO).', icon: 'collections', tampil: true },
    { id: 'ready', nama: 'Ready Stock', judul: 'Galeri Ready Stock', sub: 'Perhiasan siap pakai yang tersedia di toko.', icon: 'inventory_2', tampil: true },
    { id: 'perak', nama: 'Perak', judul: 'Galeri Perak', sub: 'Koleksi perhiasan perak 925 & perak Bali.', icon: 'auto_awesome', tampil: true }];
  App.galeriDaftar = function (semua) {
    const st = (App.mode === 'admin' && App.admin && App.admin.settings) || (App.pub && App.pub.settings) || {};
    let a = null; try { a = JSON.parse(st.galeri_daftar || 'null'); } catch (e) { }
    a = Array.isArray(a) && a.length ? a : GALERI_DEF.map(x => Object.assign({}, x));
    // judul lama (sebelum ada daftar galeri) tetap dihormati
    a.forEach(g => { if (g.id === 'custom' && st.galeri_custom_judul && !st.galeri_daftar) { g.judul = st.galeri_custom_judul; g.sub = st.galeri_custom_sub || g.sub; } if (g.id === 'po' && st.galeri_po_judul && !st.galeri_daftar) { g.judul = st.galeri_po_judul; g.sub = st.galeri_po_sub || g.sub; } });
    return semua ? a : a.filter(g => g.tampil !== false);
  };
  App.GALERI_DEF = GALERI_DEF;
  /* menu kategori ala aplikasi (bagian kategori_grid) — dipakai link bio & dasbor */
  const KG_DEF = () => {
    const K = n => 'assets/kat/' + n + '.png';
    return [['Cincin', 'cincin', 'kat:Cincin'], ['Kalung', 'kalung', 'kat:Kalung'], ['Gelang', 'gelang', 'kat:Gelang'], ['Anting', 'anting', 'kat:Anting & Liontin'],
      ['Logam Mulia', 'lm', 'kat:Logam Mulia'], ['Harga Emas', 'harga', '#/harga-emas'], ['Jual Emas', 'jual', '#/jual-emas'], ['Custom', 'custom', '#/galeri/custom'],
      ['Pre-Order', 'po', '#/galeri/po'], ['Lelang', 'lelang', '#/lelang'], ['Flash Sale', 'flash', '#/flash-sale'], ['Sewa', 'sewa', 'kat:Sewa Pengantin'], ['Layanan', 'layanan', 'layanan']]
      .map((x, i) => ({ id: 'k' + (i + 1), label: x[0], img: K(x[1]), icon: 'diamond', link: x[2], tampil: true }));
  };
  App.kgItems = function () { let a = null; try { a = JSON.parse(((App.mode === 'admin' && App.admin && App.admin.settings) || (App.pub && App.pub.settings) || {}).kg_items || 'null'); } catch (e) { } return Array.isArray(a) && a.length ? a : KG_DEF(); };
  App.KG_DEF = KG_DEF;
  /** Link internal → '#/halaman' (dibuka di dalam aplikasi, tanpa jendela baru).
   *  Menerima: /stempel · /galeri/custom · #/katalog · https://domain-sendiri/katalog · /?go=lelang.
   *  Domain lain → '' (biarkan dibuka di jendela baru). */
  App.linkIn = function (u) {
    u = String(u || '').trim(); if (!u) return '';
    if (/^#\//.test(u)) return u;
    let p = null;
    if (/^\/(?!\/)/.test(u)) p = u;
    else if (/^(https?:)?\/\//i.test(u)) {
      try {
        const x = new URL(u, location.href), h = x.hostname.replace(/^www\./, ''), own = [location.hostname.replace(/^www\./, '')];
        const su = String((App.pub && App.pub.settings && (App.pub.settings.APP_URL || App.pub.settings.situs_url)) || ''); try { if (su) own.push(new URL(su).hostname.replace(/^www\./, '')); } catch (e) {}
        if (own.indexOf(h) > -1) p = x.pathname + x.search + x.hash;
      } catch (e) {}
    }
    if (p == null) return '';
    const bp = App.basePath || '/'; if (bp !== '/' && p.toLowerCase().indexOf(bp.toLowerCase()) === 0) p = '/' + p.slice(bp.length);
    p = p.replace(/^\/+/, '');
    const go = p.match(/^(?:index\.html)?\?go=([^&#]*)/); if (go) p = decodeURIComponent(go[1]);
    p = p.replace(/^(index\.html)?#?\/?/, '');
    if (/^admin(\/|$)/i.test(p)) return '';
    return '#/' + p;
  };
  App.menuLink = function (m) {
    let l = String((m && m.link) || '').trim();
    const li = App.linkIn(l); if (li) l = li;
    const pages = { bio: '#/', katalog: '#/katalog', bayar: '#/bayar', pembayaran: '#/bayar', layanan: '#/layanan', lokasi: '#/lokasi', keranjang: '#/keranjang' };
    if (pages[l]) return { href: pages[l], attr: ' data-nav="' + (l === 'pembayaran' ? 'bayar' : l) + '"' };
    if (/^aksi:/.test(l)) return { href: '#', attr: ' data-act="' + l.slice(5) + '"' + (l === 'aksi:menu' ? ' data-menu' : '') };
    if (/^kat:/.test(l)) return { href: '#/katalog/' + encodeURIComponent('k:' + l.slice(4)), attr: ' data-nav="katalog"' };
    if (/^cari:/.test(l)) return { href: '#/katalog/' + encodeURIComponent('q:' + l.slice(5)), attr: ' data-nav="katalog"' };
    if (/^[a-z0-9-]+(\/[\w%.:-]*)*$/i.test(l) && !pages[l]) l = '#/' + l;   // nama halaman polos: stempel, galeri/custom
    if (/^#\//.test(l)) { const nv = { '#/harga-emas': 'harga', '#/jual-emas': 'jualemas', '#/lelang': 'lelang', '#/flash-sale': 'flash', '#/ukur-cincin': 'ukur-cincin', '#/chat': 'chat', '#/akun': 'akun', '#/favorit': 'favorit', '#/galeri/custom': 'galeri', '#/galeri/po': 'galeripo' }[l] || (/^#\/galeri\/[\w-]+$/.test(l) ? 'galeri-' + l.slice(9) : ''); return { href: l, attr: nv ? ' data-nav="' + nv + '"' : '' }; }
    if (/^#./.test(l)) return { href: '#/katalog/' + encodeURIComponent('q:' + l.slice(1)), attr: ' data-nav="katalog"' };
    if (/^(https?:|mailto:|tel:)/i.test(l)) return { href: l, attr: ' target="_blank" rel="noopener"' };
    if (/^wa\.me|^[\w-]+(\.[\w-]+)+/i.test(l)) return { href: 'https://' + l, attr: ' target="_blank" rel="noopener"' };
    return { href: '#/', attr: '' };
  };
  App.headerItems = function () {
    const all = App.allMenus(), a = J('header_items', HDR_DEF).filter(x => x && all.some(m => m.id === x.id));
    const ids = a.map(x => x.id); all.forEach(m => { if (ids.indexOf(m.id) < 0) a.push({ id: m.id, tampil: false }); });
    let on = 0; return a.map(x => { const r = Object.assign({}, x); if (r.tampil && ++on > 2) r.tampil = false; return r; });
  };
  App.headerBtn = function (x) {
    const m = App.menuById(x.id); if (!m) return '';
    const lb = esc(x.label || (m.id === 'cs' ? App.T('tombol_cs_teks') : m.id === 'install' ? App.T('tombol_install_teks') : App.shortLabel(m)));
    if (m.id === 'tema') return '<button class="icon-btn btn-theme" data-theme-toggle type="button" aria-label="Mode gelap / terang">' + I(App.theme && App.theme() === 'gelap' ? 'light_mode' : 'dark_mode') + '</button>';
    if (m.id === 'install') return '<button class="btn-install" data-install type="button" hidden aria-label="Pasang aplikasi">' + I(x.icon || 'install_mobile') + '<span>' + lb + '</span></button>';
    if (m.id === 'cs') return '<button class="btn-cs" data-cs data-act="cs" type="button" aria-label="Chat customer service">' + I(x.icon || 'chat') + '<span>' + lb + '</span></button>';
    const L = App.menuLink(m);
    return '<a class="btn-hdr" href="' + esc(L.href) + '"' + L.attr + '>' + I(x.icon || m.icon) + '<span>' + lb + '</span></a>';
  };
  const NAV_HREF = { bio: '#/', katalog: '#/katalog', layanan: '#/layanan', bayar: '#/bayar', lokasi: '#/lokasi', keranjang: '#/keranjang', menu: '#' };

  /* warna tema → variabel CSS (terang) + mode gelap */
  const hex = v => /^#[0-9a-f]{6}$/i.test(String(v || '').trim()) ? String(v).trim() : '';
  function mix(h, p) { const n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; const m = c => Math.round(c + (255 - c) * p).toString(16).padStart(2, '0'); return '#' + m(r) + m(g) + m(b); }
  App.applyTheme = function () {
    const W = k => hex(App.T(k)) || TXT_DEF[k];
    const ak = W('warna_aksen');
    const css = ':root{--amber:' + ak + ';--on-amber:' + W('warna_aksen_teks') + ';--amber-soft:' + mix(ak, .86) + ';--amber-line:' + mix(ak, .55) + ';--amber-ink:' + W('warna_harga') +
      ';--ink:' + W('warna_teks') + ';--ink-2:' + W('warna_teks2') + ';--canvas:' + W('warna_latar') + ';--surface:' + W('warna_kartu') + ';--line:' + W('warna_garis') +
      ';--wa:' + W('warna_wa') + ';--sos:' + W('warna_sosmed') + ';--hdr:' + W('warna_header') + '}' +
      'html[data-theme=dark]{--amber:' + ak + ';--amber-soft:rgba(255,255,255,.07);--amber-line:' + ak + '66;--amber-ink:' + ak + ';--ink:#F2F2F7;--ink-2:#A1A1A6;--ink-3:#8E8E93;--canvas:#0E0E10;--surface:#1C1C1E;--line:#2C2C2E;--line-2:#3A3A3C;--sos:#2C2C2E;--hdr:#151517;--ok-soft:rgba(48,209,88,.16);--danger-soft:rgba(255,69,58,.16);--info-soft:rgba(10,132,255,.16)}';
    let st = document.getElementById('theme-vars'); if (!st) { st = document.createElement('style'); st.id = 'theme-vars'; document.head.appendChild(st); }
    if (st.textContent !== css) st.textContent = css;
    const m = $('meta[name=theme-color]'); if (m) m.setAttribute('content', document.documentElement.dataset.theme === 'dark' ? '#151517' : (document.documentElement.classList.contains('standalone') ? W('warna_header') : ak));
  };
  /* mode gelap: pilihan pengunjung disimpan di perangkat; bawaan dari dasbor */
  App.theme = function () {
    if (App.mode === 'admin') return 'terang';
    const t = Store.get('tema', '');
    if (t && App.on_('tombol_tema')) return t;
    const d = App.T('tema_bawaan');
    return d === 'gelap' ? 'gelap' : d === 'sistem' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang';
  };
  App.setTheme = function (t) {
    if (t) Store.set('tema', t);
    document.documentElement.dataset.theme = App.theme() === 'gelap' ? 'dark' : 'light';
    $$('[data-theme-toggle]').forEach(b => { b.innerHTML = I(App.theme() === 'gelap' ? 'light_mode' : 'dark_mode'); });
    $$('[data-act="tema"] .mi').forEach(b => { b.textContent = App.theme() === 'gelap' ? 'light_mode' : 'dark_mode'; });
    App.applyTheme();
  };
  /* header & navigasi dibangun dari pengaturan */
  App.applyChrome = function () {
    if (App.mode !== 'admin' && GAS_URL && !App.pub) return;       // tunggu data — jangan tampilkan header/navigasi bawaan
    const S = SET();
    const brandLogo = $('.brand img'), brandName = $('[data-brand]');
    const lg = S.header_logo_url || S.logo_url;
    if (brandLogo) brandLogo.src = lg ? img(lg, 120) : App.base + 'assets/logo.png';
    if (brandName) { brandName.textContent = App.T('header_nama') !== '' ? App.T('header_nama') : (S.nama_toko || CFG.NAMA_USAHA || 'Bio Link'); if (App.mode !== 'admin') brandName.hidden = !App.on_('header_tampil_nama'); }
    if (lg) { const fi = $('link[rel=icon]'); if (fi) fi.href = img(lg, 96); }
    if (App.mode === 'admin') return;
    const top = $('.topbar'); if (top) top.hidden = !App.on_('header_tampil');
    document.body.classList.toggle('no-header', !App.on_('header_tampil')); document.documentElement.classList.toggle('no-header', !App.on_('header_tampil'));
    const ta = $('.top-actions'); if (ta) { ta.innerHTML = App.headerItems().filter(x => x.tampil).map(App.headerBtn).join(''); App.installBtn(App._canInstall); }
    const items = App.navItems().filter(x => x.tampil);
    const link = (x, cls) => { const m = App.menuById(x.id) || x, L = App.menuLink(m), act = /data-act="tema"/.test(L.attr);
      return '<a href="' + esc(L.href) + '"' + L.attr + (L.attr.indexOf('data-nav') < 0 && !/data-act/.test(L.attr) ? ' data-nav="' + esc(x.id) + '"' : '') + (cls ? ' class="' + cls + '"' : '') + '>' + I(act ? (App.theme() === 'gelap' ? 'light_mode' : 'dark_mode') : (x.icon || m.icon || 'apps')) + '<span>' + esc(x.label || App.shortLabel(m)) + '</span></a>'; };
    const td = $('[data-topnav]'); if (td) { td.innerHTML = items.map(x => link(x)).join(''); td.hidden = !App.on_('navatas_tampil'); }
    const bn = $('#pubnav'); if (bn) {
      const bi = items.slice(0, 5);
      bn.querySelector('.bnav-in').style.gridTemplateColumns = 'repeat(' + Math.max(1, bi.length) + ', 1fr)';
      bn.querySelector('.bnav-in').innerHTML = bi.map(x => link(x)).join('');
      bn.dataset.off = (!App.on_('navbawah_tampil') || !bi.length) ? '1' : '0';
      document.body.classList.toggle('no-bnav', bn.dataset.off === '1'); document.documentElement.classList.toggle('no-bnav', bn.dataset.off === '1');
    }
    $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === (App.pages[App.cur] && App.pages[App.cur].nav || App.cur)));
  };

  /* ---------------- penyimpanan perangkat ---------------- */
  const Store = App.Store = {
    get(k, d) { try { const v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) { try { Object.keys(localStorage).filter(x => x.indexOf(LS + 'a:') === 0).forEach(x => localStorage.removeItem(x)); localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e2) { } } },
    del(k) { try { localStorage.removeItem(LS + k); } catch (e) { } },
    ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(LS + k); sessionStorage.setItem(LS + k, v); } catch (e) { return null; } }
  };

  /* ---------------- pengukur kinerja ---------------- */
  const Perf = window.Perf = { rows: [], add(a, t, s) { this.rows.push({ action: a, total: t, server: s == null ? null : s, net: s == null ? null : t - s }); if (this.rows.length > 200) this.rows.shift(); }, table() { console.table(this.rows.slice(-30)); } };

  /* ---------------- API REST (timeout, retry baca, reqId tulis) ---------------- */
  const READ = /^(adminBoot|stats|batch|me|logs|notif\.config|notif\.queue|wa\.audience|wa\.blastList|crm\.list|crm\.stats|crm\.detail|crm\.export)$/;
  async function apiOnce(action, data, timeout, reqId, tok) {
    const ctrl = window.AbortController ? new AbortController() : null, timer = setTimeout(() => ctrl && ctrl.abort(), timeout), t0 = performance.now();
    try {
      const res = await fetch(GAS_URL, { method: 'POST', redirect: 'follow', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token: tok != null ? tok : (App.token || ''), reqId, data: data || {} }) });
      const text = await res.text();
      try { const j = JSON.parse(text); Perf.add(action, Math.round(performance.now() - t0), j.ms); return j; }
      catch (e) { return { success: false, network: true, retryable: res.status >= 500 || res.status === 429, message: 'Server membalas HTTP ' + res.status + ' (bukan JSON). Pastikan deploy Web App aksesnya "Anyone" dan URL /exec benar.' }; }
    } catch (err) {
      return { success: false, network: true, retryable: true, message: err && err.name === 'AbortError' ? 'Server terlalu lama merespons.' : 'Koneksi terputus. Periksa internet Anda.' };
    } finally { clearTimeout(timer); }
  }
  const waitOnline = ms => new Promise(r => { if (navigator.onLine !== false) return r(); const t = setTimeout(done, ms); function done() { clearTimeout(t); removeEventListener('online', done); r(); } addEventListener('online', done); });
  App.api = async function (action, data, opt) {
    opt = opt || {};
    if (!GAS_URL) return { success: false, message: 'Mode demo: backend belum terhubung. Isi GAS_URL di js/config.js.' };
    const isRead = READ.test(action), reqId = isRead ? '' : (opt.reqId || uid()), tries = isRead ? 3 : 2;
    let res;
    for (let i = 0; i < tries; i++) {
      if (i) { await new Promise(r => setTimeout(r, 1200 * i)); if (navigator.onLine === false) await waitOnline(15000); }
      res = await apiOnce(action, data, isRead ? (i ? 40000 : 25000) : (opt.timeout || 90000), reqId, opt.token);
      if (res.success || !res.retryable) break;
    }
    if (!res.success && res.data && res.data.code === 'AUTH' && opt.token == null && App.onAuthExpired) App.onAuthExpired();
    return res;
  };
  App.getPublic = async function () {
    const ctrl = window.AbortController ? new AbortController() : null, timer = setTimeout(() => ctrl && ctrl.abort(), 25000);
    try {
      const r = await fetch(GAS_URL + (GAS_URL.indexOf('?') > -1 ? '&' : '?') + 'action=public', { cache: 'no-store', redirect: 'follow', signal: ctrl ? ctrl.signal : undefined });
      return JSON.parse(await r.text());
    } catch (e) { return { success: false, message: 'Gagal memuat data.' }; } finally { clearTimeout(timer); }
  };
  App.warmUp = function () { if (GAS_URL) fetch(GAS_URL + (GAS_URL.indexOf('?') > -1 ? '&' : '?') + 'ping=' + Date.now(), { mode: 'no-cors', cache: 'no-store' }).catch(() => { }); };

  /* ---------------- layar pembuka (splash) + persiapan aplikasi ----------------
   * Splash menutup layar sampai data penting + gambar di layar pertama siap, lalu memudar.
   * Kunjungan ulang dengan cache masih segar (html.warm) tidak menampilkan splash sama sekali. */
  const SP = { t0: Date.now(), pct: 0, timers: [], hidden: false };
  const spEl = () => document.getElementById('splash');
  App.splash = {
    aktif: () => { const e = spEl(); return !!(e && !SP.hidden && !document.documentElement.classList.contains('warm')); },
    step(p, msg) {   // kemajuan nyata (0–100) dari tahapan pemuatan
      const e = spEl(); if (!e) return; SP.pct = Math.max(SP.pct, p);
      const bar = e.querySelector('.sp-bar i'); if (bar) bar.style.width = SP.pct + '%';
      if (msg) App.splash.msg(msg);
    },
    msg(t, warn) { const m = spEl() && spEl().querySelector('.sp-msg'); if (m) { m.textContent = t; m.classList.toggle('warn', !!warn); } },
    lambat() {       // status koneksi lambat — loading tetap dipertahankan, tidak tanpa batas
      SP.timers.forEach(clearTimeout); SP.timers = [];
      SP.timers.push(setTimeout(() => App.splash.aktif() && App.splash.msg('Koneksi lambat, masih memuat data…', 1), 6000));
      SP.timers.push(setTimeout(() => App.splash.aktif() && App.splash.msg('Masih menghubungi server, mohon tunggu…', 1), 14000));
    },
    gagal(msg, retry) {
      const e = spEl(); if (!e) return; SP.timers.forEach(clearTimeout);
      e.classList.add('err'); App.splash.msg(msg || 'Gagal memuat data.', 1);
      const b = e.querySelector('.sp-retry'); if (b) { b.hidden = false; b.onclick = () => { b.hidden = true; e.classList.remove('err'); SP.pct = 0; App.splash.step(8, 'Memuat data…'); App.splash.lambat(); retry && retry(); }; }
    },
    // tunggu gambar penting di layar pertama + font (maks. ms), lalu pudarkan splash
    async selesai(maks) {
      if (SP.hidden) return; SP.timers.forEach(clearTimeout);
      const e = spEl();
      if (e && !document.documentElement.classList.contains('warm')) {
        App.splash.step(80, 'Menyiapkan tampilan…');
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const vh = innerHeight || 800;
        const imgs = $$('#app img, .topbar img').filter(i => { const r = i.getBoundingClientRect(); return r.width && r.top < vh && r.bottom > 0 && i.src; }).slice(0, 10);
        const muat = i => i.complete ? (i.decode ? i.decode().catch(() => { }) : null) : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); });
        const tugas = imgs.map(muat).concat([document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => { }) : null]).filter(Boolean);
        let n = 0; tugas.forEach(p => Promise.resolve(p).then(() => App.splash.step(80 + Math.round(18 * (++n) / tugas.length))));
        await Promise.race([Promise.all(tugas), new Promise(r => setTimeout(r, maks || 3500))]);
        App.splash.step(100);
      }
      App.splash.hide();
    },
    hide() {
      if (SP.hidden) return; SP.hidden = true; SP.timers.forEach(clearTimeout);
      const d = document.documentElement, e = spEl(); d.classList.add('siap');
      if (e) { e.classList.add('out'); setTimeout(() => e.remove(), 450); }
      App.emit('siap');
    }
  };

  /* ---------------- data publik: SWR (tampil seketika dari cache) ---------------- */
  const CACHE_SEGAR = (CFG.CACHE_SEGAR_DETIK != null && CFG.CACHE_SEGAR_DETIK !== '' ? Number(CFG.CACHE_SEGAR_DETIK) || 0 : 120) * 1000;   // 0 = selalu tunggu data terbaru
  const tunggu = (p, ms) => Promise.race([p, new Promise(ok => setTimeout(() => ok('lambat'), ms))]);
  App.loadPublic = async function (force) {
    if (!GAS_URL) {   // mode demo: data contoh dimuat sesuai kebutuhan (tidak membebani situs yang sudah terhubung)
      if (!window.ACC_DEMO) await new Promise(r => { const s = document.createElement('script'); s.src = App.base + 'js/demo-data.js'; s.onload = s.onerror = r; document.head.appendChild(s); });
      setPub(window.ACC_DEMO, true); App.pubFresh = true; if (App.mode !== 'admin') App.splash.selesai(); return;
    }
    const c = Store.get('pub', null);
    const fresh = (Number(CFG.FRESH_DETIK) || 60) * 1000, recent = c && Date.now() - c.t < CACHE_SEGAR;
    const early = window.__accPub; window.__accPub = null;          // permintaan yang sudah dimulai di <head>
    const splash = App.mode !== 'admin' && !App.pub && App.splash.aktif();
    // cache masih segar → tampil seketika (tanpa splash); selain itu splash menunggu data terbaru
    if (c && !App.pub && recent) setPub(c.data, true);
    if (!early && c && !force && Date.now() - c.t < fresh) { App.pubFresh = true; return; }
    if (splash) { App.splash.step(15, 'Memuat data…'); App.splash.lambat(); }
    let r = null;
    if (early) {
      // ada data tersimpan → tunggu maks. 10 dtk lalu pakai data tersimpan; tanpa data → maks. 25 dtk
      r = await tunggu(early, c && !App.pub ? 10000 : 25000);
      if (r === 'lambat') { if (c && !App.pub) { setPub(c.data, true); if (splash) App.splash.selesai(1500); A_toast('Koneksi lambat — menampilkan data tersimpan.'); early.then(x => x && x.success && terima(x, c)); return; } r = null; }
    }
    if (!r || !r.success) { if (splash) App.splash.step(30); r = await App.getPublic(); }
    if (r && r.success) { terima(r, c); if (splash) App.splash.selesai(); }
    // data dari cache CDN (Vercel) → segarkan diam-diam dari Apps Script sesudah tampil
    if (r && r.__cdn) setTimeout(() => App.getPublic().then(x => { if (x && x.success) terima(x, Store.get('pub', null)); }).catch(() => 0), 2500);
    else if (!App.pub && c) { setPub(c.data, true); if (splash) App.splash.selesai(1500); A_toast('Gagal terhubung — menampilkan data tersimpan.'); }  // server gagal → data terakhir
    else if (!App.pub) {
      App.pubError = r && r.message || 'Gagal memuat data';
      if (splash) App.splash.gagal('Gagal memuat data. Periksa koneksi internet Anda.', () => App.loadPublic(true));
      else App.rerender();
    }
  };
  const A_toast = m => setTimeout(() => App.toast && App.toast(m), 500);
  function terima(r, c) {
    const h = hashStr(JSON.stringify(r.data));
    Store.set('pub', { t: Date.now(), h, data: r.data });
    App.pubFresh = true;
    if (App.splash.aktif()) App.splash.step(70, 'Menyiapkan tampilan…');
    if (!c || c.h !== h || !App.pub) setPub(r.data, false); else document.dispatchEvent(new CustomEvent('acc:fresh'));
  }
  function setPub(d, fromCache) {
    const first = !App.pub, chrome0 = chromeKey();
    App.pub = d; App.pubError = '';
    const s = (d && d.settings) || {};
    const de = document.documentElement, wasBoot = de.classList.contains('boot');
    // tampilan pertama / header-navigasi berubah → ganti elemen halaman sekaligus agar tidak dihitung "lompatan" (CLS)
    if (App.mode !== 'admin' && (wasBoot || (!first && chromeKey() !== chrome0))) $$('#app > .page').forEach(p => p.remove());
    de.classList.remove('boot');
    App.setTheme(); App.applyChrome();
    if (App.mode !== 'admin' && GAS_URL && !fromCache) saveBoot();
    if (App.refreshCopy) App.refreshCopy();
    if (App.mode !== 'admin') setTimeout(() => App.updateManifest(), 0);
    if (s.meta_deskripsi) { const m = $('meta[name=description]'); if (m) m.setAttribute('content', s.meta_deskripsi); }
    App.rerender();
    if (!fromCache || !GAS_URL) App.emit('pub');
  }

  // halaman publik di tab lain ikut diperbarui saat admin menyimpan perubahan
  addEventListener('storage', e => {
    if (App.mode === 'admin' || e.key !== LS + 'pub') return;
    const c = Store.get('pub', null);
    if (c && c.data && c.t) { if (A_hash(c.data) !== A_hash(App.pub)) setPub(c.data, true); } else if (c) App.loadPublic(true);
  });
  const A_hash = d => hashStr(JSON.stringify(d || null));
  function chromeKey() { return App.pub ? [App.on_('header_tampil'), App.on_('navbawah_tampil'), App.T('nav_items')].join('|') : ''; }
  /* snapshot kecil untuk dipasang di <head> sebelum halaman tergambar (warna, tema, header/navigasi, gambar slide pertama) */
  function saveBoot() {
    try {
      const st = document.getElementById('theme-vars'), b0 = (App.pub.banners || [])[0];
      const ob = Store.get('boot', null) || {};
      Store.set('boot', { t: Date.now(), mj: ob.mj, ati: ob.ati, fav: ob.fav, css: st ? st.textContent : '', def: App.T('tema_bawaan'), tt: App.on_('tombol_tema') ? 1 : 0, nh: App.on_('header_tampil') ? 0 : 1, nb: App.on_('navbawah_tampil') ? 0 : 1,
        hero: b0 && (App.pub.sections || []).some(x => x.id === 'hero' && x.tampil !== false) ? img(b0.gambar_url, heroW()) : '', logo: App.pub.settings && App.pub.settings.logo_url ? img(App.pub.settings.logo_url, 300) : '', bg: getComputedStyle(document.body).backgroundColor, ac: App.T('warna_aksen') || '' });
    } catch (e) { }
  }
  /** Lebar gambar (px) sesuai lebar tampil × kepadatan layar (HP 3×) — dibulatkan agar cache CDN Google tetap terpakai. */
  App.imgW = (cssW) => Math.min(2000, Math.ceil(Math.min(cssW || 400, 1400) * Math.min(window.devicePixelRatio || 1, 3) / 400) * 400);
  const heroW = App.heroW = () => App.imgW(Math.min(window.innerWidth || 400, 1100));
  /* ---------------- event kecil ---------------- */
  const ev = {};
  App.on = (n, f) => (ev[n] = ev[n] || []).push(f);
  App.emit = (n, x) => (ev[n] || []).forEach(f => { try { f(x); } catch (e) { console.error(e); } });

  /* ---------------- router hash (halaman tidak dibuang) ---------------- */
  App.page = function (name, def) { App.pages[name] = def; };
  /* URL bersih (tanpa #): domain.com/produk/ID — dasbor admin tetap memakai #. Matikan dengan URL_BERSIH:false di config.js */
  App.basePath = BASE_PATH;
  App.clean = () => App.mode !== 'admin' && CFG.URL_BERSIH !== false && !!(window.history && history.pushState) && location.protocol !== 'file:';
  App.url = function (path) { path = String(path || '').replace(/^#?\/?/, ''); return App.clean() ? location.origin + BASE_PATH + path : location.href.split('#')[0].split('?')[0] + (path ? '#/' + path : ''); };
  function curPath() { let p = location.pathname; if (p.indexOf(BASE_PATH) === 0) p = p.slice(BASE_PATH.length); else p = p.replace(/^\//, ''); return p.replace(/^index\.html?$/i, '').replace(/\/+$/, ''); }
  App.go = function (path) {
    path = String(path || '').replace(/^#?\/?/, '');
    if (!App.clean()) { const h = '#/' + path; if (location.hash === h) route(); else location.hash = h; return; }
    const u = BASE_PATH + path;
    if (location.pathname !== u || location.hash) history.pushState(null, '', u);
    route();
  };
  App.back = function (fallback) { if (history.length > 1 && App._navCount > 1) history.back(); else App.go(fallback || ''); };
  App._navCount = 0;
  App.rerender = function () {
    Object.keys(App.pages).forEach(k => App.dirty[k] = true);
    const def = App.pages[App.cur]; if (def) { App.dirty[App.cur] = false; def.render(pageEl(App.cur), App.param, true); App.applySlots(pageEl(App.cur), App.cur, App.param); }
  };
  /* Slot halaman: modul lain (poster, widget harga, banner Flash Sale) menyisipkan blok di atas isi halaman.
     fn(name, param) → { key, html, after } — after = selektor elemen yang disisipi sesudahnya (default: awal kontainer). */
  App.slots = [];
  App.POSTER_PAGES = [['katalog', 'Katalog'], ['harga-emas', 'Harga Emas'], ['jual-emas', 'Jual Emas'], ['galeri', 'Galeri'], ['flash-sale', 'Flash Sale'], ['lelang', 'Lelang Live'], ['layanan', 'Layanan'], ['lokasi', 'Lokasi'], ['favorit', 'Favorit'], ['akun', 'Akun Member'], ['ukur-cincin', 'Ukur Cincin'], ['stempel', 'Kartu Stempel'], ['tentang', 'Tentang Kami']];

  App.applySlots = function (el, name, param, ulang) {
    if (!el || !App.pub) return;
    if (!ulang) [700, 2500].forEach(t => setTimeout(() => { if (App.cur === name) App.applySlots(el, name, App.param, true); }, t));
    const box = el.firstElementChild; if (!box) return;
    App.slots.forEach(fn => {
      let o = null; try { o = fn(name, param); } catch (e) { o = null; }
      const key = (o && o.key) || fn._key || (fn._key = 's' + Math.random().toString(36).slice(2, 7));
      const old = el.querySelector('.pg-slot[data-slot="' + key + '"]');
      if (!o || !o.html) { if (old) old.remove(); return; }
      if (old && old.dataset.h === String(hashStr(o.html))) return;
      const w = document.createElement('div'); w.className = 'pg-slot'; w.dataset.slot = key; w.dataset.h = hashStr(o.html); w.innerHTML = o.html;
      if (old) { old.replaceWith(w); return; }
      const ref = [].concat(o.after || []).map(q => box.querySelector(q)).find(Boolean);
      if (ref) ref.after(w); else box.prepend(w);
    });
  };
  function pageEl(name) {
    let el = document.querySelector('.page[data-page="' + name + '"]');
    if (!el) { el = document.createElement('section'); el.className = 'page'; el.dataset.page = name; $('#app').appendChild(el); }
    return el;
  }
  function route() {
    let raw = location.hash.replace(/^#\/?/, '');
    if (/^key\/?$/i.test(raw)) return;                       // menu lisensi (#key) — biarkan halaman saat ini
    if (App.clean()) {
      // link lama ber-# (#/produk/ID) tetap jalan → diubah jadi URL bersih
      if (/^#\//.test(location.hash)) { try { history.replaceState(history.state, '', BASE_PATH + raw + location.search.replace(/[?&]go=[^&]*/, '')); } catch (e) { } }
      else raw = curPath();
    }
    const parts = raw.split('/');
    let name, param;
    if (App.mode === 'admin') { name = 'admin'; param = parts.map(decodeURIComponent).filter(Boolean).join('/'); }   // contoh: tampilan/warna
    else { name = App.pages[parts[0]] && !App.pages[parts[0]].admin ? parts[0] : 'bio'; param = parts.slice(1).map(decodeURIComponent).join('/'); }
    const prev = App.cur, def = App.pages[name];
    App._navCount++;
    const el = pageEl(name);
    const changed = prev !== name || App.param !== param;
    App.prev = prev; App.cur = name; App.param = param;
    $$('.page').forEach(p => p.hidden = p !== el);
    document.body.classList.toggle('pub', !def.admin);
    document.body.classList.toggle('is-admin', !!def.admin);
    document.body.classList.remove('has-sticky');
    if (def.render) def.render(el, param, false, changed);
    if (!def.admin) App.applySlots(el, name, param);
    App.dirty[name] = false;
    $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === (def.nav || name)));
    document.body.classList.toggle('no-bnav', !def.admin && !!(pn0() && pn0().dataset.off === '1'));   // dasbor punya navigasi bawah sendiri
    const pn = $('#pubnav'); if (pn) pn.hidden = !!def.admin;
    if (changed && !def.keepScroll) App.scrollY(0);
    if (def.title) document.title = def.title(param) + ' — ' + ((App.pub && App.pub.settings && App.pub.settings.nama_toko) || CFG.NAMA_USAHA || 'Bio Link');
    App._lastPath = App.clean() ? curPath() : raw;
    App.emit('route', name);
  }
  App.route = route;
  const pn0 = () => $('#pubnav');
  App.scrollY = y => { try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } };

  /* ---------------- toast / sheet / konfirmasi ---------------- */
  App.toast = function (msg, type) {
    const box = $('#toasts'), t = document.createElement('div');
    t.className = 'toast ' + (type || 'ok'); t.setAttribute('role', 'status');
    t.innerHTML = I(type === 'err' ? 'error' : type === 'info' ? 'info' : 'check_circle') + '<div>' + esc(msg) + '</div>';
    box.appendChild(t); setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, type === 'err' ? 5000 : 2600);
  };
  /* Kunci gulir halaman di belakang pop-up/menu (iOS & Android). */
  let lockN = 0, lockY = 0;
  App.lockScroll = function () {
    if (lockN++ > 0) return;
    lockY = window.scrollY;
    const b = document.body.style;
    document.documentElement.classList.add('locked');
    b.position = 'fixed'; b.top = -lockY + 'px'; b.left = '0'; b.right = '0'; b.width = '100%';
  };
  App.unlockScroll = function () {
    if (lockN === 0 || --lockN > 0) return;
    const b = document.body.style;
    document.documentElement.classList.remove('locked');
    b.position = ''; b.top = ''; b.left = ''; b.right = ''; b.width = '';
    App.scrollY(lockY);
  };
  App.sheet = function (html, opt) {
    opt = opt || {};
    const o = document.createElement('div');
    o.className = 'overlay' + (opt.center ? ' center' : ''); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<div class="sheet' + (opt.lg ? ' lg' : '') + '">' + (opt.center ? '' : '<div class="grab"></div>') +
      (opt.title ? '<div class="sheet-h"><h3>' + esc(opt.title) + '</h3><button class="icon-btn" data-x aria-label="Tutup">' + I('close') + '</button></div>' : '') + html + '</div>';
    // lembar tanpa judul (mis. zoom gambar) tetap WAJIB punya tombol X — klik di luar tidak menutup
    if (!opt.title && !opt.noX && !o.querySelector('[data-x].popup-x')) { const x = document.createElement('button'); x.type = 'button'; x.className = 'sheet-x'; x.setAttribute('data-x', ''); x.setAttribute('aria-label', 'Tutup'); x.innerHTML = I('close'); o.querySelector('.sheet').appendChild(x); }
    const close = () => { if (!o.isConnected) return; o.remove(); document.removeEventListener('keydown', onKey); if (!o._unlocked) { o._unlocked = 1; App.unlockScroll(); } if (opt.onClose) opt.onClose(); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    // tutup HANYA lewat tombol (X / Batal) — klik di luar tidak menutup, agar isian tidak hilang tak sengaja
    o.addEventListener('click', e => { if (e.target.closest('[data-x]')) close(); else if (e.target === o) { const sh = o.querySelector('.sheet'); if (sh) { sh.classList.remove('nudge'); void sh.offsetWidth; sh.classList.add('nudge'); } } });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(o);
    App.lockScroll();
    // elemen dihapus langsung (o.remove()) tetap membuka kunci gulir
    new MutationObserver((m, obs) => { if (!o.isConnected) { obs.disconnect(); if (!o._unlocked) { o._unlocked = 1; App.unlockScroll(); } } }).observe(document.body, { childList: true });
    o.close = close;
    const s = o.querySelector('.sheet'); if (s) s.scrollTop = 0;
    return o;
  };
  App.confirm = function (msg, okText, danger) {
    return new Promise(res => {
      const o = App.sheet('<p style="margin:0 0 16px;font-size:15px;line-height:22px">' + esc(msg) + '</p><div class="row"><button class="btn btn-ghost grow" data-x>Batal</button><button class="btn ' + (danger ? 'btn-danger' : 'btn-ink') + ' grow" data-ok>' + esc(okText || 'Ya, lanjutkan') + '</button></div>', { center: true, title: 'Konfirmasi', onClose: () => res(false) });
      o.querySelector('[data-ok]').onclick = () => { o.querySelector('[data-ok]').disabled = true; res(true); o.remove(); };
    });
  };
  App.copy = function (text, label) {
    const done = () => App.toast((label || 'Teks') + ' disalin');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { App.toast('Gagal menyalin', 'err'); } t.remove(); }
  };

  /* ---------------- WhatsApp ---------------- */
  App.branches = () => ((App.pub && App.pub.branches) || []).filter(b => b.aktif !== false);
  App.branch = id => App.branches().find(b => b.id === id);
  App.waUrl = (nomor, msg) => 'https://wa.me/' + hp62(nomor) + (msg ? '?text=' + encodeURIComponent(msg) : '');
  App.openWa = function (cabang, msg, track) {
    const b = App.branch(cabang); if (!b) return App.toast('Nomor admin cabang belum diatur', 'err');
    if (track !== false) App.track('klik_wa', track && track.p, cabang);
    const text = typeof msg === 'function' ? msg(b) : msg;
    window.open(App.waUrl(b.nomor_wa, text), '_blank', 'noopener');
  };
  /** Pilih cabang (bottom sheet) lalu buka WhatsApp. msg(b) → teks */
  App.pickBranch = function (msg, opt) {
    opt = opt || {};
    const list = App.branches();
    if (list.length === 1) return App.openWa(list[0].id, msg, opt.track);
    const o = App.sheet('<p class="muted" style="margin:-4px 0 12px">' + esc(opt.sub || 'Pilih cabang ' + (SET().nama_toko || '') + ' yang ingin Anda hubungi:') + '</p><div class="list">' +
      list.map(b => '<button class="li" data-b="' + esc(b.id) + '" style="text-align:left;width:100%"><span class="avatar-i" style="background:#E7F9EE;color:#1DA851">' + I('chat', 'fill') + '</span><span class="grow"><b>' + esc(b.nama) + '</b><span class="meta">' + esc(hp08(b.nomor_wa)) + ' · ' + esc(b.jam_buka || '') + '</span></span>' + I('chevron_right') + '</button>').join('') + '</div>',
      { title: opt.title || 'Chat Admin WhatsApp' });
    o.addEventListener('click', e => { const t = e.target.closest('[data-b]'); if (t) { o.close(); App.openWa(t.dataset.b, msg, opt.track); } });
  };

  /* ---------------- statistik (batch, tanpa menunggu) ---------------- */
  let q = [], qt = null;
  App.track = function (j, p, c) {
    if (!GAS_URL || App.mode === 'admin') return;
    q.push({ j, p: p || '', c: c || '' });
    clearTimeout(qt); qt = setTimeout(flushTrack, q.length >= 10 ? 0 : 4000);
  };
  function flushTrack() {
    if (!q.length || !GAS_URL) return;
    const body = JSON.stringify({ action: 'track', data: { events: q.splice(0, 25) } });
    try { if (navigator.sendBeacon && navigator.sendBeacon(GAS_URL, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return; } catch (e) { }
    fetch(GAS_URL, { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' } }).catch(() => { });
  }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushTrack(); });
  addEventListener('pagehide', flushTrack);

  /* ===== Ikon aplikasi (PWA) mengikuti logo di dasbor; bawaan = ikon Nabire Kreatif ===== */
  const ICON_KEY = 'pwaicon', Wc = k => { const v = String(App.T(k) || '').trim(); return /^#[0-9a-f]{3,8}$/i.test(v) ? v : TXT_DEF[k]; };
  function loadImg(src) { return new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = no; im.src = src; setTimeout(no, 12000); }); }
  function iconsFrom(im, bg) {
    const draw = (n, pad) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
      x.fillStyle = bg; x.fillRect(0, 0, n, n);
      const box = n * (1 - pad * 2), sc = Math.min(box / im.naturalWidth, box / im.naturalHeight), w = im.naturalWidth * sc, h = im.naturalHeight * sc;
      x.drawImage(im, (n - w) / 2, (n - h) / 2, w, h); return c.toDataURL('image/png'); };
    return { i192: draw(192, .06), i512: draw(512, .06), mask: draw(512, .18), apple: draw(180, .08), fav: draw(64, .02) };
  }
  App.updateManifest = async function () {
    if (App.mode === 'admin' || !App.pub) return;
    const S = SET(), logo = String(S.logo_url || '').trim(), nama = S.nama_toko || CFG.NAMA_USAHA || 'Bio Link', bg = Wc('warna_kartu') || '#FFFFFF';
    // start_url/scope/id WAJIB satu domain dengan halaman (GitHub Pages maupun Blogger); ikon boleh dari domain aset (GitHub)
    const appRoot = App.clean() ? location.origin + BASE_PATH : location.origin + location.pathname.replace(/[^/]*$/, ''), aset = new URL(App.base || './', location.href).href.split('#')[0].split('?')[0];
    const sig = [logo, bg].join('|');
    let ic = Store.get(ICON_KEY, null);
    if (!logo) ic = { sig, i192: aset + 'assets/icon-192.png', i512: aset + 'assets/icon-512.png', mask: aset + 'assets/icon-maskable-512.png', apple: aset + 'assets/apple-touch-icon.png', fav: aset + 'assets/favicon.png' };
    else if (!ic || ic.sig !== sig) {
      const src = new URL(img(logo, 512), location.href).href, lh = /^https:\/\/lh3\.googleusercontent\.com\/d\/[^=?#]+/.exec(src);
      if (lh) { const sq = n => lh[0] + '=s' + n + '-c'; ic = { sig, i192: sq(192), i512: sq(512), mask: sq(512), apple: sq(180), fav: sq(64), url: 1 }; }   // logo dari Drive: URL persegi asli (bisa diunduh Chrome/WebAPK)
      else {
        try { ic = Object.assign({ sig }, iconsFrom(await loadImg(src), bg)); }
        catch (e) { ic = { sig, i192: src, i512: src, mask: src, apple: src, fav: src, url: 1 }; }
      }
      try { Store.set(ICON_KEY, ic); } catch (e) { }
    }
    const man = { name: nama, short_name: String(S.nama_pendek || nama).trim(), description: S.meta_deskripsi || S.tagline || '', id: appRoot, start_url: appRoot, scope: appRoot,
      display: 'standalone', display_override: ['standalone', 'minimal-ui'], orientation: 'portrait', lang: 'id',
      background_color: Wc('warna_latar'), theme_color: Wc('warna_header'),
      icons: [{ src: ic.i192, sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: ic.i512, sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: ic.mask, sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
      shortcuts: [{ name: App.T('menu_katalog_judul'), url: App.clean() ? appRoot + 'katalog' : appRoot + '#/katalog', icons: [{ src: ic.i192, sizes: '192x192' }] }] };
    if (ic.url) man.icons.forEach(x => { delete x.type; });
    const mj = JSON.stringify(man);
    if (mj === App._manJson) return; App._manJson = mj;
    const bm = (Store.get('boot', null) || {}).mj, cur = $('link[rel="manifest"]');
    if (bm === mj && cur && /^blob:/.test(cur.getAttribute('href') || '')) { App._manifest = man; return; }   // sudah dipasang dari <head>
    const href = URL.createObjectURL(new Blob([mj], { type: 'application/manifest+json' }));
    const set = (rel, h) => { let l = $('link[rel="' + rel + '"]'); if (!l) { l = document.createElement('link'); l.rel = rel; document.head.appendChild(l); } if (l.getAttribute('href') !== h) l.setAttribute('href', h); };
    set('manifest', href); set('apple-touch-icon', ic.apple); set('icon', ic.fav);
    const am = $('meta[name="apple-mobile-web-app-title"]'); if (am) am.setAttribute('content', man.short_name);
    App._manifest = man;
    try { const b = Store.get('boot', null); if (b && b.mj !== mj) { b.mj = mj; b.ati = ic.apple; b.fav = ic.fav; delete b.man; Store.set('boot', b); } } catch (e) { }
  };

  /* ---------------- PWA: tombol "Install" di header (hilang otomatis bila sudah terpasang) ---------------- */
  let deferred = null;
  const PWA_KEY = 'pwa:terpasang';
  const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  App.isStandalone = isStandalone;
  function installBtn(show) { App._canInstall = !!show; $$('[data-install]').forEach(b => { b.hidden = !show || b.dataset.allowed === '0' || isStandalone() || App.mode === 'admin'; }); }
  App.canInstall = () => !!App._canInstall && !isStandalone() && App.mode !== 'admin';
  App.installBtn = installBtn;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; Store.del(PWA_KEY); installBtn(true); });
  if (window.__bip) { deferred = window.__bip; window.__bip = null; Store.del(PWA_KEY); setTimeout(() => installBtn(true), 0); }   // event sempat muncul sebelum skrip ini dimuat
  addEventListener('appinstalled', () => { deferred = null; Store.set(PWA_KEY, Date.now()); installBtn(false); App.toast('Aplikasi ' + (SET().nama_toko || CFG.NAMA_USAHA || 'Bio Link') + ' terpasang di HP Anda'); });
  App.install = async function () {
    if (deferred) {
      const d = deferred; deferred = null; d.prompt();
      try { const r = await d.userChoice; if (r && r.outcome === 'accepted') { Store.set(PWA_KEY, Date.now()); installBtn(false); } else { deferred = d; } } catch (er) { }
      return;
    }
    App.sheet('<div class="center"><img src="' + esc((App._manifest && App._manifest.icons[0].src) || (App.base + 'assets/icon-192.png')) + '" alt="" style="width:72px;height:72px;border-radius:18px;margin:0 auto 12px"><p style="margin:0 0 14px;line-height:21px">' +
      (isIOS() ? 'Di Safari: ketuk tombol <b>Bagikan</b> ' + I('ios_share') + ' lalu pilih <b>“Tambah ke Layar Utama”</b>.' : 'Buka menu browser <b>⋮</b> lalu pilih <b>“Instal aplikasi”</b> atau <b>“Tambahkan ke layar utama”</b>.') +
      '</p><button class="btn btn-ink btn-block" data-x>Mengerti</button></div>', { center: true, title: 'Pasang Aplikasi ' + (SET().nama_toko || CFG.NAMA_USAHA || 'Bio Link') });
  };
  /* Mode aplikasi terpasang: matikan zoom agar tampilan rapi seperti aplikasi asli */
  function noZoom() {
    if (!isStandalone()) return;
    const d = document.documentElement; if (d.classList.contains('standalone')) return;
    d.classList.add('standalone'); if (isIOS()) d.classList.add('ios');
    const m = $('meta[name=viewport]'); if (m) m.setAttribute('content', 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
    const opt = { passive: false };
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(n => document.addEventListener(n, e => e.preventDefault(), opt));   // cubit (iOS)
    document.addEventListener('touchmove', e => { if ((e.touches && e.touches.length > 1) || (e.scale && e.scale !== 1)) e.preventDefault(); }, opt);
    let last = 0; document.addEventListener('touchend', e => { const t = Date.now(); if (t - last < 320 && !e.target.closest('input,textarea,select,[contenteditable]')) e.preventDefault(); last = t; }, opt);  // ketuk ganda
    addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, opt);                                            // Ctrl + gulir (desktop)
    addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].indexOf(e.key) > -1) e.preventDefault(); });
    document.addEventListener('contextmenu', e => { if (e.target.closest('img,a') && !e.target.closest('input,textarea')) e.preventDefault(); });
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.ACC_MODE !== 'admin' && window.ACC_BASE == null) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));

  /* ---------------- bilah lisensi: geser elemen bawah agar tidak tertutup ---------------- */
  function measureNk() {
    const host = document.querySelector('[data-nkl="1"]');
    if (!host || document.hidden) return;
    let h = 0;
    [16, 60, Math.round(innerWidth / 2)].forEach(x => {
      for (let y = innerHeight - 2; y > innerHeight - 160; y -= 4) {
        const el = document.elementFromPoint(Math.min(x, innerWidth - 1), y);
        if (el !== host) { h = Math.max(h, innerHeight - y - 4); break; }
      }
    });
    const v = (h > 0 ? h + 4 : 0) + 'px';
    if (document.documentElement.style.getPropertyValue('--nk-h') !== v) document.documentElement.style.setProperty('--nk-h', v);
  }
  App.measureNk = measureNk;
  App.nkCopy = function () {
    const st = window.NKLicense && NKLicense.status ? NKLicense.status() : { mode: 'demo' };
    const y = new Date().getFullYear(), situs = String((window.NKL && NKL.situs) || 'https://www.nabirekreatif.com').replace(/\/+$/, '');
    const nama = (App.pub && App.pub.settings && App.pub.settings.nama_toko) || (App.admin && App.admin.settings && App.admin.settings.nama_toko) || CFG.NAMA_USAHA || 'Bio Link';
    if (st.mode === 'lisensi' || st.mode === 'owner' || st.mode === 'dev')
      return '© ' + y + ' ' + esc(nama) + '. by <a href="' + esc(situs) + '" target="_blank" rel="noopener">Nabirekreatif.com</a>';
    return '© ' + y + ' Nabire Kreatif. Semua hak dilindungi. · <a href="' + esc(situs) + '" target="_blank" rel="noopener">www.nabirekreatif.com</a>';
  };
  function refreshCopy() { $$('[data-nk-copy]').forEach(el => el.innerHTML = App.nkCopy()); }
  App.refreshCopy = refreshCopy;

  /* ---------------- mulai ---------------- */
  App.start = function () {
    const c0 = Store.get('pub', null);
    if (App.mode !== 'admin' && GAS_URL && c0 && c0.data && !App.pub && Date.now() - c0.t < CACHE_SEGAR) { App.pub = c0.data; document.documentElement.classList.remove('boot'); App.splash.hide(); }
    App.setTheme(); App.applyChrome();
    document.addEventListener('click', e => { if (e.target.closest('[data-theme-toggle]')) { App.setTheme(App.theme() === 'gelap' ? 'terang' : 'gelap'); } });
    if (window.matchMedia) { const mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', () => App.setTheme()); }
    window.addEventListener('hashchange', route);
    if (App.clean()) {
      // datang dari 404.html / fungsi Vercel / tema Blogger: ?go=/produk/ID → URL bersih
      const q = new URLSearchParams(location.search), go = q.get('go');
      if (go != null) { q.delete('go'); const rest = q.toString(); try { history.replaceState(null, '', BASE_PATH + go.replace(/^\/+/, '') + (rest ? '?' + rest : '') + location.hash); } catch (e) { } }
      window.addEventListener('popstate', () => { const k = curPath(); if (k === App._lastPath && !/^#\//.test(location.hash)) return; route(); });
      // klik link internal #/… → URL bersih tanpa memuat ulang halaman
      document.addEventListener('click', e => {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.hasAttribute('download') || a.hasAttribute('data-wa-any')) return;
        const h = a.getAttribute('href') || '';
        if (/^#\//.test(h)) { if (a.target === '_blank') return; e.preventDefault(); App.go(h.slice(2)); return; }
        // link manual ke domain sendiri (/stempel, https://domain-ini/katalog) → tetap di dalam aplikasi, tanpa jendela baru
        if (/^(mailto:|tel:|javascript:|#)/i.test(h) || /\.(jpe?g|png|webp|gif|svg|pdf|zip|apk|xml|json|js|css)(\?|#|$)/i.test(h)) return;
        const li = App.linkIn(h); if (!li || li === '#/' + 'admin') return;
        e.preventDefault(); App.go(li.slice(2));
      });
    }
    route();
    App.loadPublic();
    if (App.mode === 'admin') App.warmUp();                       // publik: data sudah diminta sejak <head>, tidak perlu ping tambahan
    if (App.mode !== 'admin') App.track('kunjungan');
    if (Store.ss('visit') !== '1') { Store.ss('visit', '1'); }
    noZoom();
    installBtn(!!deferred || (isIOS() && !isStandalone()));           // iOS tidak punya prompt otomatis: tampilkan tombol berisi petunjuk
    if (window.matchMedia) { const mq = matchMedia('(display-mode: standalone)'); if (mq.addEventListener) mq.addEventListener('change', () => { installBtn(false); noZoom(); }); }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') { const away = Date.now() - (App._hiddenAt || Date.now()); if (away > 120000) { App.warmUp(); App.loadPublic(); } }
      else App._hiddenAt = Date.now();
    });
    if (window.NKLicense && NKLicense.ready) NKLicense.ready.then(() => { refreshCopy(); setTimeout(measureNk, 300); });
    addEventListener('nkl:status', () => { refreshCopy(); setTimeout(measureNk, 100); });
    refreshCopy();
    setTimeout(measureNk, 900); addEventListener('resize', debounce(measureNk, 300));
  };
})();
