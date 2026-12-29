import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { NameForm } from "@/components/name-form";
import { textLink } from "@/components/ui";
import { getLabels } from "@/lib/stash/queries";
import { addLabel, deleteLabel, renameLabel } from "../actions";

export const metadata: Metadata = { title: "Atur label" };

export default async function LabelsPage() {
  const labels = await getLabels();
  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/stash" className={textLink}>
          Kembali ke Stash
        </Link>
      </p>
      <h1 className="text-2xl font-bold tracking-tight">Atur label</h1>
      <p className="mt-1 max-w-prose text-sm text-muted">
        Contoh: ide, tonton, beli, jelajahi. Menghapus label tidak menghapus catatannya.
      </p>
      <NameForm key={labels.length} action={addLabel} label="Label baru" button="Tambah" />

      {labels.length > 0 && (
        <ul className="mt-10 max-w-xl divide-y divide-line rounded-xl border border-line bg-surface">
          {labels.map(({ id, name }) => (
            <li key={id} className="px-5 pb-2">
              <NameForm
                action={renameLabel.bind(null, id)}
                label={`Ubah nama ${name}`}
                button="Simpan"
                initial={name}
              />
              <ActionButton
                action={deleteLabel.bind(null, id)}
                confirm={`Hapus label ${name}? Catatannya tetap ada, tanpa label.`}
                label={`Hapus label ${name}`}
                className="min-h-11 text-sm font-medium text-danger"
              >
                Hapus label
              </ActionButton>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
