import type { Metadata } from "next";
import { CaptureTabs } from "@/components/capture-tabs";
import { heading } from "@/components/ui";
import { getLabels } from "@/lib/stash/queries";
import { NoteForm } from "../note-form";

export const metadata: Metadata = { title: "Catatan baru" };

export default async function NewNotePage({ searchParams }: PageProps<"/stash/new">) {
  const { saved } = await searchParams;
  const labels = await getLabels();
  return (
    <>
      <CaptureTabs current="/stash/new" />
      <h1 className={heading}>Catatan baru</h1>
      {saved && (
        <p role="status" className="mt-2 text-accent">
          Tersimpan. Silakan catat berikutnya.
        </p>
      )}
      <NoteForm key={String(saved)} labels={labels} />
    </>
  );
}
