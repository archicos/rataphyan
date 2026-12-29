import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { formatDate } from "@/lib/dates";
import { periodLabel } from "@/lib/rhythm/periods";
import { isOpen, needsDecision, periodFrom, postponements } from "@/lib/rhythm/tasks";
import { statusLabels, type Task } from "@/lib/rhythm/types";
import { setStatus } from "./actions";
import { MoveButtons, smallButton } from "./move-buttons";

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
    <li className="flex flex-wrap items-start gap-x-1 px-2 py-1.5">
      <ActionButton
        action={setStatus.bind(null, task.id, done ? "not_started" : "completed")}
        label={done ? `Batalkan selesai: ${task.title}` : `Selesai: ${task.title}`}
        className="group flex size-11 items-center justify-center disabled:opacity-60"
      >
        <span
          className={`flex size-6 items-center justify-center rounded-full border-2 ${
            done ? "border-accent bg-accent text-on-accent" : "border-muted group-hover:border-accent"
          }`}
        >
          {done && (
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5 10 17l9-10" />
            </svg>
          )}
        </span>
      </ActionButton>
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
            className="flex min-h-11 cursor-pointer list-none items-center px-2 font-medium text-accent [&::-webkit-details-marker]:hidden"
          >
            Pindahkan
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
