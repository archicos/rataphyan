import { describe, expect, test } from "vitest";
import { endOf, periodLabel, periodOf, presetFor, resolvePreset, shift } from "./periods";
import { needsDecision, parseTask, postponements, taskFromNote } from "./tasks";
import type { Task, TaskMove } from "./types";

// 29 Desember 2026 adalah hari Selasa.
const today = "2026-12-29";

describe("periode", () => {
  test("minggu dimulai Senin dan bisa melewati tahun", () => {
    expect(periodOf("week", today).start).toBe("2026-12-28");
    expect(periodOf("week", "2027-01-03").start).toBe("2026-12-28"); // Minggu
    expect(periodOf("week", "2027-01-04").start).toBe("2027-01-04"); // Senin
    expect(endOf(periodOf("week", today))).toBe("2027-01-03");
  });

  test("bulan mengikuti panjangnya", () => {
    expect(endOf(periodOf("month", "2028-02-10"))).toBe("2028-02-29");
    expect(shift(periodOf("month", today), 1).start).toBe("2027-01-01");
  });

  test("preset dan nama relatif", () => {
    expect(resolvePreset("tomorrow", "2026-12-31")).toEqual({ scope: "day", start: "2027-01-01" });
    expect(resolvePreset("next_week", today)).toEqual({ scope: "week", start: "2027-01-04" });
    expect(presetFor({ scope: "month", start: "2027-01-01" }, today)).toBe("next_month");
    expect(periodLabel({ scope: "day", start: "2026-12-28" }, today)).toBe("Kemarin");
    expect(periodLabel({ scope: "week", start: "2026-12-28" }, today)).toBe("Minggu ini");
    expect(periodLabel({ scope: "month", start: "2027-03-01" }, today)).toBe("Maret 2027");
  });
});

const move = (from: string, to: string, moved_at: string): TaskMove => {
  const [from_scope, from_start] = from.split(" ") as [TaskMove["from_scope"], string];
  const [to_scope, to_start] = to.split(" ") as [TaskMove["to_scope"], string];
  return { from_scope, from_start, to_scope, to_start, moved_at };
};

describe("penundaan", () => {
  const delays = [
    move("day 2026-12-29", "day 2026-12-30", "2026-12-29T05:00:00Z"),
    move("day 2026-12-30", "week 2027-01-04", "2026-12-30T05:00:00Z"),
    move("week 2027-01-04", "month 2027-02-01", "2027-01-05T05:00:00Z"),
  ];

  test("menghitung yang ditunda, bukan yang dimajukan", () => {
    expect(postponements(delays)).toBe(3);
    expect(postponements([move("month 2027-01-01", "week 2027-01-04", "2026-12-29T05:00:00Z")])).toBe(0);
  });

  test("ditarik ke hari ini memulai hitungan lagi, menurut tanggal Jakarta", () => {
    // 18.00 UTC sudah lewat tengah malam di Jakarta.
    const pulled = move("month 2027-02-01", "day 2027-02-02", "2027-02-01T18:00:00Z");
    expect(postponements([pulled, ...delays])).toBe(0);
  });

  test("bertanya setelah tiga kali, kecuali sudah dikerjakan", () => {
    const task = { kind: "task", status: "not_started", task_moves: delays } as unknown as Task;
    expect(needsDecision(task)).toBe(true);
    expect(needsDecision({ ...task, status: "ongoing" })).toBe(false);
    expect(needsDecision({ ...task, task_moves: delays.slice(1) })).toBe(false);
  });
});

describe("isian tugas", () => {
  const parse = (values: Record<string, string>, keep?: Parameters<typeof parseTask>[2]) => {
    const form = new FormData();
    for (const [key, value] of Object.entries(values)) form.set(key, value);
    return parseTask(form, today, keep);
  };

  test("cukup nama dan waktu", () => {
    expect(parse({ title: " Beli  lampu ", when: "today" }).value).toEqual({
      title: "Beli lampu",
      details: "",
      kind: "task",
      scope: "day",
      period_start: today,
      event_time: null,
      weekend: false,
    });
  });

  test("acara selalu memakai tanggal, jam hanya untuk acara", () => {
    const values = { title: "Rapat", when: "next_month", date: "2027-01-08", time: "09:30" };
    expect(parse({ ...values, kind: "event" }).value).toMatchObject({
      scope: "day",
      period_start: "2027-01-08",
      event_time: "09:30",
    });
    expect(parse(values).value).toMatchObject({ scope: "month", event_time: null });
    expect(parse({ title: "Rapat", kind: "event", date: "2027-02-30" }).error).toBeTruthy();
  });

  test("tanda akhir pekan hanya untuk tugas mingguan", () => {
    expect(parse({ title: "a", when: "this_week", weekend: "on" }).value?.weekend).toBe(true);
    expect(parse({ title: "a", when: "today", weekend: "on" }).value?.weekend).toBe(false);
  });

  test("keep memakai periode sekarang", () => {
    const keep = { scope: "week", start: "2027-02-01" } as const;
    expect(parse({ title: "a", when: "keep" }, keep).value?.period_start).toBe("2027-02-01");
    expect(parse({ title: "a", when: "keep" }).error).toBeTruthy();
    expect(parse({ title: " ", when: "today" }).error).toBeTruthy();
  });

  test("catatan menjadi nama dan detail", () => {
    expect(taskFromNote("Judul\n\nisi")).toEqual({ title: "Judul", details: "isi" });
    const long = "a".repeat(250);
    expect(taskFromNote(long).title.length).toBe(200);
    expect(taskFromNote(long).details).toBe(long);
  });
});
