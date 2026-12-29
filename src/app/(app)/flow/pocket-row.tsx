import Link from "next/link";
import type { PocketSummary } from "@/lib/flow/summary";
import { formatRupiah } from "@/lib/money";

/** Satu pos: berapa yang sudah terpakai dan apa artinya dibanding alokasi. */
export function PocketRow(props: { row: PocketSummary; finished: boolean; href: string }) {
  const { pocket, planned, actual, diff, diffPercent } = props.row;
  const { text, bad } = describe(props.row, props.finished);
  const used = planned ? Math.min(Math.max(actual / planned, 0), 1) : actual > 0 ? 1 : 0;

  return (
    <Link href={props.href} className="block px-5 py-4">
      <span className="flex items-baseline justify-between gap-4">
        <span className="min-w-0 font-semibold break-words">{pocket.name}</span>
        <span className={`text-right text-sm font-medium tabular-nums ${bad ? "text-danger" : ""}`}>
          {text}
          {diffPercent !== null && diff !== 0 && (props.finished || bad) && (
            <> ({Math.abs(Math.round(diffPercent))}%)</>
          )}
        </span>
      </span>
      <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <span
          className={`block h-full rounded-full ${bad ? "bg-danger" : "bg-accent"}`}
          style={{ width: `${used * 100}%` }}
        />
      </span>
      <span className="mt-1.5 block text-sm text-muted tabular-nums">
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
