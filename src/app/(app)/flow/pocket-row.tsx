import { CircleAlert, CircleCheck } from "lucide-react";
import Link from "next/link";
import { IconBadge, NameIcon } from "@/components/name-icon";
import { linkCard } from "@/components/ui";
import type { PocketSummary } from "@/lib/flow/summary";
import { formatRupiah } from "@/lib/money";

/** Satu pos: berapa yang sudah terpakai dan apa artinya dibanding alokasi. */
export function PocketRow(props: { row: PocketSummary; finished: boolean; href: string }) {
  const { pocket, planned, actual, diff, diffPercent } = props.row;
  const { text, bad } = describe(props.row, props.finished);
  const used = planned ? Math.min(Math.max(actual / planned, 0), 1) : actual > 0 ? 1 : 0;

  return (
    <Link href={props.href} className={`group block h-full p-4 ${linkCard}`}>
      <span className="flex items-center gap-3">
        <IconBadge>
          <NameIcon name={pocket.name} />
        </IconBadge>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold break-words">{pocket.name}</span>
          <span
            className={`flex items-center gap-1 text-sm font-medium tabular-nums ${bad ? "text-danger" : "text-muted"}`}
          >
            {bad && <CircleAlert aria-hidden="true" className="size-4 shrink-0" />}
            {diff === 0 && planned > 0 && <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-accent" />}
            <span>
              {text}
              {diffPercent !== null && diff !== 0 && (props.finished || bad) && (
                <> ({Math.abs(Math.round(diffPercent))}%)</>
              )}
            </span>
          </span>
        </span>
      </span>
      <span
        className={`mt-4 block h-2 overflow-hidden rounded-full ${bad ? "bg-danger/15" : "bg-accent/15"}`}
        aria-hidden="true"
      >
        <span
          className={`block h-full origin-left animate-grow rounded-full transition-[width] duration-500 ${bad ? "bg-danger" : "bg-accent"}`}
          style={{ width: `${used * 100}%` }}
        />
      </span>
      <span className="mt-2 block text-sm text-muted tabular-nums">
        {formatRupiah(actual)} dari {formatRupiah(planned)}
      </span>
    </Link>
  );
}

/** Boros berarti buruk. Tabungan kurang baru dinilai setelah bulannya selesai. */
function describe({ pocket, diff }: PocketSummary, finished: boolean) {
  const amount = formatRupiah(Math.abs(diff));
  if (diff === 0) return { text: "Sesuai rencana", bad: false };
  if (pocket.kind === "spending") {
    if (diff > 0) return { text: `Lebih ${amount}`, bad: true };
    return { text: finished ? `Hemat ${amount}` : `Sisa ${amount}`, bad: false };
  }
  if (diff > 0) return { text: `Lebih banyak ${amount}`, bad: false };
  return finished ? { text: `Kurang ${amount}`, bad: true } : { text: `${amount} lagi`, bad: false };
}
