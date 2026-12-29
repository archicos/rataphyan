import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/action-button";
import { dangerButton, heading, textLink } from "@/components/ui";
import { monthOf, today } from "@/lib/dates";
import { getPockets, getRecurringItems } from "@/lib/flow/queries";
import { isActive } from "@/lib/flow/summary";
import { deleteRecurring } from "../../actions";
import { RecurringForm } from "../recurring-form";

export const metadata: Metadata = { title: "Ubah biaya tetap" };

export default async function EditRecurringPage({ params }: PageProps<"/flow/recurring/[id]">) {
  const { id } = await params;
  const [items, pockets] = await Promise.all([getRecurringItems(), getPockets()]);
  const item = items.find((row) => row.id === id);
  if (!item) notFound();
  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/flow/recurring" className={textLink}>
          Kembali ke biaya tetap
        </Link>
      </p>
      <h1 className={heading}>Ubah biaya tetap</h1>
      <p className="mt-1 text-sm text-muted">Transaksi yang sudah dicatat tidak berubah.</p>
      <RecurringForm
        initial={item}
        pockets={pockets.filter(
          (pocket) => isActive(pocket, monthOf(today())) || pocket.id === item.pocket_id,
        )}
      />
      <div className="mt-10">
        <ActionButton
          action={deleteRecurring.bind(null, id)}
          confirm={`Hapus ${item.name}? Transaksi yang sudah dicatat tetap ada.`}
          className={dangerButton}
        >
          Hapus biaya tetap
        </ActionButton>
      </div>
    </>
  );
}
