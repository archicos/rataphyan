/** Hasil server action yang ditampilkan di form. */
export type FormState = { error?: string; saved?: boolean } | null;

export const NOT_SAVED = { error: "Belum tersimpan. Periksa koneksi, lalu coba lagi." };

/** Hasil validasi: nilai yang bersih, atau pesan untuk pengguna. */
export type Result<T> = { value: T; error?: never } | { value?: never; error: string };

export const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export function parseName(form: FormData): Result<string> {
  const name = text(form, "name");
  if (!name) return { error: "Nama belum diisi." };
  if (name.length > 60) return { error: "Nama maksimal 60 huruf." };
  return { value: name };
}
