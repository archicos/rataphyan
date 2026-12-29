import { describe, expect, test } from "vitest";
import { formatShortRupiah } from "../money";
import { parseRecurring, parseTarget } from "./input";
import { pocketTrends } from "./insights";
import { suggestions } from "./recurring";
import { describeTarget, targetProgress } from "./target";
import type { Pocket, RecurringItem, SavingsTarget, Transaction, TransactionType } from "./types";

const pocket = (id: string, kind: Pocket["kind"]): Pocket => ({
  id,
  name: id,
  kind,
  archived_from: null,
  subcategories: [],
});
const dana = pocket("dana", "saving");
const makan = pocket("makan", "spending");
const allocation = (pocket_id: string, month: string, amount: number) => ({
  pocket_id,
  month,
  amount,
  percent: null,
});
const entry = (type: TransactionType, date: string, amount: number, pocket_id = "dana"): Transaction => ({
  id: `${type}${date}${amount}`,
  date,
  type,
  amount,
  pocket_id,
  subcategory_id: null,
  note: "",
  is_combined: false,
});

describe("target tabungan", () => {
  // Angka karangan: target 1000, setoran 50 per bulan selama setahun.
  const target: SavingsTarget = {
    id: "t",
    name: "Target",
    pocket_id: "dana",
    amount: 1000,
    opening_balance: 0,
    start_date: "2027-01-01",
    deadline: "2027-12-31",
  };
  const progress = (today: string, transactions: Transaction[] = [], change: Partial<SavingsTarget> = {}) =>
    targetProgress({
      target: { ...target, ...change },
      pocket: dana,
      allocations: [allocation("dana", "2026-12-01", 50)],
      plans: [],
      transactions,
      today,
    });

  test("target yang tidak tercapai tetap punya perkiraan", () => {
    const result = progress("2027-01-10");
    expect(result).toMatchObject({ saved: 0, projected: 600, planDiff: 0, reachedIn: "2028-08", closed: false });
    expect(result.points).toHaveLength(12);
    expect(progress("2026-12-29")).toMatchObject({ started: false, projected: 600, reachedIn: "2028-08" });
  });

  test("dibandingkan dengan rencana setoran, bukan dengan target", () => {
    const paid = [entry("saving_in", "2027-01-05", 50), entry("saving_in", "2027-02-05", 50)];
    expect(progress("2027-03-10", paid)).toMatchObject({ saved: 100, planDiff: 0, projected: 600 });
    expect(progress("2027-04-01", paid)).toMatchObject({ planDiff: -50, projected: 550 });
    // Setoran bulan ini sesuai rencana tidak menutup kekurangan bulan lalu.
    expect(progress("2027-04-20", [...paid, entry("saving_in", "2027-04-05", 50)]).planDiff).toBe(-50);
    expect(progress("2027-04-20", [...paid, entry("saving_in", "2027-04-05", 100)]).planDiff).toBe(0);
  });

  test("penarikan dan saldo awal ikut dihitung, pos dan tanggal lain tidak", () => {
    const result = progress(
      "2027-02-10",
      [
        entry("saving_in", "2027-01-05", 80),
        entry("saving_out", "2027-01-20", 30),
        entry("saving_in", "2026-12-31", 500),
        entry("saving_in", "2027-01-05", 500, "lain"),
      ],
      { opening_balance: 100 },
    );
    expect(result).toMatchObject({ saved: 150, planDiff: 0, projected: 700 });
  });

  test("setelah tenggat memakai hasil akhir", () => {
    const paid = [entry("saving_in", "2027-06-05", 600), entry("saving_in", "2028-01-05", 50)];
    expect(progress("2028-02-01", paid)).toMatchObject({
      closed: true,
      saved: 600,
      projected: 600,
      percent: 60,
      reachedIn: null,
      needed: 0,
    });
  });

  test("terlampaui, tepat waktu, dan kebutuhan per bulan", () => {
    expect(progress("2027-03-01", [entry("saving_in", "2027-01-05", 1200)])).toMatchObject({
      percent: 120,
      reachedIn: null,
      needed: 0,
    });
    expect(progress("2027-01-10", [], { amount: 100 }).reachedIn).toBe("2027-02");
    expect(progress("2027-11-10").needed).toBe(500);
  });

  test("kalimatnya netral saat target tidak tercapai", () => {
    const text = (today: string, transactions: Transaction[] = []) =>
      describeTarget(target, progress(today, transactions));
    expect(text("2027-01-10")).toEqual({
      outlook: "Perkiraan akhir 2027: Rp600 dari Rp1 rb (60%)",
      reach: "Jika dilanjutkan, tercapai sekitar Agustus 2028",
      plan: "Setoran sesuai rencana",
    });
    expect(text("2028-01-10", [entry("saving_in", "2027-06-05", 600)]).outlook).toBe(
      "Terkumpul 60%, kurang Rp400",
    );
  });

  test("tanpa alokasi, waktu tercapai tidak bisa diperkirakan", () => {
    const result = targetProgress({
      target,
      pocket: dana,
      allocations: [],
      plans: [],
      transactions: [],
      today: "2027-01-10",
    });
    expect(result).toMatchObject({ projected: 0, reachedIn: null });
  });
});

