"use client";

import { useActionState, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { chip, field, primaryButton, secondaryButton } from "@/components/ui";
import { presets } from "@/lib/rhythm/periods";
import { kindLabels, type Task, type TaskKind } from "@/lib/rhythm/types";
import { saveTask } from "./actions";

type Values = Pick<Task, "title" | "details" | "kind" | "event_time" | "weekend">;

export function TaskForm(props: {
  id?: string;
  initial: Values;
  /** Tanggal awal untuk pilihan "Tanggal lain" dan acara. */
  date: string;
  /** Saat mengubah tugas: nama periodenya sekarang. */
  keep?: { label: string; isWeek: boolean };
  noteId?: string;
}) {
  const { id, initial, keep, noteId } = props;
  const [state, action, pending] = useActionState(saveTask.bind(null, id ?? null), null);
  const [title, setTitle] = useState(initial.title);
  const [details, setDetails] = useState(initial.details);
  const [kind, setKind] = useState<TaskKind>(initial.kind);
  const [when, setWhen] = useState(keep ? "keep" : "today");
  const [date, setDate] = useState(props.date);
  const [time, setTime] = useState(initial.event_time?.slice(0, 5) ?? "");
  const [weekend, setWeekend] = useState(initial.weekend);

  const isEvent = kind === "event";
  const isWeek = when === "this_week" || when === "next_week" || (when === "keep" && keep?.isWeek);
  const choices = [
    ...(keep ? [["keep", `Tetap: ${keep.label}`]] : []),
    ...Object.entries(presets),
    ["date", "Tanggal lain"],
  ];

  return (
    <ActionForm action={action} className="mt-6 max-w-xl space-y-6">
      {noteId && <input type="hidden" name="note" value={noteId} />}
      <label className="block text-sm font-medium">
        Nama
        <input
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          required
          autoFocus={!id}
          autoComplete="off"
          className={`${field} mt-1.5`}
        />
      </label>

      <fieldset>
        <legend className="text-sm font-medium">Jenis</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {(Object.keys(kindLabels) as TaskKind[]).map((value) => (
            <label key={value} className={chip}>
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => setKind(value)}
                className="sr-only"
              />
              {kindLabels[value]}
            </label>
          ))}
        </div>
      </fieldset>

      {!isEvent && (
        <fieldset>
          <legend className="text-sm font-medium">Waktu</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {choices.map(([value, label]) => (
              <label key={value} className={chip}>
                <input
                  type="radio"
                  name="when"
                  value={value}
                  checked={when === value}
                  onChange={() => setWhen(value)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
          {isWeek && (
            <label className="mt-3 flex min-h-11 items-center gap-3 text-sm">
              <input
                type="checkbox"
                name="weekend"
                checked={weekend}
                onChange={(event) => setWeekend(event.target.checked)}
                className="size-5 accent-accent"
              />
              Untuk akhir pekan
            </label>
          )}
        </fieldset>
      )}

      {(isEvent || when === "date") && (
        <div className="grid grid-cols-2 gap-3">
          <label className="block min-w-0 text-sm font-medium">
            Tanggal
            <input
              type="date"
              name="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
              className={`${field} mt-1.5`}
            />
          </label>
          {isEvent && (
            <label className="block min-w-0 text-sm font-medium">
              Jam (opsional)
              <input
                type="time"
                name="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                className={`${field} mt-1.5`}
              />
            </label>
          )}
        </div>
      )}

      <label className="block text-sm font-medium">
        Detail (opsional)
        <textarea
          name="details"
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          maxLength={10_000}
          className="mt-1.5 block field-sizing-content max-h-[50dvh] min-h-24 w-full rounded-xl border border-line bg-surface p-3 text-base font-normal text-ink"
        />
      </label>

      {state?.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} className={primaryButton}>
          {pending ? "Menyimpan..." : "Simpan"}
        </button>
        {!id && !noteId && (
          <button name="next" value="again" disabled={pending} className={secondaryButton}>
            Simpan dan catat lagi
          </button>
        )}
      </div>
    </ActionForm>
  );
}
