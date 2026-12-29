import Link from "next/link";

const tabs = [
  { href: "/flow/new", label: "Uang" },
  { href: "/rhythm/new", label: "Tugas" },
  { href: "/stash/new", label: "Catatan" },
] as const;

/** Pilihan di halaman Catat: transaksi, tugas, atau catatan. */
export function CaptureTabs({ current }: { current: (typeof tabs)[number]["href"] }) {
  return (
    <nav aria-label="Jenis catatan" className="mb-6 flex max-w-xl rounded-lg border border-line bg-surface p-1">
      {tabs.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          replace
          aria-current={href === current ? "page" : undefined}
          className={`flex min-h-11 flex-1 items-center justify-center rounded-md font-medium ${
            href === current ? "bg-accent text-on-accent" : "text-muted hover:text-ink"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
