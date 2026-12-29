import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/action-button";
import { card, dangerButton, heading, primaryButton, secondaryButton, textLink } from "@/components/ui";
import { formatLongDate, formatMonth, monthOf, today } from "@/lib/dates";
import { getPockets } from "@/lib/flow/queries";
import { isActive } from "@/lib/flow/summary";
import { describeTarget, wholePercent } from "@/lib/flow/target";
import { formatRupiah } from "@/lib/money";
import { deleteTarget } from "../../actions";
import { loadTargets } from "../load";
import { TargetBar } from "../target-card";
import { TargetChart } from "../target-chart";
import { TargetForm } from "../target-form";

export const metadata: Metadata = { title: "Target tabungan" };

export default async function TargetPage({ params }: PageProps<"/flow/targets/[id]">) {
  const { id } = await params;
  const [targets, pockets] = await Promise.all([loadTargets(), getPockets()]);
  const found = targets.find(({ target }) => target.id === id);
  if (!found) notFound();
  const { target, pocket, progress } = found;
  const { outlook, reach, plan } = describeTarget(target, progress);

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/flow/targets" className={textLink}>
          Kembali ke target
        </Link>
      </p>
      <h1 className={`break-words ${heading}`}>{target.name}</h1>
      <p className="mt-1 text-sm text-muted">
        {formatLongDate(target.start_date)} sampai {formatLongDate(target.deadline)}, dari pos {pocket.name}
      </p>

      <section className={`mt-6 p-5 ${card}`}>
        <p className="text-sm text-muted">Terkumpul {wholePercent(progress.percent)}%</p>
        <p className="mt-1 text-4xl font-bold tracking-tight">{formatRupiah(progress.saved)}</p>
        <p className="text-sm text-muted">dari {formatRupiah(target.amount)}</p>
        <TargetBar target={target} progress={progress} />
        <div className="mt-4 space-y-1">
          <p className="font-medium">{outlook}</p>
          {reach && <p className="text-muted">{reach}</p>}
          {plan && <p className="text-muted">{plan}</p>}
          {progress.needed > 0 && progress.saved < target.amount && (
            <p className="text-muted">
              Untuk tercapai tepat waktu: {formatRupiah(progress.needed)} per bulan
            </p>
          )}
        </div>
        {progress.closed && (
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={`/flow/targets/new?from=${id}`} className={primaryButton}>
              Buat target lanjutan
            </Link>
            <a href="#ubah" className={secondaryButton}>
              Perpanjang tenggat
            </a>
          </div>
        )}
      </section>

      <section className={`mt-6 p-5 ${card}`}>
        <h2 className="font-semibold">Perkembangan tabungan</h2>
        <TargetChart amount={target.amount} opening={target.opening_balance} points={progress.points} />
        <details className="mt-4 text-sm">
          <summary className={`min-h-11 cursor-pointer py-3 ${textLink}`}>Lihat sebagai tabel</summary>
          <div className="overflow-x-auto">
            <table className="w-full text-right tabular-nums">
              <thead className="text-muted">
                <tr>
                  <th className="py-2 text-left font-medium">Akhir bulan</th>
                  <th className="py-2 pl-3 font-medium">Terkumpul</th>
                  <th className="py-2 pl-3 font-medium">Perkiraan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {progress.points.map((point) => (
                  <tr key={point.month}>
                    <th className="py-2 text-left font-normal">{formatMonth(point.month)}</th>
                    <td className="py-2 pl-3">{point.actual === null ? "-" : formatRupiah(point.actual)}</td>
                    <td className="py-2 pl-3">
                      {point.projected === null ? "-" : formatRupiah(point.projected)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <section id="ubah" className="mt-10 scroll-mt-4">
        <h2 className="font-semibold">Ubah target</h2>
        <TargetForm
          id={id}
          initial={target}
          pockets={pockets.filter(
            (item) =>
              item.kind === "saving" && (isActive(item, monthOf(today())) || item.id === target.pocket_id),
          )}
        />
      </section>
      <div className="mt-10">
        <ActionButton
          action={deleteTarget.bind(null, id)}
          confirm={`Hapus target ${target.name}? Setoran yang sudah dicatat tetap ada.`}
          className={dangerButton}
        >
          Hapus target
        </ActionButton>
      </div>
    </>
  );
}
