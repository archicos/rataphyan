"use client";

import { ArrowDownLeft, ArrowUpRight, PiggyBank, Undo2 } from "lucide-react";
import { useActionState, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { MoneyInput } from "@/components/money-input";
import { NameIcon } from "@/components/name-icon";
import { chip, field, primaryButton, secondaryButton } from "@/components/ui";
import {
  pocketKindFor,
  typeLabels,
  type Pocket,
  type Transaction,
  type TransactionType,
} from "@/lib/flow/types";
import { groupDigits } from "@/lib/money";
import { saveTransaction } from "./actions";

const typeIcons = { expense: ArrowUpRight, income: ArrowDownLeft, saving_in: PiggyBank, saving_out: Undo2 };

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

  const kind = pocketKindFor(type);
  const choices = pockets.filter((pocket) => pocket.kind === kind);
  const pocket = choices.find((item) => item.id === pocketId);
  const subcategories = pocket?.subcategories.filter(
    (item) => !item.archived || item.id === initial.subcategory_id,
  );

  return (
    <ActionForm action={action} className="mt-6 max-w-xl space-y-6">
      <fieldset>
        <legend className="text-sm font-medium">Jenis</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {(Object.keys(typeLabels) as TransactionType[]).map((value) => {
            const Icon = typeIcons[value];
            return (
            <label key={value} className={chip}>
              <input
                type="radio"
                name="type"
                value={value}
                checked={type === value}
                onChange={() => setType(value)}
                className="sr-only"
              />
              <Icon aria-hidden="true" className="size-4" />
              <span>{typeLabels[value]}</span>
            </label>
            );
          })}
        </div>
      </fieldset>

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

      {kind && (
        <fieldset>
          <legend className="text-sm font-medium">Pos</legend>
          {choices.length ? (
            <div className="mt-1.5 flex flex-wrap gap-2">
              {choices.map((item) => (
                <label key={item.id} className={chip}>
                  <input
                    type="radio"
                    name="pocket"
                    value={item.id}
                    checked={pocketId === item.id}
                    onChange={() => {
                      setPocketId(item.id);
                      setSubcategoryId("");
                    }}
                    required
                    className="sr-only"
                  />
                  <NameIcon name={item.name} className="size-4" />
                  <span>{item.name}</span>
                </label>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-muted">
              Belum ada pos {kind === "saving" ? "tabungan" : "pengeluaran"}. Buat dulu di Atur
              alokasi.
            </p>
          )}
        </fieldset>
      )}

      {subcategories && subcategories.length > 0 && (
        <label className="block text-sm font-medium">
          Subkategori (opsional)
          <select
            name="subcategory"
            value={subcategoryId}
            onChange={(event) => setSubcategoryId(event.target.value)}
            className={`${field} mt-1.5`}
          >
            <option value="">Tidak dipilih</option>
            {subcategories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      )}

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
