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

/** [heading, ISO-2 or null for the worldwide card, accent colour, [slug, label][]]. */
export type NewsCardRow = [string, string | null, string, [string, string][]];

export function NewsCards({
  rows,
  base,
  labelMore,
  labelLess,
  tag,
  sectionLabel,
}: {
  rows: NewsCardRow[];
  /** `${prefix}/weather-news` */
  base: string;
  labelMore: string;
  labelLess: string;
  tag: string;
  /** Ueberschrift ueber den Karten — siehe unten, warum die Karten h3 sind. */
  sectionLabel: string;
}) {
  return (
    <section aria-labelledby="news-by-country">
      {/* Laenderkarten als h3 unter EINER Ueberschrift — siehe Strand-Hub. Hier ist die
          Ueberschrift SICHTBAR und nicht nur ein aria-label: auf diesem Hub steht vor den Karten
          keine andere h2 (die einzige ist die FAQ am Ende), und h1 -> h3 waere eine Luecke in der
          Gliederung. Auf Strand-, Ski- und Surf-Hub steht "Nach Region erkunden" davor, dort
          genuegt der unsichtbare Name. */}
      <h2 id="news-by-country" className="mb-3 text-sm font-semibold text-ink">{sectionLabel}</h2>
      <CardGrid className="grid gap-4 lg:grid-cols-2" labelMore={labelMore} labelLess={labelLess} tag={tag}>
      {rows.map(([heading, cc, , topics]) => (
        <section key={heading} className={`relative overflow-hidden rounded-3xl glass p-5 [content-visibility:auto] [contain-intrinsic-size:auto_243px] ${cc ? "" : "lg:col-span-2"}`}>

          <div className="relative flex items-center justify-between gap-3">
            <h3 className="flex min-w-0 items-center gap-2">
              {cc ? <Flag code={cc} className="size-4 shrink-0 rounded-[3px]" /> : <Globe2 className="size-4 shrink-0 text-ink-dim" aria-hidden="true" />}
              {/* Kein Deckel auf einer Ueberschrift — siehe Strand-Hub, dieselbe Laenderkarte. */}
              <span className="hyphens-auto text-sm font-semibold leading-snug text-ink">{heading}</span>
            </h3>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-veil px-2 py-0.5 text-[11px] font-semibold tabular-nums text-ink-dim">
              <Newspaper className="size-3" aria-hidden="true" />
              {topics.length}
            </span>
          </div>


          {/* Jede Zeile fuehrt in die Themen EINES Landes (Deutschland allein hat 34), darum mit
              eigenem Knopf. KEIN <li>: SuggestRow rendert ein <div>, kein <ul> — die alten <li>
              zeigten in allen 34 Sprachen einen Aufzaehlungspunkt neben jeder Chipreihe. */}
          <SuggestRow className="relative mt-3 flex flex-wrap gap-2" tight labelMore={labelMore} labelLess={labelLess} tag={tag}>
            {topics.map(([slug, label]) => (
              <Link key={slug} href={`${base}/${slug}`} className="group link-chip">
                {label}              </Link>
            ))}
          </SuggestRow>
        </section>
      ))}
      </CardGrid>
    </section>
  );
}
