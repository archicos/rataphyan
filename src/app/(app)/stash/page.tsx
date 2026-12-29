import type { Metadata } from "next";
import Link from "next/link";
import { field, secondaryButton, textLink } from "@/components/ui";
import { dateOf, formatLongDate } from "@/lib/dates";
import { getLabels, getNotes, getReviewQueue, type NoteFilter } from "@/lib/stash/queries";
import { splitNote } from "@/lib/stash/text";
import type { Note } from "@/lib/stash/types";
import { isUuid } from "@/lib/uuid";

export const metadata: Metadata = { title: "Stash" };

const PAGE = 50;

const link = (params: Record<string, string | undefined>) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  return search.size ? `/stash?${search}` : "/stash";
};

export default async function StashPage({ searchParams }: PageProps<"/stash">) {
  const params = await searchParams;
  const read = (key: string) => (typeof params[key] === "string" ? params[key].trim() : "");
  const query = read("q").slice(0, 200);
  const labelId = isUuid(read("label")) ? read("label") : undefined;
  const view = read("view");
  const limit = Math.min(Math.max(Math.trunc(Number(read("limit"))) || PAGE, PAGE), 950);
  const filter: NoteFilter = {
    view: labelId || query ? "all" : view === "all" || view === "archive" ? view : "inbox",
    labelId,
    query,
  };
  const [{ notes, hasMore }, labels, review] = await Promise.all([
    getNotes(filter, limit),
    getLabels(),
    getReviewQueue(),
  ]);

  const current = { q: query, label: labelId, view: filter.view === "inbox" ? "" : filter.view };
  const tabs = [
    ...(query ? [] : [{ name: "Inbox", href: "/stash", active: filter.view === "inbox" }]),
    {
      name: "Semua",
      href: link({ q: query, view: query ? "" : "all" }),
      active: filter.view === "all" && !labelId,
    },
    ...labels.map(({ id, name }) => ({
      name,
      href: link({ q: query, label: id }),
      active: labelId === id,
    })),
    ...(query
      ? []
      : [{ name: "Arsip", href: link({ view: "archive" }), active: filter.view === "archive" }]),
  ];

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Stash</h1>
      <form action="/stash" role="search" className="mt-4 flex gap-2">
        <input
          key={query}
          type="search"
          name="q"
          aria-label="Cari catatan"
          placeholder="Cari di semua catatan"
          defaultValue={query}
          className={field}
        />
        <button className={secondaryButton}>Cari</button>
      </form>

      {!query && review.count > 0 && (
        <p className="mt-4 rounded-xl border border-line bg-surface px-5 py-4">
          {review.count} catatan sudah lebih dari seminggu di Inbox.{" "}
          <Link href="/stash/review" className={textLink}>
            Tinjau sekarang
          </Link>
        </p>
      )}

      <nav aria-label="Saring catatan" className="mt-4 flex flex-wrap gap-2">
        {tabs.map(({ name, href, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 max-w-full items-center rounded-lg border px-4 py-2 text-sm font-medium ${
              active ? "border-accent bg-accent text-on-accent" : "border-line bg-surface"
            }`}
          >
            <span className="min-w-0 break-words">{name}</span>
          </Link>
        ))}
      </nav>

      {query && (
        <p className="mt-4 text-sm text-muted">
          Hasil untuk &quot;{query}&quot;, termasuk arsip.{" "}
          <Link href="/stash" className={textLink}>
            Hapus pencarian
          </Link>
        </p>
      )}

      {notes.length ? (
        <NoteList notes={notes} names={new Map(labels.map(({ id, name }) => [id, name]))} />
      ) : (
        <p className="mt-6 text-muted">
          {query
            ? "Tidak ada catatan yang cocok."
            : filter.view === "inbox"
              ? "Inbox kosong. Tekan tombol + untuk menyimpan ide."
              : "Belum ada catatan di sini."}
        </p>
      )}
      {hasMore &&
        (limit < 950 ? (
          <Link
            href={link({ ...current, limit: String(limit + PAGE) })}
            scroll={false}
            className={`${secondaryButton} mt-4`}
          >
            Tampilkan lebih banyak
          </Link>
        ) : (
          <p className="mt-4 text-sm text-muted">Gunakan pencarian untuk catatan yang lebih lama.</p>
        ))}

      <p className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
        <Link href="/stash/labels" className={textLink}>
          Atur label
        </Link>
        <a href="/stash/export" download className={textLink}>
          Unduh semua (CSV)
        </a>
      </p>
    </>
  );
}

function NoteList({ notes, names }: { notes: Note[]; names: Map<string, string> }) {
  return (
    <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
      {notes.map((note) => {
        const { title, rest } = splitNote(note.body);
        const details = [
          note.pinned && "Disematkan",
          names.get(note.label_id ?? ""),
          note.archived_at && "Diarsipkan",
          formatLongDate(dateOf(note.created_at)),
        ].filter(Boolean);
        return (
          <li key={note.id}>
            <Link href={`/stash/${note.id}`} className="block px-5 py-3">
              <span className="line-clamp-3 font-medium break-words">{title}</span>
              {rest && <span className="mt-0.5 line-clamp-2 text-sm break-words">{rest}</span>}
              <span className="mt-1 block text-sm break-words text-muted">{details.join(", ")}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
