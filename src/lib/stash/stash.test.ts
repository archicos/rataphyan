import { expect, test } from "vitest";
import { notesToCsv, parseNote, searchPatterns, splitNote } from "./text";

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const labelId = "11111111-1111-4111-8111-111111111111";

test("merapikan isi catatan dan label", () => {
  expect(parseNote(form({ body: "  Judul\r\nisi \n", label: "" })).value).toEqual({
    body: "Judul\nisi",
    label_id: null,
  });
  expect(parseNote(form({ body: "a", label: labelId })).value?.label_id).toBe(labelId);
});

test.each([{ body: " \n " }, { body: "a".repeat(10_001) }, { body: "a", label: "x" }])(
  "menolak catatan yang salah",
  (values) => expect(parseNote(form(values as Record<string, string>)).error).toBeTruthy(),
);

test("memisahkan judul dan cuplikan", () => {
  expect(splitNote("Judul\n\nbaris  dua\ntiga")).toEqual({ title: "Judul", rest: "baris dua tiga" });
  expect(splitNote("Judul")).toEqual({ title: "Judul", rest: "" });
});

test("pencarian per kata, simbol dicari apa adanya", () => {
  expect(searchPatterns("  film  50% ")).toEqual(["%film%", "%50\\%%"]);
  expect(searchPatterns("a_b c\\d 5*3")).toEqual(["%a\\_b%", "%c\\\\d%", "%5_3%"]);
  expect(searchPatterns(" ")).toEqual([]);
});

test("ekspor memakai tanggal Jakarta dan nama label", () => {
  const note = {
    id: "n",
    body: 'Satu\n"dua"',
    label_id: labelId,
    pinned: true,
    archived_at: null,
    created_at: "2027-01-01T18:00:00Z",
  };
  expect(notesToCsv([note], [{ id: labelId, name: "Ide" }]).split("\r\n")[1]).toBe(
    '2027-01-02,Ide,"Satu\n""dua""",ya,',
  );
});
