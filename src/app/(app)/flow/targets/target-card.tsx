import { Target } from "lucide-react";
import Link from "next/link";
import { IconBadge } from "@/components/name-icon";
import { linkCard } from "@/components/ui";
import { describeTarget, wholePercent, type TargetProgress } from "@/lib/flow/target";
import type { SavingsTarget } from "@/lib/flow/types";
import { formatRupiah, formatShortRupiah } from "@/lib/money";

export function TargetCard({ target, progress }: { target: SavingsTarget; progress: TargetProgress }) {
  const { outlook, reach, plan } = describeTarget(target, progress);
  return (
    <Link href={`/flow/targets/${target.id}`} className={`group block p-4 ${linkCard}`}>
      <span className="flex items-center gap-3">
        <IconBadge>
          <Target aria-hidden="true" className="size-5" />
        </IconBadge>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold break-words">{target.name}</span>
          <span className="block text-sm text-muted">
            {formatRupiah(progress.saved)} dari {formatShortRupiah(target.amount)}
          </span>
        </span>
        <span className="text-lg font-bold">{wholePercent(progress.percent)}%</span>
      </span>
      <TargetBar target={target} progress={progress} />
      <span className="mt-3 block space-y-0.5 text-sm">
        <span className="block font-medium">{outlook}</span>
        {reach && <span className="block text-muted">{reach}</span>}
        {plan && <span className="block text-muted">{plan}</span>}
      </span>
    </Link>
  );
}

/** Bagian penuh sudah terkumpul, bagian muda adalah perkiraan saat tenggat. */
export function TargetBar({ target, progress }: { target: SavingsTarget; progress: TargetProgress }) {
  const width = (amount: number) => `${Math.min(Math.max(amount / target.amount, 0), 1) * 100}%`;
  return (
    <span aria-hidden="true" className="relative mt-4 block h-2.5 overflow-hidden rounded-full bg-line">
      <span
        className="absolute inset-y-0 left-0 origin-left animate-grow rounded-full bg-accent/30"
        style={{ width: width(progress.projected) }}
      />
      <span
        className="absolute inset-y-0 left-0 origin-left animate-grow rounded-full bg-accent"
        style={{ width: width(progress.saved) }}
      />
    </span>
  );
}
