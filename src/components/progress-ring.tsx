/** Lingkaran kemajuan dengan jumlah di tengahnya. */
export function ProgressRing({ done, total }: { done: number; total: number }) {
  const length = 2 * Math.PI * 26;
  return (
    <span className="relative flex size-16 shrink-0 items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="6">
        <circle cx="32" cy="32" r="26" className="stroke-soft" />
        {done > 0 && (
          <circle
            cx="32"
            cy="32"
            r="26"
            strokeLinecap="round"
            strokeDasharray={length}
            strokeDashoffset={length * (1 - done / total)}
            className="stroke-accent transition-[stroke-dashoffset] duration-500"
          />
        )}
      </svg>
      <span className="text-sm font-bold">
        {done}/{total}
      </span>
    </span>
  );
}
