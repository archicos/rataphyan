import { firstDay } from "../dates";
import type { Allocation, AllocationValue, MonthPlan, Pocket, Transaction } from "./types";

/** Baris terakhir yang mulai berlaku pada atau sebelum bulan ini. */
export function effective<T extends { month: string }>(rows: T[], month: string): T | null {
  let found: T | null = null;
  for (const row of rows) {
    if (row.month <= firstDay(month) && (!found || row.month > found.month)) found = row;
  }
  return found;
}

export const allocatedAmount = (value: AllocationValue, plannedIncome: number) =>
  value.amount ?? Math.round((plannedIncome * (value.percent ?? 0)) / 100);

export const isActive = (pocket: Pocket, month: string) =>
  !pocket.archived_from || firstDay(month) < pocket.archived_from;

export type PocketSummary = {
  pocket: Pocket;
  planned: number;
  actual: number;
  /** Realisasi dikurangi alokasi. */
  diff: number;
  /** Null jika alokasinya nol. */
  diffPercent: number | null;
};

/** `transactions` hanya berisi transaksi pada bulan yang diringkas. */
export function summarize(input: {
  month: string;
  pockets: Pocket[];
  allocations: Allocation[];
  plans: MonthPlan[];
  transactions: Transaction[];
}) {
  const { month, pockets, allocations, plans, transactions } = input;
  const plannedIncome = effective(plans, month)?.planned_income ?? 0;

  const totals = { income: 0, expense: 0, saving_in: 0, saving_out: 0 };
  const actuals = new Map<string, number>();
  for (const { type, amount, pocket_id } of transactions) {
    totals[type] += amount;
    if (pocket_id) {
      const signed = type === "saving_out" ? -amount : amount;
      actuals.set(pocket_id, (actuals.get(pocket_id) ?? 0) + signed);
    }
  }

  const rows: PocketSummary[] = [];
  for (const pocket of pockets) {
    const allocation = isActive(pocket, month)
      ? effective(allocations.filter((row) => row.pocket_id === pocket.id), month)
      : null;
    if (!allocation && !actuals.has(pocket.id)) continue;
    const planned = allocation ? allocatedAmount(allocation, plannedIncome) : 0;
    const actual = actuals.get(pocket.id) ?? 0;
    const diff = actual - planned;
    rows.push({ pocket, planned, actual, diff, diffPercent: planned ? (diff / planned) * 100 : null });
  }

  const saved = totals.saving_in - totals.saving_out;
  return {
    plannedIncome,
    unallocated: plannedIncome - rows.reduce((sum, row) => sum + row.planned, 0),
    income: totals.income,
    spent: totals.expense,
    saved,
    left: totals.income - totals.expense - saved,
    // Yang paling melebihi alokasi di atas, sisanya sesuai urutan pos.
    spending: rows
      .filter((row) => row.pocket.kind === "spending")
      .sort((a, b) => Math.max(b.diff, 0) - Math.max(a.diff, 0)),
    saving: rows.filter((row) => row.pocket.kind === "saving"),
  };
}
