# Menyiapkan Supabase dan Vercel

Cukup dilakukan sekali. Nama menu bisa sedikit berbeda karena kedua situs sering berubah.

## 1. Supabase (database dan login)
1. Buat akun di https://supabase.com, lalu buat proyek baru. Pilih region Singapore supaya dekat dari Indonesia. Simpan kata sandi database di password manager.
2. Buka bagian **Authentication**, lalu tambahkan satu pengguna: email Anda dan kata sandi yang kuat. Jika ada pilihan konfirmasi otomatis, aktifkan.
3. Di pengaturan **Authentication**, matikan pendaftaran pengguna baru. Ini penting supaya orang lain tidak bisa membuat akun.
4. Buka **Settings > API Keys**. Salin **publishable key** (diawali `sb_publishable_`). Salin juga URL proyek (`https://....supabase.co`), yang terlihat di dialog **Connect**.

Jangan pernah memakai atau membagikan **secret key**. Aplikasi ini tidak membutuhkannya.

### Membuat dan memperbarui tabel
Setiap perubahan database ada di `supabase/migrations/`. Jalankan file yang belum pernah dijalankan, satu kali, sesuai urutan nama:
1. Buka **SQL Editor** di Supabase, lalu buat query baru.
2. Tempel seluruh isi file, lalu klik **Run**.
3. Jalankan sebelum memakai versi aplikasi yang membutuhkannya.

## 2. Vercel (deploy)
1. Buat akun di https://vercel.com memakai akun GitHub.
2. Impor repo `rataphyan`. Pengaturan Next.js terdeteksi otomatis.
3. Tambahkan dua environment variable:
   - `SUPABASE_URL`: URL proyek
   - `SUPABASE_PUBLISHABLE_KEY`: publishable key
4. Deploy. Setelah ini, setiap push ke branch produksi akan di-deploy otomatis.

Jika environment variable diubah, lakukan deploy ulang supaya terpakai.

## 3. Pasang di HP
Buka alamat dari Vercel di HP dan login.
- **Android (Chrome):** menu tiga titik, lalu Tambahkan ke layar utama atau Instal aplikasi.
- **iPhone (Safari):** tombol Bagikan, lalu Tambah ke Layar Utama.

## Menjalankan di laptop (opsional)
Butuh Node.js 22 atau lebih baru. Salin `.env.example` menjadi `.env.local`, isi nilainya, lalu jalankan `npm install` dan `npm run dev`.
