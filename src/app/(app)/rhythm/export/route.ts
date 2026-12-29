import { csvResponse } from "@/lib/csv";
import { today } from "@/lib/dates";
import { getAllTasks } from "@/lib/rhythm/queries";
import { tasksToCsv } from "@/lib/rhythm/tasks";

export async function GET() {
  return csvResponse(tasksToCsv(await getAllTasks()), `rataphyan-rhythm-${today()}.csv`);
}
