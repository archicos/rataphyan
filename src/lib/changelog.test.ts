import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { version } from "../../package.json";
import { parseChangelog } from "./changelog";

test("membaca versi, tanggal, dan perubahan sesuai urutan file", () => {
  const text =
    "# Changelog\n- diabaikan\n\n## 0.2.0 - 2027-01-10\n- A\n- B\n\n## 0.1.0 - 2027-01-01\n- C\n";
  expect(parseChangelog(text)).toEqual([
    { version: "0.2.0", date: "2027-01-10", changes: ["A", "B"] },
    { version: "0.1.0", date: "2027-01-01", changes: ["C"] },
  ]);
});

test("versi teratas di CHANGELOG.md sama dengan package.json", () => {
  const [latest] = parseChangelog(readFileSync("CHANGELOG.md", "utf8"));
  expect(latest.version).toBe(version);
  expect(latest.changes.length).toBeGreaterThan(0);
});
