import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Flow" };

export default async function FlowPage() {
  await requireUser();
  return (
    <ComingSoon title="Flow" version="0.2">
      Catat uang masuk dan keluar, lalu lihat sisa alokasi setiap bulan.
    </ComingSoon>
  );
}
