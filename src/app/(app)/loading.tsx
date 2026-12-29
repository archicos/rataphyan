/** Kerangka yang langsung tampil selama data dibaca. */
export default function Loading() {
  return (
    <div role="status" aria-label="Memuat" className="animate-pulse">
      <div className="h-8 w-44 rounded-xl bg-line" />
      <div className="mt-5 h-40 rounded-3xl bg-line" />
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-24 rounded-2xl bg-line" />
        ))}
      </div>
    </div>
  );
}
