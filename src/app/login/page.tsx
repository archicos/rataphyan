import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import { supabaseConfig } from "@/lib/supabase/config";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage() {
  await connection(); // Baca environment variable saat dibuka, bukan saat build.
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-12">
      <Image src="/icon-192.png" alt="" width={56} height={56} priority className="mb-5 rounded-2xl" />
      <h1 className="text-3xl font-bold tracking-tight">Rataphyan</h1>
      <p className="mt-2 text-muted">Keuangan, tugas, dan catatan di satu tempat.</p>
      {supabaseConfig() ? (
        <LoginForm />
      ) : (
        <p role="alert" className="mt-8 rounded-xl border border-line bg-surface p-4 text-sm">
          Aplikasi belum terhubung ke Supabase. Pastikan <code>SUPABASE_URL</code> terisi dan diawali{" "}
          <code>https://</code>, dan <code>SUPABASE_PUBLISHABLE_KEY</code> tidak kosong. Setelah
          diperbaiki, lakukan deploy ulang. Panduannya ada di <code>docs/setup.md</code>.
        </p>
      )}
    </main>
  );
}
