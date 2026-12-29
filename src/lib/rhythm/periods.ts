import { addDays, addMonths, firstDay, formatDate, formatMonth, formatShortDate, monthOf } from "../dates";

export type Scope = "day" | "week" | "month";
/** `start` adalah tanggalnya, hari Seninnya, atau tanggal 1 bulannya. */
export type Period = { scope: Scope; start: string };

export const isScope = (value: string): value is Scope => ["day", "week", "month"].includes(value);

/** 1 = Senin, 7 = Minggu. */
export const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay() || 7;

/** Periode yang memuat tanggal ini. */
export function periodOf(scope: Scope, date: string): Period {
  if (scope === "day") return { scope, start: date };
  if (scope === "month") return { scope, start: firstDay(monthOf(date)) };
  return { scope, start: addDays(date, 1 - weekdayOf(date)) };
}

export function shift({ scope, start }: Period, count: number): Period {
  if (scope === "month") return { scope, start: firstDay(addMonths(monthOf(start), count)) };
  return { scope, start: addDays(start, scope === "week" ? count * 7 : count) };
}

/** Hari terakhir periode. */
export const endOf = (period: Period) => addDays(shift(period, 1).start, -1);

export const samePeriod = (a: Period, b: Period) => a.scope === b.scope && a.start === b.start;

const relativeNames: Record<Scope, [string, string, string]> = {
  day: ["Kemarin", "Hari ini", "Besok"],
  week: ["Minggu lalu", "Minggu ini", "Minggu depan"],
  month: ["Bulan lalu", "Bulan ini", "Bulan depan"],
};

export function dateLabel(period: Period): string {
  if (period.scope === "day") return formatDate(period.start);
  if (period.scope === "month") return formatMonth(monthOf(period.start));
  return `${formatShortDate(period.start)} - ${formatShortDate(endOf(period))}`;
}

/** "Besok" atau "Minggu lalu" jika dekat, selain itu tanggalnya. */
export function periodLabel(period: Period, today: string): string {
  const current = periodOf(period.scope, today);
  const near = [-1, 0, 1].findIndex((count) => samePeriod(shift(current, count), period));
  return near >= 0 ? relativeNames[period.scope][near] : dateLabel(period);
}

/** Pilihan waktu yang dihitung saat disimpan, supaya "hari ini" benar walau halaman dibuka kemarin. */
export const presets = {
  today: "Hari ini",
  tomorrow: "Besok",
  this_week: "Minggu ini",
  next_week: "Minggu depan",
  this_month: "Bulan ini",
  next_month: "Bulan depan",
} as const;
export type Preset = keyof typeof presets;

export const isPreset = (value: string): value is Preset => Object.hasOwn(presets, value);

export function resolvePreset(preset: Preset, today: string): Period {
  switch (preset) {
    case "today":
      return periodOf("day", today);
    case "tomorrow":
      return shift(periodOf("day", today), 1);
    case "this_week":
      return periodOf("week", today);
    case "next_week":
      return shift(periodOf("week", today), 1);
    case "this_month":
      return periodOf("month", today);
    case "next_month":
      return shift(periodOf("month", today), 1);
  }
}

export const presetFor = (period: Period, today: string) =>
  (Object.keys(presets) as Preset[]).find((preset) => samePeriod(resolvePreset(preset, today), period));
