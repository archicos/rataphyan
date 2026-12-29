import { csvResponse } from "@/lib/csv";
import { today } from "@/lib/dates";
import { toCsv } from "@/lib/flow/csv";
import { getPockets, getTransactions } from "@/lib/flow/queries";

export async function GET() {
  const [transactions, pockets] = await Promise.all([getTransactions(), getPockets()]);
  return csvResponse(toCsv(transactions, pockets), `rataphyan-flow-${today()}.csv`);
}
