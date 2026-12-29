import type { Metadata } from "next";
import { CalendarClock, ChartColumn, Download, ReceiptText, Settings2, Target, Wallet } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { MonthNav } from "@/components/month-nav";
import { IconBadge, NameIcon } from "@/components/name-icon";
import { chipLink, heading, listCard, primaryButton, textLink } from "@/components/ui";
import { formatDate, isMonth, monthOf, today } from "@/lib/dates";
import { getPlan, getRecurringEntries, getRecurringItems, getTransactions } from "@/lib/flow/queries";
import { suggestions } from "@/lib/flow/recurring";
import { summarize } from "@/lib/flow/summary";
import { typeLabels, type Transaction } from "@/lib/flow/types";
import { formatRupiah } from "@/lib/money";
import { MonthHero } from "./month-hero";
import { PocketRow } from "./pocket-row";
import { RecurringSection } from "./recurring-section";
import { loadTargets } from "./targets/load";
import { TargetCard } from "./targets/target-card";

export const metadata: Metadata = { title: "Flow" };

export default async function FlowPage({ searchParams }: PageProps<"/flow">) {
  const params = await searchParams;
  const date = today();
  const currentMonth = monthOf(date);
  const month =
    typeof params.month === "string" && isMonth(params.month) ? params.month : currentMonth;

  const [plan, transactions, items, entries, targets] = await Promise.all([
    getPlan(month),
    getTransactions(month),
    getRecurringItems(),
    getRecurringEntries(month),
    loadTargets(),
  ]);

  if (!plan.pockets.length && !transactions.length) {
    return (
      <>
        <h1 className={heading}>Flow</h1>
        <EmptyState icon={Wallet}>
          Mulai dengan membagi pemasukan bulanan Anda ke beberapa pos, misalnya makan, tempat
          tinggal, dan tabungan.
        </EmptyState>
        <Link href="/flow/plan" className={`${primaryButton} mt-6 w-full`}>
          Atur alokasi
        </Link>
      </>
    );
  }

  const summary = summarize({ ...plan, month, transactions });
  // Kemajuan target selalu sampai hari ini, jadi hanya tampil di bulan berjalan.
  const running = month === currentMonth ? targets.filter(({ progress }) => !progress.closed) : [];
  const links = [
    { href: `/flow/charts?month=${month}`, name: "Grafik", icon: ChartColumn },
    { href: "/flow/targets", name: "Target", icon: Target },
    { href: "/flow/recurring", name: "Biaya tetap", icon: CalendarClock },
    { href: `/flow/plan?month=${month}`, name: "Atur alokasi dan pos", icon: Settings2 },
  ];
  const finished = month < currentMonth;
  const filter = plan.pockets.find((pocket) => pocket.id === params.pocket);
  const listed = filter ? transactions.filter((item) => item.pocket_id === filter.id) : transactions;

  return (
    <>
      <MonthNav path="/flow" month={month} />
      <div className="mt-3">
        <MonthHero summary={summary} />
      </div>
      <nav aria-label="Menu Flow" className="mt-4 flex flex-wrap gap-2">
        {links.map(({ href, name, icon: Icon }) => (
          <Link key={name} href={href} className={chipLink(false)}>
            <Icon aria-hidden="true" className="size-4 text-accent" />
            {name}
          </Link>
        ))}
      </nav>

      <RecurringSection
        month={month}
        {...suggestions({ month, today: date, items, entries, pockets: plan.pockets })}
      />

      {[
        { title: "Pos pengeluaran", rows: summary.spending },
        { title: "Pos tabungan", rows: summary.saving },
      ].map(
        ({ title, rows }) =>
          rows.length > 0 && (
            <section key={title} className="mt-8">
              <h2 className="font-semibold">{title}</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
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

      {running.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold">Target tabungan</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {running.map(({ target, progress }) => (
              <li key={target.id}>
                <TargetCard target={target} progress={progress} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="transaksi" className="mt-10 scroll-mt-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-semibold">{filter ? `Transaksi ${filter.name}` : "Transaksi"}</h2>
          {filter ? (
            <Link href={`/flow?month=${month}#transaksi`} className={`text-sm ${textLink}`}>
              Tampilkan semua
            </Link>
          ) : (
            <a href="/flow/export" download className={`inline-flex items-center gap-2 text-sm ${textLink}`}>
              <Download aria-hidden="true" className="size-4" />
              Unduh semua (CSV)
            </a>
          )}
        </div>
        {listed.length ? (
          <TransactionList transactions={listed} names={pocketNames(plan.pockets)} />
        ) : (
          <EmptyState icon={ReceiptText}>Belum ada transaksi. Tekan tombol + untuk mencatat.</EmptyState>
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
          <ul className={`mt-1.5 ${listCard}`}>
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
                  <Link href={`/flow/${item.id}`} className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-soft">
                    <IconBadge>
                      <NameIcon name={subcategory ?? props.names.get(item.pocket_id ?? "") ?? typeLabels[item.type]} />
                    </IconBadge>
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
                    <span className={`font-semibold tabular-nums ${incoming ? "text-accent" : ""}`}>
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
