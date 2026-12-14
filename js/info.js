/* ==========================================================================
 *  Toko Emas — Halaman info (Tentang Kami · Syarat & Ketentuan · Kebijakan Privasi)
 *  + Beranda khusus DESKTOP (bisa on/off di dasbor; tampilan HP tidak berubah)
 *  © Nabire Kreatif — template berlisensi
 * ========================================================================== */
(function () {
  'use strict';
  const A = window.App, { esc, I, rp, img } = A, T = A.T;
  const S = () => (A.pub && A.pub.settings) || {};
  const toko = () => S().nama_toko || 'Toko Emas';
  const cab = () => ((A.pub && A.pub.branches) || []).filter(b => b.aktif !== false);
  const waNo = () => { const b = cab().find(x => x.nomor_wa); return (b && b.nomor_wa) || S().no_wa || ''; };
  const isi = t => String(t || '').replace(/\{toko\}/g, toko()).replace(/\{wa\}/g, waNo() || '-').replace(/\{alamat\}/g, (cab()[0] || {}).alamat || '-');

  /* teks bawaan profesional — bisa diubah penuh di Dasbor → Halaman Info */
  const DEF = {
    tentang: '## Siapa kami\n**PUTRIEMAS.ID** merupakan platform toko online resmi **Toko Emas Putri Bali**, salah satu cabang dari Toko Emas Kota Bali yang telah melayani masyarakat sejak tahun 1980-an.\n\n## Lokasi & koleksi\nBerlokasi di Kompleks Pasar Oyehe, Nabire, Papua Tengah, Toko Emas Putri Bali menyediakan berbagai pilihan perhiasan emas dan perak, aksesoris perhiasan seperti gelang biji, batu permata, serta beragam koleksi perhiasan lainnya.\n\n## Custom & pesanan khusus\nKami melayani pembuatan perhiasan custom sesuai model, desain, dan kadar yang diinginkan pelanggan, termasuk cincin pernikahan dan pesanan khusus lainnya.\n\n## Perawatan & perbaikan\nSelain jual beli perhiasan, kami menyediakan layanan perawatan dan perbaikan:\n- Cuci emas\n- Patri emas\n- Perbaikan perhiasan emas dan perak\n\n## Belanja lebih mudah\nMelalui PUTRIEMAS.ID, pelanggan dapat melihat koleksi, memperoleh informasi harga emas, berkonsultasi, dan melakukan pemesanan secara online dengan lebih mudah.\n\n## Toko Emas Putri Bali\nMelayani dengan Amanah, Mengutamakan Kepercayaan.\n\nAlamat: {alamat}\nWhatsApp: {wa}',
    syarat: '## 1. Umum\nDengan menggunakan situs dan layanan {toko}, Anda menyetujui syarat & ketentuan ini. Harga emas yang ditampilkan adalah harga acuan dan dapat berubah sewaktu-waktu mengikuti harga pasar.\n\n## 2. Pembelian & pemesanan\n- Harga final dikonfirmasi saat transaksi di toko atau melalui admin resmi.\n- Pesanan custom / pre-order memerlukan uang muka; model yang sudah diproduksi tidak dapat dibatalkan.\n- Berat dan ukuran akhir perhiasan custom dapat sedikit berbeda dari perkiraan.\n\n## 3. Jual kembali (buyback)\n- Wajib membawa barang dan nota/surat pembelian asli bila ada.\n- Nilai buyback mengikuti harga buyback hari itu, kondisi barang, dan hasil uji kadar.\n\n## 4. Flash Sale, Lelang & Stempel\n- Kode promo, kode pemenang lelang, dan stempel hanya berlaku untuk pemilik akun dan tidak dapat dipindahtangankan.\n- Kode yang melewati batas waktu otomatis hangus.\n- Pemenang lelang yang tidak menebus dapat dikenai pembatasan ikut lelang berikutnya.\n- Hadiah stempel tidak dapat diuangkan dan mengikuti ketentuan yang berlaku saat penukaran.\n\n## 5. Sewa perhiasan\n- Penyewa wajib meninggalkan identitas & deposit sesuai ketentuan toko.\n- Kerusakan atau kehilangan menjadi tanggung jawab penyewa.\n\n## 6. Perubahan ketentuan\n{toko} dapat memperbarui syarat & ketentuan ini sewaktu-waktu. Versi terbaru selalu tersedia di halaman ini.\n\n## Kontak\nWhatsApp: {wa}',
    privasi: '## Data yang kami kumpulkan\nSaat Anda mendaftar member atau berinteraksi dengan {toko}, kami dapat menyimpan: nama, nomor WhatsApp, foto KTP/nota (bila diminta untuk verifikasi event), riwayat transaksi/stempel, dan isi chat dengan admin.\n\n## Untuk apa data dipakai\n- Memverifikasi akun dan keikutsertaan Flash Sale/lelang\n- Mencatat stempel & hadiah loyalitas\n- Mengirim informasi pesanan, kode, dan promo melalui WhatsApp\n- Meningkatkan layanan toko\n\n## Penyimpanan & keamanan\nData disimpan di sistem milik toko (Google Sheets/Drive) dan hanya dapat diakses admin yang berwenang. Kami tidak menjual data Anda kepada pihak lain.\n\n## Favorit & cache\nDaftar favorit dan pengaturan tampilan disimpan di perangkat Anda sendiri (penyimpanan browser).\n\n## Hak Anda\nAnda dapat meminta perubahan atau penghapusan data, atau berhenti menerima promo WhatsApp kapan saja dengan menghubungi admin: {wa}.'
  };
  A.INFO_DEF = DEF;
  const PAGES = { tentang: ['Tentang Kami', 'storefront', 'tentang'], syarat: ['Syarat & Ketentuan', 'gavel', 'syarat'], privasi: ['Kebijakan Privasi', 'shield', 'privasi'] };
  function md(t) {
    const out = []; let ul = null;
    String(t || '').split('\n').forEach(l => {
      const x = l.trim();
      if (/^[-•]\s+/.test(x)) { if (!ul) { ul = []; } ul.push('<li>' + inline(x.replace(/^[-•]\s+/, '')) + '</li>'); return; }
      if (ul) { out.push('<ul>' + ul.join('') + '</ul>'); ul = null; }
      if (!x) return;
      if (/^##\s+/.test(x)) out.push('<h2>' + inline(x.replace(/^##\s+/, '')) + '</h2>');
      else out.push('<p>' + inline(x) + '</p>');
    });
    if (ul) out.push('<ul>' + ul.join('') + '</ul>');
    return out.join('');
  }
  const inline = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<b>$1</b>');
  Object.keys(PAGES).forEach(k => {
    const [judul, ikon, key] = PAGES[k];
    A.page(k, {
      title: () => S()['info_' + key + '_judul'] || judul,
      render(el) {
        if (!A.pub) { el.innerHTML = '<div class="col"><div class="skel" style="height:240px;margin-top:16px"></div></div>'; return; }
        const t = S()['info_' + key + '_judul'] || judul, body = isi(S()['info_' + key] || DEF[key]);
        const foto = key === 'tentang' && S().info_tentang_foto ? '<img class="inf-foto" src="' + esc(img(S().info_tentang_foto, 1200)) + '" alt="' + esc(toko()) + '">' : '';
        el.innerHTML = '<div class="col inf-pg"><div class="inf-hero"><span>' + I(ikon) + '</span><div><small>' + esc(toko()) + '</small><h1>' + esc(t) + '</h1>' + (key !== 'tentang' && S()['info_' + key + '_tgl'] ? '<p>Diperbarui ' + esc(S()['info_' + key + '_tgl']) + '</p>' : '') + '</div></div>' +
          foto + '<article class="card pad inf-body">' + md(body) + '</article>' +
          '<nav class="inf-nav">' + Object.keys(PAGES).filter(x => x !== k).map(x => '<a href="#/' + x + '">' + I(PAGES[x][1]) + '<span>' + esc(S()['info_' + PAGES[x][2] + '_judul'] || PAGES[x][0]) + '</span>' + I('chevron_right') + '</a>').join('') + '</nav></div>';
      }
    });
  });
  // tautan info di bagian bawah beranda (HP & desktop)
  A.slots && A.slots.push(function infolinks(name) {
    if (name !== 'bio' || desk() || String(T('info_tautan_tampil')).toUpperCase() === 'TIDAK') return null;
    return { key: 'infolinks', after: '.foot', html: '<nav class="inf-links"><a href="#/tentang">Tentang Kami</a><a href="#/syarat">Syarat & Ketentuan</a><a href="#/privasi">Kebijakan Privasi</a></nav>' };
  });

  /* ======================= POP-UP PROMO (HTML bersama: situs & pratinjau dasbor) ======================= */
  A.hitungMundur = function hitungMundur(selesai) {
    const ms = new Date(selesai).getTime() - Date.now(); if (!(ms > 0) || ms > 30 * 864e5) return '';
    const h = Math.floor(ms / 864e5), j = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    return 'Berakhir dalam ' + (h ? h + ' hari ' : '') + (h < 3 ? j + ' jam ' : '') + (h ? '' : m + ' menit');
  };
  /** HTML isi pop-up — dipakai juga pratinjau di dasbor. */
  A.popupHtml = function (s, opt) {
    opt = opt || {};
    const gaya = s.popup_gaya || 'kartu', gb = s.popup_gambar || (((A.pub || A.admin || {}).banners || [])[0] || {}).gambar_url;
    const tujuan = opt.tujuan || ((t, d) => { t = String(t || d || ''); return t === 'none' ? '' : t === 'wa' ? 'https://wa.me/' : (A.linkIn && A.linkIn(t)) || (/^https?:/.test(t) ? t : '#/' + t.replace(/^#?\/?/, '')); });
    const t1 = tujuan(s.popup_tombol_tujuan, 'katalog'), t2 = s.popup_tombol2_teks ? tujuan(s.popup_tombol2_tujuan, 'none') : '';
    const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
    const mundur = s.popup_selesai && String(s.popup_hitung).toUpperCase() !== 'TIDAK' ? A.hitungMundur(s.popup_selesai) : '';
    const img2 = gb ? '<img class="pp-img" src="' + esc(opt.imgFn ? opt.imgFn(gb) : img(gb, A.imgW(Math.min(window.innerWidth || 400, 520)))) + '" alt="">' : '';
    const teks = '<div class="pp-body">' + (s.popup_label ? '<span class="pp-label">' + esc(s.popup_label) + '</span>' : '') +
      (gaya === 'poster' ? '' : '<h3>' + esc(s.popup_judul || 'Promo') + '</h3>' + (s.popup_teks ? '<p>' + esc(s.popup_teks).replace(/\n/g, '<br>') + '</p>' : '')) +
      (mundur ? '<div class="pp-cd">' + I('timer') + '<span data-cd>' + esc(mundur) + '</span></div>' : '') +
      '<div class="pp-btns">' + (s.popup_tombol_teks !== '-' && t1 ? '<a class="btn btn-amber btn-block" data-go="1" href="' + esc(t1) + '"' + ext(t1) + '>' + esc(s.popup_tombol_teks || 'Lihat sekarang') + I('arrow_forward') + '</a>' : '') +
      (t2 ? '<a class="btn btn-ghost btn-block" data-go="2" href="' + esc(t2) + '"' + ext(t2) + '>' + esc(s.popup_tombol2_teks) + '</a>' : '') +
      '<button type="button" class="pp-later" data-x>' + esc(s.popup_tutup_teks || 'Nanti saja') + '</button></div></div>';
    return '<div class="pp pp-' + esc(gaya) + '">' + (gaya === 'poster' ? '<a class="pp-poster" data-go="1" href="' + esc(t1 || '#/') + '"' + ext(t1) + '>' + img2 + '</a>' : img2) + teks + '</div>';
  };
  /* ======================= BERANDA DESKTOP ======================= */
  const desk = () => String(T('desktop_landing')).toUpperCase() === 'YA' && matchMedia('(min-width: 1024px)').matches;
  A.isDesktopLanding = desk;
  const mq = matchMedia('(min-width: 1024px)');
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(() => { if (A.cur === 'bio') A.rerender(); document.body.classList.toggle('dl-on', A.cur === 'bio' && desk()); });
  function pasang() {
    const def = A.pages && A.pages.bio; if (!def || def._dl) return false;
    const orig = def.render;
    def.render = function (el) {
      const on = !!A.pub && desk();
      document.body.classList.toggle('dl-on', on);
      if (!on) return orig.apply(this, arguments);
      landing(el);
    };
    def._dl = 1; return true;
  }
  if (!pasang()) document.addEventListener('DOMContentLoaded', pasang);
  A.on('route', n => { if (n !== 'bio') document.body.classList.remove('dl-on'); });

  function landing(el) {
    const s = S(), P = (A.pub.products || []).filter(p => p.tipe !== 'sewa'), E = (A.pub.emas || {}).kadar || [], B = A.pub.banners || [];
    const ks = E.filter(k => k.tampil !== false).slice(0, 6);
    const pil = P.filter(p => p.status !== 'Habis' && !(A.isLM && A.isLM(p))).slice(0, 8);
    const gal = (Array.isArray(A.pub.galeri) ? A.pub.galeri : []).slice(0, 9);   // 1 besar (2×2) + 8 kecil = grid 4×3 penuh tanpa celah
    const svcAll = (A.pub.services || []).filter(x => x.aktif !== false), svc = svcAll.slice(0, svcAll.length >= 6 ? 6 : svcAll.length >= 4 ? 4 : svcAll.length);   // baris selalu penuh
    const hero = B[0];
    const logo = s.logo_url ? img(s.logo_url, 200) : A.base + 'assets/logo.png';
    const wa = waNo();
    const chip = (ic, t) => '<span>' + I(ic) + esc(t) + '</span>';
    el.innerHTML = '<div class="dl">' +
      '<section class="dl-hero"><div class="dl-wrap dl-hgrid"><div class="dl-copy">' +
        '<span class="dl-eyebrow">' + I('verified', 'fill') + esc(s.status_buka || 'Toko emas & perhiasan terpercaya') + '</span>' +
        '<h1>' + esc(T('dl_judul') || toko()) + '</h1><p>' + esc(T('dl_sub') || s.tagline || 'Toko online resmi Toko Emas Putri Bali — perhiasan emas & perak, logam mulia, custom & cincin nikah, cuci & patri emas. Melayani dengan amanah sejak 1980-an.') + '</p>' +
        '<div class="dl-cta"><a class="btn btn-amber btn-lg" href="#/katalog">' + I('diamond') + 'Lihat Katalog</a>' + (wa ? '<a class="btn btn-ghost btn-lg dl-wa" href="' + esc(A.waUrl(wa, 'Halo ' + toko() + ', saya ingin bertanya.')) + '" target="_blank" rel="noopener">' + I('chat') + 'Chat WhatsApp</a>' : '') + '</div>' +
        '<div class="dl-trust">' + chip('workspace_premium', 'Kadar terjamin') + chip('receipt_long', 'Bersurat resmi') + chip('currency_exchange', 'Buyback cepat') + '</div></div>' +
        '<div class="dl-visual">' + (hero && hero.gambar_url ? '<img class="dl-hero-img" src="' + esc(img(hero.gambar_url, A.imgW(700))) + '" alt="' + esc(hero.judul || toko()) + '">' : '<div class="dl-hero-logo"><img src="' + esc(logo) + '" alt=""></div>') +
        (ks.length ? '<a class="dl-price" href="#/harga-emas"><div class="dl-ph"><span class="gc-live"><i></i>Harga emas hari ini</span><small>per gram</small></div>' + ks.slice(0, 4).map(k => '<div class="dl-pr"><b>' + esc(k.kode) + '</b><span>' + rp(k.jual) + '</span></div>').join('') + '</a>' : '') +
        '</div></div></section>' +
      (A.SECTIONS && A.SECTIONS.kategori_grid ? '<section class="dl-sec dl-kat"><div class="dl-wrap">' + A.SECTIONS.kategori_grid() + '</div></section>' : '') +
      (A.SECTIONS && A.SECTIONS.lelang ? (function () { const h = A.SECTIONS.lelang(); return h ? '<section class="dl-sec"><div class="dl-wrap"><div class="dl-head"><h2>Event & Promo</h2><p>Flash Sale dan Lelang Live khusus member</p></div>' + h + '</div></section>' : ''; })() : '') +
      (pil.length ? '<section class="dl-sec"><div class="dl-wrap"><div class="dl-head"><h2>Perhiasan Pilihan</h2><a href="#/katalog">Lihat semua' + I('arrow_forward') + '</a></div><div class="dl-grid">' + pil.map(p => '<a class="dl-p" href="#/produk/' + encodeURIComponent(p.id) + '"><span class="dl-pi">' + ((p.foto || [])[0] ? '<img src="' + esc(img(p.foto[0], 500)) + '" alt="' + esc(p.nama) + '" loading="lazy">' : I('diamond')) + '</span><span class="dl-pb"><small>' + esc([p.kategori, p.kadar].filter(Boolean).join(' · ')) + '</small><b>' + esc(p.nama) + '</b><em>' + (p.harga ? rp(p.harga) : 'Tanya harga') + '</em></span></a>').join('') + '</div></div></section>' : '') +
      (gal.length ? '<section class="dl-sec dl-alt"><div class="dl-wrap"><div class="dl-head"><h2>Galeri Karya</h2><a href="#/galeri">Buka galeri' + I('arrow_forward') + '</a></div><div class="dl-gal">' + gal.map((g, i) => '<a href="#/galeri/' + encodeURIComponent(g.jenis || '') + '/' + encodeURIComponent(g.id) + '" class="dl-g' + (i === 0 ? ' big' : '') + '"><img src="' + esc(img(g.foto, i === 0 ? 900 : 400)) + '" alt="' + esc(g.kategori || 'Galeri') + '" loading="lazy">' + (g.kategori ? '<span>' + esc(g.kategori) + '</span>' : '') + '</a>').join('') + '</div></div></section>' : '') +
      (svc.length ? '<section class="dl-sec"><div class="dl-wrap"><div class="dl-head"><h2>Layanan Kami</h2><a href="#/layanan">Semua layanan' + I('arrow_forward') + '</a></div><div class="dl-svc n' + svc.length + '">' + svc.map(x => '<a href="#/layanan" class="dl-s"><span>' + I(x.ikon || 'diamond') + '</span><b>' + esc(x.judul) + '</b><p>' + esc(String(x.deskripsi || '').slice(0, 110)) + '</p></a>').join('') + '</div></div></section>' : '') +
      (String(s.stempel_aktif).toUpperCase() === 'YA' ? '<section class="dl-sec"><div class="dl-wrap"><a class="dl-loyal" href="#/stempel"><span class="dl-lic">' + I('loyalty', 'fill') + '</span><div class="grow"><h3>' + esc(s.stempel_judul || 'Kartu Stempel Digital') + '</h3><p>Belanja, kumpulkan stempel tanpa kartu fisik, dan tukar dengan hadiah menarik.</p></div><span class="btn btn-amber">' + I('qr_code_2') + 'Buka kartu saya</span></a></div></section>' : '') +
      (cab().length ? '<section class="dl-sec dl-alt"><div class="dl-wrap"><div class="dl-head"><h2>Kunjungi Toko Kami</h2><a href="#/lokasi">Peta & rute' + I('arrow_forward') + '</a></div><div class="dl-cab">' + cab().map(b => '<div class="dl-c"><span>' + I('storefront') + '</span><div class="grow"><b>' + esc(b.nama) + '</b>' + (b.alamat ? '<p>' + esc(b.alamat) + '</p>' : '') + (b.jam_buka ? '<p>' + I('schedule') + esc(b.jam_buka) + '</p>' : '') + '</div>' + (b.nomor_wa ? '<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="' + esc(A.waUrl(b.nomor_wa, 'Halo ' + toko() + ' ' + b.nama + ', saya ingin bertanya.')) + '">' + I('chat') + 'WhatsApp</a>' : '') + '</div>').join('') + '</div></div></section>' : '') +
      '<footer class="dl-foot"><div class="dl-wrap dl-fgrid"><div><div class="dl-brand"><img src="' + esc(logo) + '" alt=""><b>' + esc(toko()) + '</b></div><p>' + esc(String(s.info_tentang_ringkas || s.tagline || '').slice(0, 180)) + '</p></div>' +
        '<div><h4>Belanja</h4><a href="#/katalog">Katalog</a><a href="#/harga-emas">Harga Emas</a><a href="#/jual-emas">Jual Emas</a><a href="#/galeri">Galeri</a><a href="#/ukur-cincin">Ukur Cincin</a></div>' +
        '<div><h4>Member</h4><a href="#/akun">Akun Member</a>' + (String(s.stempel_aktif).toUpperCase() === 'YA' ? '<a href="#/stempel">Kartu Stempel</a>' : '') + '<a href="#/flash-sale">Flash Sale</a><a href="#/lelang">Lelang Live</a><a href="#/favorit">Favorit</a></div>' +
        '<div><h4>Informasi</h4><a href="#/tentang">Tentang Kami</a><a href="#/syarat">Syarat & Ketentuan</a><a href="#/privasi">Kebijakan Privasi</a><a href="#/lokasi">Lokasi</a></div></div></footer></div>';
    if (A.bindKg) try { A.bindKg(el); } catch (e) { }
  }
})();
