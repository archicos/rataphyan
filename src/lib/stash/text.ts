import { csv } from "../csv";
import { dateOf } from "../dates";
import { text, type Result } from "../form";
import { isUuid } from "../uuid";
import type { Label, Note } from "./types";

export function parseNote(form: FormData): Result<Pick<Note, "body" | "label_id">> {
  const body = text(form, "body").replaceAll("\r\n", "\n");
  if (!body) return { error: "Catatan masih kosong." };
  if (body.length > 10_000) return { error: "Catatan maksimal 10.000 huruf." };
  const label = text(form, "label");
  if (label && !isUuid(label)) return { error: "Label tidak valid." };
  return { value: { body, label_id: label || null } };
}

/** Baris pertama menjadi judul di daftar, sisanya menjadi cuplikan. */
export function splitNote(body: string) {
  const [title, ...rest] = body.split("\n");
  return { title, rest: rest.join(" ").replace(/\s+/g, " ").trim() };
}

/**
 * Pola ILIKE untuk setiap kata. Catatan cocok jika memuat semua kata.
 * `%`, `_`, dan `\` dicari apa adanya. Supabase selalu membaca `*` sebagai `%`,
 * jadi `*` diganti `_` (tepat satu huruf apa saja).
 */
export const searchPatterns = (query: string) =>
  query
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 10)
    .map((word) => `%${word.replace(/[\\%_]/g, "\\$&").replaceAll("*", "_")}%`);

export function notesToCsv(notes: Note[], labels: Label[]): string {
  const names = new Map(labels.map((label) => [label.id, label.name]));
  return csv([
    ["Dibuat", "Label", "Catatan", "Disematkan", "Diarsipkan"],
    ...notes.map((note) => [
      dateOf(note.created_at),
      names.get(note.label_id ?? "") ?? "",
      note.body,
      note.pinned ? "ya" : "tidak",
      note.archived_at ? dateOf(note.archived_at) : "",
    ]),
  ]);
}
