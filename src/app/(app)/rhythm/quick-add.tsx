"use client";

import { Plus } from "lucide-react";
import { useActionState, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { field, primaryButton } from "@/components/ui";
import type { FormState } from "@/lib/form";
import type { Period } from "@/lib/rhythm/periods";
import { saveTask } from "./actions";

/** Tambah tugas dengan nama saja. `when` kosong berarti periode yang sedang dibuka. */
export function QuickAdd({ when, period, label }: { when: string; period: Period; label: string }) {
  const [title, setTitle] = useState("");
  const [state, action, pending] = useActionState(async (previous: FormState, form: FormData) => {
    const result = await saveTask(null, previous, form);
    // Ketikan baru selama menyimpan tidak ikut terhapus.
    if (result?.saved) setTitle((now) => (now === form.get("title") ? "" : now));
    return result;
  }, null);

  return (
    <ActionForm action={action} className="mt-4">
      <input type="hidden" name="when" value={when} />
      <input type="hidden" name="scope" value={period.scope} />
      <input type="hidden" name="start" value={period.start} />
      <input type="hidden" name="next" value="stay" />
      <div className="flex gap-2">
        <input
          name="title"
          aria-label={label}
          placeholder={label}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          required
          autoComplete="off"
          enterKeyHint="done"
          className={field}
        />
        <button disabled={pending} className={primaryButton}>
          <Plus aria-hidden="true" className="-ml-1 size-5" />
          Tambah
        </button>
      </div>
      {state?.error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {state.error}
        </p>
      )}
    </ActionForm>
  );
}
