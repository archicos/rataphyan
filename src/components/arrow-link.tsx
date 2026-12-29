import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { LinkPending } from "./link-pending";

/** Panah ke periode sebelum atau sesudahnya. */
export function ArrowLink(props: { href: string; label: string; to: "previous" | "next" }) {
  const Icon = props.to === "previous" ? ChevronLeft : ChevronRight;
  return (
    <Link
      href={props.href}
      aria-label={props.label}
      className="flex size-11 shrink-0 items-center justify-center rounded-xl text-muted transition hover:bg-surface hover:text-accent active:scale-90"
    >
      <LinkPending>
        <Icon aria-hidden="true" className="size-6" />
      </LinkPending>
    </Link>
  );
}
