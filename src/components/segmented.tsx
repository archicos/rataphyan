import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { LinkPending } from "./link-pending";

type Item = { href: string; label: string; icon: LucideIcon; active: boolean };

/** Pilihan berdampingan, satu yang aktif. */
export function Segmented(props: { label: string; items: Item[]; replace?: boolean }) {
  return (
    <nav aria-label={props.label} className="flex max-w-xl rounded-2xl border border-line bg-surface p-1 shadow-card">
      {props.items.map(({ href, label, icon: Icon, active }) => (
        <Link
          key={href}
          href={href}
          replace={props.replace}
          aria-current={active ? "page" : undefined}
          className={`flex min-h-11 flex-1 items-center justify-center rounded-xl text-sm font-semibold transition active:scale-[0.97] ${
            active ? "bg-accent text-on-accent" : "text-muted hover:text-ink"
          }`}
        >
          <LinkPending>
            <Icon aria-hidden="true" className="size-4" />
            {label}
          </LinkPending>
        </Link>
      ))}
    </nav>
  );
}
