"use client";

import { startTransition } from "react";

type Props = Omit<React.ComponentProps<"form">, "action" | "onSubmit"> & {
  action: (form: FormData) => void;
};

/**
 * Form untuk server action yang mempertahankan isian setelah dikirim.
 * `<form action>` bawaan React me-reset select, radio, dan checkbox di layar
 * walaupun state-nya tidak berubah, sehingga nilai yang salah bisa tersimpan.
 */
export function ActionForm({ action, ...props }: Props) {
  return (
    <form
      {...props}
      onSubmit={(event) => {
        event.preventDefault();
        const { submitter } = event.nativeEvent as SubmitEvent;
        const form = new FormData(event.currentTarget, submitter);
        startTransition(() => action(form));
      }}
    />
  );
}
