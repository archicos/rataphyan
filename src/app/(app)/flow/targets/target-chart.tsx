"use client";

import { useState } from "react";
import { formatMonth, formatShortMonth } from "@/lib/dates";
import type { TargetPoint } from "@/lib/flow/target";
import { formatRupiah, formatShortRupiah } from "@/lib/money";

/** Jarak garis bantu yang mudah dibaca: 1, 2, atau 5 dikali kelipatan sepuluh. */
function niceStep(max: number) {
  const raw = max / 4;
  const size = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 5, 10].find((factor) => factor * size >= raw) ?? 10) * size;
}

const line = { fill: "none", strokeWidth: 2, vectorEffect: "non-scaling-stroke", strokeLinejoin: "round" } as const;

/** Saldo tiap akhir bulan, perkiraannya, dan garis target. Geser atau pakai tombol panah untuk melihat angkanya. */
export function TargetChart(props: { amount: number; opening: number; points: TargetPoint[] }) {
  const { amount, opening, points } = props;
  const lastFinished = points.findLastIndex((point) => point.projected === null);
  const data = [
    { label: "Awal", month: null as string | null, actual: opening as number | null, projected: null as number | null },
    ...points.map((point) => ({ ...point, label: formatMonth(point.month) })),
  ];
  // Garis perkiraan menyambung dari saldo terakhir yang sudah pasti.
  const joint = lastFinished + 1;
  const lastActual = data.findLastIndex((point) => point.actual !== null);
  const [selected, setSelected] = useState(lastActual);

  const values = data.flatMap((point) => [point.actual ?? 0, point.projected ?? 0]);
  const step = niceStep(Math.max(amount, ...values));
  const max = Math.ceil((Math.max(amount, ...values) * 1.05) / step) * step;
  const min = Math.min(0, Math.floor(Math.min(...values) / step) * step);
  const ticks = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => min + index * step);
  const x = (index: number) => (index / (data.length - 1)) * 100;
  const y = (value: number) => 100 - ((value - min) / (max - min)) * 100;
  const path = (items: [number, number][]) => items.map(([i, v], n) => `${n ? "L" : "M"}${x(i)} ${y(v)}`).join("");

  const actual = path(data.flatMap((point, i) => (point.actual === null ? [] : [[i, point.actual] as [number, number]])));
  const projected = path([
    ...(joint < data.length - 1 ? [[joint, data[joint].actual ?? opening] as [number, number]] : []),
    ...data.flatMap((point, i) => (point.projected === null ? [] : [[i, point.projected] as [number, number]])),
  ]);
  const current = data[selected];
  const every = Math.max(1, Math.ceil(points.length / 6));

  return (
    <div className="mt-3">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <Legend stroke="border-solid border-accent" name="Terkumpul" />
        {projected && <Legend stroke="border-dashed border-accent" name="Perkiraan" />}
        <Legend stroke="border-solid border-muted" name="Target" />
      </ul>
      <p aria-live="polite" className="mt-3 min-h-12 text-sm">
        <span className="text-muted">{current.month ? `Akhir ${current.label}` : "Saldo awal"}</span>
        <span className="flex flex-wrap gap-x-4 font-semibold">
          {current.actual !== null && <span>{formatRupiah(current.actual)}</span>}
          {current.projected !== null && (
            <span>
              {formatRupiah(current.projected)} <span className="font-normal text-muted">perkiraan</span>
            </span>
          )}
        </span>
      </p>
      <div className="mt-2 flex h-56 gap-2">
        <div aria-hidden="true" className="relative w-14 shrink-0 text-right text-xs text-muted">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: `${y(tick)}%` }}>
              {formatShortRupiah(tick)}
            </span>
          ))}
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Saldo tabungan per bulan"
          aria-valuemin={0}
          aria-valuemax={data.length - 1}
          aria-valuenow={selected}
          aria-valuetext={`${current.label}: ${formatRupiah(current.actual ?? current.projected ?? 0)}`}
          className="relative mr-2 min-w-0 flex-1 cursor-crosshair touch-pan-y"
          onPointerMove={(event) => select(event)}
          onPointerDown={(event) => select(event)}
          onKeyDown={(event) => {
            const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
            if (!move) return;
            event.preventDefault();
            setSelected(Math.min(Math.max(selected + move, 0), data.length - 1));
          }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
            {ticks.map((tick) => (
              <path key={tick} d={`M0 ${y(tick)}H100`} {...line} strokeWidth={1} className="stroke-line" />
            ))}
            <path d={`M${x(selected)} 0V100`} {...line} strokeWidth={1} className="stroke-muted/50" />
            <path d={`M0 ${y(amount)}H100`} {...line} className="stroke-muted" />
            {projected && <path d={projected} {...line} strokeDasharray="5 5" className="stroke-accent" />}
            <path d={actual} {...line} className="stroke-accent" />
          </svg>
          {[current.projected, current.actual].map(
            (value, index) =>
              value !== null && (
                <span
                  key={index}
                  aria-hidden="true"
                  className={`absolute size-3 -translate-1/2 rounded-full border-2 ${index ? "border-surface bg-accent" : "border-accent bg-surface"}`}
                  style={{ left: `${x(selected)}%`, top: `${y(value)}%` }}
                />
              ),
          )}
        </div>
      </div>
      <div aria-hidden="true" className="relative mt-2 mr-2 ml-16 h-4 text-xs text-muted">
        {points.map(
          (point, index) =>
            index % every === 0 && (
              <span key={point.month} className="absolute -translate-x-1/2" style={{ left: `${x(index + 1)}%` }}>
                {formatShortMonth(point.month)}
              </span>
            ),
        )}
      </div>
    </div>
  );

  function select(event: React.PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.round(((event.clientX - box.left) / box.width) * (data.length - 1));
    setSelected(Math.min(Math.max(index, 0), data.length - 1));
  }
}

function Legend({ stroke, name }: { stroke: string; name: string }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden="true" className={`w-5 border-t-2 ${stroke}`} />
      {name}
    </li>
  );
}
