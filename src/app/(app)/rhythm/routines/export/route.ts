import { csvResponse } from "@/lib/csv";
import { today } from "@/lib/dates";
import { getRoutines } from "@/lib/rhythm/routine-queries";
import { routinesToCsv } from "@/lib/rhythm/routines";

export async function GET() {
  return csvResponse(routinesToCsv(await getRoutines()), `rataphyan-rutinitas-${today()}.csv`);
}
