// Memotret cuplikan layar untuk tab Panduan (img/panduan/*.jpg) dari emulator, dengan data tamu karangan.
// Jalankan: firebase emulators:exec --only auth,firestore --project demo-apt "node tests/potret-panduan.cjs"
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('C:/Users/DELL/Projects/zamrud-play/node_modules/playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'img/panduan'), PROJ = 'demo-apt';
const FS = 'http://127.0.0.1:8089', AU = 'http://127.0.0.1:9099';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end('x'); return; }
  r.writeHead(200, { 'content-type': (MIME[path.extname(f)] || 'text/plain') + '; charset=utf-8' }); r.end(fs.readFileSync(f));
});
const val = (v) => v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { integerValue: String(v) } : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
async function seed(col, id, data) {
  const r = await fetch(`${FS}/v1/projects/${PROJ}/databases/(default)/documents/${col}?documentId=${id}`, { method: 'POST', headers: { Authorization: 'Bearer owner', 'content-type': 'application/json' }, body: JSON.stringify({ fields: val(data).mapValue.fields }) });
  if (!r.ok) throw new Error('seed ' + col + ' ' + (await r.text()));
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await fetch(`${FS}/emulator/v1/projects/${PROJ}/databases/(default)/documents`, { method: 'DELETE' });
  await fetch(`${AU}/emulator/v1/projects/${PROJ}/accounts`, { method: 'DELETE' });
  await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
  const u = await (await fetch(`${AU}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'admin@contoh.test', password: 'RahasiaUji123', returnSecureToken: true }) })).json();
  await seed('admins', u.localId, { aktif: true });
  await seed('settings', 'umum', { namaUsaha: 'Alam Pratama Tour', wa: '081234345606', bank: 'BCA', rekening: '1135838383', atasNama: 'CV ALAM PRATAMA', persenDp: 30, dpPerOrang: 200000, syarat: 'Pendaftaran wajib DP.\nPelunasan H-7 keberangkatan.' });
  const iso = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), T1 = iso(5), T2 = iso(6);
  const dasar = { durasi: '2 Hari', maxPeserta: 30, hariMinimal: 1, aktif: true, itinerary: [], fasilitas: [], tidakTermasuk: [] };
  const paket = [['bromo', 'Open Trip Bromo', 'alam', 'Bromo, Jawa Timur', 375000, T1], ['ijen', 'Kawah Ijen + Kawah Wurung', 'alam', 'Banyuwangi', 350000, T1], ['menjangan', 'Pulau Menjangan + Pulau Tabuhan', 'pantai', 'Banyuwangi', 550000, T2]];
  let i = 0;
  for (const [id, nama, kategori, lokasi, harga, tgl] of paket) await seed('tour_packages', id, Object.assign({}, dasar, { nama, kategori, lokasi, harga, hargaAnak: harga, urutan: ++i, ringkas: 'Open trip ' + nama.replace('Open Trip ', '') + '.', jadwal: [tgl], kuota: 20 }));
  const pesan = [['contohbaru00001', 'Budi (contoh)', 'bromo', 'Open Trip Bromo', 375000, T1, 2, 'baru', 0], ['contohdp0000002', 'Sari (contoh)', 'ijen', 'Kawah Ijen + Kawah Wurung', 350000, T1, 3, 'dp', 600000], ['contohsetuju004', 'Dewi (contoh)', 'bromo', 'Open Trip Bromo', 375000, T1, 2, 'dikonfirmasi', 0], ['contohlunas0003', 'Rina (contoh)', 'menjangan', 'Pulau Menjangan + Pulau Tabuhan', 550000, T2, 1, 'lunas', 550000]];
  i = 0;
  for (const [id, nama, paketId, paketNama, harga, tanggal, dewasa, status, dibayar] of pesan) await seed('bookings', id, { paketId, paketNama, hargaDewasa: harga, hargaAnak: harga, tanggal, dewasa, anak: 0, nama, wa: '081200000000', jemput: 'Jombang', estimasiTotal: harga * dewasa, status, dibayar, createdAt: new Date(Date.now() - ++i * 36e5) });
  await seed('audit_log', 'a1', { at: new Date(Date.now() - 72e5), oleh: 'admin@contoh.test', aksi: 'pesanan', nama: 'Sari (contoh)', dari: 'baru', ke: 'dp', dibayar: 600000 });

  const br = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  const ctx = await br.newContext({ viewport: { width: 820, height: 1400 } });
  await ctx.addInitScript(() => { window.APT_EMULATOR = { host: '127.0.0.1', firestorePort: 8089, authPort: 9099 }; });
  await ctx.route('**/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: 'window.APT_CONFIG={firebase:{apiKey:"fake-key",authDomain:"demo-apt.firebaseapp.com",projectId:"demo-apt"},siteUrl:"https://dewatalaptop.github.io/alam-pratama-tour/"};' }));
  const p = await ctx.newPage();
  p.on('dialog', (d) => d.accept());
  const potret = async (nama, sel) => { await p.waitForTimeout(400); await p.locator(sel).first().screenshot({ path: path.join(OUT, nama + '.jpg'), type: 'jpeg', quality: 82, animations: 'disabled' }); console.log('ok', nama); };
  // potong gabungan: dari atas elemen pertama sampai bawah elemen kedua
  const potong = async (nama, a, b, maks) => { await p.waitForTimeout(400); const x = await p.locator(a).first().boundingBox(), y = await p.locator(b).last().boundingBox(); await p.screenshot({ path: path.join(OUT, nama + '.jpg'), type: 'jpeg', quality: 82, clip: { x: x.x, y: x.y, width: x.width, height: Math.min(maks || 9999, y.y + y.height - x.y) } }); console.log('ok', nama); };
  const emulatorBanner = () => p.addStyleTag({ content: '.firebase-emulator-warning, .toast { display: none !important; }' });
  const tab = async (t) => { await p.click('.tab[data-t=' + t + ']'); await p.waitForTimeout(800); };

  await p.goto(BASE + '/admin.html'); await p.waitForSelector('#fl'); await emulatorBanner();
  await potret('masuk', '.login-kotak');
  await p.fill('#em', 'admin@contoh.test'); await p.fill('#pw', 'RahasiaUji123'); await p.click('#masuk');
  await p.waitForSelector('.tab'); await tab('pesanan'); await p.waitForSelector('.pesanan');
  await potong('ringkasan', '#tabs', '.daftar-pesanan');
  await p.click('.pesanan[data-id=contohbaru00001]'); await p.waitForSelector('#st'); await p.waitForTimeout(500);
  await potret('detail', '.laci .kotak >> nth=0');
  await potret('mintadp', '#slot');
  await p.click('#ubah summary'); await p.fill('#u_dws', '3'); await potret('ubah', '#ubah'); await p.fill('#u_dws', '2'); await p.click('#ubah summary');
  await p.selectOption('#st', 'dp'); await p.fill('#dbr', '400000'); await p.fill('#pt', 'Kumpul pukul 21.00 di Alun-alun Jombang.'); await p.fill('#ci', 'Bukti transfer sudah dicek.');
  await potret('proses', '.laci .kotak >> nth=2');
  await potret('tombol', '.aksi-status');
  await p.click('#x');
  await tab('kalender'); await p.fill('#bln', T1.slice(0, 7)); await p.waitForSelector('.kal-tanggal'); await potong('kalender', '.alat', '.kal-tanggal');
  await tab('paket'); await potret('paket', '.tabel-bungkus');
  await p.click('[data-edit=bromo]'); await p.waitForSelector('#fp'); await potret('formpaket', '#fp'); await p.click('#x');
  await tab('pengaturan'); await potret('pengaturan', '#fset');
  await tab('riwayat'); await p.waitForSelector('.tabel tbody tr'); await potret('riwayat', '.tabel-bungkus');

  await p.setViewportSize({ width: 420, height: 1400 });
  await p.goto(BASE + '/index.html'); await p.waitForSelector('.kartu'); await emulatorBanner(); await potret('tamu-kartu', '.kartu');
  await p.goto(BASE + '/paket.html?id=bromo'); await p.waitForSelector('#form'); await emulatorBanner(); await potret('tamu-form', '#pesan');
  await p.goto(BASE + '/lacak.html?id=contohbaru00001'); await p.waitForSelector('.tiket'); await emulatorBanner(); await potret('tamu-tunggu', '.tiket');
  await p.goto(BASE + '/lacak.html?id=contohsetuju004'); await p.waitForSelector('.lencana'); await emulatorBanner();
  await potret('tamu-bayar', '.kotak:has(h2:text-is("Transfer DP"))');
  await potret('tamu-tiket', '.tiket');
  await br.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
