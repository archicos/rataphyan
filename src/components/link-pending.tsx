"use client";

import { useLinkStatus } from "next/link";

/** Dipakai di dalam `Link`. Isinya meredup selama halaman tujuan dimuat. */
export function LinkPending({ children }: { children: React.ReactNode }) {
  const { pending } = useLinkStatus();
  return (
    <span className={`flex min-w-0 items-center gap-2 transition-opacity ${pending ? "animate-pulse opacity-60" : ""}`}>
      {children}
    </span>
  );
}
