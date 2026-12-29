import type { Metadata } from "next";
import { CaptureTabs } from "@/components/capture-tabs";
import { heading } from "@/components/ui";
import { isDate, monthOf, today } from "@/lib/dates";
import { getPockets } from "@/lib/flow/queries";
import { isActive } from "@/lib/flow/summary";
import { typeLabels, type TransactionType } from "@/lib/flow/types";
import { TransactionForm } from "../transaction-form";

export const metadata: Metadata = { title: "Catat transaksi" };

export default async function NewTransactionPage({ searchParams }: PageProps<"/flow/new">) {
  const { date, type, saved } = await searchParams;
  const pockets = await getPockets();
  const initialDate = typeof date === "string" && isDate(date) ? date : today();
  const initialType =
    typeof type === "string" && Object.hasOwn(typeLabels, type) ? (type as TransactionType) : "expense";

  return (
    <>
      <CaptureTabs current="/flow/new" />
      <h1 className={heading}>Catat transaksi</h1>
      {saved && (
        <p role="status" className="mt-2 text-accent">
          Tersimpan. Silakan catat berikutnya.
        </p>
      )}
      <TransactionForm
        key={String(saved)}
        pockets={pockets.filter((pocket) => isActive(pocket, monthOf(today())))}
        initial={{
          id: null,
          type: initialType,
          amount: null,
          date: initialDate,
          pocket_id: null,
          subcategory_id: null,
          note: "",
          is_combined: false,
        }}
      />
    </>
  );
}
