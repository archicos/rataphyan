import { History, LogOut } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/login/actions";
import { FeatureTheme, Nav } from "@/components/nav";

const item = "group flex min-h-11 items-center gap-2 rounded-xl px-3 transition-colors hover:text-ink";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <FeatureTheme>
      <Nav />
      <header className="mx-auto flex max-w-4xl items-center gap-1 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] text-sm text-muted sm:px-5">
        <Link href="/" className="mr-auto px-2 py-2 text-base font-bold tracking-tight text-ink md:invisible">
          Rataphyan
        </Link>
        <Link href="/versions" className={item}>
          <History aria-hidden="true" className="size-4 transition-transform group-hover:-rotate-45" />
          Versions
        </Link>
        <form action={logout}>
          <button className={item}>
            <LogOut aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
            Keluar
          </button>
        </form>
      </header>
      <main className="mx-auto max-w-4xl px-5 pt-4 pb-12 sm:px-7">{children}</main>
    </FeatureTheme>
  );
}
