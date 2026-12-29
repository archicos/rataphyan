import "server-only";
import { requireUser } from "../auth";
import { fetchAll } from "../supabase/fetch-all";
import { createClient } from "../supabase/server";
import { searchPatterns } from "./text";
import type { Label, Note } from "./types";

const COLUMNS = "id,body,label_id,pinned,archived_at,created_at";
const REVIEW_AFTER_DAYS = 7;

export type NoteFilter = { view: "inbox" | "all" | "archive"; labelId?: string; query?: string };

async function connect() {
  await requireUser();
  return createClient();
}

export async function getLabels(): Promise<Label[]> {
  const supabase = await connect();
  return fetchAll<Label>((from, to) =>
    supabase.from("labels").select("id,name").order("name").order("id").range(from, to),
  );
}

/** Yang disematkan lebih dulu, lalu yang terbaru. Pencarian juga mencakup arsip. */
export async function getNotes(filter: NoteFilter, limit: number) {
  const supabase = await connect();
  let query = supabase.from("notes").select(COLUMNS);
  if (filter.labelId) query = query.eq("label_id", filter.labelId);
  if (filter.query) {
    for (const pattern of searchPatterns(filter.query)) query = query.ilike("body", pattern);
  } else if (filter.view === "archive") {
    query = query.not("archived_at", "is", null);
  } else {
    query = query.is("archived_at", null);
    if (filter.view === "inbox") query = query.is("label_id", null);
  }
  const { data, error } = await query
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id")
    .limit(limit + 1); // Satu lebih banyak, untuk tahu apakah masih ada sisanya.
  if (error) throw new Error(`Gagal membaca catatan: ${error.message}`);
  return { notes: (data as Note[]).slice(0, limit), hasMore: data.length > limit };
}

export async function getAllNotes(): Promise<Note[]> {
  const supabase = await connect();
  return fetchAll<Note>((from, to) =>
    supabase.from("notes").select(COLUMNS).order("created_at").order("id").range(from, to),
  );
}

export async function getNote(id: string): Promise<Note | null> {
  const supabase = await connect();
  const { data, error } = await supabase.from("notes").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Gagal membaca catatan: ${error.message}`);
  return data as Note | null;
}

/** Catatan yang mengendap di Inbox, yang paling lama lebih dulu. */
export async function getReviewQueue(): Promise<{ next: Note | null; count: number }> {
  const supabase = await connect();
  const before = new Date(Date.now() - REVIEW_AFTER_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const { data, count, error } = await supabase
    .from("notes")
    .select(COLUMNS, { count: "exact" })
    .is("archived_at", null)
    .is("label_id", null)
    .lte("reviewed_at", before)
    .order("reviewed_at")
    .order("id")
    .limit(1);
  if (error) throw new Error(`Gagal membaca catatan: ${error.message}`);
  return { next: (data[0] as Note | undefined) ?? null, count: count ?? 0 };
}
