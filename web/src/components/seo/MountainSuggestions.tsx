"use client";

// Client-side "explore more summits" block for the per-summit page. It receives ALREADY-LOCALIZED
// strings from the server (no i18n lookup here → no English SSR leak), and its only job is variety:
// on every page load it re-samples each group so a refresh surfaces different peaks, while the
// server-rendered first paint stays a deterministic, crawler-friendly "best" set (SEO links intact).
//
// Guarantees:
//  • No duplicates — the server hands us mutually-exclusive pools (a peak lives in exactly one group).
//  • Continent lists span many COUNTRIES — pickDiverse round-robins across countries, not one nation.
//  • Refresh variety — a random seed is set in an effect AFTER hydration, so the initial client render
//    still matches the server markup (no hydration mismatch), then it re-picks.
import { useHydrated } from "@/lib/use-hydrated";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Mountain as MountainIcon, MapPin, ChevronRight } from "lucide-react";
import { Flag } from "@/components/ui/Flag";
import { SuggestRow } from "@/components/ui/SuggestRow";

export interface SuggestCard {
  slug: string;
  name: string;
  cc: string;
  elev: string;
  dist: string;
  rank: number;
  /** Der fertig formatierte Live-Wert des Nachbargipfels, serverseitig geholt. */
  now?: string | null;
  /** Seine Farbe nach der Frostgrenze, oder null fuer "keine Auszeichnung". */
  nowColor?: string | null;
  /** Wofuer der Wert steht, fertig uebersetzt — nur fuer Screenreader. */
  nowLabel?: string;
}
export interface SuggestItem { slug: string; name: string; cc: string; meta: string; rank: number }
export interface ContinentGroup { key: string; title: string; items: SuggestItem[] }

export interface MountainSuggestionsProps {
  prefix: string;
  regionTitle: string;
  continentTitle: string;
  nearbyTitle: string;
  nearby: SuggestCard[];
  countryTitle: string;
  country: SuggestItem[];
  rangeTitle: string;
  range: SuggestItem[];
  continents: ContinentGroup[];
  show: { nearby: number; country: number; range: number; continent: number };
}

