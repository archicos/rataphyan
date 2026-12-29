import type { Metadata } from "next";
import {
  CalendarDays,
  CalendarRange,
  CircleAlert,
  Download,
  ListTodo,
  Palmtree,
  Sun,
  Target,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { ArrowLink } from "@/components/arrow-link";
import { EmptyState } from "@/components/empty-state";
import { Segmented } from "@/components/segmented";
import { heading, listCard, textLink } from "@/components/ui";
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
  { scope: "day", name: "Hari ini", icon: Sun },
  { scope: "week", name: "Minggu", icon: CalendarRange },
  { scope: "month", name: "Bulan", icon: CalendarDays },
] as const;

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
    { name: "Acara", icon: Ticket, items: events },
    { name: "Goal", icon: Target, items: tasks.filter((task) => task.kind === "goal" && !task.weekend) },
    { name: "Tugas", icon: ListTodo, items: tasks.filter((task) => task.kind === "task" && !task.weekend) },
    { name: "Akhir pekan", icon: Palmtree, items: tasks.filter((task) => task.weekend) },
  ].filter((group) => group.items.length > 0);
  const label = periodLabel(period, today);
  const [previous, next] = [shift(period, -1), shift(period, 1)];

  return (
    <>
      <RefreshOnNewDay date={today} />
      <Segmented
        label="Cakupan"
        items={tabs.map((tab) => ({
          href: `/rhythm?tab=${tab.scope}`,
          label: tab.name,
          icon: tab.icon,
          active: tab.scope === scope,
        }))}
      />

      <div className="mt-4 -ml-3 flex items-center gap-1">
        <ArrowLink to="previous" href={href(previous)} label={periodLabel(previous, today)} />
        <h1 className={`min-w-0 ${heading}`}>{label}</h1>
        <ArrowLink to="next" href={href(next)} label={periodLabel(next, today)} />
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
        <TaskSection
          name={`Belum beres (${overdue.length})`}
          icon={CircleAlert}
          tasks={overdue} today={today} showPeriod />
      )}
      {groups.map(({ name, icon, items }) => (
        <TaskSection
          key={name}
          name={name}
          icon={icon}
          tasks={items}
          today={today}
          showPeriod={name === "Acara" && scope !== "day"}
        />
      ))}
      {tasks.length === 0 && (
        <EmptyState icon={ListTodo}>Belum ada tugas untuk {label.toLowerCase()}.</EmptyState>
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
        <a href="/rhythm/export" download className={`inline-flex items-center gap-2 ${textLink}`}>
          <Download aria-hidden="true" className="size-4" />
          Unduh semua (CSV)
        </a>
      </p>
    </>
  );
}

function TaskSection(props: { name: string; icon: LucideIcon; tasks: Task[]; today: string; showPeriod?: boolean }) {
  const Icon = props.icon;
  return (
    <section className="mt-8">
      <h2 className="flex items-center gap-2 font-semibold">
        <Icon aria-hidden="true" className="size-4 text-accent" />
        {props.name}
      </h2>
      <ul className={`mt-2 ${listCard}`}>
        {props.tasks.map((task) => (
          <TaskRow key={task.id} task={task} today={props.today} showPeriod={props.showPeriod} />
        ))}
      </ul>
    </section>
  );
}
