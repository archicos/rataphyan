import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Stash" };

export default async function StashPage() {
  await requireUser();
  return (
    <ComingSoon title="Stash" version="0.3">
      Simpan ide dan daftar yang belum punya rencana atau tenggat.
    </ComingSoon>
  );
}
