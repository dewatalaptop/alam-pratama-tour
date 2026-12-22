# Alam Pratama Tour

Web app pemesanan paket tour: katalog paket, form pemesanan, pelacak status, dan dasbor admin.
Statis (GitHub Pages) + Firebase (Firestore + Auth), tanpa fungsi server. Pola mengikuti ekosistem reservasi Dolan Sawah.

## Halaman
| File | Untuk |
|---|---|
| `index.html` | Beranda + katalog paket |
| `paket.html?id=` | Detail paket + form pemesanan |
| `lacak.html?id=` | Pelacak status (tautan unik per pesanan) |
| `admin.html` | Dasbor admin: Pesanan, Kalender, Paket Tour, Pengaturan, Riwayat |
| `firestore.rules` | Aturan keamanan database (WAJIB diterbitkan) |
| `tests/uji.cjs` | Uji menyeluruh di emulator (56 pemeriksaan) |

## Alur
Tamu pilih paket -> kirim permintaan (`bookings`, status `baru`) -> admin konfirmasi di dasbor -> tamu pantau di `lacak.html`.
Status: `baru` -> `dikonfirmasi` -> `dp` -> `lunas` -> `selesai` (atau `ditolak` / `dibatalkan`).

## Keamanan (ringkas)
- Tamu hanya bisa MEMBUAT pesanan berstatus `baru`; harga, nama paket, dan total dicocokkan dengan paket di database, jadi tidak bisa dikarang.
- Daftar pesanan dan catatan internal hanya admin. Admin = UID terdaftar di koleksi `admins` (bukan sekadar punya akun).
- Pesanan dibuka lewat ID acak di tautan; siapa pun yang memegang tautan bisa melihatnya.
- Tanpa fungsi server, tidak ada pembatasan jumlah kiriman selain jebakan bot dan jeda 20 detik di browser. Bila spam jadi masalah, tambahkan fungsi `submitBooking` seperti di Dolan Sawah.

## Pemasangan
1. Buat project Firebase, aktifkan Firestore dan Authentication (Email/Password). Salin konfigurasi web app ke `config.js`.
2. Terbitkan `firestore.rules`.
3. Buat akun admin di Authentication, lalu buat dokumen `admins/{UID}` (isi bebas, mis. `{aktif:true}`).
4. Aktifkan GitHub Pages (branch `main`, root).
5. Masuk ke `admin.html`, isi Pengaturan (WhatsApp, rekening), lalu buat paket atau pakai "Isi paket contoh".

## Uji
```
firebase emulators:start --only auth,firestore --project demo-apt
node tests/uji.cjs
```
