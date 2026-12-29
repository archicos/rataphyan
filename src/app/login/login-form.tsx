"use client";

import { useActionState } from "react";
import { login } from "./actions";

import { field as baseField, primaryButton } from "@/components/ui";

const field = `mt-1.5 ${baseField}`;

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
        className={`${primaryButton} w-full`}
      >
        {pending ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  );
}
