import { csv } from "../csv";
import { dateOf, isDate } from "../dates";
import { text, type Result } from "../form";
import { endOf, isPreset, periodOf, resolvePreset, type Period } from "./periods";
import { kindLabels, statusLabels, type Task, type TaskKind, type TaskMove } from "./types";

const MAX_POSTPONEMENTS = 3;

export const periodFrom = (task: Pick<Task, "scope" | "period_start">): Period => ({
  scope: task.scope,
  start: task.period_start,
});

export const isOpen = (task: Pick<Task, "status">) =>
  task.status === "not_started" || task.status === "ongoing";

/** Berapa kali ditunda sejak terakhir ditarik ke hari ini. Dimajukan tidak dihitung. */
export function postponements(moves: TaskMove[]): number {
  let count = 0;
  for (const move of moves.toSorted((a, b) => Date.parse(a.moved_at) - Date.parse(b.moved_at))) {
    if (move.to_scope === "day" && move.to_start === dateOf(move.moved_at)) {
      count = 0;
    } else if (
      endOf({ scope: move.to_scope, start: move.to_start }) >
      endOf({ scope: move.from_scope, start: move.from_start })
    ) {
      count += 1;
    }
  }
  return count;
}

/** Sudah terlalu sering ditunda, jadi pengguna diminta memutuskan. */
export const needsDecision = (task: Task) =>
  task.kind !== "event" &&
  task.status === "not_started" &&
  postponements(task.task_moves) >= MAX_POSTPONEMENTS;

export type TaskInput = Pick<
  Task,
  "title" | "details" | "kind" | "scope" | "period_start" | "event_time" | "weekend"
>;

/** Pilihan `when`: preset seperti "today", "date", atau "keep" untuk periode yang diberikan. */
export function parseTask(form: FormData, today: string, keep?: Period): Result<TaskInput> {
  const title = text(form, "title").replace(/\s+/g, " ");
  if (!title) return { error: "Nama belum diisi." };
  if (title.length > 200) return { error: "Nama maksimal 200 huruf. Tulis sisanya di detail." };
  const details = text(form, "details").replaceAll("\r\n", "\n");
  if (details.length > 10_000) return { error: "Detail maksimal 10.000 huruf." };
  const kind = (text(form, "kind") || "task") as TaskKind;
  if (!Object.hasOwn(kindLabels, kind)) return { error: "Pilih jenisnya." };

  const when = kind === "event" ? "date" : text(form, "when");
  let period: Period;
  if (when === "date") {
    const date = text(form, "date");
    if (!isDate(date)) return { error: "Tanggal tidak valid." };
    period = periodOf("day", date);
  } else if (isPreset(when)) {
    period = resolvePreset(when, today);
  } else if (when === "keep" && keep) {
    period = keep;
  } else {
    return { error: "Pilih waktunya." };
  }

  const time = kind === "event" ? text(form, "time") : "";
  if (time && !/^([01]\d|2[0-3]):[0-5]\d(:\d\d)?$/.test(time)) return { error: "Jam tidak valid." };

  return {
    value: {
      title,
      details,
      kind,
      scope: period.scope,
      period_start: period.start,
      event_time: time || null,
      weekend: period.scope === "week" && form.get("weekend") === "on",
    },
  };
}

/** Nama dan detail tugas dari isi catatan Stash. */
export function taskFromNote(body: string) {
  const [first, ...rest] = body.split("\n");
  return first.length <= 200
    ? { title: first, details: rest.join("\n").trim() }
    : { title: `${first.slice(0, 197)}...`, details: body };
}

export function tasksToCsv(tasks: Task[]): string {
  const scopes = { day: "Hari", week: "Minggu", month: "Bulan" };
  return csv([
    ["Nama", "Jenis", "Cakupan", "Mulai", "Jam", "Akhir pekan", "Status", "Selesai", "Ditunda", "Detail"],
    ...tasks.map((task) => [
      task.title,
      kindLabels[task.kind],
      scopes[task.scope],
      task.period_start,
      task.event_time?.slice(0, 5) ?? "",
      task.weekend ? "ya" : "tidak",
      statusLabels[task.status],
      task.completed_at ? dateOf(task.completed_at) : "",
      postponements(task.task_moves),
      task.details,
    ]),
  ]);
}
