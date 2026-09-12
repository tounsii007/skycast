"use client";

// The country cards of the /weather-news hub, rendered from compact rows.
//
// Why a client component: 120 cards with 444 topic chips crossed the wire twice as server markup —
// once as HTML, once as their full element trees in the RSC payload (card chrome, flag tile,
// counter, gradient, every chip with its arrow). Passed as data, a chip costs the payload its slug
// and label. The HTML is unchanged: client components still render on the server, so every topic
// link stays in the markup crawlers read.
import Link from "next/link";
import { Globe2, Newspaper } from "lucide-react";
import { CardGrid } from "@/components/ui/CardGrid";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { Flag } from "@/components/ui/Flag";
import { HoverArrow } from "@/components/ui/HoverArrow";
import { tint } from "@/lib/colors";

/** [heading, ISO-2 or null for the worldwide card, accent colour, [slug, label][]]. */
export type NewsCardRow = [string, string | null, string, [string, string][]];

export function NewsCards({
  rows,
  base,
  labelMore,
  labelLess,
  tag,
}: {
  rows: NewsCardRow[];
  /** `${prefix}/weather-news` */
  base: string;
  labelMore: string;
  labelLess: string;
  tag: string;
}) {
  return (
    <CardGrid className="grid gap-3 lg:grid-cols-2" labelMore={labelMore} labelLess={labelLess} tag={tag}>
      {rows.map(([heading, cc, accent, topics]) => (
        <section key={heading} className={`relative overflow-hidden rounded-3xl glass p-5 [content-visibility:auto] [contain-intrinsic-size:auto_320px] ${cc ? "" : "lg:col-span-2"}`}>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 rounded-t-3xl" style={{ background: `linear-gradient(to bottom, ${tint(accent, 12)}, transparent)` }} aria-hidden="true" />

          <div className="relative flex items-center justify-between gap-3">
            <h2 className="flex min-w-0 items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-veil text-lg ring-1 ring-white/10" style={{ boxShadow: `inset 0 0 0 1px ${tint(accent, 20)}` }}>
                {cc ? <Flag code={cc} /> : <Globe2 className="size-4.5" style={{ color: accent }} aria-hidden="true" />}
              </span>
              <span className="truncate text-base font-semibold tracking-tight text-ink sm:text-lg">{heading}</span>
            </h2>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums" style={{ background: tint(accent, 10), color: accent }}>
              <Newspaper className="size-3" aria-hidden="true" />
              {topics.length}
            </span>
          </div>

          <div className="relative my-4 h-px w-full" style={{ background: `linear-gradient(to right, ${tint(accent, 33)}, transparent)` }} />

          {/* Jede Zeile fuehrt in die Themen EINES Landes (Deutschland allein hat 34), darum mit
              eigenem Knopf. KEIN <li>: SuggestRow rendert ein <div>, kein <ul> — die alten <li>
              zeigten in allen 34 Sprachen einen Aufzaehlungspunkt neben jeder Chipreihe. */}
          <SuggestRow className="relative flex flex-wrap gap-2" tight labelMore={labelMore} labelLess={labelLess} tag={tag}>
            {topics.map(([slug, label]) => (
              <Link key={slug} href={`${base}/${slug}`} className="group link-chip">
                {label}
                <HoverArrow className="hover-arrow" />
              </Link>
            ))}
          </SuggestRow>
        </section>
      ))}
    </CardGrid>
  );
}
