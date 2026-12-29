import { csv } from "../csv";
import { addDays, dateOf } from "../dates";
import type { Result } from "../form";
import { endOf, periodOf, samePeriod, shift, weekdayOf, type Period, type Scope } from "./periods";

export type Schedule = { effective_from: string; active: boolean; days: number[] };
export type RoutineLog = { period_start: string; status: "done" | "skipped"; marked_at: string };
export type Routine = {
  id: string;
  name: string;
  frequency: Scope;
  /** Dari yang paling lama. */
  schedules: Schedule[];
  logs: Map<string, RoutineLog>;
};

export const frequencyLabels: Record<Scope, string> = { day: "Harian", week: "Mingguan", month: "Bulanan" };
export const unitLabels: Record<Scope, string> = { day: "hari", week: "minggu", month: "bulan" };
export const weekdayNames = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

const scheduleAt = (routine: Routine, date: string) =>
  routine.schedules.findLast((schedule) => schedule.effective_from <= date);

export const currentSchedule = (routine: Routine, today: string) => scheduleAt(routine, today);

/** Minggu dan bulan mengikuti jadwal di hari terakhirnya, jadi yang dihentikan di tengah tidak ditagih. */
export function isScheduled(routine: Routine, period: Period): boolean {
  const schedule = scheduleAt(routine, endOf(period));
  if (!schedule?.active) return false;
  return routine.frequency !== "day" || schedule.days.includes(weekdayOf(period.start));
}

/** Tanggal mulai ditampilkan di Hari ini untuk rutinitas mingguan dan bulanan, atau null jika bebas. */
export function dueDate(routine: Routine, period: Period): string | null {
  const day = scheduleAt(routine, endOf(period))?.days[0];
  if (routine.frequency === "day" || !day) return null;
  const date = addDays(period.start, day - 1);
  return date > endOf(period) ? endOf(period) : date;
}

export function scheduleLabel(frequency: Scope, days: number[]): string {
  if (frequency === "day") {
    return days.length === 7 ? "Setiap hari" : days.map((day) => weekdayNames[day - 1]).join(", ");
  }
  if (!days.length) return frequency === "week" ? "Setiap minggu" : "Setiap bulan";
  return frequency === "week"
    ? `Setiap minggu, mulai ${weekdayNames[days[0] - 1]}`
    : `Setiap bulan, mulai tanggal ${days[0]}`;
}

export type PeriodState = "done" | "skipped" | "missed" | "pending" | "off";

export function stateOf(routine: Routine, period: Period, today: string): PeriodState {
  const log = routine.logs.get(period.start);
  if (log) return log.status;
  if (!isScheduled(routine, period)) return "off";
  return endOf(period) < today ? "missed" : "pending";
}

/** Hanya "missed" yang memutus streak. Dilewati dan tidak dijadwalkan tidak menambah dan tidak memutus. */
export function streaks(routine: Routine, today: string): { current: number; longest: number } {
  const first = [routine.schedules[0]?.effective_from, ...routine.logs.keys()].filter(Boolean).sort()[0];
  let current = 0;
  let longest = 0;
  if (!first) return { current, longest };
  for (
    let period = periodOf(routine.frequency, first);
    period.start <= today;
    period = shift(period, 1)
  ) {
    const state = stateOf(routine, period, today);
    if (state === "done") longest = Math.max(longest, ++current);
    if (state === "missed") current = 0;
  }
  return { current, longest };
}

export type RoutineItem = { routine: Routine; period: Period; state: PeriodState };

/**
 * Rutinitas untuk periode yang dibuka. Hari ini juga memuat rutinitas mingguan dan bulanan
 * yang sudah waktunya, sampai ditandai.
 */
export function routinesFor(routines: Routine[], period: Period, today: string): RoutineItem[] {
  if (period.start > today) return [];
  const isToday = samePeriod(period, periodOf("day", today));
  return routines.flatMap((routine) => {
    const own = periodOf(routine.frequency, period.start);
    const state = stateOf(routine, own, today);
    if (routine.frequency === period.scope) return state === "off" ? [] : [{ routine, period: own, state }];
    if (!isToday || state === "off") return [];
    const due = dueDate(routine, own);
    if (!due || due > today) return [];
    const log = routine.logs.get(own.start);
    return !log || dateOf(log.marked_at) === today ? [{ routine, period: own, state }] : [];
  });
}

/** Periode terakhir untuk ditampilkan. Harian selalu mulai Senin, supaya sejajar dengan nama harinya. */
export function recentPeriods(frequency: Scope, today: string): Period[] {
  const current = periodOf(frequency, today);
  const count = frequency === "day" ? 28 + weekdayOf(today) : 12;
  return Array.from({ length: count }, (_, index) => shift(current, index - count + 1));
}

export function parseDays(form: FormData, frequency: Scope): Result<number[]> {
  if (frequency === "day") {
    const days = [...new Set(form.getAll("weekday").map(Number))].sort((a, b) => a - b);
    if (!days.length) return { error: "Pilih minimal satu hari." };
    return days.every((day) => Number.isInteger(day) && day >= 1 && day <= 7)
      ? { value: days }
      : { error: "Hari tidak valid." };
  }
  const raw = String(form.get("due") ?? "");
  if (!raw) return { value: [] };
  const day = Number(raw);
  return Number.isInteger(day) && day >= 1 && day <= (frequency === "week" ? 7 : 31)
    ? { value: [day] }
    : { error: "Waktu mulai tidak valid." };
}

export function routinesToCsv(routines: Routine[]): string {
  return csv([
    ["Rutinitas", "Frekuensi", "Periode mulai", "Status", "Ditandai"],
    ...routines.flatMap((routine) =>
      [...routine.logs.values()].map((log) => [
        routine.name,
        frequencyLabels[routine.frequency],
        log.period_start,
        log.status === "done" ? "Selesai" : "Dilewati",
        dateOf(log.marked_at),
      ]),
    ),
  ]);
}
