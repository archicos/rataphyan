/** Gaya yang dipakai berulang. */
export const heading = "text-2xl font-bold tracking-tight";
export const card = "rounded-2xl border border-line bg-surface shadow-card";
export const listCard = `divide-y divide-line overflow-hidden ${card}`;
/** Kartu yang bisa ditekan. */
export const linkCard = `${card} transition hover:border-accent active:scale-[0.99]`;

export const field =
  "block h-12 w-full min-w-0 rounded-xl border border-line bg-surface px-3.5 text-base font-normal text-ink transition-colors placeholder:text-muted focus:border-accent";
const button =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 font-semibold transition active:scale-[0.97] disabled:opacity-60";
export const primaryButton = `${button} bg-accent text-on-accent hover:brightness-110`;
export const secondaryButton = `${button} border border-line bg-surface hover:border-accent`;
export const smallButton =
  "inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-left text-sm font-medium break-words transition hover:border-accent active:scale-[0.97] disabled:opacity-60";
export const textLink = "font-medium text-accent underline-offset-4 hover:underline";
export const dangerButton =
  "inline-flex min-h-11 items-center gap-2 font-medium text-danger underline-offset-4 hover:underline disabled:opacity-60";
/** Label yang membungkus radio, tampil sebagai tombol pilihan. */
export const chip =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 font-medium transition hover:border-accent active:scale-[0.97] has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";
/** Tautan yang tampil seperti `chip`. */
export const chipLink = (active: boolean) =>
  `flex min-h-11 max-w-full items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition active:scale-[0.97] ${
    active ? "border-accent bg-accent text-on-accent" : "border-line bg-surface hover:border-accent"
  }`;
