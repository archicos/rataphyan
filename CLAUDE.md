# Rataphyan

Aplikasi web pribadi (satu pengguna) untuk keuangan, tugas, dan catatan. Dipakai dari HP dan laptop.
Stack: Next.js (App Router) + TypeScript + Tailwind, Supabase, Vercel.

@AGENTS.md

## Perintah
- `npm run dev`: jalankan di http://localhost:3000 (butuh `.env.local`, contoh di `.env.example`)
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`: jalankan semuanya sebelum commit

## Letak kode
- `src/app/(app)/`: halaman yang butuh login, satu folder per fitur (`flow`, `rhythm`, `stash`)
- `src/app/login/`: halaman dan action login
- `src/proxy.ts`: pemeriksaan login sebelum halaman dibuka
- `src/lib/flow/`: logika Flow. Perhitungan (`summary.ts`) dan validasi (`input.ts`) terpisah dari database (`queries.ts`), supaya mudah dites
- `src/lib/flow/recurring.ts`, `target.ts`, `insights.ts`: usulan biaya tetap, perkiraan target, dan data grafik, semuanya tanpa database
- `src/lib/stash/`: logika Stash. `text.ts` tanpa database, `queries.ts` membaca database
- `src/lib/rhythm/`: logika Rhythm. `periods.ts` (hari, minggu, bulan) dan `tasks.ts` tanpa database, `queries.ts` membaca database
- `src/lib/rhythm/routines.ts`: jadwal, status, dan streak rutinitas tanpa database, `routine-queries.ts` membaca database
- Fitur lain hanya memakai Stash lewat `stash/queries.ts` dan `stash/service.ts`
- `supabase/migrations/`: skema database, dijalankan pemilik lewat SQL Editor
- `src/lib/`: kode bersama, `src/components/`: komponen bersama. Gaya yang berulang ada di `components/ui.ts`, warna di `app/globals.css`

## Baca sebelum bekerja
- `docs/requirements.md`: perilaku setiap fitur. Baca bagian fitur yang akan disentuh.
- `docs/decisions.md`: keputusan teknis dan alasannya. Jangan diubah diam-diam.
- `docs/roadmap.md`: urutan versi dan apa yang sedang dikerjakan.

## Cara kerja
- Bahasa percakapan dan kalimat di UI: Indonesia. Nama fitur, kode, dan database: Inggris.
- Setelah mengubah kode, jelaskan singkat apa yang berubah dan kenapa, terutama konsep yang baru muncul.
- Satu sesi mengerjakan satu perubahan. Untuk fitur baru atau perubahan skema database, ajukan rencana dulu.
- Setiap rilis: naikkan versi di `package.json` (dan `package-lock.json`), lalu tambahkan bagian baru di atas `CHANGELOG.md`.
- Jika kebutuhan berubah, perbarui `docs/` dalam commit yang sama dengan kodenya.
- Jika permintaan bertentangan dengan dokumen atau kurang baik untuk pengguna, katakan sebelum mengerjakan.

## Aturan yang tidak boleh dilanggar
- Repo ini publik (portfolio). Jangan commit nominal keuangan asli, data pribadi, atau secret, termasuk di dokumen, tes, migrasi, screenshot, dan pesan commit. Contoh memakai angka karangan. File pribadi disimpan di `/private/`, yang diabaikan git.
- Alokasi, kategori, dan target milik pengguna diisi lewat aplikasi, tidak ditulis di kode atau data awal.
- Commit hanya atas nama pemilik, tanpa atribusi AI (tanpa `Co-Authored-By`, tautan sesi, atau "Generated with"). Sebelum commit pertama di setiap sesi, jalankan:
  `git config user.name archicos && git config user.email 104429357+archicos@users.noreply.github.com && git config commit.gpgsign false`
- Uang disimpan sebagai integer rupiah, bukan float.
- Total, selisih, dan streak dihitung dari data mentah, tidak disimpan sebagai angka yang ditambah-tambah.
- Batas hari, minggu, dan bulan mengikuti zona waktu Asia/Jakarta. Minggu dimulai Senin.
- Skema database hanya berubah lewat file migrasi. Migrasi yang sudah dijalankan tidak diedit.
- Setiap tabel data pengguna memakai Row Level Security.
- Form dengan server action memakai `ActionForm`, bukan `<form action>`, supaya pilihan select dan radio tidak ter-reset.
- Query yang bisa lebih dari 1000 baris memakai `fetchAll`, karena Supabase memotong hasilnya tanpa error.
- Setiap halaman dan action yang butuh login memanggil `requireUser()`.
