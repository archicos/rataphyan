import type { Metadata } from "next";
import { ChartColumn, CircleAlert } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { MonthNav } from "@/components/month-nav";
import { NameIcon } from "@/components/name-icon";
import { card, textLink } from "@/components/ui";
import { addMonths, formatMonth, isMonth, monthOf, monthsBetween, today } from "@/lib/dates";
import { isBad, pocketTrends } from "@/lib/flow/insights";
import { getPlan, getTransactions } from "@/lib/flow/queries";
import { summarize } from "@/lib/flow/summary";
import { formatRupiah } from "@/lib/money";
import { TrendBars } from "./trend-bars";

export const metadata: Metadata = { title: "Grafik" };

const MONTHS = 6;

export default async function ChartsPage({ searchParams }: PageProps<"/flow/charts">) {
  const params = await searchParams;
  const current = monthOf(today());
  const month = typeof params.month === "string" && isMonth(params.month) ? params.month : current;
  // Bulan berjalan belum bisa dinilai, jadi selisihnya berakhir di bulan terakhir yang selesai.
  const last = month < current ? month : addMonths(current, -1);
  const months = monthsBetween(addMonths(last, 1 - MONTHS), last);

  const [plan, transactions, history] = await Promise.all([
    getPlan(month > last ? month : last),
    getTransactions(month),
    getTransactions(months[0], last),
  ]);
  const summary = summarize({ ...plan, month, transactions });
  const rows = [...summary.spending, ...summary.saving];
  const max = Math.max(...rows.flatMap((row) => [row.planned, row.actual]), 1);
  const trends = pocketTrends({ ...plan, months, transactions: history });
  const scale = Math.max(...trends.flatMap((trend) => trend.months.map(({ diff }) => Math.abs(diff ?? 0))), 1);

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href={`/flow?month=${month}`} className={textLink}>
          Kembali ke Flow
        </Link>
      </p>
      <MonthNav path="/flow/charts" month={month} />

      <section className="mt-6">
        <h2 className="font-semibold">Alokasi dan realisasi</h2>
        {rows.length ? (
          <div className={`mt-3 p-5 ${card}`}>
            <ul className="flex gap-4 text-sm text-muted">
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="size-3 rounded-sm bg-muted/50" />
                Alokasi
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="size-3 rounded-sm bg-accent" />
                Realisasi
              </li>
            </ul>
            <ul className="mt-5 space-y-5">
              {rows.map(({ pocket, planned, actual, diff, diffPercent }) => {
                const bad = isBad(pocket.kind, diff) && (pocket.kind === "spending" || month < current);
                return (
                  <li key={pocket.id}>
                    <Link href={`/flow?month=${month}&pocket=${pocket.id}#transaksi`} className="group block">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <span className="flex min-w-0 items-center gap-2 font-medium group-hover:text-accent">
                          <NameIcon name={pocket.name} className="size-4 text-accent" />
                          <span className="min-w-0 break-words">{pocket.name}</span>
                        </span>
                        <span
                          className={`flex items-center gap-1 text-sm tabular-nums ${bad ? "font-medium text-danger" : "text-muted"}`}
                        >
                          {bad && <CircleAlert aria-hidden="true" className="size-4" />}
                          Selisih {diff > 0 && "+"}
                          {formatRupiah(diff)}
                          {diffPercent !== null && ` (${Math.round(diffPercent)}%)`}
                        </span>
                      </span>
                      <Bar name="Alokasi" amount={planned} max={max} color="bg-muted/50" />
                      <Bar name="Realisasi" amount={actual} max={max} color="bg-accent" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <EmptyState icon={ChartColumn}>Belum ada alokasi atau transaksi di {formatMonth(month)}.</EmptyState>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-semibold">Selisih {MONTHS} bulan terakhir</h2>
        <p className="mt-1 max-w-prose text-sm text-muted">
          {formatMonth(months[0])} sampai {formatMonth(last)}. Batang ke atas berarti lebih dari alokasi, ke bawah
          berarti kurang. Merah berarti boros atau kurang menabung. Tekan batangnya untuk melihat angkanya.
        </p>
        {trends.length ? (
          <>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {trends.map((trend) => (
                <li key={trend.pocket.id} className={`p-4 ${card}`}>
                  <TrendBars trend={trend} scale={scale} />
                </li>
              ))}
            </ul>
            <details className="mt-3 text-sm">
              <summary className={`min-h-11 cursor-pointer py-3 ${textLink}`}>Lihat sebagai tabel</summary>
              <div className="overflow-x-auto">
                <table className="w-full text-right whitespace-nowrap tabular-nums">
                  <thead className="text-muted">
                    <tr>
                      <th className="py-2 text-left font-medium">Pos</th>
                      {months.map((item) => (
                        <th key={item} className="py-2 pl-4 font-medium">
                          {formatMonth(item)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {trends.map((trend) => (
                      <tr key={trend.pocket.id}>
                        <th className="py-2 text-left font-normal">{trend.pocket.name}</th>
                        {trend.months.map(({ month: item, diff }) => (
                          <td key={item} className="py-2 pl-4">
                            {diff === null ? "-" : `${diff > 0 ? "+" : ""}${formatRupiah(diff)}`}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        ) : (
          <EmptyState icon={ChartColumn}>Grafik ini terisi setelah satu bulan pencatatan selesai.</EmptyState>
        )}
      </section>
    </>
  );
}

function Bar(props: { name: string; amount: number; max: number; color: string }) {
  return (
    <span className="mt-1 grid grid-cols-[1fr_6.5rem] items-center gap-2">
      <span aria-hidden="true">
        <span
          className={`block h-2.5 origin-left animate-grow rounded-r-sm ${props.color}`}
          style={{ width: `${(Math.max(props.amount, 0) / props.max) * 100}%` }}
        />
      </span>
      <span className="text-right text-sm tabular-nums">
        <span className="sr-only">{props.name} </span>
        {formatRupiah(props.amount)}
      </span>
    </span>
  );
}
