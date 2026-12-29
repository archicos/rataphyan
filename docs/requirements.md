# Requirements

Nama fitur masih usulan: **Arus** (keuangan), **Ritme** (tugas), **Laci** (catatan).

## Prinsip
1. Mencatat harus lebih cepat daripada mengirim chat WhatsApp ke diri sendiri. Tombol `+` ada di semua halaman.
2. Isian wajib sesedikit mungkin. Detail boleh menyusul.
3. Ketinggalan beberapa hari tidak boleh membuat aplikasi terasa rusak.
4. Yang mungkin berubah (kategori, alokasi, target, rutinitas) diatur dari menu, bukan dari kode.

## Arus: keuangan

### Konsep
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
- Bulan baru menyalin alokasi bulan sebelumnya. Mengubah alokasi berlaku mulai bulan yang dipilih dan tidak mengubah bulan yang sudah lewat.
- Pos yang sudah punya transaksi diarsipkan, tidak dihapus.
- Aplikasi menampilkan pemasukan yang belum dialokasikan, atau peringatan jika alokasi melebihi pemasukan.

### Rencana dan realisasi
- `selisih = realisasi - alokasi`, dalam rupiah dan persen. Jika alokasi nol, persen tidak ditampilkan.
- Pos pengeluaran: selisih positif berarti boros. Pos tabungan: selisih negatif berarti kurang menabung. Warna mengikuti arti ini, bukan tanda angkanya.
- Selama bulan berjalan, yang ditonjolkan adalah sisa uang per pos.
- Grafik batang per pos: alokasi dan realisasi berdampingan. Pos dengan kelebihan terbesar ditampilkan paling atas.

### Target
- Progres = saldo awal + setoran - penarikan.
- Tampilkan kebutuhan per bulan sampai tenggat dan perkiraan tanggal tercapai dengan laju sekarang.
- Beri peringatan saat target dibuat jika alokasi tabungan tidak cukup untuk mencapainya.

## Ritme: tugas

### Tugas
- Punya cakupan `hari`, `minggu`, atau `bulan`, dan jenis `tugas`, `goal`, atau `acara`. Acara bisa punya tanggal dan jam.
- Rencana akhir pekan adalah tugas mingguan dengan tanda "akhir pekan".
- Status: belum mulai, berjalan, selesai, batal.
- "Pindahkan" adalah tindakan, bukan status: ke besok, minggu depan, atau bulan depan. Tugasnya tetap satu, periodenya berganti, dan riwayat perpindahan disimpan.
- Riwayat periode lama tetap menunjukkan bahwa tugas itu dipindahkan.
- Setelah tiga kali dipindahkan, aplikasi bertanya: kerjakan, batalkan, atau simpan ke Laci.
- Tugas kemarin yang belum selesai muncul dalam satu daftar "belum beres", tidak dipindahkan diam-diam.

### Rutinitas
- Pengganti "mandatory task", terpisah dari tugas biasa. Frekuensi harian, mingguan, atau bulanan.
- Muncul otomatis pada periodenya. Hanya tanda selesai atau dilewati yang disimpan.
- Streak dihitung per periode. Rutinitas yang terlewat tidak menumpuk ke hari berikutnya.
- Mengubah atau menghentikan rutinitas tidak menghapus riwayatnya.

## Laci: catatan
- Wajib hanya isi teks. Catatan baru masuk Kotak Masuk tanpa harus memilih folder.
- Label opsional: ide, tonton, beli, jelajahi. Label bisa ditambah. Tidak ada folder bertingkat.
- Pencarian mencakup seluruh teks. Catatan bisa disematkan dan diarsipkan.
- Catatan bisa dijadikan tugas Ritme. Catatan asal tetap terhubung.
- Seminggu sekali aplikasi menawarkan peninjauan Kotak Masuk.

## Umum
- Beranda: sisa uang per pos, tugas dan rutinitas hari ini, tombol `+`.
- Login satu pemilik. Pendaftaran umum ditutup.
- Ekspor semua data ke file.
- Halaman Riwayat Versi: nomor versi, tanggal, dan perubahan, dibaca dari `CHANGELOG.md`.

## Di luar cakupan sekarang
Koneksi rekening bank, banyak pengguna, aplikasi native, mode offline penuh, notifikasi push.
