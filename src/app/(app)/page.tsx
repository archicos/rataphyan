import Link from "next/link";
import { requireUser } from "@/lib/auth";

const features = [
  { href: "/flow", name: "Flow", about: "Pemasukan, pengeluaran, alokasi, dan target tabungan" },
  { href: "/rhythm", name: "Rhythm", about: "Tugas harian, mingguan, bulanan, dan rutinitas" },
  { href: "/stash", name: "Stash", about: "Ide dan daftar yang disimpan untuk nanti" },
];

export default async function HomePage() {
  await requireUser();
  const today = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">{today}</h1>
      <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
        {features.map(({ href, name, about }) => (
          <li key={href}>
            <Link href={href} className="block px-5 py-4">
              <span className="font-semibold">{name}</span>
              <span className="mt-0.5 block text-sm text-muted">{about}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
