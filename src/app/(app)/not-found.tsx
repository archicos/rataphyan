import Link from "next/link";
import { heading, textLink } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <h1 className={heading}>Tidak ditemukan</h1>
      <p className="mt-2 text-muted">Data ini mungkin sudah dihapus.</p>
      <Link href="/" className={`mt-4 inline-block ${textLink}`}>
        Kembali ke Home
      </Link>
    </>
  );
}
