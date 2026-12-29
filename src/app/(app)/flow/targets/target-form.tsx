"use client";

import { useActionState, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { MoneyInput } from "@/components/money-input";
import { field, primaryButton } from "@/components/ui";
import type { SavingsTarget } from "@/lib/flow/types";
import { groupDigits } from "@/lib/money";
import { saveTarget } from "../actions";

export type TargetValues = Omit<SavingsTarget, "id" | "amount"> & { amount: number | null };

export function TargetForm(props: {
  id?: string;
  initial: TargetValues;
  pockets: { id: string; name: string }[];
}) {
  const { id, initial, pockets } = props;
  const [state, action, pending] = useActionState(saveTarget.bind(null, id ?? null), null);
  const [values, setValues] = useState({
    name: initial.name,
    amount: initial.amount ? groupDigits(String(initial.amount)) : "",
    opening: groupDigits(String(initial.opening_balance)),
    pocket: initial.pocket_id,
    start: initial.start_date,
    deadline: initial.deadline,
  });
  const bind = (name: keyof typeof values) => ({
    name,
    value: values[name],
    required: true,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setValues({ ...values, [name]: event.target.value }),
    className: `${field} mt-1.5`,
  });
  const money = (name: "amount" | "opening") => ({
    ...bind(name),
    onChange: undefined,
    onValueChange: (value: string) => setValues({ ...values, [name]: value }),
  });

  return (
    <ActionForm action={action} className="mt-4 max-w-xl space-y-5">
      <label className="block text-sm font-medium">
        Nama
        <input {...bind("name")} maxLength={60} autoComplete="off" />
      </label>
      <label className="block text-sm font-medium">
        Target (Rp)
        <MoneyInput {...money("amount")} />
      </label>
      <label className="block text-sm font-medium">
        Diisi dari pos tabungan
        <select {...bind("pocket")}>
          {pockets.map((pocket) => (
            <option key={pocket.id} value={pocket.id}>
              {pocket.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block min-w-0 text-sm font-medium">
          Mulai
          <input type="date" {...bind("start")} />
        </label>
        <label className="block min-w-0 text-sm font-medium">
          Tenggat
          <input type="date" {...bind("deadline")} />
        </label>
      </div>
      <label className="block text-sm font-medium">
        Saldo awal (Rp)
        <MoneyInput {...money("opening")} />
        <span className="mt-1.5 block font-normal text-muted">Tabungan yang sudah ada sebelum tanggal mulai.</span>
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <div className="flex items-center gap-4">
        <button disabled={pending} className={primaryButton}>
          {pending ? "Menyimpan..." : id ? "Simpan target" : "Buat target"}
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
