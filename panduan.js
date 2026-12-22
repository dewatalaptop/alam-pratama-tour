// Isi tab "Panduan" di dasbor admin. Gambar di img/panduan/ dibuat dengan tests/potret-panduan.cjs
// (data tamu di gambar itu karangan). Kalau tampilan atau alur berubah, perbarui teks ini dan potret ulang.
(function () {
  const gbr = (nama, ket) => '<figure class="pd-gbr"><img loading="lazy" src="img/panduan/' + nama + '.jpg" alt="' + ket + '"><figcaption>' + ket + '</figcaption></figure>';
  const buka = (tab, teks) => '<button class="tombol kecil garis" data-ke="' + tab + '">' + teks + ' →</button>';
  const ke = (bab, teks) => '<button class="pd-taut" data-bab="' + bab + '">' + teks + '</button>';
  const bab = (id, judul, isi, terbuka) => '<details class="kotak pd-bab" id="pd-' + id + '"' + (terbuka ? ' open' : '') + '><summary>' + judul + '</summary><div class="pd-isi">' + isi + '</div></details>';
  const p = (t) => '<p>' + t + '</p>';
  const h = (t) => '<h3>' + t + '</h3>';
  const urut = (a) => '<ol class="pd-alur">' + a.map((x) => '<li>' + x + '</li>').join('') + '</ol>';
  const cek = (a) => '<ul class="daftar-cek">' + a.map((x) => '<li>' + x + '</li>').join('') + '</ul>';
  const tabel = (kepala, baris) => '<div class="tabel-bungkus"><table class="tabel"><thead><tr>' + kepala.map((k) => '<th>' + k + '</th>').join('') + '</tr></thead><tbody>' +
    baris.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const info = (t) => '<div class="pesan info">' + t + '</div>';
  const awas = (t) => '<div class="pesan galat">' + t + '</div>';
  const pesanContoh = (judul, t) => '<div class="pd-pesan"><small>' + judul + '</small>' + t + '</div>';
  const lencana = (k, t) => '<span class="lencana ' + k + '">' + t + '</span>';
  const tanya = (q, j) => '<div class="pd-tanya"><h3>' + q + '</h3>' + j + '</div>';

  const BAB = [
    ['alur', 'Mulai di sini: alur dari daftar sampai berangkat',
      p('Situs ini menerima pendaftaran. <b>Keputusan dan uang tetap di tangan Anda.</b> Tamu tidak diberi rekening sebelum Anda memastikan kursinya ada.') +
      tabel(['Siapa', 'Yang dilakukan', 'Status'], [
        ['1. Tamu', 'Mengisi form pendaftaran. Rekening belum tampil.', lencana('baru', 'Baru')],
        ['2. Anda', 'Cek kursi, tekan <em>Kursi ada, minta DP</em>, lalu kirim WhatsApp.', lencana('dikonfirmasi', 'Dikonfirmasi')],
        ['3. Tamu', 'Transfer DP dan mengirim bukti.', lencana('dikonfirmasi', 'Dikonfirmasi')],
        ['4. Anda', 'Cek mutasi, isi <em>Sudah dibayar</em>, pilih <em>DP diterima</em>, <em>Simpan</em>.', lencana('dp', 'DP masuk')],
        ['5. Tamu', 'Melunasi sebelum batas di syarat.', lencana('dp', 'DP masuk')],
        ['6. Anda', 'Isi <em>Sudah dibayar</em> sebesar total, pilih <em>Lunas</em>, <em>Simpan</em>.', lencana('lunas', 'Lunas')],
        ['7. Anda', 'Sepulang trip, pilih <em>Selesai</em>.', lencana('selesai', 'Selesai')]]) +
      h('Tiga hal yang wajib diingat') +
      cek(['Situs <b>tidak</b> mengecek rekening. Uang dianggap masuk hanya setelah Anda melihatnya di mutasi.',
        'WhatsApp <b>tidak terkirim otomatis</b>. Pesannya sudah terisi, Anda yang menekan kirim.',
        'Perubahan di panel pesanan hilang kalau belum menekan <b>Simpan</b>.'])],

    ['harian', 'Rutinitas harian (sekitar 5 menit)',
      h('Pagi') +
      urut(['Buka tab <b>Pesanan</b>. Angka merah kecil di nama tab adalah pesanan baru.', 'Proses semua pesanan baru: cek kursi, lalu minta DP.', 'Buka filter <b>Menunggu DP</b>. Ingatkan tamu yang belum transfer.']) +
      h('Setiap ada bukti transfer') +
      urut(['Cocokkan bukti dengan <b>mutasi bank</b>, bukan hanya gambar kiriman tamu.', 'Catat di pesanan tamu, <b>Simpan</b>, lalu kabari.']) +
      h('Seminggu sekali') +
      cek(['Buka <b>Kalender</b>. Siapa yang berangkat minggu depan dan belum lunas?', 'Buka filter <b>Lunas</b> dan tandai <em>Selesai</em> untuk trip yang sudah pulang.', 'Cek jadwal tiap paket, jangan sampai habis tanpa tanggal baru.']) +
      buka('pesanan', 'Buka Pesanan')],

    ['masuk', 'Masuk dan keluar',
      p('Buka alamat situs ditambah <code>/admin.html</code>, lalu isi email dan kata sandi admin. Bisa dari HP maupun komputer.') + gbr('masuk', 'Halaman masuk admin') +
      cek(['Di HP, pilih menu browser lalu <b>Tambahkan ke layar utama</b> supaya dasbor bisa dibuka seperti aplikasi.',
        'Di HP atau komputer pinjaman, tekan <b>Keluar</b> di kanan atas setelah selesai.',
        'Jangan menulis kata sandi di chat. Untuk mengganti atau memulihkannya, hubungi pembuat aplikasi.'])],

    ['ringkas', 'Membaca layar Pesanan',
      gbr('ringkasan', 'Ringkasan, filter, dan daftar pesanan') +
      tabel(['Kotak ringkasan', 'Artinya'], [
        ['Pesanan baru', 'Belum Anda proses.'], ['Menunggu DP', 'Permintaan DP sudah dibuat, uang belum dicatat.'],
        ['Berangkat 7 hari ke depan', 'Jumlah <b>pesanan</b> (bukan orang) yang sudah diproses.'], ['Belum dibayar', 'Total sisa tagihan pesanan yang sudah diproses.']]) +
      h('Filter di bawah ringkasan') +
      tabel(['Filter', 'Isinya'], [
        ['Aktif', 'Baru, Dikonfirmasi, DP masuk, dan Lunas. Ini tampilan awal.'], ['Baru', 'Perlu segera ditangani.'], ['Menunggu DP', 'Perlu diingatkan.'],
        ['DP masuk', 'Perlu ditagih pelunasannya.'], ['Lunas', 'Siap berangkat.'], ['Selesai', 'Sudah berangkat dan pulang.'], ['Ditolak/Batal', 'Tidak jadi.'], ['Semua', 'Seluruh pesanan.']]) +
      h('Mencari pesanan') +
      p('Kolom cari mencocokkan nama, nomor WhatsApp, atau paket.') +
      awas('Pencarian hanya di filter yang sedang dipilih. Untuk mencari di semua pesanan, pilih <b>Semua</b> dulu.') +
      p('Di daftar, <b>2D 1A</b> artinya 2 dewasa dan 1 anak. Ketuk satu pesanan untuk membukanya. Panel ditutup dengan ✕ atau mengetuk area gelap di luarnya.')],

    ['minta', 'Langkah 1: cek kursi lalu minta DP',
      p('Buka pesanan berstatus <b>Baru</b>. Bagian atas berisi data tamu.') + gbr('detail', 'Data tamu di panel pesanan') +
      p('Di bawahnya ada kotak <b>Cek kursi, lalu minta DP</b>.') + gbr('mintadp', 'Kotak cek kursi') +
      tabel(['Baris', 'Artinya'], [
        ['Sudah disetujui di tanggal ini', 'Orang lain di paket dan tanggal yang sama berstatus Dikonfirmasi, DP masuk, atau Lunas.'],
        ['Pendaftar lain belum diproses', 'Pesanan Baru lain di tanggal yang sama. Dahulukan yang mendaftar lebih awal.'],
        ['Permintaan ini', 'Jumlah orang di pesanan yang sedang dibuka.'],
        ['Kuota kursi', 'Muncul bila kuota diisi di Paket Tour. Bila belum, hitung manual.']]) +
      urut(['Pastikan kursi ada, termasuk peserta yang mendaftar di luar situs.', 'Periksa <b>DP yang diminta</b>. Sudah terisi otomatis dan boleh diubah.',
        'Tekan <b>✅ Kursi ada, minta DP</b>. Status langsung tersimpan sebagai Dikonfirmasi dan WhatsApp terbuka.', 'Di WhatsApp, baca sekali lagi lalu <b>kirim</b>.']) +
      pesanContoh('Contoh pesan yang terisi otomatis', 'Halo Dewi, kursi untuk Open Trip Bromo tanggal … (2 orang) TERSEDIA ✅<br>Total: Rp 750.000<br>Mohon transfer DP <b>Rp 400.000</b> agar tempat terkunci.<br>Transfer ke (bank, nomor, dan nama rekening dari Pengaturan)<br>Cantumkan nama pemesan di berita transfer, lalu kirim buktinya ke chat ini.<br>Tiket &amp; status: (tautan pesanan tamu)') +
      h('Kalau kursinya penuh') +
      p('Tekan <b>Kursi penuh</b>. Status menjadi <em>Tidak dapat diproses</em> dan WhatsApp terbuka berisi permohonan maaf serta tawaran tanggal lain.') +
      h('Kalau pesan WhatsApp belum terkirim atau DP ingin diubah') +
      p('Buka lagi pesanan itu, sesuaikan nominalnya di kotak yang sama, lalu tekan <b>Kirim ulang permintaan DP</b>.') +
      awas('Kalau harga berbeda (diskon atau biaya tambahan), isi <b>Total final</b> dan <b>Simpan dulu</b> sebelum meminta DP. Tombol minta DP memakai total yang sudah tersimpan. Lihat ' + ke('harga', 'Harga khusus') + '.') +
      info('Tombol tetap bisa ditekan walau melebihi kuota. Peringatan merah hanya mengingatkan, keputusannya tetap di Anda.')],

    ['bayar', 'Langkah 2: mencatat DP dan pelunasan',
      p('Setelah uang terlihat di mutasi, buka pesanan tamu dan turun ke kotak <b>Proses pesanan</b>.') + gbr('proses', 'Status, pembayaran, pesan, dan catatan') +
      tabel(['Isian', 'Cara mengisi'], [
        ['Status', 'Tahap pesanan saat ini.'], ['Total final', 'Isi hanya bila harga berbeda dari perkiraan.'], ['DP diminta', 'Kosong = DP standar.'],
        ['Sudah dibayar', '<b>Jumlah semua uang</b> yang sudah masuk, bukan hanya transfer terakhir.'], ['Pesan untuk tamu', 'Tampil di halaman tamu. Contoh: jam dan titik kumpul.'], ['Catatan internal', 'Hanya admin yang bisa membaca. Contoh: tanggal dan pengirim transfer.']]) +
      h('Contoh: total Rp 750.000 untuk 2 orang') +
      tabel(['Kejadian', 'Anda isi', 'Tamu melihat'], [
        ['Permintaan DP dikirim', 'Sudah dibayar <b>0</b><br>Dikonfirmasi', 'BELUM DIBAYAR'], ['Transfer DP Rp 400.000', 'Sudah dibayar <b>400000</b><br>DP diterima', 'DP DIBAYAR'],
        ['Transfer sisa Rp 350.000', 'Sudah dibayar <b>750000</b>, bukan 350000<br>Lunas', 'LUNAS']]) +
      urut(['Isi <b>Sudah dibayar</b>.', 'Pilih <b>Status</b> yang sesuai.', 'Tekan <b>Simpan</b>.', 'Buka lagi pesanan itu, tekan <b>WhatsApp tamu</b>, lalu kirim.']) +
      awas('Cap LUNAS di tiket dan invoice dihitung dari angka <b>Sudah dibayar</b>, bukan dari status. Status Lunas dengan angka yang belum penuh akan tampil salah di tamu.') +
      h('Sistem menolak isian yang tidak cocok') +
      cek(['Lunas padahal uang belum penuh.', 'DP diterima atau Lunas dengan Sudah dibayar kosong.', 'Uang sudah dicatat tetapi status masih Baru atau Dikonfirmasi.', 'Mengurangi angka uang, atau kelebihan bayar, akan ditanyakan dulu.']) +
      info('Kalau dua admin membuka pesanan yang sama, yang menyimpan belakangan diminta memeriksa ulang, supaya catatan uang tidak saling menimpa.') +
      info('Salah ketik? Ganti angkanya lalu Simpan lagi. Setiap penyimpanan tercatat di Riwayat.')],

    ['harga', 'Harga khusus: diskon atau biaya tambahan',
      urut(['Buka pesanan, isi <b>Total final</b> dengan harga keseluruhan yang disepakati, bukan besar diskonnya.', 'Tulis alasannya di <b>Catatan internal</b>.', 'Tekan <b>Simpan</b>.', 'Buka lagi, baru minta DP atau kirim WhatsApp.']) +
      p('Invoice tamu otomatis menampilkan baris <b>Potongan</b> atau <b>Tambahan</b>. Mengosongkan Total final mengembalikan harga ke perkiraan awal.')],

    ['ubah', 'Mengubah tanggal, peserta, atau nomor WhatsApp',
      p('Buka pesanannya, lalu ketuk <b>Ubah data pesanan</b>.') + gbr('ubah', 'Kotak ubah data pesanan') +
      urut(['Ganti tanggal, jumlah dewasa atau anak, atau nomor WhatsApp.', 'Baca keterangan biru. Di situ tertulis apa saja yang ikut berubah.', 'Tekan <b>Simpan perubahan data</b>.', 'Kabari tamu. Untuk pesanan Dikonfirmasi, tekan <b>Kirim ulang permintaan DP</b>. Untuk status lain, tekan <b>WhatsApp tamu</b>.']) +
      tabel(['Perubahan', 'Yang terjadi otomatis'], [
        ['Jumlah peserta', 'Total dihitung ulang memakai harga saat tamu mendaftar.'],
        ['Peserta, belum ada uang masuk', 'DP kembali ke hitungan standar.'],
        ['Peserta bertambah pada pesanan Lunas', 'Status turun ke DP diterima karena ada kekurangan.'],
        ['Pesanan dengan Total final khusus', 'Total <b>tidak</b> dihitung ulang. Sesuaikan sendiri.'],
        ['Tanggal', 'Muncul peringatan bila di luar jadwal paket, sudah lewat, atau melebihi kuota. Tetap bisa disimpan.']]) +
      info('Nama tamu dan paket tidak bisa diubah. Untuk pindah paket, minta tamu mendaftar lagi. Setiap perubahan tercatat di Riwayat.') +
      awas('Simpan dulu isian di kotak <b>Proses pesanan</b> sebelum mengubah data. Panel dimuat ulang setelah data disimpan.')],

    ['wa', 'Memberi kabar lewat WhatsApp',
      gbr('tombol', 'Tombol Simpan, WhatsApp tamu, dan Lihat sebagai tamu') +
      p('Isi pesan mengikuti status yang sedang dipilih:') +
      tabel(['Status', 'Isi pesan'], [
        ['Menunggu konfirmasi', 'Ucapan terima kasih, memastikan tanggal dan jumlah peserta, tautan pesanan.'], ['Dikonfirmasi', 'Kursi tersedia, total, nominal DP, rekening, tautan.'],
        ['DP diterima', 'DP sudah diterima, sisa yang harus dilunasi, tautan.'], ['Lunas', 'Pembayaran lunas, tanggal berangkat, tautan.'], ['Selesai', 'Ucapan terima kasih.'],
        ['Tidak dapat diproses', 'Permohonan maaf dan tawaran tanggal atau paket lain.'], ['Dibatalkan', 'Pemberitahuan batal dan tautan.']]) +
      cek(['Tekan <b>Simpan</b> dulu supaya isi pesan sama dengan yang dilihat tamu.', 'Pesan boleh ditambah di WhatsApp, misalnya titik kumpul.', '<b>Lihat sebagai tamu</b> membuka halaman milik tamu itu.'])],

    ['status', 'Arti status dan apa yang dilihat tamu',
      tabel(['Status', 'Kapan dipakai', 'Tamu melihat'], [
        [lencana('baru', 'Menunggu konfirmasi'), 'Otomatis saat tamu mendaftar.', 'Diminta menunggu dan jangan transfer dulu.'],
        [lencana('dikonfirmasi', 'Dikonfirmasi'), 'Kursi ada, DP diminta.', 'Kotak Transfer DP, rekening, tombol simpan kalender.'],
        [lencana('dp', 'DP diterima'), 'DP sudah masuk mutasi.', 'Kotak Pelunasan dan rekening.'],
        [lencana('lunas', 'Lunas'), 'Semua sudah dibayar.', 'Tiket tanpa rekening.'],
        [lencana('selesai', 'Selesai'), 'Trip sudah dijalankan.', 'Ucapan terima kasih.'],
        [lencana('ditolak', 'Tidak dapat diproses'), 'Penuh atau trip tidak jalan.', 'Permintaan tidak dapat dilayani.'],
        [lencana('dibatalkan', 'Dibatalkan'), 'Tamu batal.', 'Pesanan dibatalkan.']]) +
      info('Bila tamu sudah transfer lalu trip tidak jalan, pengembalian uang Anda atur langsung. Situs tidak memindahkan uang.')],

    ['kalender', 'Kalender keberangkatan',
      p('Pilih bulan. Pesanan dikelompokkan per tanggal beserta jumlah peserta. Ketuk nama untuk membuka pesanannya.') + gbr('kalender', 'Kalender keberangkatan') +
      h('Daftar peserta untuk pemandu atau sopir') +
      p('Di tiap tanggal ada <b>Salin daftar peserta</b> (tinggal tempel di WhatsApp) dan <b>Unduh (Excel)</b>. Isinya nama, nomor, jumlah orang, titik jemput, status, sisa bayar, dan catatan tamu, dikelompokkan per paket.') +
      awas('Daftar ini berisi nomor tamu. Kirim hanya ke kru yang bertugas.') +
      cek(['Jumlah peserta <b>termasuk pesanan baru</b> yang belum membayar. Lihat label di tiap nama.', 'Pesanan Selesai, Ditolak, dan Dibatalkan tidak ditampilkan.', 'Pendaftar yang tidak lewat situs tidak ikut terhitung.']) +
      buka('kalender', 'Buka Kalender')],

    ['paket', 'Mengelola paket dan jadwal',
      gbr('paket', 'Daftar paket') +
      p('Tombol <b>Tayang / Disembunyikan</b> mengatur apakah paket terlihat tamu. <b>Ubah</b> membuka isi paket. <b>+ Paket baru</b> membuat paket. Paket tidak dihapus, cukup disembunyikan.') +
      gbr('formpaket', 'Form paket') +
      tabel(['Isian', 'Penjelasan'], [
        ['Nama paket', 'Minimal 3 huruf.'], ['Kategori, lokasi, durasi', 'Tampil di kartu paket.'],
        ['Maks. peserta per pesanan', 'Batas orang dalam satu pendaftaran.'], ['Kuota kursi per keberangkatan', 'Jumlah kursi tiap tanggal. 0 = tidak dihitung.'],
        ['Harga dewasa / anak', 'Ketik angkanya saja, titik ribuan muncul sendiri.'], ['Pesan minimal H-', 'Berapa hari paling lambat sebelum berangkat tamu boleh mendaftar.'],
        ['Urutan tampil', 'Angka kecil tampil lebih dulu.'], ['Foto sampul', 'Alamat gambar diawali <code>https://</code>. Kosong = gambar bawaan sesuai destinasi.'],
        ['Ringkasan, deskripsi', 'Penjelasan paket.'], ['Itinerary', 'Satu hari per baris: <code>Hari pertama | Penjemputan dan perjalanan</code>.'],
        ['Sudah / belum termasuk', 'Satu butir per baris.'], ['Jadwal berangkat', 'Tahun-bulan-tanggal, contoh <code>2027-01-09</code>. Beberapa tanggal dipisah koma atau baris.']]) +
      awas('Jangan mengosongkan jadwal pada open trip yang tayang. Kalau kosong, tamu bebas memilih tanggal apa saja. Bila semua tanggal sudah lewat, form pemesanan tertutup.') +
      h('Daftar kerja setiap brosur baru') +
      urut(['Buka tiap paket yang jalan, ganti <b>jadwal</b> dan <b>harga</b>.', 'Isi <b>kuota kursi</b>.', 'Sembunyikan paket yang tidak jalan.', 'Tekan <b>Simpan paket</b>.', 'Buka situs lewat tombol <b>Situs</b> dan cek tampilannya seperti tamu.']) +
      info('Mengubah harga tidak mengubah pesanan yang sudah masuk.') +
      buka('paket', 'Buka Paket Tour')],

    ['atur', 'Pengaturan: WhatsApp, rekening, DP, syarat',
      gbr('pengaturan', 'Pengaturan usaha dan pembayaran') +
      tabel(['Isian', 'Dipakai untuk'], [
        ['WhatsApp admin', 'Semua tombol chat di situs. Salah nomor berarti pesan tamu nyasar.'], ['Bank, nomor rekening, atas nama', 'Halaman tamu, invoice, dan pesan permintaan DP.'],
        ['DP per orang', 'Dipakai bila lebih dari 0.'], ['DP bawaan (%)', 'Dipakai bila DP per orang 0.'], ['Syarat &amp; ketentuan', 'Tampil di halaman paket dan tiket. Tulis batas pelunasan dan aturan batal di sini.']]) +
      awas('Setelah mengubah rekening, cocokkan angkanya dengan buku tabungan sebelum menekan Simpan.') + buka('pengaturan', 'Buka Pengaturan')],

    ['riwayat', 'Riwayat perubahan',
      p('Mencatat waktu, admin, dan tindakan, yaitu perubahan status dan pembayaran, paket, serta pengaturan. Berguna saat ada selisih pembayaran. Yang ditampilkan 100 catatan terakhir.') + gbr('riwayat', 'Riwayat perubahan') + buka('riwayat', 'Buka Riwayat')],

    ['tamu', 'Yang dilihat tamu (untuk memandu lewat chat)',
      urut(['Tamu memilih paket di halaman depan.']) + gbr('tamu-kartu', 'Memilih paket') +
      urut(['Mengisi tiga langkah: tanggal dan peserta, data diri, lalu periksa.']) + gbr('tamu-form', 'Form pendaftaran') +
      urut(['Mendapat tiket berstatus Menunggu konfirmasi, tanpa rekening.']) + gbr('tamu-tunggu', 'Tiket sebelum dikonfirmasi') +
      urut(['Setelah Anda meminta DP, rekening tampil di halaman yang sama.']) + gbr('tamu-bayar', 'Petunjuk transfer DP') + gbr('tamu-tiket', 'E-tiket tamu') +
      cek(['Tamu tidak perlu akun. Setiap pesanan punya tautan sendiri.', 'Tamu bisa <b>Unduh invoice</b>, menyimpan ke kalender, dan membaca syarat.',
        'Halaman tamu tidak berubah sendiri saat terbuka. Minta tamu memuat ulang.', 'Tautan hilang? Buka pesanannya, tekan <b>Lihat sebagai tamu</b>, salin alamat halamannya, lalu kirim hanya ke tamu itu.'])],

    ['soal', 'Tanya jawab bila ada kendala',
      tanya('WhatsApp tidak terbuka setelah menekan tombol', p('Status sudah tersimpan. Browser menahan jendela baru. Buka lagi pesanan itu, lalu tekan <b>WhatsApp tamu</b>. Agar tidak terulang, izinkan pop-up untuk situs ini.')) +
      tanya('WhatsApp terbuka tetapi nomornya tidak terdaftar', p('Tamu salah mengetik nomor. Betulkan lewat ' + ke('ubah', 'Ubah data pesanan') + ', lalu kirim lagi pesannya.')) +
      tanya('Tamu belum juga transfer', p('Buka pesanan, tekan <b>Kirim ulang permintaan DP</b>. Bila tetap tidak ada kabar sampai batas yang Anda tentukan, ubah ke <em>Dibatalkan</em> supaya kursinya terbuka lagi.')) +
      tanya('Tamu minta pindah tanggal', p('Periksa dulu batasnya di syarat dan kursi di tanggal baru, lalu pakai ' + ke('ubah', 'Ubah data pesanan') + '. Uang yang sudah masuk tetap tercatat.')) +
      tanya('Jumlah peserta berubah', p('Pakai ' + ke('ubah', 'Ubah data pesanan') + '. Bila tamu jadi kelebihan bayar, atur pengembaliannya langsung.')) +
      tanya('Tamu mendaftar dua kali', p('Proses satu saja. Ubah yang lain ke <em>Tidak dapat diproses</em> dan catat bahwa itu ganda.')) +
      tanya('Kuota sudah penuh', p('Hapus tanggal itu dari jadwal paket. Kalau itu satu-satunya tanggal, sembunyikan paketnya.')) +
      tanya('Tamu mendaftar lewat chat atau datang langsung', p('Bantu isi form di situs memakai nama dan nomor tamu, supaya ikut terhitung.')) +
      tanya('Pesanan percobaan atau iseng', p('Pesanan tidak bisa dihapus. Ubah ke <em>Tidak dapat diproses</em>. Tidak perlu mengirim WhatsApp.')) +
      tanya('Halaman terlihat lama atau aneh', p('Di komputer tekan Ctrl+F5. Di HP tutup tab lalu buka lagi. Periksa juga sambungan internet.')) +
      tanya('Tidak bisa masuk', p('Periksa huruf besar dan kecil pada kata sandi. Bila tetap gagal, hubungi pembuat aplikasi.'))]
  ];

  window.APT_PANDUAN = () => '<div class="pd"><div class="kotak"><h2>Panduan admin</h2><p>Baru pertama kali? Baca <b>Mulai di sini</b>, lalu <b>Langkah 1</b> dan <b>Langkah 2</b>. Lainnya dibuka saat perlu.</p>' +
    '<div class="alat"><input type="search" id="pd-cari" placeholder="Cari di panduan, misalnya: diskon, kuota, lunas"></div>' +
    '<div class="chip-baris pd-daftar">' + BAB.map((b) => '<button class="chip" data-bab="' + b[0] + '">' + b[1] + '</button>').join('') + '</div></div>' +
    '<div class="kosong" id="pd-nihil" hidden>Tidak ditemukan. Coba kata yang lebih pendek.</div>' +
    BAB.map((b, i) => bab(b[0], b[1], b[2], i === 0)).join('') + '</div>';

  // saring bab menurut kata yang diketik; bab yang cocok langsung dibuka
  window.APT_PANDUAN_CARI = (akar, teks) => {
    const kata = teks.trim().toLowerCase();
    let ada = 0;
    akar.querySelectorAll('.pd-bab').forEach((d, i) => {
      const cocok = !kata || d.textContent.toLowerCase().includes(kata);
      d.hidden = !cocok; d.open = kata ? cocok : i === 0;
      if (cocok) ada++;
    });
    akar.querySelector('#pd-nihil').hidden = ada > 0;
  };
})();
