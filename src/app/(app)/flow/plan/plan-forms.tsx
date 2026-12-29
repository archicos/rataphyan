"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { MoneyInput } from "@/components/money-input";
import { IconBadge, NameIcon } from "@/components/name-icon";
import { field, listCard, primaryButton, secondaryButton, textLink } from "@/components/ui";
import { allocatedAmount } from "@/lib/flow/summary";
import type { AllocationValue, PocketKind } from "@/lib/flow/types";
import { formatRupiah, groupDigits, parsePercent, parseRupiah } from "@/lib/money";
import { addPocket, savePlan } from "../actions";

type Unit = "amount" | "percent";
type Entry = { value: string; unit: Unit };
type Row = AllocationValue & { id: string; name: string; kind: PocketKind };

const toEntry = ({ amount, percent }: AllocationValue): Entry =>
  percent !== null
    ? { value: String(percent).replace(".", ","), unit: "percent" }
    : { value: amount ? groupDigits(String(amount)) : "", unit: "amount" };

const toAmount = ({ value, unit }: Entry, income: number) =>
  unit === "percent"
    ? allocatedAmount({ amount: null, percent: parsePercent(value) }, income)
    : (parseRupiah(value) ?? 0);

/** Nominal atau persen, dengan pilihan satuannya. */
function AllocationInput(props: {
  label: string;
  suffix: string;
  entry: Entry;
  onChange: (entry: Entry) => void;
}) {
  const { label, suffix, entry, onChange } = props;
  const input = {
    name: `value${suffix}`,
    "aria-label": `Alokasi ${label}`,
    placeholder: "0",
    className: `${field} text-right tabular-nums`,
  };
  return (
    <div className="flex gap-2">
      {entry.unit === "amount" ? (
        <MoneyInput {...input} value={entry.value} onValueChange={(value) => onChange({ ...entry, value })} />
      ) : (
        <input
          {...input}
          inputMode="decimal"
          autoComplete="off"
          value={entry.value}
          onChange={(event) => onChange({ ...entry, value: event.target.value })}
        />
      )}
      <select
        name={`unit${suffix}`}
        aria-label={`Satuan ${label}`}
        value={entry.unit}
        onChange={(event) => onChange({ value: "", unit: event.target.value as Unit })}
        className={`${field} max-w-20 shrink-0`}
      >
        <option value="amount">Rp</option>
        <option value="percent">%</option>
      </select>
    </div>
  );
}

export function PlanForm({ month, income, rows }: { month: string; income: number; rows: Row[] }) {
  const [state, action, pending] = useActionState(savePlan.bind(null, month), null);
  const [incomeText, setIncomeText] = useState(income ? groupDigits(String(income)) : "");
  // Hanya berisi pos yang diubah, jadi pos baru bisa muncul tanpa menghapus ketikan.
  const [edits, setEdits] = useState<Record<string, Entry>>({});
  const [dirty, setDirty] = useState(false);

  const entryOf = (row: Row) => edits[row.id] ?? toEntry(row);
  const planned = parseRupiah(incomeText) ?? 0;
  const total = rows.reduce((sum, row) => sum + toAmount(entryOf(row), planned), 0);
  const left = planned - total;

  return (
    <ActionForm
      action={(form) => {
        setDirty(false);
        action(form);
      }}
      className="mt-6"
    >
      <label className="block max-w-xs text-sm font-medium">
        Pemasukan per bulan (Rp)
        <MoneyInput
          name="income"
          value={incomeText}
          onValueChange={(value) => {
            setIncomeText(value);
            setDirty(true);
          }}
          placeholder="0"
          className={`${field} mt-1.5 text-right tabular-nums`}
        />
      </label>

      {rows.length > 0 && (
        <ul className={`mt-6 ${listCard}`}>
          {rows.map((row) => (
            <li key={row.id} className="group grid gap-3 px-4 py-4 sm:grid-cols-2 sm:items-center sm:gap-6">
              <div className="flex min-w-0 items-center gap-3">
                <IconBadge>
                  <NameIcon name={row.name} />
                </IconBadge>
                <div className="min-w-0">
                  <Link href={`/flow/plan/${row.id}?month=${month}`} className={`break-words ${textLink}`}>
                    {row.name}
                  </Link>
                  <p className="text-sm text-muted">
                    {row.kind === "saving" ? "Tabungan" : "Pengeluaran"}
                    {entryOf(row).unit === "percent" &&
                      `, ${formatRupiah(toAmount(entryOf(row), planned))}`}
                  </p>
                </div>
              </div>
              <AllocationInput
                label={row.name}
                suffix={`-${row.id}`}
                entry={entryOf(row)}
                onChange={(entry) => {
                  setEdits({ ...edits, [row.id]: entry });
                  setDirty(true);
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <p className={`mt-4 tabular-nums ${left < 0 ? "text-danger" : "text-muted"}`}>
        Dialokasikan {formatRupiah(total)}.{" "}
        {left < 0
          ? `Melebihi pemasukan ${formatRupiah(-left)}.`
          : left > 0
            ? `Belum dialokasikan ${formatRupiah(left)}.`
            : planned > 0 && "Semua pemasukan sudah dialokasikan."}
      </p>
      {state?.error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {state.error}
        </p>
      )}
      <div className="mt-4 flex items-center gap-4">
        <button disabled={pending} className={primaryButton}>
          {pending ? "Menyimpan..." : "Simpan alokasi"}
        </button>
        {state?.saved && !dirty && !pending && (
          <p role="status" className="text-accent">
            Tersimpan
          </p>
        )}
      </div>
    </ActionForm>
  );
}

export function AddPocketForm({ month }: { month: string }) {
  const [state, action, pending] = useActionState(addPocket.bind(null, month), null);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<PocketKind>("spending");
  const [entry, setEntry] = useState<Entry>({ value: "", unit: "amount" });
  return (
    <ActionForm action={action} className="mt-10">
      <h2 className="font-semibold">Tambah pos</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-3 sm:items-end">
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
        <label className="block text-sm font-medium">
          Jenis
          <select
            name="kind"
            value={kind}
            onChange={(event) => setKind(event.target.value as PocketKind)}
            className={`${field} mt-1.5`}
          >
            <option value="spending">Pengeluaran</option>
            <option value="saving">Tabungan</option>
          </select>
        </label>
        <div className="text-sm font-medium">
          <span className="mb-1.5 block">Alokasi</span>
          <AllocationInput label="pos baru" suffix="" entry={entry} onChange={setEntry} />
        </div>
      </div>
      {state?.error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {state.error}
        </p>
      )}
      <button disabled={pending} className={`${secondaryButton} mt-4`}>
        {pending ? "Menambahkan..." : "Tambah pos"}
      </button>
    </ActionForm>
  );
}
