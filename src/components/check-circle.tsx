/** Lingkaran untuk tombol "selesai". Tombolnya memakai kelas `group`. */
export function CheckCircle({ checked }: { checked: boolean }) {
  return (
    <span
      className={`flex size-6 items-center justify-center rounded-full border-2 ${
        checked ? "border-accent bg-accent text-on-accent" : "border-muted group-hover:border-accent"
      }`}
    >
      {checked && (
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12.5 10 17l9-10" />
        </svg>
      )}
    </span>
  );
}

export const checkButton = "group flex size-11 items-center justify-center disabled:opacity-60";
