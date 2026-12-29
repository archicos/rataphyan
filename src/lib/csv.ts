const cell = (value: string | number) => {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** Tanda di awal file membuat Excel membaca huruf khusus dengan benar. */
export const csv = (rows: (string | number)[][]) =>
  "\uFEFF" + rows.map((row) => row.map(cell).join(",") + "\r\n").join("");

export const csvResponse = (content: string, filename: string) =>
  new Response(content, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
