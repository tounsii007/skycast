"use client";

// The peak chips of the /mountains hub, rendered from compact rows.
//
// Why a client component: the hub draws ~1.800 chips, and as server markup every chip crossed the
// wire twice — once as HTML, once as its full element tree in the RSC payload (Link + three spans +
// Flag, ~300 characters each; /mountains carried 1.2 MB of RSC). Passed as data, a chip costs the
// payload ~50 characters. The HTML is unchanged: client components still render on the server, so
// crawlers see the same links.
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";

/** [slug, countryCode, localized name, dim meta line]. */
export type PeakRow = [string, string, string, string];

export function PeakChipList({ rows, base }: { rows: PeakRow[]; base: string }) {
  return (
    <>
      {rows.map(([slug, cc, name, meta]) => (
        <Link key={slug} href={`${base}/${slug}`} className="group chip-lead">
          <span className="flag-dot">
            <Flag code={cc} />
          </span>
          <span className="font-medium">{name}</span>
          <span className="text-ink-dim">· {meta}</span>
        </Link>
      ))}
    </>
  );
}
