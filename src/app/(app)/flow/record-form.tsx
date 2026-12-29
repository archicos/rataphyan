"use client";

import { useActionState, useState } from "react";
import { ActionButton } from "@/components/action-button";
import { ActionForm } from "@/components/action-form";
import { MoneyInput } from "@/components/money-input";
import { field, primaryButton, secondaryButton } from "@/components/ui";
import type { RecurringItem } from "@/lib/flow/types";
import { formatRupiah, groupDigits } from "@/lib/money";
import { recordRecurring, skipRecurring } from "./actions";

/** Satu usulan. Catat membuka nominal dan tanggalnya, yang masih bisa diubah. */
export function RecordForm(props: { item: RecurringItem; about: string; month: string; date: string }) {
  const { item, about, month } = props;
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(groupDigits(String(item.amount)));
  const [date, setDate] = useState(props.date);
  const [state, action, pending] = useActionState(recordRecurring.bind(null, item.id, month), null);

  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 font-medium break-words">{item.name}</span>
        <span className="font-semibold tabular-nums">{formatRupiah(item.amount)}</span>
      </div>
      <p className="text-sm break-words text-muted">{about}</p>
      {open ? (
        <ActionForm action={action} className="mt-3 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium">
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
          </div>
          {state?.error && (
            <p role="alert" className="text-sm text-danger">
              {state.error}
            </p>
          )}
          <div className="flex gap-3">
            <button disabled={pending} className={primaryButton}>
              {pending ? "Menyimpan..." : "Simpan"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className={secondaryButton}>
              Batal
            </button>
          </div>
        </ActionForm>
      ) : (
        <div className="-ml-2 flex gap-2 text-sm font-medium text-accent">
          <button
            type="button"
            aria-label={`Catat ${item.name}`}
            onClick={() => setOpen(true)}
            className="min-h-11 px-2 transition active:scale-95"
          >
            Catat
          </button>
          <ActionButton
            action={skipRecurring.bind(null, item.id, month, true)}
            label={`Lewati ${item.name} bulan ini`}
            className="min-h-11 px-2 transition active:scale-95 disabled:opacity-60"
          >
            Lewati bulan ini
          </ActionButton>
        </div>
      )}
    </div>
  );
}
