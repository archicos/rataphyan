import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/action-button";
import { NameForm } from "@/components/name-form";
import { secondaryButton, textLink } from "@/components/ui";
import { formatMonth, formatShortDate, monthOf, today as getToday } from "@/lib/dates";
import { dateLabel, type Period } from "@/lib/rhythm/periods";
import { getRoutine } from "@/lib/rhythm/routine-queries";
import {
  currentSchedule,
  recentPeriods,
  scheduleLabel,
  stateOf,
  streaks,
  unitLabels,
  weekdayNames,
  type PeriodState,
  type Routine,
} from "@/lib/rhythm/routines";
import { isUuid } from "@/lib/uuid";
import { deleteRoutine, renameRoutine, setRoutineActive } from "../actions";
import { DaysForm } from "../routine-forms";

export const metadata: Metadata = { title: "Rutinitas" };

export default async function RoutinePage({ params }: PageProps<"/rhythm/routines/[id]">) {
  const { id } = await params;
  const routine = isUuid(id) ? await getRoutine(id) : null;
  if (!routine) notFound();

  const today = getToday();
  const schedule = currentSchedule(routine, today);
  const active = schedule?.active ?? false;
  const { current, longest } = streaks(routine, today);
  const unit = unitLabels[routine.frequency];

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/rhythm/routines" className={textLink}>
          Kembali ke rutinitas
        </Link>
      </p>
      <h1 className="text-2xl font-bold tracking-tight break-words">{routine.name}</h1>
      <p className="mt-1 text-sm text-muted">
        {active ? scheduleLabel(routine.frequency, schedule?.days ?? []) : "Dihentikan"}
      </p>

      <dl className="mt-6 grid max-w-xl grid-cols-2 gap-4">
        {[
          ["Streak sekarang", current],
          ["Streak terpanjang", longest],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">
              {value} {unit}
            </dd>
          </div>
        ))}
      </dl>

      <History routine={routine} today={today} />

      <NameForm
        action={renameRoutine.bind(null, id)}
        label="Nama rutinitas"
        button="Simpan nama"
        initial={routine.name}
      />
      {active && (
        <>
          <DaysForm id={id} frequency={routine.frequency} initial={schedule?.days ?? []} />
          <p className="mt-2 text-sm text-muted">Perubahan jadwal berlaku mulai hari ini.</p>
        </>
      )}

      <section className="mt-10 max-w-prose">
        <h2 className="font-semibold">{active ? "Hentikan" : "Aktifkan lagi"}</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          {active
            ? "Rutinitas ini tidak muncul lagi mulai hari ini. Riwayatnya tetap ada."
            : "Rutinitas ini akan muncul lagi dengan jadwal terakhirnya."}
        </p>
        <ActionButton action={setRoutineActive.bind(null, id, !active)} className={secondaryButton}>
          {active ? "Hentikan rutinitas" : "Aktifkan rutinitas"}
        </ActionButton>
        {!active && (
          <div className="mt-6">
            <ActionButton
              action={deleteRoutine.bind(null, id)}
              confirm={`Hapus ${routine.name} beserta seluruh riwayatnya? Tindakan ini tidak bisa dibatalkan.`}
              className="min-h-11 font-medium text-danger"
            >
              Hapus selamanya
            </ActionButton>
          </div>
        )}
      </section>
    </>
  );
}

const states: Record<PeriodState, { name: string; style: string }> = {
  done: { name: "Selesai", style: "border-accent bg-accent text-on-accent" },
  skipped: { name: "Dilewati", style: "border-dashed border-accent bg-surface" },
  missed: { name: "Terlewat", style: "border-line bg-surface text-muted line-through" },
  pending: { name: "Belum ditandai", style: "border-muted bg-surface" },
  off: { name: "Tidak dijadwalkan", style: "border-transparent text-muted" },
};

function shortLabel({ scope, start }: Period) {
  if (scope === "day") return String(Number(start.slice(8)));
  return scope === "week" ? formatShortDate(start) : formatMonth(monthOf(start)).slice(0, 3);
}

function History({ routine, today }: { routine: Routine; today: string }) {
  const daily = routine.frequency === "day";
  return (
    <section className="mt-8 max-w-xl">
      <h2 className="font-semibold">Riwayat terakhir</h2>
      {daily && (
        <div aria-hidden="true" className="mt-3 grid grid-cols-7 gap-1.5 text-center text-xs text-muted">
          {weekdayNames.map((name) => (
            <span key={name}>{name.slice(0, 3)}</span>
          ))}
        </div>
      )}
      <ol className={`mt-1.5 grid gap-1.5 ${daily ? "grid-cols-7" : "grid-cols-4"}`}>
        {recentPeriods(routine.frequency, today).map((period) => {
          const { name, style } = states[stateOf(routine, period, today)];
          return (
            <li
              key={period.start}
              className={`flex h-10 items-center justify-center rounded-lg border text-sm tabular-nums ${style}`}
            >
              <span aria-hidden="true">{shortLabel(period)}</span>
              <span className="sr-only">
                {dateLabel(period)}: {name}
              </span>
            </li>
          );
        })}
      </ol>
      <ul aria-hidden="true" className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
        {(["done", "skipped", "missed", "pending"] as const).map((state) => (
          <li key={state} className="flex items-center gap-1.5">
            <span className={`flex size-5 items-center justify-center rounded border ${states[state].style}`}>
              {state === "missed" && "1"}
            </span>
            {states[state].name}
          </li>
        ))}
      </ul>
    </section>
  );
}
