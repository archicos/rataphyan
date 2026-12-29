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
- Biaya tetap bulanan disimpan sebagai templat. Aplikasi mengusulkannya tiap bulan dan pengguna cukup mengonfirmasi.
- Satu biaya hanya boleh masuk satu pos, supaya tidak terhitung dua kali.
- Alokasi dan pemasukan rencana berlaku mulai bulan yang dipilih sampai diubah lagi. Bulan sebelumnya tidak berubah.
- Pos diarsipkan mulai bulan tertentu. Pos hanya bisa dihapus jika belum punya transaksi.
- Aplikasi menampilkan pemasukan yang belum dialokasikan, atau peringatan jika alokasi melebihi pemasukan.

### Rencana dan realisasi
- `selisih = realisasi - alokasi`, dalam rupiah dan persen. Jika alokasi nol, persen tidak ditampilkan.
- Pos pengeluaran: selisih positif berarti boros. Pos tabungan: selisih negatif berarti kurang menabung. Warna mengikuti arti ini, bukan tanda angkanya. Kekurangan tabungan baru dinilai setelah bulannya selesai.
- Selama bulan berjalan, yang ditonjolkan adalah sisa uang per pos.
- Grafik batang per pos: alokasi dan realisasi berdampingan. Pos dengan kelebihan terbesar ditampilkan paling atas.

### Target
- Progres = saldo awal + setoran - penarikan.
- Tampilkan kebutuhan per bulan sampai tenggat dan perkiraan tanggal tercapai dengan laju sekarang.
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
- Punya cakupan `hari`, `minggu`, atau `bulan`, dan jenis `tugas`, `goal`, atau `acara`. Acara bisa punya tanggal dan jam.
- Rencana akhir pekan adalah tugas mingguan dengan tanda "akhir pekan".
- Status: belum mulai, berjalan, selesai, batal.
- "Pindahkan" adalah tindakan, bukan status: ke besok, minggu depan, atau bulan depan. Tugasnya tetap satu, periodenya berganti, dan riwayat perpindahan disimpan.
- Riwayat periode lama tetap menunjukkan bahwa tugas itu dipindahkan.
- Setelah tiga kali dipindahkan, aplikasi bertanya: kerjakan, batalkan, atau simpan ke Stash.
- Tugas kemarin yang belum selesai muncul dalam satu daftar "belum beres", tidak dipindahkan diam-diam.

### Rutinitas
- Pengganti "mandatory task", terpisah dari tugas biasa. Frekuensi harian, mingguan, atau bulanan.
- Muncul otomatis pada periodenya. Hanya tanda selesai atau dilewati yang disimpan.
- Streak dihitung per periode. Rutinitas yang terlewat tidak menumpuk ke hari berikutnya.
- Mengubah atau menghentikan rutinitas tidak menghapus riwayatnya.

## Stash: catatan
- Wajib hanya isi teks. Tidak ada judul terpisah: baris pertama menjadi judul di daftar.
- Tombol Catat punya dua pilihan, Uang dan Catatan. Dari halaman Stash yang terbuka langsung Catatan.
- Satu catatan punya paling banyak satu label, misalnya ide, tonton, beli, atau jelajahi. Label dibuat pengguna. Tidak ada folder.
- Inbox berisi catatan tanpa label yang belum diarsipkan. Menghapus label mengembalikan catatannya ke Inbox.
- Pencarian mencakup seluruh teks, termasuk arsip. Catatan cocok jika memuat semua kata yang dicari.
- Catatan bisa disematkan dan diarsipkan. Hapus permanen hanya dari arsip.
- Catatan yang lebih dari 7 hari di Inbox ditawarkan untuk ditinjau: beri label, arsipkan, atau lewati seminggu.
- Mulai 0.4: catatan bisa dijadikan tugas Rhythm. Catatan asal tetap terhubung.

## Umum
- Home: sisa uang per pos, tugas dan rutinitas hari ini, tombol `+`.
- Login satu pemilik. Pendaftaran umum ditutup.
- Ekspor data ke file. Tersedia untuk transaksi Flow sejak 0.2 dan catatan Stash sejak 0.3 (CSV).
- Halaman Versions: nomor versi, tanggal, dan perubahan, dibaca dari `CHANGELOG.md`.

## Di luar cakupan sekarang
Koneksi rekening bank, banyak pengguna, aplikasi native, mode offline penuh, notifikasi push.
