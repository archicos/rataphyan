import type { Metadata } from "next";
import Link from "next/link";
import { MonthNav } from "@/components/month-nav";
import { primaryButton, textLink } from "@/components/ui";
import { formatDate, isMonth, monthOf, today } from "@/lib/dates";
import { getPlan, getTransactions } from "@/lib/flow/queries";
import { summarize } from "@/lib/flow/summary";
import { typeLabels, type Transaction } from "@/lib/flow/types";
import { formatRupiah } from "@/lib/money";
import { PocketRow } from "./pocket-row";

export const metadata: Metadata = { title: "Flow" };

export default async function FlowPage({ searchParams }: PageProps<"/flow">) {
  const params = await searchParams;
  const currentMonth = monthOf(today());
  const month =
    typeof params.month === "string" && isMonth(params.month) ? params.month : currentMonth;

  const [plan, transactions] = await Promise.all([getPlan(month), getTransactions(month)]);

  if (!plan.pockets.length && !transactions.length) {
    return (
      <>
        <h1 className="text-2xl font-bold tracking-tight">Flow</h1>
        <p className="mt-2 max-w-prose text-muted">
          Mulai dengan membagi pemasukan bulanan Anda ke beberapa pos, misalnya makan, tempat
          tinggal, dan tabungan.
        </p>
        <Link href="/flow/plan" className={`${primaryButton} mt-6`}>
          Atur alokasi
        </Link>
      </>
    );
  }

  const summary = summarize({ ...plan, month, transactions });
  const finished = month < currentMonth;
  const filter = plan.pockets.find((pocket) => pocket.id === params.pocket);
  const listed = filter ? transactions.filter((item) => item.pocket_id === filter.id) : transactions;

  const stats = [
    ["Pemasukan", summary.income],
    ["Pengeluaran", summary.spent],
    ["Ditabung", summary.saved],
    ["Belum terpakai", summary.left],
  ] as const;

  return (
    <>
      <MonthNav path="/flow" month={month} />
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {stats.map(([label, amount]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className={`font-semibold tabular-nums ${amount < 0 ? "text-danger" : ""}`}>
              {formatRupiah(amount)}
            </dd>
          </div>
        ))}
      </dl>

      {[
        { title: "Pos pengeluaran", rows: summary.spending },
        { title: "Pos tabungan", rows: summary.saving },
      ].map(
        ({ title, rows }) =>
          rows.length > 0 && (
            <section key={title} className="mt-8">
              <h2 className="font-semibold">{title}</h2>
              <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
                {rows.map((row) => (
                  <li key={row.pocket.id}>
                    <PocketRow
                      row={row}
                      finished={finished}
                      href={`/flow?month=${month}&pocket=${row.pocket.id}#transaksi`}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ),
      )}

      <p className="mt-4 text-sm">
        <Link href={`/flow/plan?month=${month}`} className={textLink}>
          Atur alokasi dan pos
        </Link>
      </p>

      <section id="transaksi" className="mt-10 scroll-mt-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-semibold">{filter ? `Transaksi ${filter.name}` : "Transaksi"}</h2>
          {filter ? (
            <Link href={`/flow?month=${month}#transaksi`} className={`text-sm ${textLink}`}>
              Tampilkan semua
            </Link>
          ) : (
            <a href="/flow/export" download className={`text-sm ${textLink}`}>
              Unduh semua (CSV)
            </a>
          )}
        </div>
        {listed.length ? (
          <TransactionList transactions={listed} names={pocketNames(plan.pockets)} />
        ) : (
          <p className="mt-3 text-muted">Belum ada transaksi. Tekan tombol + untuk mencatat.</p>
        )}
      </section>
    </>
  );
}

function pocketNames(pockets: Awaited<ReturnType<typeof getPlan>>["pockets"]) {
  return new Map(
    pockets.flatMap((pocket) => [
      [pocket.id, pocket.name] as const,
      ...pocket.subcategories.map((item) => [item.id, item.name] as const),
    ]),
  );
}

function TransactionList(props: { transactions: Transaction[]; names: Map<string, string> }) {
  const days = Map.groupBy(props.transactions, (item) => item.date);
  return (
    <div className="mt-3 space-y-5">
      {[...days].map(([date, items]) => (
        <div key={date}>
          <h3 className="text-sm text-muted">{formatDate(date)}</h3>
          <ul className="mt-1.5 divide-y divide-line rounded-xl border border-line bg-surface">
            {items.map((item) => {
              const subcategory = props.names.get(item.subcategory_id ?? "");
              const details = [
                item.type !== "expense" && item.pocket_id && typeLabels[item.type],
                subcategory,
                item.note,
                item.is_combined && "gabungan",
              ].filter(Boolean);
              const incoming = item.type === "income" || item.type === "saving_out";
              return (
                <li key={item.id}>
                  <Link href={`/flow/${item.id}`} className="flex items-baseline gap-4 px-5 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium break-words">
                        {props.names.get(item.pocket_id ?? "") ?? typeLabels[item.type]}
                      </span>
                      {details.length > 0 && (
                        <span className="block text-sm break-words text-muted">
                          {details.join(", ")}
                        </span>
                      )}
                    </span>
                    <span className="font-medium tabular-nums">
                      {incoming && "+"}
                      {formatRupiah(item.amount)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
