import { csvResponse } from "@/lib/csv";
import { today } from "@/lib/dates";
import { getAllNotes, getLabels } from "@/lib/stash/queries";
import { notesToCsv } from "@/lib/stash/text";

export async function GET() {
  const [notes, labels] = await Promise.all([getAllNotes(), getLabels()]);
  return csvResponse(notesToCsv(notes, labels), `rataphyan-stash-${today()}.csv`);
}
