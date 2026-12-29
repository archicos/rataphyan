# Requirements

Nama fitur: **Flow** (keuangan), **Rhythm** (tugas), **Stash** (catatan). Nama fitur memakai bahasa Inggris, kalimat di aplikasi memakai bahasa Indonesia.

## Prinsip
1. Mencatat harus lebih cepat daripada mengirim chat WhatsApp ke diri sendiri. Tombol `+` ada di semua halaman.
2. Isian wajib sesedikit mungkin. Detail boleh menyusul.
3. Ketinggalan beberapa hari tidak boleh membuat aplikasi terasa rusak.
4. Yang mungkin berubah (kategori, alokasi, target, rutinitas) diatur dari menu, bukan dari kode.

## Flow: keuangan

### Konsep
- **Bulan** dimulai tanggal 1.
- **Pos**: wadah alokasi bulanan. Jenisnya `pengeluaran` atau `tabungan`.
- **Subkategori** (opsional): rincian di dalam pos, misalnya Makan > Nongkrong.
- **Alokasi**: rencana per pos per bulan, berupa nominal tetap atau persen dari pemasukan rencana.
- **Transaksi**: pemasukan, pengeluaran, setoran tabungan, atau penarikan tabungan.
- **Target**: nama, nominal, tanggal mulai, tenggat, saldo awal, dan pos tabungan yang mengisinya.

### Perilaku
- Setiap transaksi dicatat sendiri. Wajib: nominal dan pos. Tanggal otomatis hari ini. Subkategori dan catatan opsional.
- Jika lupa mencatat, pengguna boleh memasukkan satu transaksi gabungan untuk beberapa hari, dengan tanda "gabungan".
- Biaya tetap bulanan disimpan sebagai templat, juga untuk pemasukan dan setoran tabungan. Aplikasi mengusulkannya tiap bulan, lalu pengguna mencatat (nominal dan tanggal bisa diubah) atau melewatinya. Tidak pernah dicatat otomatis, supaya tagihan yang belum dibayar tidak terlihat lunas. Satu templat hanya bisa dicatat sekali per bulan, dan usulannya muncul lagi jika transaksinya dihapus.
- Satu biaya hanya boleh masuk satu pos, supaya tidak terhitung dua kali.
- Alokasi dan pemasukan rencana berlaku mulai bulan yang dipilih sampai diubah lagi. Bulan sebelumnya tidak berubah.
- Pos diarsipkan mulai bulan tertentu. Pos hanya bisa dihapus jika belum punya transaksi.
- Aplikasi menampilkan pemasukan yang belum dialokasikan, atau peringatan jika alokasi melebihi pemasukan.

### Rencana dan realisasi
- `selisih = realisasi - alokasi`, dalam rupiah dan persen. Jika alokasi nol, persen tidak ditampilkan.
- Pos pengeluaran: selisih positif berarti boros. Pos tabungan: selisih negatif berarti kurang menabung. Warna mengikuti arti ini, bukan tanda angkanya. Kekurangan tabungan baru dinilai setelah bulannya selesai.
- Selama bulan berjalan, yang ditonjolkan adalah sisa uang per pos.
- Grafik batang per pos: alokasi dan realisasi berdampingan. Pos dengan kelebihan terbesar ditampilkan paling atas.
- Grafik selisih per pos untuk enam bulan terakhir yang sudah selesai. Bulan tanpa catatan dikosongkan. Pos yang paling sering meleset di atas.

### Target
- Progres = saldo awal + setoran - penarikan.
- Perkiraan memakai alokasi bulanan pos tabungannya, bukan rata-rata setoran. Tampilkan jumlah saat tenggat, bulan tercapai, dan kebutuhan per bulan sampai tenggat.
- Satu pos tabungan hanya mengisi satu target di rentang waktu yang sama, supaya setorannya tidak dihitung dua kali.
- Target boleh lebih besar daripada kemampuan menabung. Aplikasi tidak menolak target seperti itu dan tidak meminta alokasi diubah.

### Target yang tidak tercapai
Ini keadaan normal, bukan kesalahan. Semua tampilan target mengikuti aturan berikut.
- **Selama berjalan:** tampilkan yang terkumpul, persen dari target, dan perkiraan jumlah saat tenggat. Contoh: "Perkiraan akhir tahun Rp6 jt dari Rp10 jt (60%)". Garis perkiraan di grafik boleh berakhir di bawah garis target.
- **Pembanding utama** adalah rencana setoran bulanan. Jika setoran sesuai rencana, statusnya "sesuai rencana" walaupun target tidak akan tercapai.
- **Setelah tenggat:** target ditutup dengan hasil akhir, misalnya "Terkumpul 60%, kurang Rp4 jt", dan tetap ada di riwayat. Uang yang terkumpul tidak direset.
- **Lanjutan:** pengguna bisa memperpanjang tenggat, atau membuat target baru dengan saldo awal dari hasil sebelumnya.
- **Gaya:** warna netral, tanpa merah, tanpa kata "gagal", dan tanpa peringatan berulang.
- Jika terlampaui, batang progres berhenti di 100% tetapi angka persennya tetap yang sebenarnya.

