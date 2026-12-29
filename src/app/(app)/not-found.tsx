import Link from "next/link";
import { textLink } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Tidak ditemukan</h1>
      <p className="mt-2 text-muted">Data ini mungkin sudah dihapus.</p>
      <Link href="/" className={`mt-4 inline-block ${textLink}`}>
        Kembali ke Home
      </Link>
    </>
  );
}
