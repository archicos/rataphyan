"use client";

import { useActionState } from "react";
import { login } from "./actions";

const field =
  "mt-1.5 block h-12 w-full rounded-lg border border-line bg-surface px-3 text-base text-ink";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-8 space-y-5">
      <label className="block text-sm font-medium">
        Email
        <input
          key={state?.email}
          className={field}
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state?.email}
          required
        />
      </label>
      <label className="block text-sm font-medium">
        Kata sandi
        <input
          className={field}
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {state && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <button
        disabled={pending}
        className="h-12 w-full rounded-lg bg-accent font-semibold text-on-accent disabled:opacity-60"
      >
        {pending ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  );
}