## Rhythm: tugas

### Tugas
- Punya cakupan `hari`, `minggu`, atau `bulan`, dan jenis `tugas`, `goal`, atau `acara`. Wajib hanya nama, waktu awalnya hari ini.
- Acara selalu punya tanggal, jamnya opsional. Acara juga terlihat di minggu dan bulannya. Yang tanggalnya belum pasti ditulis sebagai tugas bulanan.
- Rencana akhir pekan adalah tugas mingguan dengan tanda "akhir pekan".
- Status: belum mulai, berjalan, selesai, batal.
- "Pindahkan" adalah tindakan, bukan status: ke hari ini, besok, minggu depan, atau bulan depan, dihitung dari hari ini. Tugasnya tetap satu, cakupan dan periodenya berganti, dan riwayatnya disimpan. Tugas yang ditunda kembali ke "belum mulai".
- Periode lama tetap menunjukkan ke mana tugas itu dipindahkan.
- Setelah tiga kali ditunda, aplikasi bertanya: kerjakan hari ini, batalkan, atau simpan ke Stash. Ditarik ke hari ini memulai hitungan dari nol, dan dimajukan tidak dihitung.
- Tugas dari periode lalu yang belum selesai muncul di "Belum beres" pada tab Hari ini, tidak dipindahkan diam-diam. Acara yang lewat tidak termasuk.
- Catatan Stash bisa dijadikan tugas. Catatannya diarsipkan dan tetap terhubung. Tugas yang disimpan kembali ke Stash mengeluarkan catatan asalnya dari arsip.

### Rutinitas
- Pengganti "mandatory task", terpisah dari tugas biasa. Frekuensi harian (hari tertentu bisa dipilih), mingguan, atau bulanan. Frekuensi tidak bisa diganti setelah dibuat.
- Muncul otomatis di tab sesuai frekuensinya. Yang mingguan dan bulanan bisa diberi hari atau tanggal mulai, lalu juga muncul di Hari ini sejak saat itu sampai ditandai atau periodenya berakhir. Tanggal 31 berarti hari terakhir di bulan yang lebih pendek.
- Hanya tanda selesai atau dilewati yang disimpan. Tanda bisa diberikan untuk periode yang sudah lewat, tidak untuk yang akan datang.
- Streak dihitung per periode. Periode terjadwal yang lewat tanpa tanda memutus streak. Dilewati, tidak dijadwalkan, dihentikan, dan periode yang masih berjalan tidak menambah dan tidak memutus.
- Yang terlewat tidak menumpuk ke hari berikutnya dan tidak masuk "Belum beres".
- Perubahan jadwal berlaku mulai hari itu. Menghentikan rutinitas tidak menghapus riwayatnya. Hapus permanen hanya untuk yang sudah dihentikan.

## Stash: catatan
- Wajib hanya isi teks. Tidak ada judul terpisah: baris pertama menjadi judul di daftar.
- Tombol Catat punya tiga pilihan: Uang, Tugas, dan Catatan. Yang terbuka mengikuti fitur yang sedang dibuka.
- Satu catatan punya paling banyak satu label, misalnya ide, tonton, beli, atau jelajahi. Label dibuat pengguna. Tidak ada folder.
- Inbox berisi catatan tanpa label yang belum diarsipkan. Menghapus label mengembalikan catatannya ke Inbox.
- Pencarian mencakup seluruh teks, termasuk arsip. Catatan cocok jika memuat semua kata yang dicari.
- Catatan bisa disematkan dan diarsipkan. Hapus permanen hanya dari arsip.
- Catatan yang lebih dari 7 hari di Inbox ditawarkan untuk ditinjau: beri label, arsipkan, atau lewati seminggu.

## Umum
- Home: sisa uang per pos, tugas dan rutinitas hari ini, tombol `+`.
- Login satu pemilik. Pendaftaran umum ditutup.
- Ekspor data ke file. Tersedia untuk transaksi Flow sejak 0.2, catatan Stash sejak 0.3, tugas Rhythm sejak 0.4, dan riwayat rutinitas sejak 0.5 (CSV).
- Halaman Versions: nomor versi, tanggal, dan perubahan, dibaca dari `CHANGELOG.md`.

## Di luar cakupan sekarang
Koneksi rekening bank, banyak pengguna, aplikasi native, mode offline penuh, notifikasi push.
