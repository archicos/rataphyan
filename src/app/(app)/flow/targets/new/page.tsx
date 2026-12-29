import type { Metadata } from "next";
import Link from "next/link";
import { heading, primaryButton, textLink } from "@/components/ui";
import { addDays, addMonths, firstDay, monthOf, today } from "@/lib/dates";
import { getPockets } from "@/lib/flow/queries";
import { isActive } from "@/lib/flow/summary";
import { loadTargets } from "../load";
import { TargetForm, type TargetValues } from "../target-form";

export const metadata: Metadata = { title: "Buat target" };

export default async function NewTargetPage({ searchParams }: PageProps<"/flow/targets/new">) {
  const { from } = await searchParams;
  const month = monthOf(today());
  const [pockets, targets] = await Promise.all([getPockets(), loadTargets()]);
  const choices = pockets.filter((pocket) => pocket.kind === "saving" && isActive(pocket, month));
  // Target lanjutan meneruskan saldo akhir, mulai sehari setelah tenggat sebelumnya.
  const previous = targets.find(({ target, progress }) => target.id === from && progress.closed);
  const start = previous ? addDays(previous.target.deadline, 1) : firstDay(month);
  const initial: TargetValues = {
    name: previous?.target.name ?? "",
    amount: previous?.target.amount ?? null,
    opening_balance: Math.max(previous?.progress.saved ?? 0, 0),
    pocket_id: previous?.target.pocket_id ?? choices[0]?.id ?? "",
    start_date: start,
    deadline: addDays(firstDay(addMonths(monthOf(start), 12)), -1),
  };

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/flow/targets" className={textLink}>
          Kembali ke target
        </Link>
      </p>
      <h1 className={heading}>{previous ? "Target lanjutan" : "Buat target"}</h1>
      {choices.length ? (
        <TargetForm initial={initial} pockets={choices} />
      ) : (
        <>
          <p className="mt-2 text-muted">Target diisi dari pos tabungan. Buat posnya dulu.</p>
          <Link href="/flow/plan" className={`${primaryButton} mt-6`}>
            Atur alokasi
          </Link>
        </>
      )}
    </>
  );
}
