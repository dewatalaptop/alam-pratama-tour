// Isi tab "Panduan" di dasbor admin. Gambar di img/panduan/ dibuat dengan tests/potret-panduan.cjs
// (data tamu di gambar itu karangan). Kalau tampilan atau alur berubah, perbarui teks ini dan potret ulang.
(function () {
  const gbr = (nama, ket) => '<figure class="pd-gbr"><img loading="lazy" src="img/panduan/' + nama + '.jpg" alt="' + ket + '"><figcaption>' + ket + '</figcaption></figure>';
  const buka = (tab, teks) => '<button class="tombol kecil garis" data-ke="' + tab + '">' + teks + ' →</button>';
  const bab = (id, judul, isi, terbuka) => '<details class="kotak pd-bab" id="pd-' + id + '"' + (terbuka ? ' open' : '') + '><summary>' + judul + '</summary><div class="pd-isi">' + isi + '</div></details>';

  const BAB = [
    ['alur', 'Alur singkat dari awal sampai selesai',
      '<ol class="pd-alur">' +
      '<li><b>Tamu</b> mendaftar di situs. Rekening <b>belum</b> ditampilkan.</li>' +
      '<li><b>Admin</b> membuka pesanan dan mengecek sisa kursi.</li>' +
      '<li><b>Admin</b> menekan <em>Kursi ada, minta DP</em>. WhatsApp terbuka berisi nominal DP dan rekening, tinggal kirim.</li>' +
      '<li><b>Tamu</b> transfer dan mengirim bukti.</li>' +
      '<li><b>Admin</b> cek mutasi bank, isi <em>Sudah dibayar</em>, pilih <em>DP diterima</em>, <em>Simpan</em>, lalu kabari.</li>' +
      '<li>Paling lambat H-7: tamu melunasi, admin ubah status ke <em>Lunas</em>.</li>' +
      '<li>Sepulang trip: ubah status ke <em>Selesai</em>.</li></ol>' +
      '<div class="pesan info">Situs <b>tidak</b> mengecek rekening. Sisa kursi hanya dihitung bila kuota diisi di Paket Tour, dan pendaftar lewat chat tidak ikut terhitung.</div>'],

    ['harian', 'Rutinitas harian (5 menit)',
      '<ul class="daftar-cek">' +
      '<li>Buka tab Pesanan. Angka di samping nama tab adalah pesanan baru yang belum diproses.</li>' +
      '<li>Pesanan baru: cek kursi, lalu minta DP.</li>' +
      '<li>Cocokkan bukti transfer di WhatsApp dengan mutasi BCA.</li>' +
      '<li>Lihat filter <em>Menunggu DP</em> dan ingatkan tamu yang belum transfer.</li>' +
      '<li>Buka tab Kalender untuk melihat siapa yang berangkat minggu ini dan siapa yang belum lunas.</li></ul>' +
      buka('pesanan', 'Buka Pesanan')],

    ['masuk', '1. Masuk dan keluar',
      '<p>Buka alamat situs ditambah <code>/admin.html</code>, lalu isi email dan kata sandi admin.</p>' + gbr('masuk', 'Halaman masuk admin') +
      '<p>Setelah selesai di komputer atau HP bersama, tekan <b>Keluar</b> di kanan atas. Kalau lupa kata sandi, hubungi pembuat aplikasi.</p>'],

    ['ringkas', '2. Membaca layar Pesanan',
      '<p>Empat kotak di atas adalah ringkasan. Di bawahnya ada filter status, kolom cari, dan daftar pesanan.</p>' + gbr('ringkasan', 'Ringkasan, filter, dan daftar pesanan') +
      '<ul class="daftar-cek"><li><b>Pesanan baru</b>: belum diproses.</li><li><b>Menunggu DP</b>: sudah dikonfirmasi, DP belum dicatat.</li>' +
      '<li><b>Berangkat 7 hari ke depan</b>: jumlah pesanan (bukan jumlah orang) yang sudah diproses.</li><li><b>Belum dibayar</b>: total sisa tagihan pesanan yang sudah diproses.</li></ul>' +
      '<p>Di daftar, <b>2D 1A</b> artinya 2 dewasa dan 1 anak. Ketuk satu pesanan untuk membukanya.</p>'],

    ['proses', '3. Memproses pesanan',
      '<p>Panel di kanan menampilkan data tamu.</p>' + gbr('detail', 'Data tamu di panel pesanan') +
      '<p><b>Langkah pertama: cek kursi, lalu minta DP.</b> Nominal DP terisi otomatis dan boleh diubah. Kalau penuh, tekan <em>Kursi penuh</em>.</p>' + gbr('mintadp', 'Cek kursi lalu minta DP') +
      '<p><b>Langkah kedua, setelah bukti transfer masuk:</b></p>' + gbr('proses', 'Status, pembayaran, pesan, dan catatan') +
      '<ul class="daftar-cek"><li><b>Status</b>: tahap pesanan saat ini.</li>' +
      '<li><b>Total final</b>: isi hanya bila harga berbeda dari perkiraan, misalnya ada diskon atau tambahan.</li>' +
      '<li><b>DP diminta</b>: kosongkan untuk memakai DP standar per orang.</li>' +
      '<li><b>Sudah dibayar</b>: jumlah <em>semua</em> uang yang sudah masuk, bukan hanya transfer terakhir.</li>' +
      '<li><b>Pesan untuk tamu</b>: terlihat oleh tamu, misalnya jam dan titik kumpul.</li>' +
      '<li><b>Catatan internal</b>: hanya admin yang bisa membaca.</li></ul>' +
      '<div class="pesan info">Perubahan baru tersimpan setelah tombol <b>Simpan</b> ditekan.</div>'],

    ['wa', '4. Memberi kabar lewat WhatsApp',
      gbr('tombol', 'Tombol Simpan, WhatsApp tamu, dan Lihat sebagai tamu') +
      '<ol class="pd-alur"><li>Pilih status dan isi angkanya.</li><li>Tekan <b>Simpan</b>, lalu buka lagi pesanan itu.</li><li>Tekan <b>WhatsApp tamu</b>. Pesan sudah terisi sesuai status.</li><li>Periksa isinya, lalu kirim dari WhatsApp. Pesan tidak terkirim otomatis.</li></ol>' +
      '<p><b>Lihat sebagai tamu</b> membuka halaman yang dilihat tamu.</p>'],

    ['status', '5. Arti setiap status',
      '<div class="tabel-bungkus"><table class="tabel"><thead><tr><th>Status</th><th>Kapan dipakai</th></tr></thead><tbody>' +
      [['baru', 'Menunggu konfirmasi', 'Otomatis saat tamu mengirim form.'], ['dikonfirmasi', 'Dikonfirmasi', 'Kursi tersedia, permintaan DP sudah dikirim, uang belum masuk.'], ['dp', 'DP diterima', 'DP sudah masuk di rekening.'],
        ['lunas', 'Lunas', 'Semua pembayaran sudah masuk.'], ['selesai', 'Selesai', 'Trip sudah dijalankan.'], ['ditolak', 'Tidak dapat diproses', 'Kuota penuh atau trip tidak jalan. Bila tamu sudah transfer, atur pengembaliannya.'], ['dibatalkan', 'Dibatalkan', 'Tamu batal. Sesuai ketentuan, DP hangus atau tamu mencari pengganti.']]
        .map((r) => '<tr><td><span class="lencana ' + r[0] + '">' + r[1] + '</span></td><td>' + r[2] + '</td></tr>').join('') + '</tbody></table></div>'],

    ['kalender', '6. Kalender keberangkatan',
      '<p>Pilih bulan. Pesanan dikelompokkan per tanggal beserta jumlah peserta. Gunakan untuk mengecek kuota sebelum menerima pesanan.</p>' + gbr('kalender', 'Kalender keberangkatan') +
      '<div class="pesan info">Jumlah peserta di sini termasuk pesanan baru yang belum membayar. Lihat label di tiap nama. Pendaftar yang tidak lewat situs tidak ikut terhitung.</div>' + buka('kalender', 'Buka Kalender')],

    ['paket', '7. Mengelola paket dan jadwal',
      gbr('paket', 'Daftar paket') +
      '<ul class="daftar-cek"><li>Tombol <b>Tayang / Disembunyikan</b> mengatur apakah paket terlihat di situs.</li><li><b>Ubah</b> membuka isi paket. <b>+ Paket baru</b> membuat paket.</li></ul>' +
      gbr('formpaket', 'Form paket') +
      '<ul class="daftar-cek"><li><b>Jadwal berangkat</b> ditulis tahun-bulan-tanggal, contoh <code>2027-01-09</code>. Beberapa tanggal dipisah koma.</li>' +
      '<li><b>Foto sampul</b> berupa alamat gambar yang diawali <code>https://</code>. Kalau kosong, dipakai gambar bawaan sesuai nama destinasi (foto Bromo, Bali, Ijen, dan lainnya).</li>' +
      '<li><b>Itinerary</b>: satu hari per baris, contoh <code>Hari pertama | Penjemputan dan perjalanan</code>.</li>' +
      '<li><b>Maks. peserta per pesanan</b> membatasi satu pendaftaran.</li><li><b>Kuota kursi per keberangkatan</b> dipakai untuk menghitung sisa kursi saat meminta DP.</li></ul>' +
      '<div class="pesan galat">Jangan mengosongkan jadwal pada paket open trip yang tayang. Kalau kosong, tamu bebas memilih tanggal apa saja. Bila semua tanggal sudah lewat, form pemesanan tertutup sampai tanggal baru diisi.</div>' +
      '<p><b>Setiap ganti bulan:</b> buka tiap paket, ganti jadwal dan harga sesuai brosur baru, lalu sembunyikan paket yang tidak jalan.</p>' + buka('paket', 'Buka Paket Tour')],

    ['atur', '8. Pengaturan',
      '<p>Nomor WhatsApp, rekening, besar DP, dan syarat diambil dari sini. Cek ulang nomor rekening setiap kali mengubahnya.</p>' + gbr('pengaturan', 'Pengaturan usaha dan pembayaran') +
      '<p><b>DP per orang</b> dipakai bila diisi. Isi 0 untuk memakai DP persen. Tulisan DP di situs ikut berubah otomatis.</p>' + buka('pengaturan', 'Buka Pengaturan')],

    ['riwayat', '9. Riwayat perubahan',
      '<p>Mencatat siapa mengubah apa dan kapan. Berguna bila ada selisih pembayaran.</p>' + gbr('riwayat', 'Riwayat perubahan') + buka('riwayat', 'Buka Riwayat')],

    ['tamu', '10. Yang dilihat tamu',
      '<p>Pahami ini supaya mudah memandu tamu lewat WhatsApp.</p>' + gbr('tamu-kartu', 'Tamu memilih paket') + gbr('tamu-form', 'Tamu mendaftar dalam tiga langkah') + gbr('tamu-bayar', 'Setelah admin meminta DP: rekening tampil') + gbr('tamu-tiket', 'E-tiket tamu, bisa diunduh sebagai invoice') +
      '<p>Tamu tidak perlu akun. Setiap pesanan punya tautan sendiri. Kalau tamu kehilangan tautannya, buka pesanannya, tekan <b>Lihat sebagai tamu</b>, lalu kirim alamat halaman itu.</p>'],

    ['soal', 'Bila ada kendala',
      '<p><b>Tamu minta pindah tanggal (maksimal H-7).</b> Tanggal pesanan tidak bisa diubah. Minta tamu mengisi form baru, catat uangnya di pesanan baru, lalu ubah pesanan lama ke <em>Dibatalkan</em> dan tulis alasannya di catatan internal. Kosongkan <em>Sudah dibayar</em> di pesanan lama supaya tidak terhitung dua kali.</p>' +
      '<p><b>Kuota sudah penuh.</b> Hapus tanggal itu dari jadwal paket. Kalau itu satu-satunya tanggal, sembunyikan paketnya.</p>' +
      '<p><b>Tamu daftar lewat chat.</b> Bantu isi form di situs memakai nama dan nomor mereka, supaya ikut tercatat.</p>' +
      '<p><b>Pesanan percobaan atau iseng.</b> Pesanan tidak bisa dihapus. Ubah statusnya ke <em>Tidak dapat diproses</em>.</p>' +
      '<p><b>Halaman terlihat lama atau aneh.</b> Di komputer tekan Ctrl+F5. Di HP tutup tab lalu buka lagi.</p>']
  ];

  window.APT_PANDUAN = () => '<div class="pd"><div class="kotak"><h2>Panduan admin</h2><p>Ketuk judul untuk membuka. Mulai dari <b>Alur singkat</b>.</p>' +
    '<div class="chip-baris pd-daftar">' + BAB.map((b) => '<button class="chip" data-bab="' + b[0] + '">' + b[1] + '</button>').join('') + '</div></div>' +
    BAB.map((b, i) => bab(b[0], b[1], b[2], i === 0)).join('') + '</div>';
})();
