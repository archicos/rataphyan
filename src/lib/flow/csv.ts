import { csv } from "../csv";
import { typeLabels, type Pocket, type Transaction } from "./types";

export function toCsv(transactions: Transaction[], pockets: Pocket[]): string {
  const pocketNames = new Map(pockets.map((pocket) => [pocket.id, pocket.name]));
  const subcategoryNames = new Map(
    pockets.flatMap((pocket) => pocket.subcategories.map((item) => [item.id, item.name] as const)),
  );
  const rows = transactions.map((item) => [
    item.date,
    typeLabels[item.type],
    pocketNames.get(item.pocket_id ?? "") ?? "",
    subcategoryNames.get(item.subcategory_id ?? "") ?? "",
    item.amount,
    item.note,
    item.is_combined ? "ya" : "tidak",
  ]);
  const header = ["Tanggal", "Jenis", "Pos", "Subkategori", "Nominal", "Catatan", "Gabungan"];
  return csv([header, ...rows]);
}
