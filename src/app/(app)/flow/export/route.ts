import { today } from "@/lib/dates";
import { toCsv } from "@/lib/flow/csv";
import { getPockets, getTransactions } from "@/lib/flow/queries";

export async function GET() {
  const [transactions, pockets] = await Promise.all([getTransactions(), getPockets()]);
  return new Response(toCsv(transactions, pockets), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rataphyan-flow-${today()}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
