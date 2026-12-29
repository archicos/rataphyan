import type { Metadata } from "next";
import Link from "next/link";
import { IconBadge, NameIcon } from "@/components/name-icon";
import { heading, listCard, textLink } from "@/components/ui";
import { monthOf, today } from "@/lib/dates";
import { getPockets, getRecurringItems } from "@/lib/flow/queries";
import { isActive } from "@/lib/flow/summary";
import { typeLabels } from "@/lib/flow/types";
import { formatRupiah } from "@/lib/money";
import { RecurringForm } from "./recurring-form";

export const metadata: Metadata = { title: "Biaya tetap" };

export default async function RecurringPage() {
  const [items, pockets] = await Promise.all([getRecurringItems(), getPockets()]);
  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/flow" className={textLink}>
          Kembali ke Flow
        </Link>
      </p>
      <h1 className={heading}>Biaya tetap</h1>
      <p className="mt-1 max-w-prose text-sm text-muted">
        Diusulkan setiap bulan di Flow. Uangnya baru dihitung setelah Anda menekan Catat.
      </p>
      {items.length > 0 && (
        <ul className={`mt-6 ${listCard}`}>
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/flow/recurring/${item.id}`}
                className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-soft"
              >
                <IconBadge>
                  <NameIcon name={item.name} />
                </IconBadge>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium break-words">{item.name}</span>
                  <span className="block text-sm break-words text-muted">
                    Tanggal {item.day},{" "}
                    {pockets.find((pocket) => pocket.id === item.pocket_id)?.name ?? typeLabels[item.type]}
                  </span>
                </span>
                <span className="font-semibold tabular-nums">{formatRupiah(item.amount)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <section className="mt-10">
        <h2 className="font-semibold">Tambah biaya tetap</h2>
        <RecurringForm pockets={pockets.filter((pocket) => isActive(pocket, monthOf(today())))} />
      </section>
    </>
  );
}
