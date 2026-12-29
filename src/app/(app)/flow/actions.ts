"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { firstDay, isMonth, monthOf } from "@/lib/dates";
import { parseAllocation, parseName, parseTransaction } from "@/lib/flow/input";
import { getPlan, getPockets } from "@/lib/flow/queries";
import { effective, isActive } from "@/lib/flow/summary";
import { parseRupiah } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; saved?: boolean } | null;

const NOT_SAVED = { error: "Belum tersimpan. Periksa koneksi, lalu coba lagi." };

async function connect() {
  await requireUser();
  return createClient();
}

const refresh = () => revalidatePath("/", "layout");

// --- Transaksi ---

export async function saveTransaction(
  id: string | null,
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const supabase = await connect();
  const { value, error } = parseTransaction(form, await getPockets());
  if (error !== undefined) return { error };

  const result = id
    ? await supabase.from("transactions").update(value).eq("id", id).select("id")
    : await supabase.from("transactions").insert(value).select("id");
  if (result.error) return NOT_SAVED;
  if (!result.data.length) return { error: "Transaksi ini sudah dihapus." };

  refresh();
  redirect(
    form.get("next") === "again"
      ? `/flow/new?date=${value.date}&type=${value.type}&saved=${result.data[0].id}`
      : `/flow?month=${monthOf(value.date)}`,
  );
}

export async function deleteTransaction(id: string, month: string): Promise<FormState> {
  const supabase = await connect();
  const { error } = await supabase.from("transactions").delete().eq("id", id);
  if (error) return { error: "Belum terhapus. Periksa koneksi, lalu coba lagi." };
  refresh();
  redirect(`/flow?month=${month}`);
}

// --- Alokasi dan pos ---

/** Hanya menyimpan yang berubah, supaya bulan lain tetap mengikuti alokasi sebelumnya. */
export async function savePlan(month: string, _previous: FormState, form: FormData): Promise<FormState> {
  const supabase = await connect();
  if (!isMonth(month)) return { error: "Bulan tidak valid." };
  const { pockets, allocations, plans } = await getPlan(month);

  const income = parseRupiah(String(form.get("income") ?? "").trim() || "0");
  if (income === null) return { error: "Pemasukan harus berupa rupiah bulat." };

  const changes = [];
  for (const pocket of pockets) {
    const raw = form.get(`value-${pocket.id}`);
    if (raw === null || !isActive(pocket, month)) continue;
    const { value, error } = parseAllocation(String(raw), String(form.get(`unit-${pocket.id}`)));
    if (error !== undefined) return { error: `${pocket.name}: ${error}` };
    const current = effective(allocations.filter((row) => row.pocket_id === pocket.id), month);
    if (current?.amount !== value.amount || current?.percent !== value.percent) {
      changes.push({ ...value, pocket_id: pocket.id, month: firstDay(month) });
    }
  }

  if (effective(plans, month)?.planned_income !== income) {
    const { error } = await supabase
      .from("month_plans")
      .upsert({ month: firstDay(month), planned_income: income }, { onConflict: "user_id,month" });
    if (error) return NOT_SAVED;
  }
  if (changes.length) {
    const { error } = await supabase
      .from("allocations")
      .upsert(changes, { onConflict: "pocket_id,month" });
    if (error) return NOT_SAVED;
  }
  refresh();
  return { saved: true };
}

export async function addPocket(month: string, _previous: FormState, form: FormData): Promise<FormState> {
  const supabase = await connect();
  if (!isMonth(month)) return { error: "Bulan tidak valid." };
  const name = parseName(form);
  if (name.error !== undefined) return { error: name.error };
  const kind = form.get("kind");
  if (kind !== "spending" && kind !== "saving") return { error: "Pilih jenis pos." };
  const allocation = parseAllocation(String(form.get("value") ?? ""), String(form.get("unit")));
  if (allocation.error !== undefined) return { error: allocation.error };

  const { data, error } = await supabase
    .from("pockets")
    .insert({ name: name.value, kind })
    .select("id")
    .single();
  if (error) return NOT_SAVED;
  const result = await supabase
    .from("allocations")
    .insert({ ...allocation.value, pocket_id: data.id, month: firstDay(month) });
  refresh();
  return result.error
    ? { error: "Pos dibuat, tetapi alokasinya belum tersimpan. Isi lagi di daftar pos." }
    : { saved: true };
}

export async function renamePocket(id: string, _previous: FormState, form: FormData): Promise<FormState> {
  const supabase = await connect();
  const { value, error } = parseName(form);
  if (error !== undefined) return { error };
  const result = await supabase.from("pockets").update({ name: value }).eq("id", id);
  if (result.error) return NOT_SAVED;
  refresh();
  return { saved: true };
}

/** `month` null mengaktifkan pos kembali. */
export async function archivePocket(id: string, month: string | null): Promise<FormState> {
  const supabase = await connect();
  if (month !== null && !isMonth(month)) return { error: "Bulan tidak valid." };
  const { error } = await supabase
    .from("pockets")
    .update({ archived_from: month && firstDay(month) })
    .eq("id", id);
  if (error) return NOT_SAVED;
  refresh();
  return { saved: true };
}

export async function deletePocket(id: string): Promise<FormState> {
  const supabase = await connect();
  const { error } = await supabase.from("pockets").delete().eq("id", id);
  if (error?.code === "23503") {
    return { error: "Pos ini sudah punya transaksi, jadi hanya bisa diarsipkan." };
  }
  if (error) return { error: "Belum terhapus. Periksa koneksi, lalu coba lagi." };
  refresh();
  redirect("/flow/plan");
}

export async function addSubcategory(
  pocketId: string,
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const supabase = await connect();
  const { value, error } = parseName(form);
  if (error !== undefined) return { error };
  const result = await supabase.from("subcategories").insert({ name: value, pocket_id: pocketId });
  if (result.error) return NOT_SAVED;
  refresh();
  return { saved: true };
}

export async function archiveSubcategory(id: string, archived: boolean): Promise<FormState> {
  const supabase = await connect();
  const { error } = await supabase.from("subcategories").update({ archived }).eq("id", id);
  if (error) return NOT_SAVED;
  refresh();
  return { saved: true };
}
