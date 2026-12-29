"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { today } from "@/lib/dates";

/** Aplikasi di HP sering dibiarkan terbuka. Saat dibuka lagi di hari lain, isinya dimuat ulang. */
export function RefreshOnNewDay({ date }: { date: string }) {
  const router = useRouter();
  useEffect(() => {
    const check = () => {
      if (document.visibilityState === "visible" && today() !== date) router.refresh();
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [date, router]);
  return null;
}
