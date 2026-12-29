/** Isi sementara untuk fitur yang belum dibangun. Hapus setelah semua fitur ada. */
export function ComingSoon(props: { title: string; version: string; children: React.ReactNode }) {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">{props.title}</h1>
      <p className="mt-2 max-w-prose text-muted">{props.children}</p>
      <p className="mt-6 text-sm">Belum tersedia. Direncanakan untuk versi {props.version}.</p>
    </>
  );
}
