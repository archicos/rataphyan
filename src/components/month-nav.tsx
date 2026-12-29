import { addMonths, formatMonth } from "@/lib/dates";
import { ArrowLink } from "./arrow-link";
import { heading } from "./ui";

export function MonthNav({ path, month }: { path: string; month: string }) {
  const previous = addMonths(month, -1);
  const next = addMonths(month, 1);
  return (
    <div className="-ml-3 flex items-center gap-1">
      <ArrowLink to="previous" href={`${path}?month=${previous}`} label={formatMonth(previous)} />
      <h1 className={heading}>{formatMonth(month)}</h1>
      <ArrowLink to="next" href={`${path}?month=${next}`} label={formatMonth(next)} />
    </div>
  );
}
