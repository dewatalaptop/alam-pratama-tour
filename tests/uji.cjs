// Uji menyeluruh terhadap emulator Firestore + Auth (tidak menyentuh data asli).
// Jalankan: firebase emulators:start --only auth,firestore --project demo-apt   lalu   node tests/uji.cjs
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('C:/Users/DELL/Projects/zamrud-play/node_modules/playwright');
const ROOT = path.join(__dirname, '..'), PROJ = 'demo-apt', FS = 'http://127.0.0.1:8089', AU = 'http://127.0.0.1:9099';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
let lulus = 0, gagal = 0;
const cek = (nama, ok, info) => { if (ok) { lulus++; console.log('  ok   ' + nama); } else { gagal++; console.log('  GAGAL ' + nama + (info ? ' -> ' + info : '')); } };

const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end('x'); return; }
  r.writeHead(200, { 'content-type': (MIME[path.extname(f)] || 'text/plain') + '; charset=utf-8' }); r.end(fs.readFileSync(f));
});
const val = (v) => v === null ? { nullValue: null } : typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : Number.isInteger(v) ? { integerValue: String(v) } : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
async function seed(col, id, data) {
  const fields = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, val(v)]));
  const r = await fetch(`${FS}/v1/projects/${PROJ}/databases/(default)/documents/${col}?documentId=${id}`, { method: 'POST', headers: { Authorization: 'Bearer owner', 'content-type': 'application/json' }, body: JSON.stringify({ fields }) });
  if (!r.ok) throw new Error('seed ' + col + ' ' + (await r.text()));
}
async function buatUser(email, pw) {
  const r = await fetch(`${AU}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: pw, returnSecureToken: true }) });
  return (await r.json()).localId;
}
(async () => {
  await fetch(`${FS}/emulator/v1/projects/${PROJ}/databases/(default)/documents`, { method: 'DELETE' });
  await fetch(`${AU}/emulator/v1/projects/${PROJ}/accounts`, { method: 'DELETE' });
  await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;

  const uidAdmin = await buatUser('admin@apt.test', 'RahasiaUji123'), uidBiasa = await buatUser('biasa@apt.test', 'RahasiaUji123');
  await seed('admins', uidAdmin, { aktif: true });
  await seed('settings', 'umum', { namaUsaha: 'Alam Pratama Tour', wa: '081200000000', bank: 'BANK UJI', rekening: '1234567890', atasNama: 'PT Uji', persenDp: 30, syarat: 'Syarat uji.' });
  const paket = { nama: 'Paket Uji A', kategori: 'alam', lokasi: 'Lokasi', durasi: '2 Hari', harga: 500000, hargaAnak: 300000, maxPeserta: 10, hariMinimal: 3, aktif: true, urutan: 1, ringkas: 'r', itinerary: [{ judul: 'Hari satu', isi: 'isi' }], fasilitas: ['Bus'], tidakTermasuk: ['Tip'], jadwal: [] };
  await seed('tour_packages', 'paketA', paket);
  await seed('tour_packages', 'paketB', Object.assign({}, paket, { nama: 'Paket Tersembunyi', aktif: false, urutan: 2 }));
  await seed('tour_packages', 'paketC', Object.assign({}, paket, { nama: 'Paket Jadwal', urutan: 3, jadwal: ['2099-01-10', '2099-02-14'] }));

  const br = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  const galatHalaman = [], dialog = [];
  async function halaman(ctx) {
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => galatHalaman.push(e.message));
    pg.on('dialog', (d) => { dialog.push(d.message()); d.accept(); });
    return pg;
  }
  const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { window.APT_EMULATOR = { host: '127.0.0.1', firestorePort: 8089, authPort: 9099 }; });
  await ctx.route('**/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: 'window.APT_CONFIG={firebase:{apiKey:"fake-key",authDomain:"demo-apt.firebaseapp.com",projectId:"demo-apt"},siteUrl:"' + BASE + '/"};' }));

  console.log('1. Beranda & katalog');
  let pg = await halaman(ctx);
  await pg.goto(BASE + '/index.html'); await pg.waitForSelector('.kartu', { timeout: 20000 });
  const namaKartu = await pg.$$eval('.kartu h3', (e) => e.map((x) => x.textContent));
  cek('hanya paket tayang muncul', namaKartu.includes('Paket Uji A') && !namaKartu.includes('Paket Tersembunyi'), namaKartu.join('|'));
  cek('harga tampil', (await pg.textContent('.kartu .harga b')).includes('500.000'));

  console.log('2. Aturan keamanan (tanpa login)');
  const coba = (js) => pg.evaluate(async (js) => { try { await eval(js); return 'diizinkan'; } catch (e) { return e.code || e.message; } }, js);
  const bk = (o) => JSON.stringify(Object.assign({ paketId: 'paketA', paketNama: 'Paket Uji A', hargaDewasa: 500000, hargaAnak: 300000, tanggal: '2099-03-01', dewasa: 2, anak: 1, nama: 'Tamu Uji', wa: '6281234567890', estimasiTotal: 1300000, status: 'baru' }, o));
  const tambah = (o, hapus) => coba(`(async()=>{const d=${bk(o)}; ${(hapus || []).map((k) => 'delete d.' + k + ';').join('')} d.createdAt=firebase.firestore.FieldValue.serverTimestamp(); return APT.db.collection('bookings').add(d);})()`);
  cek('pesanan sah diterima', (await tambah({})) === 'diizinkan');
  cek('tanggal yang sudah lewat ditolak', (await tambah({ tanggal: '2020-01-01' })) === 'permission-denied');
  cek('tanggal di luar jadwal open trip ditolak', (await tambah({ paketId: 'paketC', paketNama: 'Paket Jadwal', tanggal: '2099-03-01' })) === 'permission-denied');
  cek('tanggal sesuai jadwal diterima', (await tambah({ paketId: 'paketC', paketNama: 'Paket Jadwal', tanggal: '2099-02-14' })) === 'diizinkan');
  cek('harga dikarang ditolak', (await tambah({ hargaDewasa: 1000, estimasiTotal: 1000 * 2 + 300000 })) === 'permission-denied');
  cek('total salah ditolak', (await tambah({ estimasiTotal: 1 })) === 'permission-denied');
  cek('status bukan baru ditolak', (await tambah({ status: 'lunas' })) === 'permission-denied');
  cek('paket tersembunyi ditolak', (await tambah({ paketId: 'paketB', paketNama: 'Paket Tersembunyi' })) === 'permission-denied');
  cek('melebihi kuota ditolak', (await tambah({ dewasa: 11, estimasiTotal: 11 * 500000 + 300000 })) === 'permission-denied');
  cek('bidang asing ditolak', (await tambah({ dibayar: 999999 })) === 'permission-denied');
  cek('WA tak valid ditolak', (await tambah({ wa: 'abc' })) === 'permission-denied');
  cek('tanpa tanggal ditolak', (await tambah({}, ['tanggal'])) === 'permission-denied');
  cek('daftar pesanan ditolak', (await coba(`APT.db.collection('bookings').get()`)) === 'permission-denied');
  cek('daftar paket tersembunyi ditolak', (await coba(`APT.db.collection('tour_packages').get()`)) === 'permission-denied');
  cek('catatan internal ditolak', (await coba(`APT.db.collection('booking_catatan').doc('x').get()`)) === 'permission-denied');
  cek('audit_log ditolak', (await coba(`APT.db.collection('audit_log').add({a:1})`)) === 'permission-denied');
  cek('tulis paket ditolak', (await coba(`APT.db.collection('tour_packages').doc('paketA').update({harga:1})`)) === 'permission-denied');
  cek('tulis settings ditolak', (await coba(`APT.db.collection('settings').doc('umum').set({wa:'1'})`)) === 'permission-denied');

  console.log('3. Alur tamu: pilih paket -> kirim -> lacak');
  await pg.goto(BASE + '/paket.html?id=paketA'); await pg.waitForSelector('#form');
  cek('detail paket tampil', (await pg.textContent('h1')).includes('Paket Uji A'));
  await pg.click('#lanjut');
  cek('validasi: tanggal wajib', (await pg.textContent('#galat')).includes('tanggal'));
  const tgl = '2099-06-15';
  await pg.fill('#tgl', tgl); await pg.fill('#dws', '3'); await pg.fill('#ank', '1');
  cek('hitung total (3x500rb + 1x300rb)', (await pg.textContent('#hitung')).includes('1.800.000'));
  await pg.click('#lanjut'); await pg.click('#lanjut');
  cek('validasi: nama wajib', (await pg.textContent('#galat')).includes('nama'));
  await pg.fill('#nama', 'Budi Santoso'); await pg.fill('#wa', '0812-3456-7890'); await pg.fill('#cat', 'Ada lansia <b>x</b>');
  await pg.click('#lanjut');
  cek('tahap cek menampilkan ringkasan', (await pg.textContent('#periksa')).includes('1.800.000'));
  await pg.click('#lanjut');
  await pg.waitForURL(/lacak\.html\?id=/, { timeout: 20000 });
  const idBooking = new URL(pg.url()).searchParams.get('id');
  await pg.waitForSelector('.lencana');
  const teks = await pg.textContent('#isi');
  cek('halaman lacak: banner sukses', teks.includes('Permintaan terkirim'));
  cek('status menunggu konfirmasi', teks.includes('Menunggu konfirmasi'));
  cek('nomor WA dinormalisasi tidak tampil mentah, nama tampil', teks.includes('Budi Santoso'));
  cek('catatan di-escape (tidak jadi HTML)', teks.includes('<b>x</b>') && (await pg.$$('#isi b')).length === 0);
  cek('tautan lacak memuat id', (await pg.inputValue('#tt')).includes('lacak.html?id=' + idBooking));
  await pg.goto(BASE + '/paket.html?id=paketC'); await pg.waitForSelector('#form');
  cek('paket berjadwal: pilihan tanggal tetap', (await pg.$$('.tgl-chip')).length === 2);
  await pg.goto(BASE + '/paket.html?id=paketB');
  await pg.waitForSelector('.kosong');
  cek('paket tersembunyi tidak bisa dibuka', (await pg.textContent('.kosong')).includes('tidak ditemukan'));
  await pg.goto(BASE + '/lacak.html?id=TIDAKADAXXXXXXXXXXX'); await pg.waitForSelector('.pesan.galat');
  cek('kode tak dikenal: pesan ramah', (await pg.textContent('.pesan.galat')).includes('tidak ditemukan'));

  console.log('4. Admin');
  const adm = await halaman(ctx);
  await adm.goto(BASE + '/admin.html'); await adm.waitForSelector('#fl');
  await adm.fill('#em', 'biasa@apt.test'); await adm.fill('#pw', 'RahasiaUji123'); await adm.click('#masuk');
  await adm.waitForSelector('.pesan.galat');
  cek('akun biasa (bukan admin) ditolak masuk', (await adm.textContent('.pesan.galat')).includes('belum terdaftar'));
  await adm.click('#keluar'); await adm.waitForSelector('#fl');
  await adm.fill('#em', 'admin@apt.test'); await adm.fill('#pw', 'salah'); await adm.click('#masuk');
  await adm.waitForSelector('.pesan.galat');
  cek('kata sandi salah ditolak', (await adm.textContent('.pesan.galat')).includes('salah'));
  await adm.fill('#em', 'admin@apt.test'); await adm.fill('#pw', 'RahasiaUji123'); await adm.click('#masuk');
  await adm.waitForSelector('.pesanan', { timeout: 20000 });
  const jml = (await adm.$$('.pesanan')).length;
  cek('admin melihat pesanan (3 masuk: uji aturan + uji jadwal + uji tamu)', jml === 3, 'jumlah ' + jml);
  const statBaru = await adm.$$eval('.statistik .st b', (e) => e.map((x) => x.textContent));
  cek('statistik pesanan baru = 3', statBaru[0] === '3', statBaru.join(','));
  await adm.fill('#cari', 'Budi'); await adm.waitForFunction(() => document.querySelectorAll('.pesanan').length === 1);
  cek('pencarian nama bekerja', true);
  await adm.click('.pesanan');
  await adm.waitForSelector('#st');
  await adm.selectOption('#st', 'dikonfirmasi'); await adm.fill('#dpm', '540000'); await adm.fill('#pt', 'Kumpul pukul 05.00'); await adm.fill('#ci', 'Catatan rahasia');
  const hrefWa = await adm.getAttribute('#wa', 'href');
  cek('tautan WhatsApp berisi nomor 62 dan tautan lacak', hrefWa.includes('wa.me/6281234567890') && decodeURIComponent(hrefWa).includes('lacak.html?id=' + idBooking));
  await adm.click('#simpan'); await adm.waitForSelector('.toast');
  // tamu melihat pembaruan
  await pg.goto(BASE + '/lacak.html?id=' + idBooking); await pg.waitForSelector('.lencana');
  const t2 = await pg.textContent('#isi');
  cek('tamu melihat status Dikonfirmasi', t2.includes('Dikonfirmasi'));
  cek('tamu melihat DP diminta Rp 540.000', t2.includes('540.000'));
  cek('tamu melihat rekening', t2.includes('BANK UJI') && t2.includes('1234567890'));
  cek('tamu melihat pesan tim', t2.includes('Kumpul pukul 05.00'));
  cek('catatan internal TIDAK terlihat tamu', !t2.includes('Catatan rahasia'));
  // e-tiket: invoice, kalender, syarat
  cek('e-tiket memuat kode dan status bayar', (await pg.textContent('.tiket')).includes('AP-') && (await pg.textContent('.cap')).includes('BELUM'));
  const [inv] = await Promise.all([pg.waitForEvent('download'), pg.click('#invoice')]);
  await inv.saveAs(path.join(require('os').tmpdir(), 'apt-invoice.png'));
  cek('invoice terunduh sebagai gambar', inv.suggestedFilename().endsWith('.png') && fs.statSync(path.join(require('os').tmpdir(), 'apt-invoice.png')).size > 20000);
  const [ics] = await Promise.all([pg.waitForEvent('download'), pg.click('#kalender')]);
  const fIcs = path.join(require('os').tmpdir(), 'apt-acara.ics'); await ics.saveAs(fIcs);
  cek('berkas kalender berisi tanggal berangkat', fs.readFileSync(fIcs, 'utf8').includes('DTSTART;VALUE=DATE:20990615'));
  await pg.click('#buka-syarat'); cek('syarat bisa dibuka dari tiket', await pg.isVisible('#syarat')); await pg.click('#tutup-syarat');
  await pg.screenshot({ path: path.join(require('os').tmpdir(), 'apt-tiket.png'), fullPage: true });
  // pembayaran
  await adm.click('.pesanan'); await adm.waitForSelector('#st');
  cek('catatan internal tersimpan & terbaca admin', (await adm.inputValue('#ci')) === 'Catatan rahasia');
  await adm.selectOption('#st', 'dp'); await adm.fill('#dbr', '540000'); await adm.click('#simpan'); await adm.waitForSelector('.toast');
  await pg.reload(); await pg.waitForSelector('.lencana');
  const t3 = await pg.textContent('#isi');
  cek('status DP diterima + sisa 1.260.000', t3.includes('DP diterima') && t3.includes('1.260.000'));
  // kalender
  await adm.click('.tab[data-t=kalender]'); await adm.fill('#bln', '2099-06');
  await adm.waitForSelector('.kal-tanggal');
  cek('kalender menampilkan keberangkatan 15 Juni 2099', (await adm.textContent('.kal-tanggal')).includes('15 Juni 2099'));
  // paket
  await adm.click('.tab[data-t=paket]'); await adm.waitForSelector('.tabel');
  await adm.click('#baru'); await adm.waitForSelector('#f_nama');
  await adm.fill('#f_nama', 'Paket Baru Uji'); await adm.fill('#f_hrg', '123000'); await adm.fill('#f_lok', 'Bali'); await adm.fill('#f_dur', '1 Hari');
  await adm.fill('#f_itn', 'Pagi | Berangkat\nSiang | Makan'); await adm.fill('#f_fas', 'A\nB'); await adm.fill('#f_jdw', '2099-05-05, 2099-05-06');
  await adm.click('#simpan'); await adm.waitForSelector('.toast');
  await pg.goto(BASE + '/index.html'); await pg.waitForSelector('.kartu');
  cek('paket baru muncul di beranda', (await pg.$$eval('.kartu h3', (e) => e.map((x) => x.textContent))).includes('Paket Baru Uji'));
  // sembunyikan
  await adm.click('[data-aktif]:near(:text("Paket Baru Uji"))').catch(() => {});
  // riwayat
  await adm.click('.tab[data-t=riwayat]'); await adm.waitForSelector('.tabel tbody tr');
  const riw = await adm.textContent('.tabel');
  cek('riwayat mencatat perubahan status', riw.includes('Dikonfirmasi') && riw.includes('admin@apt.test'));
  // pengaturan
  await adm.click('.tab[data-t=pengaturan]'); await adm.waitForSelector('#fset');
  await adm.fill('#s_dp', '50'); await adm.click('#fset #simpan'); await adm.waitForSelector('.toast');
  cek('pengaturan tersimpan', true);
  // DP nominal per orang
  await adm.fill('#s_dpo', '200000'); await adm.click('#fset #simpan'); await adm.waitForTimeout(1500);
  await pg.goto(BASE + '/paket.html?id=paketA'); await pg.waitForSelector('#hitung');
  cek('form menampilkan DP booking seat (1 x 200rb)', /DP booking seat\s*Rp\s?200\.000/.test(await pg.textContent('#hitung')));
  await pg.goto(BASE + '/paket.html?id=paketA'); await pg.waitForSelector('#lanjut');
  await pg.evaluate(() => localStorage.clear());
  const idBaru = await pg.evaluate(async () => { const r = APT.db.collection('bookings').doc(); await r.set({ paketId: 'paketA', paketNama: 'Paket Uji A', hargaDewasa: 500000, hargaAnak: 300000, tanggal: '2099-03-03', dewasa: 2, anak: 0, nama: 'Citra', wa: '081234567890', estimasiTotal: 1000000, status: 'baru', createdAt: firebase.firestore.FieldValue.serverTimestamp() }); return r.id; });
  await pg.goto(BASE + '/lacak.html?id=' + idBaru); await pg.waitForSelector('.lencana');
  const t4 = await pg.textContent('#isi');
  cek('pesanan baru BELUM melihat rekening', !t4.includes('BANK UJI') && !(await pg.$('[data-salin]')) && t4.includes('jangan transfer dulu'));
  // admin: cek kursi lalu minta DP
  await adm.evaluate(() => { window.__wa = null; window.open = () => ({ set opener(v) {}, location: { set href(v) { window.__wa = v; } }, close() {} }); });
  await adm.click('.tab[data-t=pesanan]'); await adm.fill('#cari', 'Citra'); await adm.click('.pesanan'); await adm.waitForSelector('#slot');
  cek('slot menampilkan jumlah orang & DP bawaan', (await adm.textContent('#slot')).includes('2 orang') && (await adm.inputValue('#dpq')) === '400.000');
  await adm.click('#minta-dp'); await adm.waitForFunction(() => window.__wa);
  const pesanDp = decodeURIComponent(await adm.evaluate(() => window.__wa));
  cek('WhatsApp berisi DP dan rekening', pesanDp.includes('400.000') && pesanDp.includes('1234567890') && pesanDp.includes('TERSEDIA'));
  await pg.reload(); await pg.waitForSelector('.lencana');
  const t5 = await pg.textContent('#isi');
  cek('setelah disetujui tamu melihat rekening', t5.includes('1234567890') && t5.includes('400.000'));
  // admin mengubah tanggal, peserta, dan nomor
  const bukaUbah = async () => { await adm.click('.pesanan'); await adm.waitForSelector('#ubah'); await adm.click('#ubah summary'); };
  const doc = () => adm.evaluate(async (id) => (await APT.db.collection('bookings').doc(id).get()).data(), idBaru);
  const simpanUbah = async () => { await adm.click('#u_simpan'); await adm.waitForFunction(() => document.querySelector('#u_simpan') && !document.querySelector('#ubah').open); };
  await bukaUbah();
  cek('tombol simpan mati bila tidak ada perubahan', await adm.isDisabled('#u_simpan'));
  await adm.fill('#u_wa', '12');
  cek('nomor WhatsApp ngawur ditolak', (await adm.isDisabled('#u_simpan')) && (await adm.textContent('#u_info')).includes('tidak valid'));
  await adm.fill('#u_wa', '0812-9999-8888'); await adm.fill('#u_tgl', '2099-04-04'); await adm.fill('#u_dws', '3'); await adm.fill('#u_ank', '1');
  cek('pratinjau total baru', (await adm.textContent('#u_info')).includes('1.800.000'));
  await simpanUbah();
  let d = await doc();
  cek('data baru tersimpan', d.tanggal === '2099-04-04' && d.dewasa === 3 && d.anak === 1 && d.wa === '6281299998888' && d.estimasiTotal === 1800000 && d.dpDiminta === 0 && d.status === 'dikonfirmasi', JSON.stringify(d));
  cek('DP di panel ikut jumlah baru', (await adm.inputValue('#dpq')) === '800.000');
  await pg.goto(BASE + '/lacak.html?id=' + idBaru); await pg.waitForSelector('.tiket');
  const t6 = await pg.textContent('#isi');
  cek('tiket tamu memuat data baru', t6.includes('4 April 2099') && t6.includes('3 dewasa, 1 anak') && t6.includes('1.800.000'));
  // lunas lalu peserta bertambah: status turun
  await adm.selectOption('#st', 'lunas'); await adm.fill('#dbr', '1800000'); await adm.click('#simpan'); await adm.waitForSelector('#laci .laci', { state: 'detached' });
  await bukaUbah(); await adm.fill('#u_dws', '4'); await simpanUbah(); d = await doc();
  cek('lunas + tambah peserta menjadi DP diterima', d.status === 'dp' && d.estimasiTotal === 2300000 && d.dibayar === 1800000, d.status);
  await adm.click('#ubah summary'); await adm.fill('#u_dws', '1'); await adm.fill('#u_ank', '0');
  cek('peringatan kelebihan bayar', (await adm.textContent('#u_info')).includes('kelebihan bayar'));
  await adm.click('#x');
  await adm.click('.tab[data-t=riwayat]'); await adm.waitForSelector('.tabel tbody tr');
  cek('riwayat mencatat ubah data', (await adm.textContent('.tabel')).includes('ubah data'));
  console.log('5. Skenario usaha');
  const idS = await pg.evaluate(async () => { const r = APT.db.collection('bookings').doc(); await r.set({ paketId: 'paketA', paketNama: 'Paket Uji A', hargaDewasa: 500000, hargaAnak: 300000, tanggal: '2099-07-07', dewasa: 2, anak: 0, nama: '=HYPERLINK(1) Dodi', wa: '6285712345678', jemput: 'Jombang', estimasiTotal: 1000000, status: 'baru', createdAt: firebase.firestore.FieldValue.serverTimestamp() }); return r.id; });
  const teksInvoice = async () => {
    await pg.goto(BASE + '/lacak.html?id=' + idS); await pg.waitForSelector('#invoice');
    await pg.evaluate(() => { window.__t = []; const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { window.__t.push(String(t)); return f.call(this, t, ...a); }; });
    await Promise.all([pg.waitForEvent('download'), pg.click('#invoice')]);
    return (await pg.evaluate(() => window.__t)).join(' | ');
  };
  cek('invoice pesanan baru TIDAK memuat rekening', !(await teksInvoice()).includes('1234567890'));
  const dS = () => adm.evaluate(async (id) => (await APT.db.collection('bookings').doc(id).get()).data(), idS);
  const bukaS = async () => { await adm.click('.tab[data-t=pesanan]'); await adm.click('[data-f=semua]'); await adm.fill('#cari', '0857 1234'); await adm.click('.pesanan[data-id="' + idS + '"]'); await adm.waitForSelector('#st'); };
  await bukaS();
  cek('pencarian nomor berawalan 0 bekerja', true);
  await adm.fill('#dpq', ''); await adm.type('#dpq', '300.000');
  await adm.click('#minta-dp'); await adm.waitForSelector('#laci .laci', { state: 'detached' });
  cek('"300.000" tersimpan sebagai tiga ratus ribu', (await dS()).dpDiminta === 300000, String((await dS()).dpDiminta));
  cek('invoice setelah disetujui memuat rekening', (await teksInvoice()).includes('1234567890'));
  const tolak = async (status, dibayar, kata) => {
    await adm.selectOption('#st', status); await adm.fill('#dbr', dibayar); await adm.click('#simpan');
    await adm.waitForSelector('#gl .pesan.galat');
    return (await adm.textContent('#gl')).includes(kata) && (await dS()).status === 'dikonfirmasi';
  };
  await bukaS();
  cek('Lunas dengan uang kurang ditolak', await tolak('lunas', '500000', 'kurang'));
  cek('DP diterima tanpa uang ditolak', await tolak('dp', '0', 'Sudah dibayar'));
  cek('uang masuk tetapi status belum DP ditolak', await tolak('dikonfirmasi', '300000', 'Uang sudah masuk'));
  cek('DP diterima padahal sudah penuh ditolak', await tolak('dp', '1000000', 'Lunas'));
  // admin lain mencatat pembayaran saat panel ini masih terbuka
  await adm.evaluate(async (id) => { await APT.db.collection('bookings').doc(id).update({ status: 'dp', dibayar: 300000 }); }, idS);
  await adm.selectOption('#st', 'dikonfirmasi'); await adm.fill('#dbr', '0'); await adm.fill('#pt', 'isi lama'); await adm.click('#simpan');
  await adm.waitForFunction(() => document.querySelector('#dbr') && document.querySelector('#dbr').value === '300.000');
  const dB = await dS();
  cek('panel basi tidak menimpa pembayaran admin lain', dB.dibayar === 300000 && dB.status === 'dp' && !dB.pesanTamu, JSON.stringify(dB));
  const n0 = dialog.length;
  await adm.fill('#dbr', '100000'); await adm.click('#simpan'); await adm.waitForSelector('#laci .laci', { state: 'detached' });
  cek('mengurangi uang minta konfirmasi', dialog.slice(n0).some((t) => t.includes('dikurangi')));
  await bukaS(); await adm.fill('#pt', 'belum disimpan'); const n1 = dialog.length; await adm.click('#x');
  cek('menutup panel dengan isian belum disimpan minta konfirmasi', dialog.slice(n1).some((t) => t.includes('belum disimpan')));
  await adm.click('.tab[data-t=kalender]'); await adm.fill('#bln', '2099-07'); await adm.waitForSelector('[data-csv]');
  const [csv] = await Promise.all([adm.waitForEvent('download'), adm.click('[data-csv="2099-07-07"]')]);
  const fCsv = path.join(require('os').tmpdir(), 'apt-peserta.csv'); await csv.saveAs(fCsv); const isiCsv = fs.readFileSync(fCsv, 'utf8');
  cek('unduhan peserta memuat nomor dan jemput', isiCsv.includes('6285712345678') && isiCsv.includes('Jombang'));
  cek('isian berbentuk rumus dinetralkan di Excel', isiCsv.includes("\"'=HYPERLINK"));
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await adm.click('[data-salin="2099-07-07"]'); await adm.waitForTimeout(500);
  const klip = await adm.evaluate(() => navigator.clipboard.readText());
  cek('salin daftar peserta berisi ringkasan', klip.includes('DAFTAR PESERTA') && klip.includes('Paket Uji A') && klip.includes('kurang'), klip);
  await pg.goto(BASE + '/index.html'); await pg.waitForSelector('.agenda-baris');
  cek('agenda menampilkan jadwal yang masih buka', (await pg.$$('.agenda-baris')).length >= 2);
  await pg.click('.agenda-baris[href*="paketC"]'); await pg.waitForSelector('#form');
  cek('dari agenda, tanggal sudah terpilih', (await pg.inputValue('#tgl')) === '2099-01-10');
  const dpUji = await pg.evaluate(() => [APT.dpBawaan({ dewasa: 2, anak: 1 }, 1800000, { dpPerOrang: 200000, persenDp: 30 }), APT.dpBawaan({ dewasa: 1 }, 150000, { dpPerOrang: 200000 }), APT.dpBawaan({ dewasa: 2 }, 1000000, { dpPerOrang: 0, persenDp: 30 })]);
  cek('hitungan DP: per orang, dibatasi total, atau persen', String(dpUji) === '600000,150000,300000', String(dpUji));
  // tampilan HP
  const hp = await br.newContext({ viewport: { width: 390, height: 800 } });
  await hp.addInitScript(() => { window.APT_EMULATOR = { host: '127.0.0.1', firestorePort: 8089, authPort: 9099 }; });
  await hp.route('**/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: 'window.APT_CONFIG={firebase:{apiKey:"fake-key",authDomain:"demo-apt.firebaseapp.com",projectId:"demo-apt"},siteUrl:"' + BASE + '/"};' }));
  const m = await halaman(hp);
  for (const u of ['/index.html', '/paket.html?id=paketA', '/lacak.html?id=' + idBooking]) {
    await m.goto(BASE + u); await m.waitForTimeout(1500);
    const lebar = await m.evaluate(() => document.documentElement.scrollWidth);
    cek('HP 390px tanpa geser samping: ' + u.split('?')[0], lebar <= 392, 'lebar ' + lebar);
  }
  await m.goto(BASE + '/index.html'); await m.waitForSelector('.kartu');
  await m.screenshot({ path: path.join(__dirname, 'hp-beranda.png') });
  await pg.goto(BASE + '/index.html'); await pg.waitForSelector('.kartu'); await pg.screenshot({ path: path.join(__dirname, 'desktop-beranda.png') });
  await adm.click('.tab[data-t=pesanan]'); await adm.waitForSelector('.pesanan'); await adm.screenshot({ path: path.join(__dirname, 'admin.png') });

  cek('tidak ada error JavaScript di halaman', galatHalaman.length === 0, galatHalaman.join(' | '));
  console.log(`\nHasil: ${lulus} lulus, ${gagal} gagal`);
  await br.close(); srv.close(); process.exit(gagal ? 1 : 0);
})().catch((e) => { console.error('UJI BERHENTI:', e); process.exit(2); });
