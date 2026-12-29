import type { Metadata } from "next";
import { Archive, Files, Inbox, Pin, Search, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { LinkPending } from "@/components/link-pending";
import { NameIcon } from "@/components/name-icon";
import { card, chipLink, field, heading, linkCard, secondaryButton, textLink } from "@/components/ui";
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
  const tabs: { name: string; href: string; active: boolean; icon?: LucideIcon; label?: boolean }[] = [
    ...(query ? [] : [{ name: "Inbox", icon: Inbox, href: "/stash", active: filter.view === "inbox" }]),
    {
      name: "Semua",
      icon: Files,
      href: link({ q: query, view: query ? "" : "all" }),
      active: filter.view === "all" && !labelId,
    },
    ...labels.map(({ id, name }) => ({
      name,
      href: link({ q: query, label: id }),
      active: labelId === id,
      label: true,
    })),
    ...(query
      ? []
      : [{ name: "Arsip", icon: Archive, href: link({ view: "archive" }), active: filter.view === "archive" }]),
  ];

  return (
    <>
      <h1 className={heading}>Stash</h1>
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
        <button className={secondaryButton}>
          <Search aria-hidden="true" className="size-5" />
          Cari
        </button>
      </form>

      {!query && review.count > 0 && (
        <p className={`mt-4 ${card} px-5 py-4`}>
          {review.count} catatan sudah lebih dari seminggu di Inbox.{" "}
          <Link href="/stash/review" className={textLink}>
            Tinjau sekarang
          </Link>
        </p>
      )}

      <nav aria-label="Saring catatan" className="mt-4 flex flex-wrap gap-2">
        {tabs.map(({ name, href, active, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={chipLink(active)}
          >
            <LinkPending>
              {Icon && <Icon aria-hidden="true" className="size-4 shrink-0" />}
              {label && <NameIcon name={name} className="size-4" />}
              <span className="min-w-0 break-words">{name}</span>
            </LinkPending>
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
        <EmptyState icon={query ? Search : Inbox}>
          {query
            ? "Tidak ada catatan yang cocok."
            : filter.view === "inbox"
              ? "Inbox kosong. Tekan tombol + untuk menyimpan ide."
              : "Belum ada catatan di sini."}
        </EmptyState>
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
    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
      {notes.map((note) => {
        const { title, rest } = splitNote(note.body);
        const label = names.get(note.label_id ?? "");
        return (
          <li key={note.id}>
            <Link href={`/stash/${note.id}`} className={`group flex h-full flex-col p-4 ${linkCard}`}>
              <span className="flex items-start gap-2">
                <span className="line-clamp-3 min-w-0 flex-1 font-semibold break-words">{title}</span>
                {note.pinned && (
                  <span>
                    <Pin aria-hidden="true" className="size-4 fill-accent text-accent transition-transform group-hover:rotate-12" />
                    <span className="sr-only">Disematkan</span>
                  </span>
                )}
              </span>
              {rest && <span className="mt-1 line-clamp-2 text-sm break-words text-muted">{rest}</span>}
              <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 text-sm text-muted">
                {label && (
                  <span className="flex min-w-0 items-center gap-1.5 rounded-lg bg-soft px-2 py-0.5 font-medium text-ink">
                    <NameIcon name={label} className="size-3.5 text-accent" />
                    <span className="min-w-0 break-words">{label}</span>
                  </span>
                )}
                {note.archived_at && <span>Diarsipkan</span>}
                <span>{formatLongDate(dateOf(note.created_at))}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
