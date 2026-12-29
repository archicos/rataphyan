import type { summarize } from "@/lib/flow/summary";
import { formatRupiah } from "@/lib/money";

/** Sisa uang bulan ini, dan ke mana pemasukannya pergi. */
export function MonthHero({ summary }: { summary: ReturnType<typeof summarize> }) {
  const { income, spent, saved, left } = summary;
  const total = Math.max(income, spent + Math.max(saved, 0), 1);
  const parts = [
    { label: "Pengeluaran", amount: spent, color: "bg-white" },
    { label: "Ditabung", amount: saved, color: "bg-white/55" },
  ];
  return (
    <div className="rounded-3xl bg-hero p-5 text-white shadow-card sm:p-6">
      <dl>
        <dt className="text-sm text-white/80">Belum terpakai</dt>
        <dd className="mt-1 text-4xl font-bold tracking-tight sm:text-5xl">{formatRupiah(left)}</dd>
      </dl>
      <div aria-hidden="true" className="mt-5 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-white/20">
        {parts.map(
          ({ label, amount, color }) =>
            amount > 0 && (
              <span
                key={label}
                className={`origin-left animate-grow transition-[width] duration-500 ${color}`}
                style={{ width: `${(amount / total) * 100}%` }}
              />
            ),
        )}
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
        {[{ label: "Pemasukan", amount: income, color: "bg-white/20" }, ...parts].map(({ label, amount, color }) => (
          <div key={label}>
            <dt className="flex items-center gap-2 text-sm text-white/80">
              <span aria-hidden="true" className={`size-2.5 rounded-full ${color}`} />
              {label}
            </dt>
            <dd className="font-semibold">{formatRupiah(amount)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
