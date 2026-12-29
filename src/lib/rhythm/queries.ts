import "server-only";
import { requireUser } from "../auth";
import { fetchAll } from "../supabase/fetch-all";
import { createClient } from "../supabase/server";
import { endOf, periodOf, type Period, type Scope } from "./periods";
import type { Task } from "./types";

const COLUMNS =
  "id,title,details,kind,scope,period_start,status,event_time,weekend,source_note_id,completed_at,created_at,task_moves(from_scope,from_start,to_scope,to_start,moved_at)";

export type MovedTask = { id: string; title: string; to: Period };

async function connect() {
  await requireUser();
  return createClient();
}

/** Tugas di periode ini. Minggu dan bulan juga memuat acara pada hari-harinya. */
export async function getTasks(period: Period): Promise<Task[]> {
  const supabase = await connect();
  const own = fetchAll<Task>((from, to) =>
    supabase
      .from("tasks")
      .select(COLUMNS)
      .eq("scope", period.scope)
      .eq("period_start", period.start)
      .order("created_at")
      .order("id")
      .range(from, to),
  );
  if (period.scope === "day") return own;
  const events = fetchAll<Task>((from, to) =>
    supabase
      .from("tasks")
      .select(COLUMNS)
      .eq("kind", "event")
      .gte("period_start", period.start)
      .lte("period_start", endOf(period))
      .order("created_at")
      .order("id")
      .range(from, to),
  );
  return (await Promise.all([own, events])).flat();
}

/** Tugas yang pernah ada di periode ini lalu dipindahkan, dengan tujuan terakhirnya. */
export async function getMovedTasks(period: Period): Promise<MovedTask[]> {
  const supabase = await connect();
  type Row = {
    to_scope: Scope;
    to_start: string;
    tasks: { id: string; title: string; scope: Scope; period_start: string };
  };
  const rows = await fetchAll<Row>((from, to) =>
    supabase
      .from("task_moves")
      .select("to_scope,to_start,tasks!inner(id,title,scope,period_start)")
      .eq("from_scope", period.scope)
      .eq("from_start", period.start)
      .order("moved_at")
      .order("id")
      .range(from, to),
  );
  const latest = new Map<string, MovedTask>();
  for (const { tasks: task, to_scope, to_start } of rows) {
    // Yang sudah kembali ke periode ini tampil di daftar biasa.
    if (task.scope === period.scope && task.period_start === period.start) continue;
    latest.set(task.id, { id: task.id, title: task.title, to: { scope: to_scope, start: to_start } });
  }
  return [...latest.values()];
}

/** Tugas dari periode yang sudah lewat dan belum selesai. Acara tidak termasuk. */
export async function getOverdueTasks(today: string): Promise<Task[]> {
  const supabase = await connect();
  const passed = (["day", "week", "month"] as const)
    .map((scope) => `and(scope.eq.${scope},period_start.lt.${periodOf(scope, today).start})`)
    .join(",");
  return fetchAll<Task>((from, to) =>
    supabase
      .from("tasks")
      .select(COLUMNS)
      .in("status", ["not_started", "ongoing"])
      .neq("kind", "event")
      .or(passed)
      .order("period_start", { ascending: false })
      .order("created_at")
      .order("id")
      .range(from, to),
  );
}

export async function getAllTasks(): Promise<Task[]> {
  const supabase = await connect();
  return fetchAll<Task>((from, to) =>
    supabase.from("tasks").select(COLUMNS).order("period_start").order("id").range(from, to),
  );
}

export async function getTask(id: string): Promise<Task | null> {
  const supabase = await connect();
  const { data, error } = await supabase.from("tasks").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Gagal membaca tugas: ${error.message}`);
  return data as Task | null;
}

/** Dipakai Stash untuk menampilkan tugas yang dibuat dari sebuah catatan. */
export async function getTasksFromNote(noteId: string): Promise<{ id: string; title: string }[]> {
  const supabase = await connect();
  const { data, error } = await supabase
    .from("tasks")
    .select("id,title")
    .eq("source_note_id", noteId)
    .order("created_at");
  if (error) throw new Error(`Gagal membaca tugas: ${error.message}`);
  return data;
}
