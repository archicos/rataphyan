import { CalendarClock } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { IconBadge, NameIcon } from "@/components/name-icon";
import { listCard } from "@/components/ui";
import type { suggestions } from "@/lib/flow/recurring";
import { typeLabels } from "@/lib/flow/types";
import { skipRecurring } from "./actions";
import { RecordForm } from "./record-form";

/** Biaya tetap bulan ini yang masih menunggu keputusan. */
export function RecurringSection(props: { month: string } & ReturnType<typeof suggestions>) {
  const { month, open, skipped } = props;
  if (!open.length && !skipped.length) return null;
  return (
    <section className="mt-8">
      <h2 className="flex items-center gap-2 font-semibold">
        <CalendarClock aria-hidden="true" className="size-4 text-accent" />
        {open.length ? `Belum dicatat (${open.length})` : "Biaya tetap sudah beres"}
      </h2>
      {open.length > 0 && (
        <ul className={`mt-3 ${listCard}`}>
          {open.map(({ item, pocket, date }) => (
            <li key={item.id} className="group flex items-start gap-3 px-4 py-3">
              <IconBadge>
                <NameIcon name={item.name} />
              </IconBadge>
              <RecordForm
                item={item}
                about={`Tanggal ${item.day}, ${pocket?.name ?? typeLabels[item.type]}`}
                month={month}
                date={date}
              />
            </li>
          ))}
        </ul>
      )}
      {skipped.map((item) => (
        <div key={item.id} className="mt-1 flex items-center gap-2 text-sm text-muted">
          <span className="min-w-0 break-words">{item.name} dilewati bulan ini.</span>
          <ActionButton
            action={skipRecurring.bind(null, item.id, month, false)}
            label={`Batal lewati ${item.name}`}
            className="min-h-11 px-1 font-medium text-accent disabled:opacity-60"
          >
            Batalkan
          </ActionButton>
        </div>
      ))}
    </section>
  );
}
