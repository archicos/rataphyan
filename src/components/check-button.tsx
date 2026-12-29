"use client";

import { startTransition, useOptimistic, useState } from "react";

/** Lingkaran selesai. Tandanya langsung berubah, lalu kembali jika gagal disimpan. */
export function CheckButton(props: {
  checked: boolean;
  name: string;
  /** Menyimpan keadaan sebaliknya. */
  toggle: () => Promise<{ error?: string } | null>;
}) {
  const [checked, setChecked] = useOptimistic(props.checked);
  const [error, setError] = useState<string>();
  return (
    <div>
      <button
        type="button"
        disabled={checked !== props.checked}
        aria-label={`${checked ? "Batalkan selesai" : "Selesai"}: ${props.name}`}
        onClick={() =>
          startTransition(async () => {
            setChecked(!props.checked);
            let message: string | undefined;
            try {
              message = (await props.toggle())?.error;
            } catch {
              message = "Belum tersimpan. Coba lagi.";
            }
            startTransition(() => setError(message));
          })
        }
        className="group/check flex size-11 items-center justify-center"
      >
        <span
          className={`flex size-6 items-center justify-center rounded-full border-2 transition-colors group-active/check:scale-90 ${
            checked
              ? "animate-pop border-accent bg-accent text-on-accent"
              : "border-muted group-hover/check:border-accent group-hover/check:bg-soft"
          }`}
        >
          {checked && (
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12.5 10 17l9-10" strokeDasharray="24" className="animate-draw" />
            </svg>
          )}
        </span>
      </button>
      {error && (
        <p role="alert" className="max-w-24 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
