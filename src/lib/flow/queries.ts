import "server-only";
import { requireUser } from "../auth";
import { addMonths, firstDay } from "../dates";
import { createClient } from "../supabase/server";
import type { Allocation, MonthPlan, Pocket, Transaction } from "./types";

const PAGE = 1000;
const TRANSACTION_COLUMNS = "id,date,type,amount,pocket_id,subcategory_id,note,is_combined";

type Page = PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;

/** Supabase mengirim maksimal 1000 baris sekali minta, jadi data diambil bertahap. */
async function fetchAll<T>(getPage: (from: number, to: number) => Page): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await getPage(rows.length, rows.length + PAGE - 1);
    if (error) throw new Error(`Gagal membaca data Flow: ${error.message}`);
    rows.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) return rows;
  }
}

export async function getPockets(): Promise<Pocket[]> {
  await requireUser();
  const supabase = await createClient();
  return fetchAll<Pocket>((from, to) =>
    supabase
      .from("pockets")
      .select("id,name,kind,archived_from,subcategories(id,name,archived)")
      .order("created_at")
      .order("id")
      .order("created_at", { referencedTable: "subcategories" })
      .range(from, to),
  );
}

/** Pos, alokasi, dan pemasukan rencana yang mulai berlaku sampai bulan ini. */
export async function getPlan(month: string) {
  await requireUser();
  const supabase = await createClient();
  const [pockets, allocations, plans] = await Promise.all([
    getPockets(),
    fetchAll<Allocation>((from, to) =>
      supabase
        .from("allocations")
        .select("pocket_id,month,amount,percent")
        .lte("month", firstDay(month))
        .order("pocket_id")
        .order("month")
        .range(from, to),
    ),
    fetchAll<MonthPlan>((from, to) =>
      supabase
        .from("month_plans")
        .select("month,planned_income")
        .lte("month", firstDay(month))
        .order("month")
        .range(from, to),
    ),
  ]);
  return { pockets, allocations, plans };
}

/** Transaksi terbaru lebih dulu. Tanpa bulan, semua transaksi diambil. */
export async function getTransactions(month?: string): Promise<Transaction[]> {
  await requireUser();
  const supabase = await createClient();
  return fetchAll<Transaction>((from, to) => {
    let query = supabase.from("transactions").select(TRANSACTION_COLUMNS);
    if (month) query = query.gte("date", firstDay(month)).lt("date", firstDay(addMonths(month, 1)));
    return query
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to);
  });
}

export async function getTransaction(id: string): Promise<Transaction | null> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions")
    .select(TRANSACTION_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca transaksi: ${error.message}`);
  return data as Transaction | null;
}
