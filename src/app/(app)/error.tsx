"use client";

import { primaryButton } from "@/components/ui";

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <div role="alert">
      <h1 className="text-2xl font-bold tracking-tight">Halaman ini gagal dimuat</h1>
      <p className="mt-2 max-w-prose text-muted">
        Data Anda tidak berubah. Periksa koneksi internet, lalu coba lagi.
        Jika aplikasi baru diperbarui, pastikan tabel database sudah dibuat sesuai docs/setup.md.
      </p>
      <button onClick={() => retry()} className={`${primaryButton} mt-6`}>
        Coba lagi
      </button>
    </div>
  );
}
