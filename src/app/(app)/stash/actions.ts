"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { NOT_SAVED, parseName, type FormState } from "@/lib/form";
import { parseNote } from "@/lib/stash/text";
import { createClient } from "@/lib/supabase/server";

const NOT_DELETED = { error: "Belum terhapus. Periksa koneksi, lalu coba lagi." };
const LABEL_TAKEN = { error: "Label dengan nama ini sudah ada." };
const UNIQUE_VIOLATION = "23505";

async function connect() {
  await requireUser();
  return createClient();
}

const refresh = () => revalidatePath("/", "layout");
const now = () => new Date().toISOString();

// --- Catatan ---

export async function saveNote(
  id: string | null,
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const supabase = await connect();
  const { value, error } = parseNote(form);
  if (error !== undefined) return { error };

  const result = id
    ? await supabase.from("notes").update({ ...value, updated_at: now() }).eq("id", id).select("id")
    : await supabase.from("notes").insert(value).select("id");
  if (result.error) return NOT_SAVED;
  if (!result.data.length) return { error: "Catatan ini sudah dihapus." };

  refresh();
  if (form.get("next") === "again") redirect(`/stash/new?saved=${result.data[0].id}`);
  redirect(value.label_id ? `/stash?label=${value.label_id}` : "/stash");
}

type Change = {
  label_id?: string;
  pinned?: boolean;
  archived_at?: string | null;
  reviewed_at?: string;
};

async function changeNote(id: string, change: Change): Promise<FormState> {
  const supabase = await connect();
  const { error } = await supabase.from("notes").update({ ...change, updated_at: now() }).eq("id", id);
  if (error) return NOT_SAVED;
  refresh();
  return { saved: true };
}

export async function labelNote(id: string, labelId: string) {
  return changeNote(id, { label_id: labelId });
}

export async function pinNote(id: string, pinned: boolean) {
  return changeNote(id, { pinned });
}

/** Catatan yang dikembalikan dari arsip baru ditawarkan untuk ditinjau seminggu lagi. */
export async function archiveNote(id: string, archived: boolean) {
  return changeNote(id, archived ? { archived_at: now() } : { archived_at: null, reviewed_at: now() });
}

export async function skipNote(id: string) {
  return changeNote(id, { reviewed_at: now() });
}

/** Hanya catatan di arsip yang bisa dihapus. */
export async function deleteNote(id: string): Promise<FormState> {
  const supabase = await connect();
  const { error } = await supabase.from("notes").delete().eq("id", id).not("archived_at", "is", null);
  if (error) return NOT_DELETED;
  refresh();
  redirect("/stash?view=archive");
}

// --- Label ---

export async function addLabel(_previous: FormState, form: FormData): Promise<FormState> {
  const supabase = await connect();
  const { value, error } = parseName(form);
  if (error !== undefined) return { error };
  const result = await supabase.from("labels").insert({ name: value });
  if (result.error) return result.error.code === UNIQUE_VIOLATION ? LABEL_TAKEN : NOT_SAVED;
  refresh();
  return { saved: true };
}

export async function renameLabel(id: string, _previous: FormState, form: FormData): Promise<FormState> {
  const supabase = await connect();
  const { value, error } = parseName(form);
  if (error !== undefined) return { error };
  const result = await supabase.from("labels").update({ name: value }).eq("id", id);
  if (result.error) return result.error.code === UNIQUE_VIOLATION ? LABEL_TAKEN : NOT_SAVED;
  refresh();
  return { saved: true };
}

export async function deleteLabel(id: string): Promise<FormState> {
  const supabase = await connect();
  const { error } = await supabase.from("labels").delete().eq("id", id);
  if (error) return NOT_DELETED;
  refresh();
  return { saved: true };
}
