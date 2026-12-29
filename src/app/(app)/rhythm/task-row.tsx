import { CalendarClock } from "lucide-react";
import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { CheckButton } from "@/components/check-button";
import { smallButton } from "@/components/ui";
import { formatDate } from "@/lib/dates";
import { periodLabel } from "@/lib/rhythm/periods";
import { isOpen, needsDecision, periodFrom, postponements } from "@/lib/rhythm/tasks";
import { statusLabels, type Task } from "@/lib/rhythm/types";
import { setStatus } from "./actions";
import { MoveButtons } from "./move-buttons";

export function TaskRow(props: { task: Task; today: string; showPeriod?: boolean }) {
  const { task, today, showPeriod } = props;
  const open = isOpen(task);
  const done = task.status === "completed";
  const details = [
    showPeriod &&
      (task.kind === "event" ? formatDate(task.period_start) : periodLabel(periodFrom(task), today)),
    task.event_time?.slice(0, 5),
    (task.status === "ongoing" || task.status === "cancelled") && statusLabels[task.status],
  ].filter(Boolean);

  return (
    <li className="flex flex-wrap items-start gap-x-1 px-2 py-1.5 transition-colors hover:bg-soft">
      <CheckButton
        checked={done}
        name={task.title}
        toggle={setStatus.bind(null, task.id, done ? "not_started" : "completed")}
      />
      <Link href={`/rhythm/${task.id}`} className="min-w-0 flex-1 py-2.5">
        <span className={`block break-words ${open ? "font-medium" : "text-muted line-through"}`}>
          {task.title}
        </span>
        {details.length > 0 && <span className="block text-sm text-muted">{details.join(", ")}</span>}
        {needsDecision(task) && (
          <span className="block text-sm font-medium text-accent">
            Sudah ditunda {postponements(task.task_moves)} kali. Masih perlu dikerjakan?
          </span>
        )}
      </Link>
      {open && task.kind !== "event" && (
        // Kartu dibungkus, jadi pilihan yang terbuka turun ke baris sendiri.
        <details className="text-sm open:w-full open:pb-2 open:pl-12">
          <summary
            aria-label={`Pindahkan ${task.title}`}
            className="group flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center gap-2 px-2 font-medium text-accent [&::-webkit-details-marker]:hidden"
          >
            <CalendarClock aria-hidden="true" className="size-5 transition-transform group-hover:-rotate-12" />
            <span className="hidden sm:inline">Pindahkan</span>
          </summary>
          <div className="flex flex-wrap gap-2">
            <MoveButtons task={task} today={today} />
            <ActionButton action={setStatus.bind(null, task.id, "cancelled")} className={smallButton}>
              Batalkan
            </ActionButton>
          </div>
        </details>
      )}
    </li>
  );
}
