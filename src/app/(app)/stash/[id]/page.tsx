import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/action-button";
import { secondaryButton, textLink } from "@/components/ui";
import { dateOf, formatLongDate } from "@/lib/dates";
import { getTasksFromNote } from "@/lib/rhythm/queries";
import { getLabels, getNote } from "@/lib/stash/queries";
import { isUuid } from "@/lib/uuid";
import { archiveNote, deleteNote, pinNote } from "../actions";
import { NoteForm } from "../note-form";

export const metadata: Metadata = { title: "Ubah catatan" };

export default async function NotePage({ params }: PageProps<"/stash/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [note, labels, tasks] = await Promise.all([getNote(id), getLabels(), getTasksFromNote(id)]);
  if (!note) notFound();

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/stash" className={textLink}>
          Kembali ke Stash
        </Link>
      </p>
      <h1 className="text-2xl font-bold tracking-tight">Ubah catatan</h1>
      <p className="mt-1 text-sm text-muted">
        Dibuat {formatLongDate(dateOf(note.created_at))}
        {note.archived_at && `, diarsipkan ${formatLongDate(dateOf(note.archived_at))}`}
      </p>
      {tasks.map((task) => (
        <p key={task.id} className="mt-1 text-sm break-words">
          Dijadikan tugas:{" "}
          <Link href={`/rhythm/${task.id}`} className={textLink}>
            {task.title}
          </Link>
        </p>
      ))}
      <NoteForm note={note} labels={labels} />

      <div className="mt-10 flex flex-wrap items-start gap-3">
        <Link href={`/rhythm/new?note=${id}`} className={secondaryButton}>
          Jadikan tugas
        </Link>
        <ActionButton action={pinNote.bind(null, id, !note.pinned)} className={secondaryButton}>
          {note.pinned ? "Lepas sematan" : "Sematkan"}
        </ActionButton>
        <ActionButton action={archiveNote.bind(null, id, !note.archived_at)} className={secondaryButton}>
          {note.archived_at ? "Keluarkan dari arsip" : "Arsipkan"}
        </ActionButton>
        {note.archived_at && (
          <ActionButton
            action={deleteNote.bind(null, id)}
            confirm="Hapus catatan ini selamanya? Tindakan ini tidak bisa dibatalkan."
            className="h-12 px-2 font-medium text-danger"
          >
            Hapus selamanya
          </ActionButton>
        )}
      </div>
    </>
  );
}
