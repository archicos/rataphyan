"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { email: string; error: string } | null;

export async function login(_previous: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const message =
      error.code === "invalid_credentials"
        ? "Email atau kata sandi salah."
        : error.code === "email_not_confirmed"
          ? "Email ini belum dikonfirmasi di Supabase."
          : error.status === 429
            ? "Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi."
            : "Tidak bisa menghubungi layanan login. Coba lagi sebentar lagi.";
    return { email, error: message };
  }
  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
