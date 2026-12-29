"use client";

import { useActionState, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { field, secondaryButton } from "@/components/ui";
import type { FormState } from "@/lib/form";

export function NameForm(props: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  label: string;
  button: string;
  initial?: string;
}) {
  const [state, action, pending] = useActionState(props.action, null);
  const [name, setName] = useState(props.initial ?? "");
  return (
    <ActionForm action={action} className="mt-6 max-w-xl">
      <div className="flex items-end gap-2">
        <label className="block min-w-0 flex-1 text-sm font-medium">
          {props.label}
          <input
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            required
            autoComplete="off"
            className={`${field} mt-1.5`}
          />
        </label>
        <button disabled={pending} className={secondaryButton}>
          {props.button}
        </button>
      </div>
      {props.initial && state?.saved && name === props.initial && (
        <p role="status" className="mt-2 text-sm text-accent">
          Tersimpan
        </p>
      )}
      {state?.error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {state.error}
        </p>
      )}
    </ActionForm>
  );
}
