import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaptureTabs } from "@/components/capture-tabs";
import { heading } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { today } from "@/lib/dates";
import { taskFromNote } from "@/lib/rhythm/tasks";
import { getNote } from "@/lib/stash/queries";
import { isUuid } from "@/lib/uuid";
import { TaskForm } from "../task-form";

export const metadata: Metadata = { title: "Tugas baru" };

export default async function NewTaskPage({ searchParams }: PageProps<"/rhythm/new">) {
  await requireUser();
  const { saved, note: noteId } = await searchParams;
  const note = typeof noteId === "string" && isUuid(noteId) ? await getNote(noteId) : null;
  if (noteId && !note) notFound();

  return (
    <>
      {!note && <CaptureTabs current="/rhythm/new" />}
      <h1 className={heading}>
        {note ? "Jadikan tugas" : "Tugas baru"}
      </h1>
      {note && (
        <p className="mt-1 text-sm text-muted">Setelah disimpan, catatan asalnya masuk arsip Stash.</p>
      )}
      {saved && (
        <p role="status" className="mt-2 text-accent">
          Tersimpan. Silakan catat berikutnya.
        </p>
      )}
      <TaskForm
        key={String(saved)}
        noteId={note?.id}
        date={today()}
        initial={{
          ...(note ? taskFromNote(note.body) : { title: "", details: "" }),
          kind: "task",
          event_time: null,
          weekend: false,
        }}
      />
    </>
  );
}
