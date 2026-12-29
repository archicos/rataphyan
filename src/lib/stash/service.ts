import "server-only";
import { requireUser } from "../auth";
import { createClient } from "../supabase/server";

/** Fungsi Stash yang boleh dipakai fitur lain. Hasilnya true jika tersimpan. */
export async function setNoteArchived(id: string, archived: boolean): Promise<boolean> {
  await requireUser();
  const supabase = await createClient();
  const now = new Date().toISOString();
  // Catatan yang dikembalikan dari arsip baru ditawarkan untuk ditinjau seminggu lagi.
  const change = archived ? { archived_at: now } : { archived_at: null, reviewed_at: now };
  const { data, error } = await supabase
    .from("notes")
    .update({ ...change, updated_at: now })
    .eq("id", id)
    .select("id");
  return !error && data.length > 0;
}

export async function createNote(body: string): Promise<boolean> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("notes").insert({ body: body.slice(0, 10_000) });
  return !error;
}
