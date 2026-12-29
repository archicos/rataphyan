import { isDate } from "../dates";
import { parseName, text, type Result } from "../form";
import { parsePercent, parseRupiah } from "../money";
import {
  pocketKindFor,
  typeLabels,
  type AllocationValue,
  type Pocket,
  type RecurringItem,
  type RecurringType,
  type SavingsTarget,
  type Transaction,
  type TransactionType,
} from "./types";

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

export function parseRecurring(form: FormData, pockets: Pocket[]): Result<Omit<RecurringItem, "id" | "start_month">> {
  const name = parseName(form);
  if (name.error !== undefined) return name;
  // Aturan jenis, nominal, dan pos sama dengan transaksi. Tanggal dan catatannya tidak dipakai.
  form.set("date", "2000-01-01");
  form.delete("note");
  const transaction = parseTransaction(form, pockets);
  if (transaction.error !== undefined) return transaction;
  const { type, amount, pocket_id, subcategory_id } = transaction.value;
  if (type === "saving_out") return { error: "Penarikan tabungan tidak bisa menjadi biaya tetap." };
  const day = Number(text(form, "day"));
  if (!Number.isInteger(day) || day < 1 || day > 31) return { error: "Tanggal harus antara 1 dan 31." };
  return { value: { name: name.value, type: type as RecurringType, amount, pocket_id, subcategory_id, day } };
}

export function parseTarget(form: FormData, pockets: Pocket[]): Result<Omit<SavingsTarget, "id">> {
  const name = parseName(form);
  if (name.error !== undefined) return name;
  const amount = parseRupiah(text(form, "amount"));
  if (!amount) return { error: "Isi target dalam rupiah bulat, contohnya 10.000.000." };
  const opening = parseRupiah(text(form, "opening") || "0");
  if (opening === null) return { error: "Saldo awal harus berupa rupiah bulat." };
  const pocket = pockets.find((item) => item.id === text(form, "pocket"));
  if (pocket?.kind !== "saving") return { error: "Pilih pos tabungan." };
  const [start, deadline] = [text(form, "start"), text(form, "deadline")];
  if (!isDate(start) || !isDate(deadline)) return { error: "Tanggal tidak valid." };
  if (deadline <= start) return { error: "Tenggat harus setelah tanggal mulai." };
  return {
    value: {
      name: name.value,
      pocket_id: pocket.id,
      amount,
      opening_balance: opening,
      start_date: start,
      deadline,
    },
  };
}
