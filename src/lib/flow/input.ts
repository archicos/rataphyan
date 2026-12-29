import { isDate } from "../dates";
import { parsePercent, parseRupiah } from "../money";
import {
  pocketKindFor,
  typeLabels,
  type AllocationValue,
  type Pocket,
  type Transaction,
  type TransactionType,
} from "./types";

export type Result<T> = { value: T; error?: never } | { value?: never; error: string };

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export function parseName(form: FormData): Result<string> {
  const name = text(form, "name");
  if (!name) return { error: "Nama belum diisi." };
  if (name.length > 60) return { error: "Nama maksimal 60 huruf." };
  return { value: name };
}

export function parseAllocation(value: string, unit: string): Result<AllocationValue> {
  const raw = value.trim() || "0";
  if (unit === "percent") {
    const percent = parsePercent(raw);
    return percent === null
      ? { error: "Persen harus antara 0 dan 100, maksimal dua angka di belakang koma." }
      : { value: { amount: null, percent } };
  }
  const amount = parseRupiah(raw);
  return amount === null
    ? { error: "Alokasi harus berupa rupiah bulat, contohnya 1.500.000." }
    : { value: { amount, percent: null } };
}

/** `pockets` dipakai untuk memastikan pos dan subkategori cocok dengan jenis transaksi. */
export function parseTransaction(form: FormData, pockets: Pocket[]): Result<Omit<Transaction, "id">> {
  const type = text(form, "type") as TransactionType;
  if (!Object.hasOwn(typeLabels, type)) return { error: "Pilih jenis transaksi." };

  const amount = parseRupiah(text(form, "amount"));
  if (!amount) return { error: "Isi nominal dalam rupiah bulat, contohnya 25.000." };

  const date = text(form, "date");
  if (!isDate(date)) return { error: "Tanggal tidak valid." };

  const note = text(form, "note");
  if (note.length > 200) return { error: "Catatan maksimal 200 huruf." };

  const kind = pocketKindFor(type);
  const pocket = kind ? pockets.find((item) => item.id === text(form, "pocket")) : undefined;
  if (kind && pocket?.kind !== kind) return { error: "Pilih pos untuk transaksi ini." };

  const subcategoryId = pocket ? text(form, "subcategory") : "";
  if (subcategoryId && !pocket?.subcategories.some((item) => item.id === subcategoryId)) {
    return { error: "Subkategori tidak cocok dengan pos yang dipilih." };
  }

  return {
    value: {
      type,
      amount,
      date,
      note,
      pocket_id: pocket?.id ?? null,
      subcategory_id: subcategoryId || null,
      is_combined: form.get("combined") === "on",
    },
  };
}
