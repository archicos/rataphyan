import { describe, expect, test } from "vitest";
import { addMonths, isDate, isMonth, today } from "../dates";
import { groupDigits, parsePercent, parseRupiah } from "../money";
import { toCsv } from "./csv";
import { parseTransaction } from "./input";
import { summarize } from "./summary";
import type { Pocket, Transaction } from "./types";

const pocket = (id: string, kind: Pocket["kind"], archived_from: string | null = null): Pocket => ({
  id,
  name: id,
  kind,
  archived_from,
  subcategories: [{ id: `${id}-sub`, name: "Sub", archived: false }],
});
const transaction = (values: Partial<Transaction>): Transaction => ({
  id: "t",
  date: "2027-01-10",
  type: "expense",
  amount: 100,
  pocket_id: null,
  subcategory_id: null,
  note: "",
  is_combined: false,
  ...values,
});

describe("tanggal", () => {
  test("hari berganti mengikuti Jakarta, bukan UTC", () => {
    expect(today(new Date("2026-12-31T16:59:00Z"))).toBe("2026-12-31");
    expect(today(new Date("2026-12-31T17:00:00Z"))).toBe("2027-01-01");
  });
  test("pindah bulan melewati tahun", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2027-01", -1)).toBe("2026-12");
  });
  test("menolak tanggal yang tidak ada", () => {
    expect(isDate("2027-02-29")).toBe(false);
    expect(isDate("2028-02-29")).toBe(true);
    expect(isMonth("2027-13")).toBe(false);
  });
});

test("membaca rupiah dan persen", () => {
  expect(parseRupiah("1.250.000")).toBe(1250000);
  expect(parseRupiah("1250000")).toBe(1250000);
  for (const bad of ["", "-5", "12,5", "1.25", "5rb", "9999999999999"]) {
    expect(parseRupiah(bad)).toBeNull();
  }
  expect(groupDigits("Rp0012500x")).toBe("12.500");
  expect(groupDigits("")).toBe("");
  expect(parsePercent("12,5")).toBe(12.5);
  expect(parsePercent("100,01")).toBeNull();
});

describe("ringkasan bulan", () => {
  const base = {
    pockets: [pocket("sewa", "spending"), pocket("makan", "spending"), pocket("dana", "saving")],
    plans: [{ month: "2027-01-01", planned_income: 1000 }],
    allocations: [
      { pocket_id: "sewa", month: "2027-01-01", amount: 300, percent: null },
      { pocket_id: "makan", month: "2027-01-01", amount: null, percent: 20 },
      { pocket_id: "makan", month: "2027-03-01", amount: 500, percent: null },
      { pocket_id: "dana", month: "2027-01-01", amount: 400, percent: null },
    ],
  };

  test("menghitung selisih dan menaruh yang paling boros di atas", () => {
    const result = summarize({
      ...base,
      month: "2027-01",
      transactions: [
        transaction({ type: "income", amount: 1000 }),
        transaction({ pocket_id: "sewa", amount: 100 }),
        transaction({ pocket_id: "makan", amount: 150 }),
        transaction({ pocket_id: "makan", amount: 100 }),
        transaction({ type: "saving_in", pocket_id: "dana", amount: 400 }),
        transaction({ type: "saving_out", pocket_id: "dana", amount: 50 }),
      ],
    });
    expect(result).toMatchObject({ income: 1000, spent: 350, saved: 350, left: 300, unallocated: 100 });
    expect(result.spending.map((row) => row.pocket.id)).toEqual(["makan", "sewa"]);
    expect(result.spending[0]).toMatchObject({ planned: 200, actual: 250, diff: 50, diffPercent: 25 });
    expect(result.saving[0]).toMatchObject({ planned: 400, actual: 350, diff: -50 });
  });

  test("alokasi baru tidak mengubah bulan sebelumnya", () => {
    const planned = (month: string) =>
      summarize({ ...base, month, transactions: [] }).spending.find((row) => row.pocket.id === "makan")
        ?.planned;
    expect(planned("2026-12")).toBeUndefined();
    expect(planned("2027-02")).toBe(200);
    expect(planned("2027-03")).toBe(500);
  });

  test("pos yang diarsipkan hilang mulai bulan arsipnya, kecuali punya transaksi", () => {
    const pockets = [pocket("makan", "spending", "2027-02-01")];
    const rows = (month: string, transactions: Transaction[] = []) =>
      summarize({ ...base, pockets, month, transactions }).spending;
    expect(rows("2027-01")).toHaveLength(1);
    expect(rows("2027-02")).toHaveLength(0);
    expect(rows("2027-02", [transaction({ pocket_id: "makan" })])[0]).toMatchObject({
      planned: 0,
      actual: 100,
      diffPercent: null,
    });
  });
});

describe("isian transaksi", () => {
  const pockets = [pocket("makan", "spending"), pocket("dana", "saving")];
  const parse = (values: Record<string, string>) => {
    const form = new FormData();
    const all = { type: "expense", amount: "25.000", date: "2027-01-10", pocket: "makan", ...values };
    for (const [key, value] of Object.entries(all)) form.set(key, value);
    return parseTransaction(form, pockets);
  };

  test("menerima isian minimal", () => {
    expect(parse({}).value).toMatchObject({ amount: 25000, pocket_id: "makan", subcategory_id: null });
  });
  test("pemasukan mengabaikan pos yang tersisa di form", () => {
    expect(parse({ type: "income", subcategory: "makan-sub" }).value).toMatchObject({
      pocket_id: null,
      subcategory_id: null,
    });
  });
  test("menolak pos, subkategori, nominal, dan jenis yang salah", () => {
    expect(parse({ pocket: "dana" }).error).toContain("Pilih pos");
    expect(parse({ subcategory: "dana-sub" }).error).toContain("Subkategori");
    expect(parse({ amount: "0" }).error).toContain("nominal");
    expect(parse({ type: "toString" }).error).toContain("jenis");
  });
});

test("CSV mengamankan koma, kutip, dan baris baru", () => {
  const csv = toCsv(
    [transaction({ pocket_id: "makan", subcategory_id: "makan-sub", note: 'nasi, "pedas"' })],
    [pocket("makan", "spending")],
  );
  expect(csv).toContain('2027-01-10,Pengeluaran,makan,Sub,100,"nasi, ""pedas""",tidak\r\n');
});
