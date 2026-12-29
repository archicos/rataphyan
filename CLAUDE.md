# Rataphyan

Aplikasi web pribadi (satu pengguna) untuk keuangan, tugas, dan catatan. Dipakai dari HP dan laptop.
Status: tahap perencanaan, belum ada kode aplikasi.

## Baca sebelum bekerja
- `docs/requirements.md`: perilaku setiap fitur. Baca bagian fitur yang akan disentuh.
- `docs/decisions.md`: keputusan teknis dan alasannya. Jangan diubah diam-diam.
- `docs/roadmap.md`: urutan versi dan apa yang sedang dikerjakan.

## Cara kerja
- Bahasa percakapan dan teks UI: Indonesia. Nama di kode dan database: Inggris.
- Setelah mengubah kode, jelaskan singkat apa yang berubah dan kenapa, terutama konsep yang baru muncul.
- Satu sesi mengerjakan satu perubahan. Untuk fitur baru atau perubahan skema database, ajukan rencana dulu.
- Jika kebutuhan berubah, perbarui `docs/` dalam commit yang sama dengan kodenya.
- Jika permintaan bertentangan dengan dokumen atau kurang baik untuk pengguna, katakan sebelum mengerjakan.

## Aturan yang tidak boleh dilanggar
- Repo ini publik. Jangan commit nominal keuangan asli, data pribadi, atau secret. Contoh dan data tes memakai angka karangan.
- Uang disimpan sebagai integer rupiah, bukan float.
- Total, selisih, dan streak dihitung dari data mentah, tidak disimpan sebagai angka yang ditambah-tambah.
- Batas hari, minggu, dan bulan mengikuti zona waktu Asia/Jakarta. Minggu dimulai Senin.
- Skema database hanya berubah lewat file migrasi. Migrasi yang sudah dijalankan tidak diedit.
- Setiap tabel data pengguna memakai Row Level Security.
