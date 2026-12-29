import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { heading } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { parseChangelog } from "@/lib/changelog";

export const metadata: Metadata = { title: "Versions" };

const formatDate = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" });

export default async function VersionsPage() {
  await requireUser();
  const releases = parseChangelog(await readFile(join(process.cwd(), "CHANGELOG.md"), "utf8"));

  return (
    <>
      <h1 className={heading}>Versions</h1>
      <ol className="mt-6 max-w-2xl">
        {releases.map(({ version, date, changes }, index) => (
          <li key={version} className="relative border-l-2 border-line pb-8 pl-6 last:border-transparent last:pb-0">
            <span
              aria-hidden="true"
              className={`absolute top-1.5 -left-[0.5625rem] size-4 rounded-full border-4 border-canvas ${index ? "bg-muted" : "bg-accent"}`}
            />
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
