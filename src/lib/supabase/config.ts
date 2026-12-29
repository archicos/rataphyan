/**
 * Alamat dan kunci Supabase, atau null jika environment variable kosong atau URL-nya salah.
 * Tanpa pemeriksaan ini, URL yang salah membuat semua halaman menjadi "Internal Server Error".
 */
export function supabaseConfig(env: Record<string, string | undefined> = process.env) {
  const url = env.SUPABASE_URL?.trim() ?? "";
  const key = env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!key || !URL.canParse(url)) return null;

  const { protocol, origin } = new URL(url);
  // Hanya origin yang dipakai, supaya akhiran seperti /rest/v1 tidak merusak login.
  return protocol === "https:" || protocol === "http:" ? { url: origin, key } : null;
}
