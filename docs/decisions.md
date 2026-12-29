# Keputusan teknis

Tambahkan keputusan baru di bawah. Jika keputusan lama diganti, tandai dan tulis alasannya.

## 1. Web yang bisa dipasang di HP (PWA)
**Status: diusulkan.** Satu kode untuk HP dan laptop, tanpa app store. Desain dimulai dari layar HP. Konsekuensi: butuh internet untuk mencatat pada versi awal.

## 2. Next.js + TypeScript, Supabase, Vercel
**Status: diusulkan.**
- Next.js memuat frontend dan backend dalam satu proyek.
- Supabase menyediakan PostgreSQL dan login. Database pusat diperlukan supaya data HP dan laptop sama.
- Vercel melakukan deploy otomatis dari GitHub, jadi tidak ada server yang dirawat sendiri.

Yang ditolak: Java/Go terpisah (dua aplikasi untuk satu pengguna), penyimpanan di browser saja (tidak sinkron dan mudah hilang), server sewaan (perlu dirawat).

Konsekuensi: paket gratis Supabase tidak menyediakan backup yang bisa diunduh, dan proyek dijeda jika sepi sekitar seminggu. Karena itu ekspor data masuk versi pertama.

## 3. Satu aplikasi, dipisah per modul
**Status: diusulkan.** Bukan microservices. Keuangan, tugas, dan catatan masing-masing punya folder dan tabel sendiri. Modul tidak membaca tabel modul lain secara langsung, melainkan lewat fungsi yang disediakan modul itu. Dengan begitu satu fitur bisa berubah tanpa merusak yang lain.

## 4. Transaksi per kejadian
**Status: diusulkan.** Bukan satu baris bulanan yang nilainya ditambah. Total bulanan selalu bisa dihitung dari transaksi, sedangkan total yang ditambah-tambah tidak bisa ditelusuri saat salah.

## 5. Rutinitas dihitung, bukan dibuat setiap hari
**Status: diusulkan.** Database menyimpan aturan rutinitas dan catatan penyelesaiannya. Tidak perlu proses terjadwal yang membuat baris baru tiap tengah malam.
