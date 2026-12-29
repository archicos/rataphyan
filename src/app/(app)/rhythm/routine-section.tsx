import { Flame, Repeat, Settings2 } from "lucide-react";
import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { CheckButton } from "@/components/check-button";
import { NameIcon } from "@/components/name-icon";
import { listCard, textLink } from "@/components/ui";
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
        <h2 className="flex items-center gap-2 font-semibold">
          <Repeat aria-hidden="true" className="size-4 text-accent" />
          Rutinitas
        </h2>
        {counted.length > 0 && (
          <p className="text-sm text-muted">
            {done} dari {counted.length} selesai
          </p>
        )}
      </div>
      {items.length > 0 && (
        <ul className={`mt-2 ${listCard}`}>
          {items.map((item) => (
            <RoutineRow key={item.routine.id} item={item} scope={scope} today={today} />
          ))}
        </ul>
      )}
      <p className="mt-2 text-sm">
        <Link href="/rhythm/routines" className={`inline-flex items-center gap-2 py-1.5 ${textLink}`}>
          <Settings2 aria-hidden="true" className="size-4" />
          {items.length ? "Atur rutinitas" : "Buat atau atur rutinitas"}
        </Link>
      </p>
    </section>
  );
}

export function RoutineRow({ item, scope, today }: { item: RoutineItem; scope: Scope; today: string }) {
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
  ].filter(Boolean);

  return (
    <li className="group flex items-start gap-x-1 px-2 py-1.5 transition-colors hover:bg-soft">
      <CheckButton
        checked={done}
        name={name}
        toggle={markRoutine.bind(null, id, period.start, done ? null : "done")}
      />
      <Link href={`/rhythm/routines/${id}`} className="min-w-0 flex-1 py-2.5">
        <span className={`flex items-center gap-2 font-medium ${done || skipped ? "text-muted" : ""}`}>
          <NameIcon
            name={name}
            className="size-[1.125rem] text-accent transition-transform group-hover:scale-110 group-hover:-rotate-6"
          />
          <span className="min-w-0 break-words">{name}</span>
        </span>
        {(details.length > 0 || current > 0) && (
          <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
            {details.length > 0 && <span>{details.join(", ")}</span>}
            {current > 0 && (
              <span className="flex items-center gap-1">
                <Flame aria-hidden="true" className="size-4 text-accent" />
                Streak {current} {unitLabels[frequency]}
              </span>
            )}
          </span>
        )}
      </Link>
      {!done && (
        <ActionButton
          action={markRoutine.bind(null, id, period.start, skipped ? null : "skipped")}
          label={skipped ? `Batal lewati ${name}` : `Lewati ${name}`}
          className="min-h-11 px-2 text-sm font-medium text-accent transition active:scale-95 disabled:opacity-60"
        >
          {skipped ? "Batal lewati" : "Lewati"}
        </ActionButton>
      )}
    </li>
  );
}
