"use client";

import { useState } from "react";
import { NameIcon } from "@/components/name-icon";
import { formatMonth, formatShortMonth } from "@/lib/dates";
import { isBad, type PocketTrend } from "@/lib/flow/insights";
import { formatRupiah } from "@/lib/money";

function describe(diff: number | null) {
  if (diff === null) return "belum ada catatan";
  if (diff === 0) return "sesuai alokasi";
  return `${diff > 0 ? "lebih" : "kurang"} ${formatRupiah(Math.abs(diff))}`;
}

/** Selisih satu pos. Semua pos memakai skala yang sama, jadi tinggi batangnya bisa dibandingkan. */
export function TrendBars({ trend, scale }: { trend: PocketTrend; scale: number }) {
  const { pocket, months } = trend;
  const [selected, setSelected] = useState(months.length - 1);
  const current = months[selected];
  return (
    <>
      <h3 className="flex items-center gap-2 font-medium">
        <NameIcon name={pocket.name} className="size-4 text-accent" />
        <span className="min-w-0 break-words">{pocket.name}</span>
      </h3>
      <p aria-live="polite" className="text-sm text-muted">
        {formatMonth(current.month)}: <span className="font-medium text-ink">{describe(current.diff)}</span>
      </p>
      <div className="relative mt-3 grid grid-cols-6 gap-1">
        <span aria-hidden="true" className="absolute inset-x-0 top-12 border-t border-muted/50" />
        {months.map(({ month, diff }, index) => {
          const height = `${(Math.abs(diff ?? 0) / scale) * 100}%`;
          const color = diff !== null && isBad(pocket.kind, diff) ? "bg-danger" : "bg-accent";
          return (
            <button
              key={month}
              type="button"
              aria-pressed={index === selected}
              aria-label={`${formatMonth(month)}: ${describe(diff)}`}
              onClick={() => setSelected(index)}
              onPointerEnter={() => setSelected(index)}
              onFocus={() => setSelected(index)}
              className={`rounded-lg text-xs transition-colors ${index === selected ? "bg-soft font-semibold" : "text-muted"}`}
            >
              <span aria-hidden="true" className="flex h-12 items-end justify-center">
                {diff !== null && diff > 0 && (
                  <span className={`min-h-0.5 w-4 rounded-t-sm ${color}`} style={{ height }} />
                )}
              </span>
              <span aria-hidden="true" className="flex h-12 items-start justify-center">
                {diff !== null && diff < 0 && (
                  <span className={`min-h-0.5 w-4 rounded-b-sm ${color}`} style={{ height }} />
                )}
                {diff === null && <span className="pt-1">-</span>}
              </span>
              <span className="block py-1.5">{formatShortMonth(month)}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
