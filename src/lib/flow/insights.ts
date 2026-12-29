import { monthOf } from "../dates";
import { summarize } from "./summary";
import type { Allocation, MonthPlan, Pocket, PocketKind, Transaction } from "./types";

/** Boros buruk untuk pengeluaran, kurang buruk untuk tabungan. */
export const isBad = (kind: PocketKind, diff: number) => (kind === "spending" ? diff > 0 : diff < 0);

export type PocketTrend = {
  pocket: Pocket;
  /** Null jika bulannya belum dipakai mencatat atau posnya belum ada. */
  months: { month: string; diff: number | null }[];
};

/** Selisih setiap pos di beberapa bulan. Yang paling sering meleset di atas. */
export function pocketTrends(input: {
  months: string[];
  pockets: Pocket[];
  allocations: Allocation[];
  plans: MonthPlan[];
  transactions: Transaction[];
}): PocketTrend[] {
  const { months, transactions, ...plan } = input;
  const byMonth = Map.groupBy(transactions, (item) => monthOf(item.date));
  const summaries = months.map((month) => {
    const own = byMonth.get(month);
    const summary = own && summarize({ ...plan, month, transactions: own });
    return new Map(
      summary && [...summary.spending, ...summary.saving].map((row) => [row.pocket.id, row.diff] as const),
    );
  });
  const missed = (trend: PocketTrend) =>
    trend.months.filter(({ diff }) => diff !== null && isBad(trend.pocket.kind, diff)).length;
  return plan.pockets
    .map((pocket) => ({
      pocket,
      months: months.map((month, index) => ({ month, diff: summaries[index].get(pocket.id) ?? null })),
    }))
    .filter((trend) => trend.months.some(({ diff }) => diff !== null))
    .sort((a, b) => missed(b) - missed(a));
}
