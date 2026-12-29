export type Release = { version: string; date: string; changes: string[] };

/** Mengubah isi CHANGELOG.md menjadi daftar versi, sesuai urutan di file. */
export function parseChangelog(markdown: string): Release[] {
  const releases: Release[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^## (\d+\.\d+\.\d+) - (\d{4}-\d{2}-\d{2})\s*$/);
    if (heading) {
      releases.push({ version: heading[1], date: heading[2], changes: [] });
    } else if (line.startsWith("- ")) {
      releases.at(-1)?.changes.push(line.slice(2).trim());
    }
  }
  return releases;
}
