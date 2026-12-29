import type { Metadata } from "next";
import { Plus, Target } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { heading, primaryButton, textLink } from "@/components/ui";
import { loadTargets } from "./load";
import { TargetCard } from "./target-card";

export const metadata: Metadata = { title: "Target tabungan" };

export default async function TargetsPage() {
  const targets = await loadTargets();
  const groups = [
    { name: "Berjalan", items: targets.filter(({ progress }) => !progress.closed) },
    { name: "Riwayat", items: targets.filter(({ progress }) => progress.closed) },
  ];
  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/flow" className={textLink}>
          Kembali ke Flow
        </Link>
      </p>
      <h1 className={heading}>Target tabungan</h1>
      {!targets.length && (
        <EmptyState icon={Target}>
          Belum ada target. Setoran yang sudah dicatat di pos tabungan langsung ikut dihitung.
        </EmptyState>
      )}
      {groups.map(
        ({ name, items }) =>
          items.length > 0 && (
            <section key={name} className="mt-8">
              <h2 className="font-semibold">{name}</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {items.map(({ target, progress }) => (
                  <li key={target.id}>
                    <TargetCard target={target} progress={progress} />
                  </li>
                ))}
              </ul>
            </section>
          ),
      )}
      <Link href="/flow/targets/new" className={`${primaryButton} mt-8`}>
        <Plus aria-hidden="true" className="-ml-1 size-5" />
        Buat target
      </Link>
    </>
  );
}
