"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isDate, today } from "@/lib/dates";
import { NOT_SAVED, text, type FormState } from "@/lib/form";
import { isPreset, isScope, periodOf, resolvePreset, type Period, type Preset } from "@/lib/rhythm/periods";
import { getTask } from "@/lib/rhythm/queries";
import { parseTask, periodFrom } from "@/lib/rhythm/tasks";
import { statusLabels, type TaskStatus } from "@/lib/rhythm/types";
import { getNote } from "@/lib/stash/queries";
import { createNote, setNoteArchived } from "@/lib/stash/service";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/uuid";

const GONE = { error: "Tugas ini sudah selesai atau dihapus. Muat ulang halaman." };

async function connect() {
  await requireUser();
  return createClient();
}

const refresh = () => revalidatePath("/", "layout");
const now = () => new Date().toISOString();

/** Periode yang sedang dibuka, dipakai saat menambah tugas di minggu atau bulan lain. */
function shownPeriod(form: FormData): Period | undefined {
  const scope = text(form, "scope");
  const start = text(form, "start");
  return isScope(scope) && isDate(start) ? periodOf(scope, start) : undefined;
}

export async function saveTask(
  id: string | null,
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const supabase = await connect();
  const current = id ? await getTask(id) : null;
  if (id && !current) return GONE;
  const { value, error } = parseTask(
    form,
    today(),
    current ? periodFrom(current) : shownPeriod(form),
  );
  if (error !== undefined) return { error };

  const noteId = id ? "" : text(form, "note");
  const note = isUuid(noteId) ? await getNote(noteId) : null;
  const result = id
    ? await supabase.from("tasks").update({ ...value, updated_at: now() }).eq("id", id).select("id")
    : await supabase
        .from("tasks")
        .insert({ ...value, source_note_id: note?.id ?? null })
        .select("id");
  if (result.error) return NOT_SAVED;
  if (!result.data.length) return GONE;
  // Jika gagal, tugasnya tetap tersimpan dan catatannya hanya tertinggal di Stash.
  if (note) await setNoteArchived(note.id, true);

  refresh();
  const next = form.get("next");
  if (next === "stay") return { saved: true };
  if (next === "again") redirect(`/rhythm/new?saved=${result.data[0].id}`);
  redirect(`/rhythm?tab=${value.scope}&date=${value.period_start}`);
}

export async function setStatus(id: string, status: TaskStatus): Promise<FormState> {
  const supabase = await connect();
  if (!Object.hasOwn(statusLabels, status)) return { error: "Status tidak valid." };
  const { data, error } = await supabase
    .from("tasks")
    .update({ status, completed_at: status === "completed" ? now() : null, updated_at: now() })
    .eq("id", id)
    .select("id");
  if (error) return NOT_SAVED;
  if (!data.length) return GONE;
  refresh();
  return { saved: true };
}

/** Riwayat perpindahan dicatat otomatis oleh trigger di database. */
async function movePeriod(id: string, period: Period, status?: TaskStatus): Promise<FormState> {
  const supabase = await connect();
  const { data, error } = await supabase
    .from("tasks")
    .update({
      scope: period.scope,
      period_start: period.start,
      ...(period.scope !== "week" && { weekend: false }),
      ...(status && { status }),
      updated_at: now(),
    })
    .eq("id", id)
    .neq("kind", "event")
    .in("status", ["not_started", "ongoing"])
    .select("id");
  if (error) return NOT_SAVED;
  if (!data.length) return GONE;
  refresh();
  return { saved: true };
}

/** Tugas yang ditunda kembali ke "belum mulai". */
export async function moveTask(id: string, preset: Preset): Promise<FormState> {
  if (!isPreset(preset)) return { error: "Pilih waktunya." };
  return movePeriod(id, resolvePreset(preset, today()), preset === "today" ? undefined : "not_started");
}

export async function startToday(id: string): Promise<FormState> {
  return movePeriod(id, resolvePreset("today", today()), "ongoing");
}

/** Menyimpan tugas ke Stash lalu membatalkannya. Catatan asalnya dikembalikan jika masih ada. */
export async function sendToStash(id: string): Promise<FormState> {
  await requireUser();
  const task = await getTask(id);
  if (!task) return GONE;
  const restored = task.source_note_id ? await setNoteArchived(task.source_note_id, false) : false;
  if (!restored && !(await createNote([task.title, task.details].filter(Boolean).join("\n")))) {
    return NOT_SAVED;
  }
  return setStatus(id, "cancelled");
}

export async function deleteTask(id: string): Promise<FormState> {
  const supabase = await connect();
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) return { error: "Belum terhapus. Periksa koneksi, lalu coba lagi." };
  refresh();
  redirect("/rhythm");
}
