import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Rhythm" };

export default async function RhythmPage() {
  await requireUser();
  return (
    <ComingSoon title="Rhythm" version="0.4">
      Atur tugas harian, mingguan, dan bulanan, termasuk rutinitas.
    </ComingSoon>
  );
}
