import type { Metadata } from "next";
import Link from "next/link";
import { MonthNav } from "@/components/month-nav";
import { textLink } from "@/components/ui";
import { isMonth, monthOf, today } from "@/lib/dates";
import { getPlan } from "@/lib/flow/queries";
import { effective, isActive } from "@/lib/flow/summary";
import { AddPocketForm, PlanForm } from "./plan-forms";

export const metadata: Metadata = { title: "Atur alokasi" };

export default async function PlanPage({ searchParams }: PageProps<"/flow/plan">) {
  const params = await searchParams;
  const month =
    typeof params.month === "string" && isMonth(params.month) ? params.month : monthOf(today());
  const { pockets, allocations, plans } = await getPlan(month);
  const active = pockets.filter((pocket) => isActive(pocket, month));
  const archived = pockets.filter((pocket) => !isActive(pocket, month));

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href={`/flow?month=${month}`} className={textLink}>
          Kembali ke Flow
        </Link>
      </p>
      <MonthNav path="/flow/plan" month={month} />
      <p className="mt-1 max-w-prose text-sm text-muted">
        Alokasi berlaku mulai bulan ini sampai Anda mengubahnya lagi. Bulan sebelumnya tidak
        berubah.
      </p>

      <PlanForm
        key={month}
        month={month}
        income={effective(plans, month)?.planned_income ?? 0}
        rows={active.map(({ id, name, kind }) => {
          const current = effective(allocations.filter((row) => row.pocket_id === id), month);
          return { id, name, kind, amount: current?.amount ?? null, percent: current?.percent ?? null };
        })}
      />
      <AddPocketForm key={`new-${month}-${active.length}`} month={month} />

      {archived.length > 0 && (
        <section className="mt-10">
          <h2 className="font-semibold">Diarsipkan</h2>
          <ul className="mt-2">
            {archived.map((pocket) => (
              <li key={pocket.id}>
                <Link
                  href={`/flow/plan/${pocket.id}?month=${month}`}
                  className={`inline-flex min-h-11 items-center ${textLink}`}
                >
                  {pocket.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
