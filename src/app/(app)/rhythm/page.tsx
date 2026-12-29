import type { Metadata } from "next";
import Link from "next/link";
import { textLink } from "@/components/ui";
import { isDate, today as getToday } from "@/lib/dates";
import {
  dateLabel,
  isScope,
  periodLabel,
  periodOf,
  presetFor,
  samePeriod,
  shift,
  type Period,
} from "@/lib/rhythm/periods";
import { getMovedTasks, getOverdueTasks, getTasks } from "@/lib/rhythm/queries";
import { getRoutines } from "@/lib/rhythm/routine-queries";
import { routinesFor } from "@/lib/rhythm/routines";
import type { Task } from "@/lib/rhythm/types";
import { QuickAdd } from "./quick-add";
import { RefreshOnNewDay } from "./refresh-on-new-day";
import { RoutineSection } from "./routine-section";
import { TaskRow } from "./task-row";

export const metadata: Metadata = { title: "Rhythm" };

const tabs = [
  { scope: "day", name: "Hari ini" },
  { scope: "week", name: "Minggu" },
  { scope: "month", name: "Bulan" },
] as const;
const arrow = "flex size-11 shrink-0 items-center justify-center rounded-lg text-xl hover:bg-surface";

export default async function RhythmPage({ searchParams }: PageProps<"/rhythm">) {
  const params = await searchParams;
  const today = getToday();
  const scope = typeof params.tab === "string" && isScope(params.tab) ? params.tab : "day";
  const date = typeof params.date === "string" && isDate(params.date) ? params.date : today;
  const period = periodOf(scope, date);
  const current = periodOf(scope, today);
  const isCurrent = samePeriod(period, current);
  // Periode sekarang tidak memakai tanggal di alamat, supaya besok otomatis berganti.
  const href = (to: Period) =>
    samePeriod(to, current) ? `/rhythm?tab=${to.scope}` : `/rhythm?tab=${to.scope}&date=${to.start}`;

  const [tasks, moved, overdue, routines] = await Promise.all([
    getTasks(period),
    getMovedTasks(period),
    scope === "day" && isCurrent ? getOverdueTasks(today) : [],
    getRoutines(),
  ]);
  const events = tasks
    .filter((task) => task.kind === "event")
    .sort((a, b) =>
      `${a.period_start}${a.event_time ?? ""}`.localeCompare(`${b.period_start}${b.event_time ?? ""}`),
    );
  const groups = [
    { name: "Acara", items: events },
    { name: "Goal", items: tasks.filter((task) => task.kind === "goal" && !task.weekend) },
    { name: "Tugas", items: tasks.filter((task) => task.kind === "task" && !task.weekend) },
    { name: "Akhir pekan", items: tasks.filter((task) => task.weekend) },
  ].filter((group) => group.items.length > 0);
  const label = periodLabel(period, today);
  const [previous, next] = [shift(period, -1), shift(period, 1)];

  return (
    <>
      <RefreshOnNewDay date={today} />
      <nav aria-label="Cakupan" className="flex gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.scope}
            href={`/rhythm?tab=${tab.scope}`}
            aria-current={tab.scope === scope ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-lg border px-4 text-sm font-medium ${
              tab.scope === scope ? "border-accent bg-accent text-on-accent" : "border-line bg-surface"
            }`}
          >
            {tab.name}
          </Link>
        ))}
      </nav>

      <div className="mt-4 -ml-3 flex items-center gap-1">
        <Link href={href(previous)} aria-label={periodLabel(previous, today)} className={arrow}>
          ‹
        </Link>
        <h1 className="min-w-0 text-2xl font-bold tracking-tight">{label}</h1>
        <Link href={href(next)} aria-label={periodLabel(next, today)} className={arrow}>
          ›
        </Link>
      </div>
      <p className="text-sm text-muted">
        {label !== dateLabel(period) && dateLabel(period)}
        {!isCurrent && (
          <Link href={href(current)} className={`${textLink} ${label !== dateLabel(period) ? "ml-3" : ""}`}>
            Kembali ke {periodLabel(current, today).toLowerCase()}
          </Link>
        )}
      </p>

      <QuickAdd
        key={`${scope}-${period.start}`}
        when={isCurrent ? (presetFor(period, today) ?? "keep") : "keep"}
        period={period}
        label={`Tugas untuk ${label.toLowerCase()}`}
      />

      {period.start <= today && (
        <RoutineSection items={routinesFor(routines, period, today)} scope={scope} today={today} />
      )}
      {overdue.length > 0 && (
        <TaskSection name={`Belum beres (${overdue.length})`} tasks={overdue} today={today} showPeriod />
      )}
      {groups.map(({ name, items }) => (
        <TaskSection
          key={name}
          name={name}
          tasks={items}
          today={today}
          showPeriod={name === "Acara" && scope !== "day"}
        />
      ))}
      {tasks.length === 0 && (
        <p className="mt-8 text-muted">Belum ada tugas untuk {label.toLowerCase()}.</p>
      )}

      {moved.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold">Dipindahkan</h2>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            {moved.map(({ id, title, to }) => (
              <li key={id} className="break-words">
                <Link href={`/rhythm/${id}`} className="inline-block py-1.5 hover:text-ink">
                  {title}, ke {periodLabel(to, today)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 text-sm">
        <a href="/rhythm/export" download className={textLink}>
          Unduh semua (CSV)
        </a>
      </p>
    </>
  );
}

function TaskSection(props: { name: string; tasks: Task[]; today: string; showPeriod?: boolean }) {
  return (
    <section className="mt-8">
      <h2 className="font-semibold">{props.name}</h2>
      <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-surface">
        {props.tasks.map((task) => (
          <TaskRow key={task.id} task={task} today={props.today} showPeriod={props.showPeriod} />
        ))}
      </ul>
    </section>
  );
}