// Tiny deterministic PRNG so a given seed yields one stable shuffle per render pass.
function mulberry32(a: number): () => number {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle<T>(arr: readonly T[], rnd: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Plain sample: server order kept for SSR (best-first); random subset after mount. Always tidily
// re-sorted by `rank` (nearby → distance asc; chips → -elevation so highest first).
function pickPlain<T extends { rank: number }>(items: readonly T[], n: number, seed: number | null): T[] {
  if (items.length <= n) return items.slice().sort((a, b) => a.rank - b.rank);
  if (seed == null) return items.slice(0, n);
  return shuffle(items, mulberry32(seed)).slice(0, n).sort((a, b) => a.rank - b.rank);
}

// Country-diverse sample: round-robin one peak per country so a continent list spans many nations
// instead of eight peaks from a single range. Country order is best-first for SSR, shuffled after mount.
function pickDiverse(items: readonly SuggestItem[], n: number, seed: number | null): SuggestItem[] {
  const by = new Map<string, SuggestItem[]>();
  for (const x of items) {
    const l = by.get(x.cc);
    if (l) l.push(x);
    else by.set(x.cc, [x]);
  }
  let ccs = [...by.keys()];
  if (seed == null) ccs.sort((a, b) => by.get(a)![0].rank - by.get(b)![0].rank);
  else ccs = shuffle(ccs, mulberry32(seed));
  const out: SuggestItem[] = [];
  let round = 0;
  let added = true;
  while (out.length < n && added) {
    added = false;
    for (const cc of ccs) {
      const it = by.get(cc)![round];
      if (it) {
        out.push(it);
        added = true;
        if (out.length >= n) break;
      }
    }
    round++;
  }
  return out.sort((a, b) => a.rank - b.rank);
}

export function MountainSuggestions(props: MountainSuggestionsProps) {
  const { prefix, show } = props;
  // null on the server + the hydration render (deterministic); a real seed afterwards (variety).
  // The seed is drawn once per mount in the initializer, so every render of this visit shuffles the
  // same way and the memos below stay stable.
  const [mountSeed] = useState(() => Math.floor(Math.random() * 2 ** 31) || 1);
  const seed = useHydrated() ? mountSeed : null;

  const nearby = useMemo(() => pickPlain(props.nearby, show.nearby, seed), [props.nearby, show.nearby, seed]);
  const country = useMemo(() => pickPlain(props.country, show.country, seed), [props.country, show.country, seed]);
  const range = useMemo(() => pickPlain(props.range, show.range, seed), [props.range, show.range, seed]);
  const continents = useMemo(
    () => props.continents.map((g) => ({ ...g, picked: pickDiverse(g.items, show.continent, seed == null ? null : (seed ^ (g.key.length * 2654435761)) >>> 0) })),
    [props.continents, show.continent, seed],
  );

  const FlagDot = ({ cc, lg = false }: { cc: string; lg?: boolean }) => (
    <span className={`grid ${lg ? "size-8" : "size-6"} shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10 transition group-hover:ring-brand/30`}>
      <Flag code={cc} />
    </span>
  );
  const Chip = ({ x }: { x: SuggestItem }) => (
    <Link
      href={`${prefix}/mountains/${x.slug}`}
      className="group chip-lead"
    >
      <FlagDot cc={x.cc} />
      <span className="font-medium">{x.name}</span>
      <span className="text-ink-dim">· {x.meta}</span>
    </Link>
  );

  const hasRegion = nearby.length > 0 || country.length > 0 || range.length > 0;

  return (
    <>
      {hasRegion && (
        // Der Abschnitt nennt sich NACH SEINER UEBERSCHRIFT, statt den Text ein zweites Mal als
        // `aria-label` zu fuehren — eine Quelle fuer den Namen.
        <section className="rounded-3xl glass p-5" aria-labelledby="summit-explore">
          {/* Ohne Symbol vor der Ueberschrift, wie jede Karte auf Uebersicht und Wetterseite (22.09.2026). */}
          <h2 id="summit-explore" className="text-sm font-semibold text-ink">{props.regionTitle}</h2>

          {nearby.length > 0 && (
            <div className="mt-4">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                <MapPin className="size-3.5" aria-hidden="true" /> {props.nearbyTitle}
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {nearby.map((x) => (
                  <Link
                    key={x.slug}
                    href={`${prefix}/mountains/${x.slug}`}
                    className="group metric-tile flex items-center gap-3 px-3.5 py-3 transition duration-200 hover:-translate-y-0.5 hover:ring-1 hover:ring-brand/30"
                  >
                    <FlagDot cc={x.cc} lg />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-ink transition group-hover:text-brand">{x.name}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-dim">
                        <MountainIcon className="size-3 opacity-70" aria-hidden="true" />
                        <span className="tnum">{x.elev}</span>
                        <span className="opacity-40">·</span>
                        <MapPin className="size-3 opacity-70" aria-hidden="true" />
                        <span className="tnum">{x.dist}</span>
                        {/* Die sechs Nachbarn trugen Name, Hoehe und Entfernung — keinen
                            Messwert, obwohl die Seite von Wetter handelt. Dieselbe Frostgrenze
                            wie die Leiter darueber und die Chips auf den Hubs. */}
                        {x.now && (
                          <>
                            <span className="opacity-40">·</span>
                            <span className="tnum font-semibold" style={x.nowColor ? { color: x.nowColor } : undefined}>
                              {x.now}
                              {x.nowLabel && <span className="sr-only"> {x.nowLabel}</span>}
                            </span>
                          </>
                        )}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-ink-dim transition group-hover:translate-x-0.5 group-hover:text-brand rtl:rotate-180" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {country.length > 0 && (
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-semibold text-ink-soft">{props.countryTitle}</p>
              <SuggestRow className="flex flex-wrap gap-2">{country.map((x) => <Chip key={x.slug} x={x} />)}</SuggestRow>
            </div>
          )}

          {range.length > 0 && (
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-semibold text-ink-soft">{props.rangeTitle}</p>
              <SuggestRow className="flex flex-wrap gap-2">{range.map((x) => <Chip key={x.slug} x={x} />)}</SuggestRow>
            </div>
          )}
        </section>
      )}

      {continents.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="summit-continents">
          <h2 id="summit-continents" className="text-sm font-semibold text-ink">{props.continentTitle}</h2>
          <div className="mt-4 space-y-5">
            {continents.map((g) => (
              <div key={g.key}>
                <p className="mb-2.5 text-xs font-semibold text-ink-soft">{g.title}</p>
                <SuggestRow className="flex flex-wrap gap-2">{g.picked.map((x) => <Chip key={x.slug} x={x} />)}</SuggestRow>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
