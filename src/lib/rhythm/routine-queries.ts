import "server-only";
import { requireUser } from "../auth";
import { fetchAll } from "../supabase/fetch-all";
import { createClient } from "../supabase/server";
import type { Routine, RoutineLog, Schedule } from "./routines";

/** Semua rutinitas dengan jadwal dan riwayat lengkap, karena streak dihitung dari awal. */
export async function getRoutines(id?: string): Promise<Routine[]> {
  await requireUser();
  const supabase = await createClient();
  type Row = Pick<Routine, "id" | "name" | "frequency">;
  type Child<T> = T & { routine_id: string };
  const [routines, schedules, logs] = await Promise.all([
    fetchAll<Row>((from, to) => {
      let query = supabase.from("routines").select("id,name,frequency");
      if (id) query = query.eq("id", id);
      return query.order("created_at").order("id").range(from, to);
    }),
    fetchAll<Child<Schedule>>((from, to) => {
      let query = supabase.from("routine_schedules").select("routine_id,effective_from,active,days");
      if (id) query = query.eq("routine_id", id);
      return query.order("effective_from").order("routine_id").range(from, to);
    }),
    fetchAll<Child<RoutineLog>>((from, to) => {
      let query = supabase.from("routine_logs").select("routine_id,period_start,status,marked_at");
      if (id) query = query.eq("routine_id", id);
      return query.order("period_start").order("routine_id").range(from, to);
    }),
  ]);
  const schedulesOf = Map.groupBy(schedules, (row) => row.routine_id);
  const logsOf = Map.groupBy(logs, (row) => row.routine_id);
  return routines.map((routine) => ({
    ...routine,
    schedules: schedulesOf.get(routine.id) ?? [],
    logs: new Map((logsOf.get(routine.id) ?? []).map((log) => [log.period_start, log])),
  }));
}

export async function getRoutine(id: string): Promise<Routine | null> {
  return (await getRoutines(id))[0] ?? null;
}
