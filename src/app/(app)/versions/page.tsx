import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { parseChangelog } from "@/lib/changelog";

export const metadata: Metadata = { title: "Versions" };

const formatDate = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" });

export default async function VersionsPage() {
  await requireUser();
  const releases = parseChangelog(await readFile(join(process.cwd(), "CHANGELOG.md"), "utf8"));

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Versions</h1>
      <ol className="mt-6 space-y-8">
        {releases.map(({ version, date, changes }) => (
          <li key={version}>
            <h2 className="font-semibold">Versi {version}</h2>
            <time dateTime={date} className="text-sm text-muted">
              {formatDate.format(new Date(date))}
            </time>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              {changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}
