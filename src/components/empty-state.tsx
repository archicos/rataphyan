import type { LucideIcon } from "lucide-react";

export function EmptyState({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-10 text-center text-muted">
      <span className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-soft text-accent">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <p className="max-w-prose">{children}</p>
    </div>
  );
}
