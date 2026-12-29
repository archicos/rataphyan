import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/action-button";
import { textLink } from "@/components/ui";
import { dateOf, formatLongDate, today as getToday } from "@/lib/dates";
import { periodLabel } from "@/lib/rhythm/periods";
import { getTask } from "@/lib/rhythm/queries";
import { isOpen, needsDecision, periodFrom, postponements } from "@/lib/rhythm/tasks";
import { statusLabels, type TaskStatus } from "@/lib/rhythm/types";
import { isUuid } from "@/lib/uuid";
import { deleteTask, sendToStash, setStatus, startToday } from "../actions";
import { MoveButtons, smallButton } from "../move-buttons";
import { TaskForm } from "../task-form";

export const metadata: Metadata = { title: "Ubah tugas" };

export default async function TaskPage({ params }: PageProps<"/rhythm/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const task = await getTask(id);
  if (!task) notFound();

  const today = getToday();
  const period = periodFrom(task);
  const moves = task.task_moves.toSorted((a, b) => Date.parse(a.moved_at) - Date.parse(b.moved_at));

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href={`/rhythm?tab=${task.scope}&date=${task.period_start}`} className={textLink}>
          Kembali ke {periodLabel(period, today)}
        </Link>
      </p>
      <h1 className="text-2xl font-bold tracking-tight">Ubah tugas</h1>
      {task.source_note_id && (
        <p className="mt-1 text-sm">
          <Link href={`/stash/${task.source_note_id}`} className={textLink}>
            Lihat catatan asal
          </Link>
        </p>
      )}

      {needsDecision(task) && (
        <section className="mt-6 max-w-xl rounded-xl border border-line bg-surface p-5">
          <h2 className="font-semibold">Masih perlu dikerjakan?</h2>
          <p className="mt-1 mb-4 text-sm text-muted">
            Tugas ini sudah ditunda {postponements(task.task_moves)} kali.
          </p>
          <div className="flex flex-wrap gap-2">
            <ActionButton action={startToday.bind(null, id)} className={smallButton}>
              Kerjakan hari ini
            </ActionButton>
            <ActionButton action={setStatus.bind(null, id, "cancelled")} className={smallButton}>
              Batalkan tugas
            </ActionButton>
            <ActionButton action={sendToStash.bind(null, id)} className={smallButton}>
              Simpan ke Stash
            </ActionButton>
          </div>
        </section>
      )}

      <section className="mt-6">
        <h2 className="text-sm font-medium">Status</h2>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {(Object.keys(statusLabels) as TaskStatus[]).map((status) => (
            <ActionButton
              key={status}
              action={setStatus.bind(null, id, status)}
              pressed={task.status === status}
              className={`min-h-11 rounded-lg border px-4 font-medium disabled:opacity-60 ${
                task.status === status ? "border-accent bg-accent text-on-accent" : "border-line bg-surface"
              }`}
            >
              {statusLabels[status]}
            </ActionButton>
          ))}
        </div>
      </section>
      {isOpen(task) && task.kind !== "event" && (
        <section className="mt-6">
          <h2 className="text-sm font-medium">Pindahkan ke</h2>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <MoveButtons task={task} today={today} />
          </div>
        </section>
      )}

      <TaskForm
        id={id}
        initial={task}
        date={task.scope === "day" ? task.period_start : today}
        keep={{ label: periodLabel(period, today), isWeek: task.scope === "week" }}
      />

      {moves.length > 0 && (
        <section className="mt-10 text-sm">
          <h2 className="font-semibold">Riwayat perpindahan</h2>
          <ul className="mt-2 space-y-1 text-muted">
            {moves.map((move) => (
              <li key={move.moved_at}>
                {formatLongDate(dateOf(move.moved_at))}: dari{" "}
                {periodLabel({ scope: move.from_scope, start: move.from_start }, today)} ke{" "}
                {periodLabel({ scope: move.to_scope, start: move.to_start }, today)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-10">
        <ActionButton
          action={deleteTask.bind(null, id)}
          confirm="Hapus tugas ini beserta riwayatnya? Tindakan ini tidak bisa dibatalkan."
          className="min-h-11 font-medium text-danger"
        >
          Hapus tugas
        </ActionButton>
      </div>
    </>
  );
}
