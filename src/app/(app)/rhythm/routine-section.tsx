import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { CheckCircle, checkButton } from "@/components/check-circle";
import { textLink } from "@/components/ui";
import { formatShortDate } from "@/lib/dates";
import type { Scope } from "@/lib/rhythm/periods";
import { dueDate, frequencyLabels, streaks, unitLabels, type RoutineItem } from "@/lib/rhythm/routines";
import { markRoutine } from "./routines/actions";

export function RoutineSection(props: { items: RoutineItem[]; scope: Scope; today: string }) {
  const { items, scope, today } = props;
  const counted = items.filter((item) => item.state !== "skipped");
  const done = counted.filter((item) => item.state === "done").length;
  return (
    <section className="mt-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-semibold">Rutinitas</h2>
        {counted.length > 0 && (
          <p className="text-sm text-muted">
            {done} dari {counted.length} selesai
          </p>
        )}
      </div>
      {items.length > 0 && (
        <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-surface">
          {items.map((item) => (
            <RoutineRow key={item.routine.id} item={item} scope={scope} today={today} />
          ))}
        </ul>
      )}
      <p className="mt-2 text-sm">
        <Link href="/rhythm/routines" className={`inline-block py-1.5 ${textLink}`}>
          {items.length ? "Atur rutinitas" : "Buat atau atur rutinitas"}
        </Link>
      </p>
    </section>
  );
}

function RoutineRow({ item, scope, today }: { item: RoutineItem; scope: Scope; today: string }) {
  const { routine, period, state } = item;
  const { id, name, frequency } = routine;
  const { current } = streaks(routine, today);
  const due = dueDate(routine, period);
  const done = state === "done";
  const skipped = state === "skipped";
  const details = [
    frequency !== scope && frequencyLabels[frequency],
    frequency === scope && due && !done && `Mulai ${formatShortDate(due)}`,
    skipped && "Dilewati",
    current > 0 && `Streak ${current} ${unitLabels[frequency]}`,
  ].filter(Boolean);

  return (
    <li className="flex items-start gap-x-1 px-2 py-1.5">
      <ActionButton
        action={markRoutine.bind(null, id, period.start, done ? null : "done")}
        label={done ? `Batalkan selesai: ${name}` : `Selesai: ${name}`}
        className={checkButton}
      >
        <CheckCircle checked={done} />
      </ActionButton>
      <Link href={`/rhythm/routines/${id}`} className="min-w-0 flex-1 py-2.5">
        <span className={`block font-medium break-words ${done || skipped ? "text-muted" : ""}`}>{name}</span>
        {details.length > 0 && <span className="block text-sm text-muted">{details.join(", ")}</span>}
      </Link>
      {!done && (
        <ActionButton
          action={markRoutine.bind(null, id, period.start, skipped ? null : "skipped")}
          label={skipped ? `Batal lewati ${name}` : `Lewati ${name}`}
          className="min-h-11 px-2 text-sm font-medium text-accent disabled:opacity-60"
        >
          {skipped ? "Batal lewati" : "Lewati"}
        </ActionButton>
      )}
    </li>
  );
}
