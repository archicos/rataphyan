const PAGE = 1000;

type Page = PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;

/** Supabase mengirim maksimal 1000 baris sekali minta, jadi data diambil bertahap. */
export async function fetchAll<T>(getPage: (from: number, to: number) => Page): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await getPage(rows.length, rows.length + PAGE - 1);
    if (error) throw new Error(`Gagal membaca data: ${error.message}`);
    rows.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) return rows;
  }
}
