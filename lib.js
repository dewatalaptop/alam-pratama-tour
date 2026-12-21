// Pustaka bersama Alam Pratama Tour: Firebase, format, status, WhatsApp.
(function () {
  const cfg = window.APT_CONFIG;
  const siap = typeof firebase !== 'undefined' && cfg && cfg.firebase && cfg.firebase.apiKey && !/^ISI_/.test(cfg.firebase.apiKey);
  const A = { siap, db: null, auth: null, cfg };

  if (siap) {
    firebase.initializeApp(cfg.firebase);
    A.db = firebase.firestore();
    if (typeof firebase.auth === 'function') A.auth = firebase.auth();
    // Hanya dipakai pengujian lokal (emulator); di situs asli tidak pernah diisi.
    if (window.APT_EMULATOR) {
      A.db.useEmulator(window.APT_EMULATOR.host, window.APT_EMULATOR.firestorePort);
      if (A.auth) A.auth.useEmulator('http://' + window.APT_EMULATOR.host + ':' + window.APT_EMULATOR.authPort);
    }
  }

  A.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.rupiah = (n) => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  A.BLN = BLN;
  // "2027-01-05" -> "Selasa, 5 Januari 2027" (tanpa zona waktu, supaya tanggal tidak bergeser)
  A.tgl = (iso, singkat) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return iso || '-';
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    const t = (+m[3]) + ' ' + (singkat ? BLN[+m[2] - 1].slice(0, 3) : BLN[+m[2] - 1]) + ' ' + m[1];
    return singkat ? t : HARI[d.getUTCDay()] + ', ' + t;
  };
  A.tglWaktu = (ts) => {
    const d = ts && ts.toDate ? ts.toDate() : (ts ? new Date(ts) : null);
    if (!d || isNaN(d)) return '-';
    return d.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  A.hariIni = () => { const d = new Date(Date.now() + 7 * 3600e3); return d.toISOString().slice(0, 10); }; // WIB
  A.tambahHari = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  // Status pesanan: urutan alur normal + dua status akhir (ditolak, dibatalkan).
  A.STATUS = {
    baru:        { label: 'Menunggu konfirmasi', singkat: 'Baru',        info: 'Permintaan Anda sudah kami terima. Tim kami akan menghubungi lewat WhatsApp untuk memastikan jadwal dan ketersediaan.' },
    dikonfirmasi:{ label: 'Dikonfirmasi',        singkat: 'Dikonfirmasi', info: 'Jadwal dikonfirmasi. Silakan bayar uang muka (DP) sesuai petunjuk di bawah agar tempat Anda terkunci.' },
    dp:          { label: 'DP diterima',         singkat: 'DP masuk',     info: 'DP sudah kami terima. Pelunasan dilakukan sebelum hari keberangkatan.' },
    lunas:       { label: 'Lunas',               singkat: 'Lunas',        info: 'Pembayaran lunas. Sampai jumpa di hari keberangkatan!' },
    selesai:     { label: 'Selesai',             singkat: 'Selesai',      info: 'Perjalanan selesai. Terima kasih sudah berwisata bersama kami.' },
    ditolak:     { label: 'Tidak dapat diproses',singkat: 'Ditolak',      info: 'Maaf, permintaan ini belum dapat kami layani. Silakan hubungi kami untuk pilihan tanggal atau paket lain.' },
    dibatalkan:  { label: 'Dibatalkan',          singkat: 'Dibatalkan',   info: 'Pesanan ini dibatalkan.' }
  };
  A.ALUR = ['baru', 'dikonfirmasi', 'dp', 'lunas', 'selesai'];

  // Nomor WhatsApp: 08xx / +62xx / 62xx -> 62xx
  A.noWa = (s) => {
    let n = String(s || '').replace(/[^\d]/g, '');
    if (n.startsWith('0')) n = '62' + n.slice(1);
    else if (n.startsWith('8')) n = '62' + n;
    return n;
  };
  A.waLink = (nomor, teks) => 'https://wa.me/' + A.noWa(nomor) + (teks ? '?text=' + encodeURIComponent(teks) : '');
  A.lacakUrl = (id) => {
    const base = (cfg && cfg.siteUrl) || (location.origin + location.pathname.replace(/[^/]*$/, ''));
    return base.replace(/\/?$/, '/') + 'lacak.html?id=' + encodeURIComponent(id);
  };

  A.kategori = {
    alam:   { nama: 'Alam & Petualangan', ikon: '⛰️', warna: 'linear-gradient(135deg,#0f766e,#34a89b)' },
    budaya: { nama: 'Budaya & Kota',      ikon: '🏯', warna: 'linear-gradient(135deg,#b45309,#f59e0b)' },
    pantai: { nama: 'Pantai & Pulau',     ikon: '🏝️', warna: 'linear-gradient(135deg,#0369a1,#38bdf8)' },
    keluarga:{ nama: 'Keluarga & Outing', ikon: '👨‍👩‍👧', warna: 'linear-gradient(135deg,#7c3aed,#c084fc)' }
  };
  A.kat = (k) => A.kategori[k] || { nama: 'Wisata', ikon: '🧭', warna: 'linear-gradient(135deg,#0f766e,#34a89b)' };

  // DP bawaan: nominal per orang bila diisi, selain itu persentase dari total. Tidak melebihi total.
  A.dpBawaan = (b, total, set) => {
    const per = Number(set.dpPerOrang) || 0;
    if (per > 0) return Math.min(total, per * ((Number(b.dewasa) || 0) + (Number(b.anak) || 0)));
    return Math.round(total * (Number(set.persenDp) || 30) / 100);
  };

  A.toast = (teks, galat) => {
    const el = document.createElement('div');
    el.className = 'toast' + (galat ? ' galat' : '');
    el.textContent = teks;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), galat ? 5200 : 2800);
  };

  let _set = null;
  A.pengaturan = async () => {
    if (_set) return _set;
    const dasar = { namaUsaha: 'Alam Pratama Tour', wa: '', email: '', alamat: '', jamKerja: '', bank: '', rekening: '', atasNama: '', syarat: '', persenDp: 30, dpPerOrang: 0 };
    try {
      const s = await A.db.collection('settings').doc('umum').get();
      _set = Object.assign(dasar, s.exists ? s.data() : {});
    } catch (e) { _set = dasar; }
    return _set;
  };

  A.logoSvg = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#0f766e"/><circle cx="26" cy="13" r="5" fill="#f59e0b"/><path d="M4 30 L15 14 L21 23 L25 18 L36 30 Z" fill="#fff" opacity=".95"/><path d="M4 30 L15 14 L21 23 L13 30 Z" fill="#bfe8e2"/></svg>';
  A.kaki = async (el) => {
    const s = await A.pengaturan();
    el.innerHTML = '<div class="wadah"><div class="baris"><div><h4>' + A.esc(s.namaUsaha) + '</h4><div>Biro perjalanan wisata.<br>' + (s.alamat ? A.esc(s.alamat) : '') + '</div></div>' +
      '<div><h4>Hubungi kami</h4>' + (s.wa ? '<div>WhatsApp: <a href="' + A.esc(A.waLink(s.wa)) + '">' + A.esc(s.wa) + '</a></div>' : '') +
      (s.email ? '<div>Email: ' + A.esc(s.email) + '</div>' : '') + (s.jamKerja ? '<div>' + A.esc(s.jamKerja) + '</div>' : '') + '</div>' +
      '<div><h4>Menu</h4><div><a href="index.html">Paket Tour</a></div><div><a href="lacak.html">Lacak Pesanan</a></div></div></div>' +
      '<small>© ' + new Date().getFullYear() + ' ' + A.esc(s.namaUsaha) + '. Harga dan jadwal dapat berubah sesuai konfirmasi tim kami.</small></div>';
  };
  A.header = (aktif) => '<header class="atas"><div class="wadah"><a class="merek" href="index.html">' + A.logoSvg + '<span>Alam Pratama Tour</span></a>' +
    '<nav class="menu"><a class="' + (aktif === 'paket' ? 'aktif' : '') + '" href="index.html#paket">Paket Tour</a><a class="opsi" href="index.html#cara">Cara Pesan</a><a class="' + (aktif === 'lacak' ? 'aktif' : '') + '" href="lacak.html">Lacak Pesanan</a></nav></div></header>';
  A.belumTersambung = () => '<div class="pesan galat">Layanan data belum tersambung. Isi konfigurasi Firebase di <code>config.js</code>.</div>';

  window.APT = A;
})();
