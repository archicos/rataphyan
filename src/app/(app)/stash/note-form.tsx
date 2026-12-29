"use client";

import { useActionState, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { chip, primaryButton, secondaryButton } from "@/components/ui";
import type { Label, Note } from "@/lib/stash/types";
import { saveNote } from "./actions";

export function NoteForm({ note, labels }: { note?: Note; labels: Label[] }) {
  const [state, action, pending] = useActionState(saveNote.bind(null, note?.id ?? null), null);
  const [body, setBody] = useState(note?.body ?? "");
  const [labelId, setLabelId] = useState(note?.label_id ?? "");

  return (
    <ActionForm action={action} className="mt-4 max-w-xl space-y-6">
      <textarea
        name="body"
        aria-label="Isi catatan"
        placeholder="Tulis apa saja"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        autoFocus={!note}
        required
        maxLength={10_000}
        className="block field-sizing-content max-h-[60dvh] min-h-40 w-full rounded-lg border border-line bg-surface p-3 text-base text-ink"
      />

      {labels.length > 0 ? (
        <fieldset>
          <legend className="text-sm font-medium">Label (opsional)</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {[{ id: "", name: "Tanpa label" }, ...labels].map(({ id, name }) => (
              <label key={id} className={`${chip} max-w-full`}>
                <input
                  type="radio"
                  name="label"
                  value={id}
                  checked={labelId === id}
                  onChange={() => setLabelId(id)}
                  className="sr-only"
                />
                <span className="min-w-0 break-words">{name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <p className="text-sm text-muted">Label bisa dibuat lewat Atur label di Stash.</p>
      )}

      {state?.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} className={primaryButton}>
          {pending ? "Menyimpan..." : "Simpan"}
        </button>
        {!note && (
          <button name="next" value="again" disabled={pending} className={secondaryButton}>
            Simpan dan catat lagi
          </button>
        )}
      </div>
    </ActionForm>
  );
}
