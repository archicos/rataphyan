import { expect, test } from "vitest";
import { supabaseConfig } from "./config";

const read = (url?: string, key: string | undefined = "sb_publishable_x") =>
  supabaseConfig({ SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key });

test("merapikan spasi dan akhiran URL", () => {
  const expected = { url: "https://contoh.supabase.co", key: "sb_publishable_x" };
  expect(read(" https://contoh.supabase.co/rest/v1/ ", " sb_publishable_x\n")).toEqual(expected);
});

test.each([undefined, "", "contoh.supabase.co", "sb_publishable_x", '"https://contoh.supabase.co"', "postgresql://u@contoh:5432/db"])(
  "menolak URL yang salah: %s",
  (url) => expect(read(url)).toBeNull(),
);

test("menolak kunci kosong", () => expect(read("https://contoh.supabase.co", " ")).toBeNull());
