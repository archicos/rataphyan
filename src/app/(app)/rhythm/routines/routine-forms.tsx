"use client";

import { useActionState, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { chip, field, primaryButton, secondaryButton } from "@/components/ui";
import type { FormState } from "@/lib/form";
import type { Scope } from "@/lib/rhythm/periods";
import { frequencyLabels, weekdayNames } from "@/lib/rhythm/routines";
import { addRoutine, saveDays } from "./actions";

const defaultDays = (frequency: Scope) => (frequency === "day" ? [1, 2, 3, 4, 5, 6, 7] : []);

/** Hari untuk rutinitas harian, atau waktu mulai untuk mingguan dan bulanan. */
function DaysField(props: { frequency: Scope; days: number[]; onChange: (days: number[]) => void }) {
  const { frequency, days, onChange } = props;
  if (frequency === "day") {
    return (
      <fieldset>
        <legend className="text-sm font-medium">Hari</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {weekdayNames.map((name, index) => {
            const day = index + 1;
            return (
              <label key={day} className={chip}>
                <input
                  type="checkbox"
                  name="weekday"
                  value={day}
                  checked={days.includes(day)}
                  onChange={(event) =>
                    onChange(event.target.checked ? [...days, day] : days.filter((item) => item !== day))
                  }
                  className="sr-only"
                />
                {name}
              </label>
            );
          })}
        </div>
      </fieldset>
    );
  }
  const weekly = frequency === "week";
  return (
    <label className="block max-w-xs text-sm font-medium">
      Tampil di Hari ini mulai
      <select
        name="due"
        value={days[0] ?? ""}
        onChange={(event) => onChange(event.target.value ? [Number(event.target.value)] : [])}
        className={`${field} mt-1.5`}
      >
        <option value="">Bebas, hanya di tab {weekly ? "Minggu" : "Bulan"}</option>
        {weekly
          ? weekdayNames.map((name, index) => (
              <option key={name} value={index + 1}>
                Hari {name}
              </option>
            ))
          : Array.from({ length: 31 }, (_, index) => (
              <option key={index} value={index + 1}>
                Tanggal {index + 1}
              </option>
            ))}
      </select>
    </label>
  );
}

function Message({ state }: { state: FormState }) {
  return (
    state?.error && (
      <p role="alert" className="text-sm text-danger">
        {state.error}
      </p>
    )
  );
}

export function AddRoutineForm() {
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState<Scope>("day");
  const [days, setDays] = useState(defaultDays("day"));
  const [state, action, pending] = useActionState(async (previous: FormState, form: FormData) => {
    const result = await addRoutine(previous, form);
    if (result?.saved) {
      // Hari tidak dibawa ke rutinitas berikutnya, karena mudah terlewat.
      setName("");
      setDays(defaultDays(frequency));
    }
    return result;
  }, null);

  return (
    <ActionForm action={action} className="mt-4 max-w-xl space-y-5">
      <label className="block text-sm font-medium">
        Nama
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
      <fieldset>
        <legend className="text-sm font-medium">Frekuensi</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {(Object.keys(frequencyLabels) as Scope[]).map((value) => (
            <label key={value} className={chip}>
              <input
                type="radio"
                name="frequency"
                value={value}
                checked={frequency === value}
                onChange={() => {
                  setFrequency(value);
                  setDays(defaultDays(value));
                }}
                className="sr-only"
              />
              {frequencyLabels[value]}
            </label>
          ))}
        </div>
      </fieldset>
      <DaysField frequency={frequency} days={days} onChange={setDays} />
      <Message state={state} />
      <button disabled={pending} className={primaryButton}>
        {pending ? "Menambahkan..." : "Tambah rutinitas"}
      </button>
    </ActionForm>
  );
}

export function DaysForm(props: { id: string; frequency: Scope; initial: number[] }) {
  const [days, setDays] = useState(props.initial);
  const [dirty, setDirty] = useState(false);
  const [state, action, pending] = useActionState(saveDays.bind(null, props.id), null);
  return (
    <ActionForm
      action={(form) => {
        setDirty(false);
        action(form);
      }}
      className="mt-6 max-w-xl space-y-4"
    >
      <DaysField
        frequency={props.frequency}
        days={days}
        onChange={(value) => {
          setDays(value);
          setDirty(true);
        }}
      />
      <Message state={state} />
      <div className="flex items-center gap-4">
        <button disabled={pending} className={secondaryButton}>
          {pending ? "Menyimpan..." : "Simpan jadwal"}
        </button>
        {state?.saved && !dirty && !pending && (
          <p role="status" className="text-accent">
            Tersimpan
          </p>
        )}
      </div>
    </ActionForm>
  );
}
