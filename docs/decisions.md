# Keputusan teknis

Tambahkan keputusan baru di bawah. Jika keputusan lama diganti, tandai dan tulis alasannya.

## 1. Web yang bisa dipasang di HP (PWA)
**Status: disetujui.** Satu kode untuk HP dan laptop, tanpa app store. Desain dimulai dari layar HP. Konsekuensi: butuh internet untuk mencatat pada versi awal.

## 2. Next.js + TypeScript, Supabase, Vercel
**Status: disetujui.**
- Next.js memuat frontend dan backend dalam satu proyek.
- Supabase menyediakan PostgreSQL dan login. Database pusat diperlukan supaya data HP dan laptop sama.
- Vercel melakukan deploy otomatis dari GitHub, jadi tidak ada server yang dirawat sendiri.

Yang ditolak: Java/Go terpisah (dua aplikasi untuk satu pengguna), penyimpanan di browser saja (tidak sinkron dan mudah hilang), server sewaan (perlu dirawat).

Konsekuensi: paket gratis Supabase tidak menyediakan backup yang bisa diunduh, dan proyek dijeda jika sepi sekitar seminggu. Karena itu ekspor data masuk versi 0.2.

## 3. Satu aplikasi, dipisah per modul
**Status: disetujui.** Bukan microservices. Keuangan, tugas, dan catatan masing-masing punya folder dan tabel sendiri. Modul tidak membaca tabel modul lain secara langsung, melainkan lewat fungsi yang disediakan modul itu. Dengan begitu satu fitur bisa berubah tanpa merusak yang lain.

## 4. Transaksi per kejadian
**Status: disetujui.** Bukan satu baris bulanan yang nilainya ditambah. Total bulanan selalu bisa dihitung dari transaksi, sedangkan total yang ditambah-tambah tidak bisa ditelusuri saat salah.

## 5. Rutinitas dihitung, bukan dibuat setiap hari
**Status: disetujui.** Database menyimpan aturan rutinitas dan catatan penyelesaiannya. Tidak perlu proses terjadwal yang membuat baris baru tiap tengah malam. Aturannya disimpan per tanggal mulai berlaku (`routine_schedules`), seperti alokasi di nomor 8, supaya perubahan jadwal tidak mengubah streak lama.

## 6. Login diperiksa di server
**Status: disetujui.** Kunci Supabase hanya dibaca di server dan sesi disimpan di cookie yang tidak bisa dibaca JavaScript. `src/proxy.ts` mengarahkan pengunjung yang belum login, dan setiap halaman tetap memanggil `requireUser()` sebagai pemeriksaan kedua.

## 7. Kode publik, data privat
**Status: disetujui.** Repo dibuka sebagai portfolio, jadi keamanan tidak boleh bergantung pada kode yang disembunyikan.
- Data pengguna hanya ada di database Supabase, dilindungi login dan Row Level Security.
- Kunci disimpan di environment variable Vercel dan `.env.local`, yang diabaikan git.
- Portfolio memakai data karangan untuk screenshot atau demo.

## 8. Alokasi disimpan sebagai perubahan
**Status: disetujui.** Tabel `allocations` dan `month_plans` hanya menyimpan bulan saat nilainya berubah. Bulan lain memakai baris terakhir sebelumnya. Tidak perlu proses penyalinan tiap awal bulan, dan riwayat lama tidak berubah.

## 9. Riwayat perpindahan ditulis oleh database
**Status: disetujui.** Trigger di tabel `tasks` mengisi `task_moves` setiap kali periode berubah. Tugas dan riwayatnya berubah dalam satu transaksi, jadi tidak mungkin salah satunya saja yang tersimpan. Jumlah penundaan dihitung dari riwayat ini.

## 10. Satu warna per fitur
Flow hijau, Rhythm indigo, Stash oranye. Komponen memakai token `accent`, dan `data-feature` menentukan warnanya, jadi komponen bersama tidak perlu tahu sedang dipakai di fitur mana. Merah hanya untuk kelebihan pengeluaran, kesalahan, dan penghapusan. Ikon dipilih dari kata dalam nama pos atau rutinitas (`name-icon.tsx`), bukan disimpan di database.

## 11. Grafik tanpa pustaka
Tiga grafik dibuat dengan HTML dan SVG biasa. Bentuknya sederhana, warnanya mengikuti token aplikasi, dan HP tidak perlu mengunduh pustaka grafik. Semua angka juga tersedia sebagai teks atau tabel. Pustaka dipertimbangkan lagi jika bentuk grafiknya bertambah rumit.
