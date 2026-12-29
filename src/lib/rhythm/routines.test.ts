import { describe, expect, test } from "vitest";
import { addDays } from "../dates";
import { periodOf, type Scope } from "./periods";
import {
  dueDate,
  parseDays,
  recentPeriods,
  routinesFor,
  stateOf,
  streaks,
  type Routine,
  type RoutineLog,
  type Schedule,
} from "./routines";

const everyDay = [1, 2, 3, 4, 5, 6, 7];
const schedule = (effective_from: string, days: number[], active = true): Schedule => ({
  effective_from,
  days,
  active,
});
const routine = (
  frequency: Scope,
  schedules: Schedule[],
  logs: Record<string, RoutineLog["status"]> = {},
): Routine => ({
  id: "r",
  name: "r",
  frequency,
  schedules,
  logs: new Map(
    Object.entries(logs).map(([period_start, status]) => [
      period_start,
      { period_start, status, marked_at: `${period_start}T05:00:00Z` },
    ]),
  ),
});
const day = (date: string) => periodOf("day", date);

describe("streak", () => {
  const start = [schedule("2027-01-04", everyDay)]; // Senin

  test("hari ini yang belum ditandai tidak memutus, kemarin yang terlewat memutus", () => {
    const done = { "2027-01-04": "done", "2027-01-05": "done" } as const;
    expect(streaks(routine("day", start, done), "2027-01-06")).toEqual({ current: 2, longest: 2 });
    expect(streaks(routine("day", start, done), "2027-01-07")).toEqual({ current: 0, longest: 2 });
  });

  test("dilewati tidak menambah dan tidak memutus", () => {
    const logs = { "2027-01-04": "done", "2027-01-05": "skipped", "2027-01-06": "done" } as const;
    expect(streaks(routine("day", start, logs), "2027-01-06").current).toBe(2);
  });

  test("hari di luar jadwal tidak memutus", () => {
    const logs = { "2027-01-04": "done", "2027-01-06": "done", "2027-01-08": "done" } as const;
    const r = routine("day", [schedule("2027-01-04", [1, 3, 5])], logs);
    expect(streaks(r, "2027-01-10").current).toBe(3);
    expect(streaks(r, "2027-01-12").current).toBe(0); // Senin 11 terlewat
  });

  test("mengubah hari tidak mengubah riwayat", () => {
    const logs = { "2027-01-04": "done", "2027-01-06": "done" } as const;
    const r = routine("day", [schedule("2027-01-04", [1, 3]), schedule("2027-01-07", everyDay)], logs);
    expect(streaks(r, "2027-01-07").current).toBe(2); // Selasa 5 dulu tidak dijadwalkan
  });

  test("mingguan dan bulanan dihitung per periode, melewati tahun", () => {
    const weekly = routine("week", [schedule("2026-12-23", [])], {
      "2026-12-21": "done",
      "2026-12-28": "done",
    });
    expect(streaks(weekly, "2027-01-05").current).toBe(2);
    const monthly = routine("month", [schedule("2026-11-20", [5])], {
      "2026-11-01": "done",
      "2027-01-01": "done",
    });
    expect(streaks(monthly, "2027-01-31")).toEqual({ current: 1, longest: 1 });
  });

  test("dihentikan di tengah minggu tidak ditagih", () => {
    const r = routine(
      "week",
      [schedule("2026-12-28", []), schedule("2027-01-06", [], false)],
      { "2026-12-28": "done" },
    );
    expect(stateOf(r, periodOf("week", "2027-01-04"), "2027-02-01")).toBe("off");
    expect(streaks(r, "2027-02-01").current).toBe(1);
  });
});

describe("tampilan", () => {
  test("tanggal 31 menjadi hari terakhir bulan", () => {
    const r = routine("month", [schedule("2027-01-01", [31])]);
    expect(dueDate(r, periodOf("month", "2027-02-10"))).toBe("2027-02-28");
    expect(dueDate(r, periodOf("month", "2027-03-10"))).toBe("2027-03-31");
  });

  test("bulanan muncul di Hari ini sejak tanggalnya sampai ditandai", () => {
    const schedules = [schedule("2027-01-01", [5])];
    const shown = (r: Routine, date: string) => routinesFor([r], day(date), date).length;
    expect(shown(routine("month", schedules), "2027-01-04")).toBe(0);
    expect(shown(routine("month", schedules), "2027-01-05")).toBe(1);
    expect(shown(routine("month", schedules), "2027-01-20")).toBe(1);
    const done = routine("month", schedules);
    done.logs.set("2027-01-01", {
      period_start: "2027-01-01",
      status: "done",
      marked_at: "2027-01-19T18:00:00Z", // 20 Januari di Jakarta
    });
    expect(shown(done, "2027-01-20")).toBe(1);
    expect(shown(done, "2027-01-21")).toBe(0);
    expect(routinesFor([done], periodOf("month", "2027-01-21"), "2027-01-21")[0].state).toBe("done");
  });

  test("yang bebas hanya tampil di tabnya, dan masa depan kosong", () => {
    const weekly = routine("week", [schedule("2027-01-04", [])]);
    expect(routinesFor([weekly], day("2027-01-05"), "2027-01-05")).toEqual([]);
    expect(routinesFor([weekly], periodOf("week", "2027-01-05"), "2027-01-05").length).toBe(1);
    expect(routinesFor([weekly], periodOf("week", "2027-01-12"), "2027-01-05")).toEqual([]);
  });

  test("riwayat harian dimulai Senin dan berakhir hari ini", () => {
    const periods = recentPeriods("day", "2027-01-06");
    expect(periods[0].start).toBe(addDays("2027-01-04", -28));
    expect(periods.at(-1)?.start).toBe("2027-01-06");
    expect(recentPeriods("month", "2027-01-06")[0].start).toBe("2026-02-01");
  });
});

test("memeriksa pilihan hari", () => {
  const form = new FormData();
  expect(parseDays(form, "day").error).toBeTruthy();
  expect(parseDays(form, "week").value).toEqual([]);
  for (const value of ["3", "1", "3"]) form.append("weekday", value);
  expect(parseDays(form, "day").value).toEqual([1, 3]);
  form.set("due", "31");
  expect(parseDays(form, "month").value).toEqual([31]);
  expect(parseDays(form, "week").error).toBeTruthy();
});
