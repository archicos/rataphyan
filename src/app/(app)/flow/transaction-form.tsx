"use client";

import { useActionState, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { MoneyInput } from "@/components/money-input";
import { field, primaryButton, secondaryButton } from "@/components/ui";
import { typeLabels, type Pocket, type Transaction, type TransactionType } from "@/lib/flow/types";
import { groupDigits } from "@/lib/money";
import { saveTransaction } from "./actions";
import { PocketFields, TypeField } from "./pocket-fields";

const types = Object.keys(typeLabels) as TransactionType[];

type Values = Omit<Transaction, "id" | "amount"> & { id: string | null; amount: number | null };

export function TransactionForm({ initial, pockets }: { initial: Values; pockets: Pocket[] }) {
  const [state, action, pending] = useActionState(saveTransaction.bind(null, initial.id), null);
  const [type, setType] = useState(initial.type);
  const [amount, setAmount] = useState(initial.amount ? groupDigits(String(initial.amount)) : "");
  const [pocketId, setPocketId] = useState(initial.pocket_id);
  const [subcategoryId, setSubcategoryId] = useState(initial.subcategory_id ?? "");
  const [date, setDate] = useState(initial.date);
  const [note, setNote] = useState(initial.note);
  const [combined, setCombined] = useState(initial.is_combined);

  return (
    <ActionForm action={action} className="mt-6 max-w-xl space-y-6">
      <TypeField types={types} value={type} onChange={setType} />

      <label className="block text-sm font-medium">
        Nominal (Rp)
        <MoneyInput
          name="amount"
          value={amount}
          onValueChange={setAmount}
          autoFocus={!initial.id}
          required
          className={`${field} mt-1.5 h-14 text-2xl font-semibold tabular-nums`}
        />
      </label>

      <PocketFields
        type={type}
        pockets={pockets}
        pocketId={pocketId}
        subcategoryId={subcategoryId}
        keepSubcategoryId={initial.subcategory_id}
        onChange={(pocket, subcategory) => {
          setPocketId(pocket);
          setSubcategoryId(subcategory);
        }}
      />

      <label className="block text-sm font-medium">
        Tanggal
        <input
          type="date"
          name="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
          className={`${field} mt-1.5`}
        />
      </label>

      <label className="block text-sm font-medium">
        Catatan (opsional)
        <input
          name="note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={200}
          autoComplete="off"
          className={`${field} mt-1.5`}
        />
      </label>

      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          name="combined"
          checked={combined}
          onChange={(event) => setCombined(event.target.checked)}
          className="size-5 accent-accent"
        />
        Gabungan beberapa hari yang lupa dicatat
      </label>

      {state?.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} className={primaryButton}>
          {pending ? "Menyimpan..." : "Simpan"}
        </button>
        {!initial.id && (
          <button name="next" value="again" disabled={pending} className={secondaryButton}>
            Simpan dan catat lagi
          </button>
        )}
      </div>
    </ActionForm>
  );
}
