import { ArrowRight, Check, Inbox, ListChecks, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { IconBadge } from "@/components/name-icon";
import { ProgressRing } from "@/components/progress-ring";
import { card, heading, listCard, textLink } from "@/components/ui";
import { formatDate, monthOf, today as getToday } from "@/lib/dates";
import { getPlan, getTransactions } from "@/lib/flow/queries";
import { summarize } from "@/lib/flow/summary";
import { periodOf } from "@/lib/rhythm/periods";
import { getOverdueTasks, getTasks } from "@/lib/rhythm/queries";
import { getRoutines } from "@/lib/rhythm/routine-queries";
import { routinesFor } from "@/lib/rhythm/routines";
import { isOpen } from "@/lib/rhythm/tasks";
import { getNotes } from "@/lib/stash/queries";
import { splitNote } from "@/lib/stash/text";
import { MonthHero } from "./flow/month-hero";
import { RefreshOnNewDay } from "./rhythm/refresh-on-new-day";
import { RoutineRow } from "./rhythm/routine-section";
import { TaskRow } from "./rhythm/task-row";

const SHOWN = 5;

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Jakarta" }).format(new Date()),
  );
  if (hour < 4 || hour >= 18) return "Selamat malam";
  return hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : "Selamat sore";
}

export default async function HomePage() {
  const today = getToday();
  const month = monthOf(today);
  const day = periodOf("day", today);
  const [plan, transactions, tasks, overdue, routines, inbox] = await Promise.all([
    getPlan(month),
    getTransactions(month),
    getTasks(day),
    getOverdueTasks(today),
    getRoutines(),
    getNotes({ view: "inbox" }, 3),
  ]);

  const items = routinesFor(routines, day, today).filter((item) => item.state !== "skipped");
  const planned = tasks.filter((task) => task.status !== "cancelled");
  const total = items.length + planned.length;
  const openRoutines = items.filter((item) => item.state !== "done");
  const openTasks = planned.filter(isOpen);
  const done = total - openRoutines.length - openTasks.length;
  const shownRoutines = openRoutines.slice(0, SHOWN);
  const shownTasks = openTasks.slice(0, SHOWN - shownRoutines.length);
  const more = openRoutines.length + openTasks.length - shownRoutines.length - shownTasks.length;

  return (
    <>
      <RefreshOnNewDay date={today} />
      <p className="text-muted">{formatDate(today)}</p>
      <h1 className={heading}>{greeting()}</h1>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
        <section data-feature="flow">
          <Heading href="/flow" name="Flow" icon={Wallet} />
          <MonthHero summary={summarize({ ...plan, month, transactions })} />
        </section>

        <section data-feature="rhythm">
          <Heading href="/rhythm" name="Rhythm" icon={ListChecks} />
          <div className={`flex items-center gap-4 p-4 ${card}`}>
            {total > 0 ? (
              <ProgressRing done={done} total={total} />
            ) : (
              <IconBadge>
                <ListChecks aria-hidden="true" className="size-5" />
              </IconBadge>
            )}
            <div className="min-w-0">
              <p className="font-semibold">
                {total === 0
                  ? "Belum ada rencana hari ini"
                  : done === total
                    ? "Semua beres hari ini"
                    : `${done} dari ${total} selesai hari ini`}
              </p>
              {overdue.length > 0 && (
                <p className="text-sm text-muted">{overdue.length} tugas sebelumnya belum beres</p>
              )}
              {total === 0 && (
                <Link href="/rhythm/new" className={`text-sm ${textLink}`}>
                  Tambah tugas
                </Link>
              )}
            </div>
            {total > 0 && done === total && (
              <Check aria-hidden="true" className="ml-auto size-6 animate-pop text-accent" />
            )}
          </div>
          {shownRoutines.length + shownTasks.length > 0 && (
            <ul className={`mt-3 ${listCard}`}>
              {shownRoutines.map((item) => (
                <RoutineRow key={item.routine.id} item={item} scope="day" today={today} />
              ))}
              {shownTasks.map((task) => (
                <TaskRow key={task.id} task={task} today={today} />
              ))}
            </ul>
          )}
          {more > 0 && (
            <Link href="/rhythm" className={`mt-2 inline-block py-1.5 text-sm ${textLink}`}>
              {more} lainnya
            </Link>
          )}
        </section>

        <section data-feature="stash" className="lg:col-span-2">
          <Heading href="/stash" name="Stash" icon={Inbox} />
          {inbox.notes.length > 0 ? (
            <ul className={listCard}>
              {inbox.notes.map((note) => (
                <li key={note.id}>
                  <Link href={`/stash/${note.id}`} className="block px-4 py-3 transition-colors hover:bg-soft">
                    <span className="line-clamp-1 font-medium break-words">{splitNote(note.body).title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={`p-4 text-muted ${card}`}>
              Inbox kosong.{" "}
              <Link href="/stash/new" className={textLink}>
                Simpan ide
              </Link>
            </p>
          )}
        </section>
      </div>
    </>
  );
}

function Heading({ href, name, icon: Icon }: { href: string; name: string; icon: LucideIcon }) {
  return (
    <h2 className="mb-3">
      <Link href={href} className="group flex min-h-11 items-center gap-2 font-semibold">
        <Icon aria-hidden="true" className="size-5 text-accent" />
        {name}
        <ArrowRight
          aria-hidden="true"
          className="ml-auto size-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent"
        />
      </Link>
    </h2>
  );
}
