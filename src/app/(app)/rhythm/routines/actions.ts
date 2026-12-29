"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isDate, today } from "@/lib/dates";
import { NOT_SAVED, parseName, text, type FormState } from "@/lib/form";
import { isScope, periodOf } from "@/lib/rhythm/periods";
import { getRoutine } from "@/lib/rhythm/routine-queries";
import { currentSchedule, parseDays, type RoutineLog } from "@/lib/rhythm/routines";
import { createClient } from "@/lib/supabase/server";

const GONE = { error: "Rutinitas ini sudah dihapus. Muat ulang halaman." };

async function connect() {
  await requireUser();
  return createClient();
}

const refresh = () => revalidatePath("/", "layout");

export async function addRoutine(_previous: FormState, form: FormData): Promise<FormState> {
  const supabase = await connect();
  const name = parseName(form);
  if (name.error !== undefined) return { error: name.error };
  const frequency = text(form, "frequency");
  if (!isScope(frequency)) return { error: "Pilih frekuensinya." };
  const days = parseDays(form, frequency);
  if (days.error !== undefined) return { error: days.error };

  const { error } = await supabase.rpc("create_routine", {
    name: name.value,
    frequency,
    effective_from: today(),
    days: days.value,
  });
  if (error) return NOT_SAVED;
  refresh();
  return { saved: true };
}

export async function renameRoutine(id: string, _previous: FormState, form: FormData): Promise<FormState> {
  const supabase = await connect();
  const { value, error } = parseName(form);
  if (error !== undefined) return { error };
  const result = await supabase.from("routines").update({ name: value }).eq("id", id);
  if (result.error) return NOT_SAVED;
  refresh();
  return { saved: true };
}

/** Jadwal baru berlaku mulai hari ini. Jadwal lama tetap disimpan untuk riwayat. */
async function changeSchedule(id: string, days: number[], active: boolean): Promise<FormState> {
  const supabase = await connect();
  const { error } = await supabase
    .from("routine_schedules")
    .upsert({ routine_id: id, effective_from: today(), days, active }, { onConflict: "routine_id,effective_from" });
  if (error) return NOT_SAVED;
  refresh();
  return { saved: true };
}

export async function saveDays(id: string, _previous: FormState, form: FormData): Promise<FormState> {
  const routine = await getRoutine(id);
  if (!routine) return GONE;
  const { value, error } = parseDays(form, routine.frequency);
  if (error !== undefined) return { error };
  return changeSchedule(id, value, true);
}

export async function setRoutineActive(id: string, active: boolean): Promise<FormState> {
  const routine = await getRoutine(id);
  const schedule = routine && currentSchedule(routine, today());
  return schedule ? changeSchedule(id, schedule.days, active) : GONE;
}

/** `status` null menghapus tanda. */
export async function markRoutine(
  id: string,
  periodStart: string,
  status: RoutineLog["status"] | null,
): Promise<FormState> {
  const supabase = await connect();
  if (status === null) {
    const { error } = await supabase
      .from("routine_logs")
      .delete()
      .eq("routine_id", id)
      .eq("period_start", periodStart);
    if (error) return NOT_SAVED;
    refresh();
    return { saved: true };
  }

  const routine = await getRoutine(id);
  if (!routine) return GONE;
  const valid =
    isDate(periodStart) &&
    periodStart <= today() &&
    periodOf(routine.frequency, periodStart).start === periodStart;
  if (!valid) return { error: "Waktunya tidak valid." };
  const { error } = await supabase
    .from("routine_logs")
    .upsert(
      { routine_id: id, period_start: periodStart, status, marked_at: new Date().toISOString() },
      { onConflict: "routine_id,period_start" },
    );
  if (error) return NOT_SAVED;
  refresh();
  return { saved: true };
}

export async function deleteRoutine(id: string): Promise<FormState> {
  const supabase = await connect();
  const { error } = await supabase.from("routines").delete().eq("id", id);
  if (error) return { error: "Belum terhapus. Periksa koneksi, lalu coba lagi." };
  refresh();
  redirect("/rhythm/routines");
}
