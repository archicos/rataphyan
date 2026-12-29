import Link from "next/link";
import { addMonths, formatMonth } from "@/lib/dates";

const arrow = "flex size-11 items-center justify-center rounded-lg text-xl hover:bg-surface";

export function MonthNav({ path, month }: { path: string; month: string }) {
  const previous = addMonths(month, -1);
  const next = addMonths(month, 1);
  return (
    <div className="-ml-3 flex items-center gap-1">
      <Link href={`${path}?month=${previous}`} aria-label={formatMonth(previous)} className={arrow}>
        ‹
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">{formatMonth(month)}</h1>
      <Link href={`${path}?month=${next}`} aria-label={formatMonth(next)} className={arrow}>
        ›
      </Link>
    </div>
  );
}
