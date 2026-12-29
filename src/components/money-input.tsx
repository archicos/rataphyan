"use client";

import { groupDigits } from "@/lib/money";

type Props = Omit<React.ComponentProps<"input">, "value" | "onChange" | "defaultValue"> & {
  value: string;
  onValueChange: (value: string) => void;
};

/** Kolom rupiah yang memberi titik ribuan saat diketik. */
export function MoneyInput({ onValueChange, ...props }: Props) {
  return (
    <input
      {...props}
      inputMode="numeric"
      autoComplete="off"
      onChange={(event) => onValueChange(groupDigits(event.target.value))}
    />
  );
}
