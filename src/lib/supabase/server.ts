import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfig } from "./config";

/** Klien Supabase untuk satu request, memakai sesi login dari cookie. */
export async function createClient() {
  // Baca cookie lebih dulu supaya Next.js tidak merender halaman ini saat build.
  const cookieStore = await cookies();
  const config = supabaseConfig();
  if (!config) throw new Error("SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY belum diisi.");

  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(items) {
        try {
          for (const { name, value, options } of items) cookieStore.set(name, value, options);
        } catch {
          // Halaman tidak boleh menulis cookie. proxy.ts yang memperbarui sesi.
        }
      },
    },
  });
}
