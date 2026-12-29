import { dayInMonth, firstDay } from "../dates";
import { isActive } from "./summary";
import type { Pocket, RecurringEntry, RecurringItem } from "./types";

export type Suggestion = { item: RecurringItem; pocket: Pocket | undefined; date: string };

/** Biaya tetap yang belum dicatat dan yang dilewati di bulan ini, urut tanggal. */
export function suggestions(input: {
  month: string;
  today: string;
  items: RecurringItem[];
  entries: RecurringEntry[];
  pockets: Pocket[];
}) {
  const { month, today, items, entries, pockets } = input;
  const open: Suggestion[] = [];
  const skipped: RecurringItem[] = [];
  if (firstDay(month) > today) return { open, skipped };

  const recorded = new Map(
    entries.filter((entry) => entry.month === firstDay(month)).map((entry) => [entry.item_id, entry]),
  );
  for (const item of items) {
    if (item.start_month > firstDay(month)) continue;
    const entry = recorded.get(item.id);
    if (entry) {
      if (entry.transaction_id === null) skipped.push(item);
      continue;
    }
    const pocket = pockets.find(({ id }) => id === item.pocket_id);
    if (item.pocket_id && !(pocket && isActive(pocket, month))) continue;
    // Yang dibayar lebih awal memakai tanggal hari ini, bukan tanggal yang belum terjadi.
    const usual = dayInMonth(month, item.day);
    open.push({ item, pocket, date: usual > today ? today : usual });
  }
  return { open, skipped };
}
