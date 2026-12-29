import type { Metadata } from "next";
import Link from "next/link";
import { heading, listCard, textLink } from "@/components/ui";
import { IconBadge, NameIcon } from "@/components/name-icon";
import { today as getToday } from "@/lib/dates";
import { getRoutines } from "@/lib/rhythm/routine-queries";
import {
  currentSchedule,
  frequencyLabels,
  scheduleLabel,
  streaks,
  unitLabels,
  type Routine,
} from "@/lib/rhythm/routines";
import { AddRoutineForm } from "./routine-forms";

export const metadata: Metadata = { title: "Atur rutinitas" };

export default async function RoutinesPage() {
  const routines = await getRoutines();
  const today = getToday();
  const active = routines.filter((routine) => currentSchedule(routine, today)?.active);
  const stopped = routines.filter((routine) => !currentSchedule(routine, today)?.active);

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/rhythm" className={textLink}>
          Kembali ke Rhythm
        </Link>
      </p>
      <h1 className={heading}>Atur rutinitas</h1>
      {active.length > 0 && <RoutineList routines={active} today={today} />}

      <section className="mt-10">
        <h2 className="font-semibold">Rutinitas baru</h2>
        <AddRoutineForm />
      </section>

      {stopped.length > 0 && (
        <section className="mt-10">
          <h2 className="font-semibold">Dihentikan</h2>
          <RoutineList routines={stopped} today={today} />
        </section>
      )}
      {routines.length > 0 && (
        <p className="mt-10 text-sm">
          <a href="/rhythm/routines/export" download className={textLink}>
            Unduh riwayat rutinitas (CSV)
          </a>
        </p>
      )}
    </>
  );
}

function RoutineList({ routines, today }: { routines: Routine[]; today: string }) {
  return (
    <ul className={`mt-4 ${listCard}`}>
      {routines.map((routine) => {
        const schedule = currentSchedule(routine, today);
        const { current } = streaks(routine, today);
        return (
          <li key={routine.id}>
            <Link href={`/rhythm/routines/${routine.id}`} className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-soft">
              <IconBadge>
                <NameIcon name={routine.name} />
              </IconBadge>
              <span className="min-w-0">
                <span className="block font-medium break-words">{routine.name}</span>
                <span className="block text-sm text-muted">
                  {schedule ? scheduleLabel(routine.frequency, schedule.days) : frequencyLabels[routine.frequency]}
                  {current > 0 && `. Streak ${current} ${unitLabels[routine.frequency]}`}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
