"use client";

import { House, Inbox, ListChecks, Plus, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home", icon: House },
  { href: "/flow", label: "Flow", icon: Wallet },
  { href: "/new", label: "Catat", icon: Plus },
  { href: "/rhythm", label: "Rhythm", icon: ListChecks },
  { href: "/stash", label: "Stash", icon: Inbox },
];

/** Hanya halaman Catat, bukan halaman lain yang berakhiran /new. */
const isCapture = (pathname: string) => /^\/[a-z]+\/new$/.test(pathname);

const featureOf = (pathname: string) =>
  ["flow", "rhythm", "stash"].find((name) => `${pathname}/`.startsWith(`/${name}/`));

/** Memberi warna fitur yang sedang dibuka ke seluruh halaman, termasuk menu. */
export function FeatureTheme({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-feature={featureOf(usePathname())}
      className="pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-56"
    >
      {children}
    </div>
  );
}

export function Nav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-56 md:border-t-0 md:border-r md:p-4"
    >
      <p className="mb-6 hidden px-3 pt-2 text-lg font-bold tracking-tight md:block">Rataphyan</p>
      <ul className="flex md:flex-col md:gap-1">
        {items.map(({ href, label, icon: Icon }) => {
          const add = href === "/new";
          const active = add
            ? isCapture(pathname)
            : pathname === href ||
              (href !== "/" && pathname.startsWith(`${href}/`) && !isCapture(pathname));
          return (
            <li key={href} className="flex-1">
              <Link
                // Catat mengikuti fitur yang sedang dibuka. Dari halaman lain, mencatat transaksi.
                href={add ? `/${featureOf(pathname) ?? "flow"}/new` : href}
                aria-current={active ? "page" : undefined}
                className={`group flex h-[4.5rem] flex-col items-center justify-center gap-1 text-xs md:h-12 md:flex-row md:justify-start md:gap-3 md:rounded-xl md:px-3 md:text-sm ${
                  active ? "font-bold text-accent md:bg-soft" : "font-medium text-muted hover:text-ink"
                }`}
              >
                <span
                  className={`flex items-center justify-center transition duration-200 group-active:scale-85 md:size-7 ${
                    add
                      ? "h-9 w-12 rounded-2xl bg-accent text-on-accent group-hover:brightness-110 md:rounded-xl"
                      : `h-8 w-14 rounded-full md:bg-transparent ${active ? "animate-pop bg-soft" : ""}`
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    strokeWidth={active || add ? 2.4 : 1.9}
                    className={`size-[1.375rem] transition-transform duration-200 md:size-5 ${
                      add ? "group-hover:rotate-90" : "group-hover:-translate-y-0.5"
                    }`}
                  />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
