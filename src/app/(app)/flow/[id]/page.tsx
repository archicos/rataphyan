import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/action-button";
import { monthOf, today } from "@/lib/dates";
import { getPockets, getTransaction } from "@/lib/flow/queries";
import { isActive } from "@/lib/flow/summary";
import { isUuid } from "@/lib/uuid";
import { deleteTransaction } from "../actions";
import { TransactionForm } from "../transaction-form";

export const metadata: Metadata = { title: "Ubah transaksi" };

export default async function EditTransactionPage({ params }: PageProps<"/flow/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [transaction, pockets] = await Promise.all([getTransaction(id), getPockets()]);
  if (!transaction) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Ubah transaksi</h1>
      <TransactionForm
        initial={transaction}
        pockets={pockets.filter(
          (pocket) => isActive(pocket, monthOf(today())) || pocket.id === transaction.pocket_id,
        )}
      />
      <div className="mt-10">
        <ActionButton
          action={deleteTransaction.bind(null, id, monthOf(transaction.date))}
          confirm="Hapus transaksi ini? Tindakan ini tidak bisa dibatalkan."
          className="min-h-11 font-medium text-danger"
        >
          Hapus transaksi
        </ActionButton>
      </div>
    </>
  );
}