describe("biaya tetap", () => {
  const item: RecurringItem = {
    id: "i",
    name: "Internet",
    type: "expense",
    amount: 100,
    pocket_id: "makan",
    subcategory_id: null,
    day: 31,
    start_month: "2027-01-01",
  };
  const run = (month: string, today: string, entries: { transaction_id: string | null }[] = [], p = makan) =>
    suggestions({
      month,
      today,
      items: [item],
      pockets: [p],
      entries: entries.map((row) => ({ item_id: "i", month: `${month}-01`, ...row })),
    });

  test("diusulkan sejak bulan mulai, tidak untuk bulan depan", () => {
    expect(run("2026-12", "2027-01-05").open).toHaveLength(0);
    expect(run("2027-02", "2027-01-05").open).toHaveLength(0);
    expect(run("2027-01", "2027-01-05").open[0].date).toBe("2027-01-05");
    expect(run("2027-02", "2027-03-05").open[0].date).toBe("2027-02-28");
  });

  test("yang dicatat hilang, yang dilewati bisa dibatalkan", () => {
    expect(run("2027-01", "2027-01-05", [{ transaction_id: "t" }])).toEqual({ open: [], skipped: [] });
    expect(run("2027-01", "2027-01-05", [{ transaction_id: null }])).toEqual({ open: [], skipped: [item] });
  });

  test("pos yang diarsipkan tidak diusulkan", () => {
    expect(run("2027-01", "2027-01-05", [], { ...makan, archived_from: "2027-01-01" }).open).toEqual([]);
  });
});

test("selisih per bulan, bulan tanpa catatan dikosongkan", () => {
  const trends = pocketTrends({
    months: ["2026-12", "2027-01", "2027-02"],
    pockets: [dana, makan],
    allocations: [allocation("makan", "2027-01-01", 100), allocation("dana", "2027-01-01", 50)],
    plans: [],
    transactions: [
      entry("expense", "2027-01-05", 120, "makan"),
      entry("saving_in", "2027-01-05", 50),
      entry("expense", "2027-02-05", 130, "makan"),
      entry("saving_in", "2027-02-05", 20),
    ],
  });
  expect(trends.map((trend) => [trend.pocket.id, trend.months.map(({ diff }) => diff)])).toEqual([
    ["makan", [null, 20, 30]],
    ["dana", [null, 0, -30]],
  ]);
});

test("validasi biaya tetap dan target", () => {
  const form = (values: Record<string, string>) => {
    const data = new FormData();
    for (const [key, value] of Object.entries(values)) data.set(key, value);
    return data;
  };
  const cost = { name: "Internet", type: "expense", amount: "100.000", pocket: "makan", day: "5" };
  expect(parseRecurring(form(cost), [makan]).value).toMatchObject({ amount: 100_000, day: 5 });
  expect(parseRecurring(form({ ...cost, day: "32" }), [makan]).error).toBeTruthy();
  expect(parseRecurring(form({ ...cost, type: "saving_out", pocket: "dana" }), [dana]).error).toBeTruthy();
  const goal = { name: "Target", amount: "1.000", pocket: "dana", start: "2027-01-01", deadline: "2027-12-31" };
  expect(parseTarget(form(goal), [dana]).value).toMatchObject({ opening_balance: 0 });
  expect(parseTarget(form({ ...goal, deadline: "2027-01-01" }), [dana]).error).toBeTruthy();
  expect(parseTarget(form({ ...goal, pocket: "makan" }), [makan]).error).toBeTruthy();
});

test("rupiah singkat", () => {
  expect([60e6, 1.25e6, 500e3, 2e9, 0].map(formatShortRupiah)).toEqual([
    "Rp60 jt",
    "Rp1,3 jt",
    "Rp500 rb",
    "Rp2 M",
    "Rp0",
  ]);
});
