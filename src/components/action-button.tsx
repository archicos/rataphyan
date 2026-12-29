"use client";

import { useActionState } from "react";

type State = { error?: string } | null;

/** Tombol untuk satu tindakan, dengan konfirmasi opsional dan pesan jika gagal. */
export function ActionButton(props: {
  action: () => Promise<State>;
  confirm?: string;
  className?: string;
  label?: string;
  /** Untuk tombol pilihan: apakah sedang aktif. */
  pressed?: boolean;
  children: React.ReactNode;
}) {
  const [state, run, pending] = useActionState<State>(() => props.action(), null);
  return (
    <form
      action={run}
      onSubmit={(event) => {
        if (props.confirm && !window.confirm(props.confirm)) event.preventDefault();
      }}
    >
      <button disabled={pending} aria-label={props.label} aria-pressed={props.pressed} className={props.className}>
        {props.children}
      </button>
      {state?.error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {state.error}
        </p>
      )}
    </form>
  );
}
