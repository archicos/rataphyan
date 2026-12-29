import { ListChecks, NotebookPen, Wallet } from "lucide-react";
import { Segmented } from "./segmented";

const tabs = [
  { href: "/flow/new", label: "Uang", icon: Wallet },
  { href: "/rhythm/new", label: "Tugas", icon: ListChecks },
  { href: "/stash/new", label: "Catatan", icon: NotebookPen },
] as const;

/** Pilihan di halaman Catat: transaksi, tugas, atau catatan. */
export function CaptureTabs({ current }: { current: (typeof tabs)[number]["href"] }) {
  return (
    <div className="mb-6">
      <Segmented
        label="Jenis catatan"
        replace
        items={tabs.map((tab) => ({ ...tab, active: tab.href === current }))}
      />
    </div>
  );
}
