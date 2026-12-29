"use client";

import { ArrowDownLeft, ArrowUpRight, PiggyBank, Undo2, type LucideIcon } from "lucide-react";
import { NameIcon } from "@/components/name-icon";
import { chip, field } from "@/components/ui";
import { pocketKindFor, typeLabels, type Pocket, type TransactionType } from "@/lib/flow/types";

const typeIcons: Record<TransactionType, LucideIcon> = {
  expense: ArrowUpRight,
  income: ArrowDownLeft,
  saving_in: PiggyBank,
  saving_out: Undo2,
};

export function TypeField<T extends TransactionType>(props: {
  types: T[];
  value: T;
  onChange: (type: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">Jenis</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {props.types.map((value) => {
          const Icon: LucideIcon = typeIcons[value];
          return (
            <label key={value} className={chip}>
              <input
                type="radio"
                name="type"
                value={value}
                checked={props.value === value}
                onChange={() => props.onChange(value)}
                className="sr-only"
              />
              <Icon aria-hidden="true" className="size-4" />
              <span>{typeLabels[value]}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Pos dan subkategori yang cocok dengan jenis transaksinya. */
export function PocketFields(props: {
  type: TransactionType;
  pockets: Pocket[];
  pocketId: string | null;
  subcategoryId: string;
  /** Subkategori tersimpan tetap bisa dipilih walaupun sudah diarsipkan. */
  keepSubcategoryId: string | null;
  onChange: (pocketId: string, subcategoryId: string) => void;
}) {
  const { type, pockets, pocketId, subcategoryId, keepSubcategoryId, onChange } = props;
  const kind = pocketKindFor(type);
  if (!kind) return null;
  const choices = pockets.filter((pocket) => pocket.kind === kind);
  const pocket = choices.find((item) => item.id === pocketId);
  const subcategories = pocket?.subcategories.filter((item) => !item.archived || item.id === keepSubcategoryId);

  return (
    <>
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
                  onChange={() => onChange(item.id, "")}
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
            Belum ada pos {kind === "saving" ? "tabungan" : "pengeluaran"}. Buat dulu di Atur alokasi.
          </p>
        )}
      </fieldset>
      {pocket && subcategories && subcategories.length > 0 && (
        <label className="block text-sm font-medium">
          Subkategori (opsional)
          <select
            name="subcategory"
            value={subcategoryId}
            onChange={(event) => onChange(pocket.id, event.target.value)}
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
    </>
  );
}
