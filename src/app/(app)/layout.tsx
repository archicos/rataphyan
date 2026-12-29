import Link from "next/link";
import { logout } from "@/app/login/actions";
import { Nav } from "@/components/nav";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-52">
      <Nav />
      <header className="mx-auto flex max-w-3xl items-center justify-end gap-2 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] text-sm text-muted">
        <Link href="/versions" className="rounded-lg px-3 py-3 hover:text-ink">
          Versions
        </Link>
        <form action={logout}>
          <button className="rounded-lg px-3 py-3 hover:text-ink">Keluar</button>
        </form>
      </header>
      <main className="mx-auto max-w-3xl px-6 pt-4 pb-12">{children}</main>
    </div>
  );
}
