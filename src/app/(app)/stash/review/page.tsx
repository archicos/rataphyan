import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { card, heading, secondaryButton, smallButton, textLink } from "@/components/ui";
import { dateOf, formatLongDate } from "@/lib/dates";
import { getLabels, getReviewQueue } from "@/lib/stash/queries";
import { archiveNote, labelNote, skipNote } from "../actions";

export const metadata: Metadata = { title: "Tinjau Inbox" };

export default async function ReviewPage() {
  const [{ next, count }, labels] = await Promise.all([getReviewQueue(), getLabels()]);
  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/stash" className={textLink}>
          Kembali ke Stash
        </Link>
      </p>
      <h1 className={heading}>Tinjau Inbox</h1>
      {!next ? (
        <p className="mt-2 text-muted">Selesai. Tidak ada lagi catatan yang perlu ditinjau.</p>
      ) : (
        // `key` mengganti semua tombol saat catatan berikutnya muncul.
        <div key={next.id} className="max-w-xl">
          <p className="mt-1 text-sm text-muted">Tersisa {count} catatan</p>
          <article className={`mt-6 ${card} p-5`}>
            <p className="break-words whitespace-pre-wrap">{next.body}</p>
            <p className="mt-4 flex justify-between gap-4 text-sm text-muted">
              {formatLongDate(dateOf(next.created_at))}
              <Link href={`/stash/${next.id}`} className={textLink}>
                Ubah
              </Link>
            </p>
          </article>

          {labels.length > 0 && (
            <section className="mt-6">
              <h2 className="text-sm font-medium">Beri label</h2>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {labels.map(({ id, name }) => (
                  <ActionButton
                    key={id}
                    action={labelNote.bind(null, next.id, id)}
                    className={smallButton}
                  >
                    {name}
                  </ActionButton>
                ))}
              </div>
            </section>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <ActionButton action={archiveNote.bind(null, next.id, true)} className={secondaryButton}>
              Arsipkan
            </ActionButton>
            <ActionButton action={skipNote.bind(null, next.id)} className={secondaryButton}>
              Lewati seminggu
            </ActionButton>
          </div>
        </div>
      )}
    </>
  );
}
