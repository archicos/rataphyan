"use client";

import { useActionState, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { MoneyInput } from "@/components/money-input";
import { field, primaryButton } from "@/components/ui";
import type { Pocket, RecurringItem, RecurringType } from "@/lib/flow/types";
import type { FormState } from "@/lib/form";
import { groupDigits } from "@/lib/money";
import { saveRecurring } from "../actions";
import { PocketFields, TypeField } from "../pocket-fields";

const types: RecurringType[] = ["expense", "income", "saving_in"];

export function RecurringForm({ initial, pockets }: { initial?: RecurringItem; pockets: Pocket[] }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<RecurringType>(initial?.type ?? "expense");
  const [amount, setAmount] = useState(initial ? groupDigits(String(initial.amount)) : "");
  const [pocketId, setPocketId] = useState(initial?.pocket_id ?? null);
  const [subcategoryId, setSubcategoryId] = useState(initial?.subcategory_id ?? "");
  const [day, setDay] = useState(String(initial?.day ?? 1));
  const [state, action, pending] = useActionState(async (previous: FormState, form: FormData) => {
    const result = await saveRecurring(initial?.id ?? null, previous, form);
    if (result?.saved && !initial) {
      setName("");
      setAmount("");
      setPocketId(null);
      setSubcategoryId("");
    }
    return result;
  }, null);

  return (
    <ActionForm action={action} className="mt-4 max-w-xl space-y-5">
      <label className="block text-sm font-medium">
        Nama
        <input
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          required
          autoComplete="off"
          className={`${field} mt-1.5`}
        />
      </label>
      <TypeField types={types} value={type} onChange={setType} />
      <PocketFields
        type={type}
        pockets={pockets}
        pocketId={pocketId}
        subcategoryId={subcategoryId}
        keepSubcategoryId={initial?.subcategory_id ?? null}
        onChange={(pocket, subcategory) => {
          setPocketId(pocket);
          setSubcategoryId(subcategory);
        }}
      />
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <label className="block min-w-0 text-sm font-medium">
          Nominal (Rp)
          <MoneyInput
            name="amount"
            value={amount}
            onValueChange={setAmount}
            required
            className={`${field} mt-1.5 tabular-nums`}
          />
        </label>
        <label className="block text-sm font-medium">
          Tanggal biasanya
          <select
            name="day"
            value={day}
            onChange={(event) => setDay(event.target.value)}
            className={`${field} mt-1.5`}
          >
            {Array.from({ length: 31 }, (_, index) => (
              <option key={index}>{index + 1}</option>
            ))}
          </select>
        </label>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <div className="flex items-center gap-4">
        <button disabled={pending} className={primaryButton}>
          {pending ? "Menyimpan..." : initial ? "Simpan" : "Tambah biaya tetap"}
        </button>
        {state?.saved && !pending && (
          <p role="status" className="text-accent">
            Tersimpan
          </p>
        )}
      </div>
    </ActionForm>
  );
}
