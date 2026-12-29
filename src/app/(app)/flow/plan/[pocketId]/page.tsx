import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/action-button";
import { NameForm } from "@/components/name-form";
import { secondaryButton, textLink } from "@/components/ui";
import { formatMonth, isMonth, monthOf, today } from "@/lib/dates";
import { getPockets } from "@/lib/flow/queries";
import {
  addSubcategory,
  archivePocket,
  archiveSubcategory,
  deletePocket,
  renamePocket,
} from "../../actions";

export const metadata: Metadata = { title: "Atur pos" };

export default async function PocketPage(props: PageProps<"/flow/plan/[pocketId]">) {
  const [{ pocketId }, params] = await Promise.all([props.params, props.searchParams]);
  const month =
    typeof params.month === "string" && isMonth(params.month) ? params.month : monthOf(today());
  const pocket = (await getPockets()).find((item) => item.id === pocketId);
  if (!pocket) notFound();

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href={`/flow/plan?month=${month}`} className={textLink}>
          Kembali ke alokasi
        </Link>
      </p>
      <h1 className="text-2xl font-bold tracking-tight break-words">{pocket.name}</h1>
      <p className="mt-1 text-sm text-muted">
        Pos {pocket.kind === "saving" ? "tabungan" : "pengeluaran"}
        {pocket.archived_from && `, diarsipkan mulai ${formatMonth(monthOf(pocket.archived_from))}`}
      </p>

      <NameForm
        action={renamePocket.bind(null, pocket.id)}
        label="Nama pos"
        button="Simpan nama"
        initial={pocket.name}
      />

      <section className="mt-10 max-w-xl">
        <h2 className="font-semibold">Subkategori</h2>
        {pocket.subcategories.length > 0 && (
          <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
            {pocket.subcategories.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 px-5 py-1.5">
                <span className={`min-w-0 break-words ${item.archived ? "text-muted" : ""}`}>
                  {item.name}
                  {item.archived && " (diarsipkan)"}
                </span>
                <ActionButton
                  action={archiveSubcategory.bind(null, item.id, !item.archived)}
                  label={`${item.archived ? "Aktifkan" : "Arsipkan"} ${item.name}`}
                  className="min-h-11 text-sm font-medium text-accent"
                >
                  {item.archived ? "Aktifkan" : "Arsipkan"}
                </ActionButton>
              </li>
            ))}
          </ul>
        )}
        <NameForm
          key={pocket.subcategories.length}
          action={addSubcategory.bind(null, pocket.id)}
          label="Subkategori baru"
          button="Tambah"
        />
      </section>

      <section className="mt-10 max-w-prose">
        <h2 className="font-semibold">{pocket.archived_from ? "Aktifkan lagi" : "Arsipkan pos"}</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          {pocket.archived_from
            ? "Pos ini akan muncul lagi beserta alokasi terakhirnya."
            : `Pos ini tidak dipakai lagi mulai ${formatMonth(month)}. Data bulan sebelumnya tetap ada.`}
        </p>
        <ActionButton
          action={archivePocket.bind(null, pocket.id, pocket.archived_from ? null : month)}
          className={secondaryButton}
        >
          {pocket.archived_from ? "Aktifkan pos" : `Arsipkan mulai ${formatMonth(month)}`}
        </ActionButton>
        <div className="mt-6">
          <ActionButton
            action={deletePocket.bind(null, pocket.id)}
            confirm={`Hapus pos ${pocket.name} beserta subkategori dan alokasinya?`}
            className="min-h-11 font-medium text-danger"
          >
            Hapus pos
          </ActionButton>
          <p className="text-sm text-muted">Hanya bisa jika pos belum punya transaksi.</p>
        </div>
      </section>
    </>
  );
}
