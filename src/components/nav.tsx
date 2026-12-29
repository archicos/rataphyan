"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home", icon: "M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z" },
  { href: "/flow", label: "Flow", icon: "M7 20V5m0 0L3.5 8.5M7 5l3.5 3.5M17 4v15m0 0 3.5-3.5M17 19l-3.5-3.5" },
  { href: "/new", label: "Catat", icon: "M12 5v14M5 12h14" },
  { href: "/rhythm", label: "Rhythm", icon: "M4 6.5 5.5 8 8 5M4 13.5 5.5 15 8 12M12 6.5h8M12 13.5h8M12 19h8" },
  { href: "/stash", label: "Stash", icon: "M4 13 6.5 5h11L20 13v6H4zm0 0h5a3 3 0 0 0 6 0h5" },
];

function captureHref(pathname: string) {
  const feature = ["/stash", "/rhythm"].find((path) => pathname.startsWith(path)) ?? "/flow";
  return `${feature}/new`;
}

export function Nav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-52 md:border-t-0 md:border-r md:p-4"
    >
      <p className="mb-6 hidden px-3 pt-2 text-lg font-bold md:block">Rataphyan</p>
      <ul className="flex md:flex-col md:gap-1">
        {items.map(({ href, label, icon }) => {
          const add = href === "/new";
          const active = add
            ? pathname.endsWith("/new")
            : pathname === href ||
              (href !== "/" && pathname.startsWith(`${href}/`) && !pathname.endsWith("/new"));
          return (
            <li key={href} className="flex-1">
              <Link
                // Catat mengikuti fitur yang sedang dibuka. Dari halaman lain, mencatat transaksi.
                href={add ? captureHref(pathname) : href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-xs md:h-11 md:flex-row md:justify-start md:gap-3 md:rounded-lg md:px-3 md:text-sm ${
                  active ? "font-bold text-accent md:bg-canvas" : "font-medium text-muted hover:text-ink"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className={add ? "size-9 rounded-full bg-accent p-2 text-on-accent md:size-5 md:p-0.5" : "size-6 md:size-5"}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={icon} />
                </svg>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
