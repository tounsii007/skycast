"use client";

// Interactive /countries explorer. The server page passes the full country list (with a
// representative coordinate + ISO-2 per country) AND a precomputed live min/max temp per
// country — fetched server-side in one chunked, met.no-backed batch so EVERY country has a
// temperature (the old client /api/briefs batch was capped and dropped the long tail). This
// client component localizes the names, shows a flag + temp, and adds search + a continent
// filter. SSR (default 'en') renders the English title for SEO; the user sees their language.
import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowDownAZ, Thermometer, Globe } from "lucide-react";
import { useLocale, localeTag } from "@/lib/i18n";
import { indexBucket, indexLetters } from "@/lib/letter-index";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { useLocation } from "@/lib/location-context";
import { inRegion, type TravelRegion } from "@/lib/travel";
import { fmtTemp } from "@/lib/units";
import { localizedCountry } from "@/lib/place-i18n";
import type { CountriesSsr } from "@/lib/seo/countries-hub";
import { hotCls, hotStyle } from "@/lib/hot";
import { PLACE_GRID } from "@/lib/place-grid";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { Flag } from "@/components/ui/Flag";
import { InViewWeatherIcon } from "@/components/ui/InViewWeatherIcon";
import { localizedCondition } from "@/lib/weather-codes";
import { AdInArticle, AdRectangle, AdBanner, AdMobileBanner } from "@/components/ads";

interface Country {
  slug: string;
  name: string;
  cc: string;
  lat: number;
  lon: number;
}

type Temp = { min: number; max: number; code?: number; isDay?: boolean };

// Reuse the existing travel.* region labels (already localized in all 30 app locales).
const REGIONS: Array<{ key: TravelRegion; labelKey: string }> = [
  { key: "worldwide", labelKey: "travel.worldwide" },
  { key: "europe", labelKey: "travel.europe" },
  { key: "americas", labelKey: "travel.americas" },
  { key: "asia", labelKey: "travel.asia" },
  { key: "arab", labelKey: "travel.arab" },
  { key: "africa", labelKey: "travel.africa" },
  { key: "oceania", labelKey: "travel.oceania" },
];

// Default ordering: the best-known countries first (the user expects USA / Germany / UK /
// France / Spain / Italy … up top, NOT an A–Z wall), then the rest alphabetically. The
// alphabetical order kicks in only while SEARCHING. Spread across continents so each
// continent filter still surfaces its familiar countries first.
const POPULAR_CC = [
  "US", "GB", "DE", "FR", "ES", "IT", "NL", "CH", "AT", "BE", "PT", "IE", "SE", "NO", "DK", "FI", "PL", "GR", "CZ",
  "CA", "MX", "BR", "AR",
  "JP", "CN", "IN", "KR", "TH", "SG", "ID", "AE", "SA", "TR", "QA", "IL", "EG", "MA", "TN", "DZ",
  "ZA", "NG", "KE", "AU", "NZ", "RU", "UA",
];
const POP_RANK = new Map(POPULAR_CC.map((cc, i) => [cc, i]));

// Israel is pinned to the MIDDLE of the browse list (always visible, never last) — see the
// centering splice in `filtered` below. Per request.
const CENTER_CC = "IL";

// Stable-per-render pseudo-random key, reshuffled whenever `seed` changes (i.e. on each page
// open). Drives the alternating order of BOTH the popular block and the long tail so the list
// feels fresh on every visit; SSR + the first client paint keep a deterministic order (seed 0)
// to stay crawlable + avoid a hydration mismatch.
function shuffleKey(cc: string, seed: number): number {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  for (let i = 0; i < cc.length; i++) h = Math.imul(h ^ cc.charCodeAt(i), 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  return h >>> 0;
}

// Durable client cache of the explorer payload. The country LIST is static + server-
// rendered (already permanent via ISR), but the live min/max TEMPS come from an ISR regen
// that can return partial under Open-Meteo throttling — so we persist a last-known-good
// snapshot keyed here.
const COUNTRIES_CACHE_KEY = "countries:snapshot:v1";

// `lang` (optional): passed by the localized /<lang>/weather-countries route so the SSR H1, intro
// and breadcrumb render in the route language — useLocale() returns "en" during SSR, so without it
// a crawler saw an English hub under a localized hreflang. The un-prefixed route omits it.
export function CountriesExplorer({ countries, temps, lang, ssr }: { countries: Country[]; temps?: Record<string, Temp>; lang?: string; ssr?: CountriesSsr }) {
  const loc = useLocale();
  const tRoute = useRouteDict();
  const code = lang ?? loc.code;
  const tag = lang ? localeTag(lang) : loc.tag;
  const t = lang ? tRoute : loc.t;
  const { units } = useLocation();
  const [region, setRegion] = useState<TravelRegion>("worldwide");
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const seoPrefix = (SEO_LANGS as readonly string[]).includes(code) ? `/${code}` : "";

  // Effective temps = SSR values (fresh, win per country) merged OVER the last-known-good
  // cache (fills any country the latest regen dropped), then written back. Returning
  // visitors always see a fully-populated grid instantly, even if this regen was throttled.
  // Seeded from the SSR prop so the first client paint matches the server (no hydration gap).
  const [effTemps, setEffTemps] = useState<Record<string, Temp>>(() => temps ?? {});
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(COUNTRIES_CACHE_KEY);
        const cached = raw ? (JSON.parse(raw) as { temps?: Record<string, Temp> }) : null;
        const merged = { ...(cached?.temps ?? {}), ...(temps ?? {}) };
        setEffTemps(merged);
        localStorage.setItem(COUNTRIES_CACHE_KEY, JSON.stringify({ temps: merged, at: Date.now() }));
      } catch {
        // localStorage unavailable / quota / corrupt JSON — fall back to the SSR temps.
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [temps]);

  // localizedCountry uses Intl.DisplayNames, whose ICU data differs between Node (SSR) and the
  // browser for a handful of regions (e.g. "Falkland Islands" vs "Falkland Islands (Islas
  // Malvinas)"). That was handled by rendering the ENGLISH name until after mount — which put
  // the English name in the SERVED HTML: on /de/weather-countries the page shipped "Germany",
  // "The Netherlands", "Switzerland" in this grid while the popular-countries strip above it
  // (server-localized) said "Deutschland" and "Niederlande". That is what crawlers index, what
  // a no-JS visitor keeps, and what everyone sees until hydration lands. Localize on the server
  // instead, and let suppressHydrationWarning absorb the rare ICU spelling difference on the
  // one text node that can actually differ.
  // NOTE: the same mount-gate is still in place in BeachRegionHub, BestTimeRegionHub,
  // CitiesDirectory, EventsHubView and the ski/mountain/surf region hubs, which therefore
  // still ship English country labels in their served HTML.
  // `seed` is 0 for SSR + the first client paint (deterministic, crawlable), then a random
  // value on mount → the popular block + the long tail reshuffle on every page open.
  const [seed, setSeed] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setSeed((Math.floor(Math.random() * 0xffffffff) >>> 0) || 1);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  // `ssr` carries the labels AND the alphabetical order the SERVER produced (countries-hub#
  // countriesSsr). Reuse them verbatim while the grid still shows that language — which is
  // exactly the SSR + hydration window — so the two renders agree by construction instead of
  // depending on the visitor's ICU matching Node's. It does not match: see countriesSsr.
  // Once the visitor switches the app language `code` moves off `ssr.lang`, we localize and
  // collate locally again, and that happens after mount where hydration cannot be harmed.
  const ssrAuthoritative = ssr && code === ssr.lang ? ssr : null;
  const localized = useMemo(
    () =>
      countries.map((c) => ({
        ...c,
        label: ssrAuthoritative?.labels[c.cc] ?? localizedCountry(c.cc, code, c.name),
      })),
    [countries, code, ssrAuthoritative],
  );

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;
  const filtered = useMemo(() => {
    const base = localized.filter(
      (c) =>
        (region === "worldwide" || inRegion(c.cc, region)) &&
        (!searching || c.label.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)),
    );
    // While searching → A–Z. Otherwise two groups: popular (0) → long tail (1). WITHIN each
    // group the order alternates on every open (seed); SSR + the first paint (seed 0) keep the
    // stable popular-by-rank / A–Z order so the page stays crawlable and hydrates without a
    // mismatch.
    if (searching) return base.sort((a, b) => a.label.localeCompare(b.label, tag));
    const groupOf = (cc: string) => (POP_RANK.has(cc) ? 0 : 1);
    const sorted = base.sort((a, b) => {
      const ga = groupOf(a.cc);
      const gb = groupOf(b.cc);
      if (ga !== gb) return ga - gb;
      if (seed === 0) {
        if (ga === 0) return (POP_RANK.get(a.cc) ?? 999) - (POP_RANK.get(b.cc) ?? 999);
        // Server rank, not localeCompare: collation is ICU data and diverges the same way the
        // names do. `seed === 0` IS the pre-hydration render, so this branch is the one that
        // has to agree byte for byte.
        const rank = ssrAuthoritative?.order;
        if (rank) return (rank[a.cc] ?? 1e9) - (rank[b.cc] ?? 1e9);
        return a.label.localeCompare(b.label, tag);
      }
      return shuffleKey(a.cc, seed) - shuffleKey(b.cc, seed);
    });
    // Pin Israel to the MIDDLE of the list (per request — always visible, never last).
    // Deterministic, so SSR + the first client paint agree (no hydration mismatch).
    const ilIdx = sorted.findIndex((c) => c.cc === CENTER_CC);
    if (ilIdx >= 0) {
      const [il] = sorted.splice(ilIdx, 1);
      sorted.splice(Math.floor(sorted.length / 2), 0, il);
    }
    return sorted;
  }, [localized, region, q, searching, tag, seed, ssrAuthoritative]);

  // Optional explicit sort (A–Z / warmest) — same affordance as the city list. When set it
  // overrides the curated popular/centered browse order; off → the default order (Israel
  // centered). Pure client re-sort over the already-filtered list, instant, no fetch.
  const [sortMode, setSortMode] = useState<"name" | "temp" | null>(null);
  const displayed = useMemo(() => {
    if (searching || !sortMode) return filtered;
    const arr = [...filtered];
    if (sortMode === "name") arr.sort((a, b) => a.label.localeCompare(b.label, tag));
    else arr.sort((a, b) => (effTemps[b.cc]?.max ?? -Infinity) - (effTemps[a.cc]?.max ?? -Infinity));
    return arr;
  }, [filtered, sortMode, searching, tag, effTemps]);

  // A–Z jump bar: the letters present in the current (region-filtered) set, and the final
  // letter-filtered list. Disabled while searching (results are already relevance-ordered).
  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const c of filtered) set.add(indexBucket(c.label, code));
    return set;
  }, [filtered, code]);
  // The bar in the reader's own alphabet (lib/letter-index) — none for Chinese, and "#" only when
  // a country actually files there.
  const barLetters = useMemo(() => {
    const letters = indexLetters(code);
    return letters ? [...letters, ...(availableLetters.has("#") ? ["#"] : [])] : [];
  }, [code, availableLetters]);
  const visible = useMemo(
    () => (searching || !letter ? displayed : displayed.filter((c) => indexBucket(c.label, code) === letter)),
    [displayed, letter, searching, code],
  );

  return (
    <div className="space-y-5 pb-6">
      <nav className="text-xs text-ink-dim" aria-label={t("lbl.breadcrumb")}>
        <Link href="/" className="inline-flex min-h-6 items-center transition hover:text-ink">{t("ev.home")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{t("ctry.title")}</span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl glass p-5 sm:p-6">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 150% at 100% 0%, color-mix(in srgb, var(--color-azure) 15%, transparent), transparent 60%), linear-gradient(135deg, color-mix(in srgb, var(--color-teal) 12%, transparent), transparent 55%)" }} />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[3px]" style={{ background: "linear-gradient(90deg, var(--color-azure), var(--color-teal))" }} />
        {/* Heading FIRST in the DOM, decorative icon after it — order-* keeps the row looking
            identical. Why it matters: seo/heading-icon-order.guard.test.ts. */}
        <div className="relative flex items-center gap-3">
          <div className="order-2">
            <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{t("ctry.title")}</h1>
            <p className="mt-1 text-sm text-ink-soft">{t("ctry.intro")}</p>
          </div>
          <span className="order-1 grid size-11 shrink-0 place-items-center rounded-2xl ring-1 ring-veil-strong" style={{ background: "color-mix(in srgb, var(--color-azure) 12%, transparent)", color: "var(--color-azure)" }}>
            <Globe className="size-6" aria-hidden="true" />
          </span>
        </div>
      </header>

      <div className="relative">
        <Search className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
        <input suppressHydrationWarning
          value={query}
          onChange={(e) => { setQuery(e.target.value); if (e.target.value) setLetter(null); }}
          placeholder={t("ctry.search")}
          aria-label={t("ctry.search")}
          className="w-full rounded-full glass py-3 ps-11 pe-4 text-sm text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
        />
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("travel.region")}>
        {REGIONS.map((r) => {
          const sel = region === r.key;
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => setRegion(r.key)}
              aria-pressed={sel}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${sel ? "bg-brand/20 text-brand ring-1 ring-brand/40" : "bg-veil text-ink-soft hover:bg-veil-strong hover:text-ink"}`}
            >
              {t(r.labelKey)}
            </button>
          );
        })}
      </div>

      {/* A–Z jump bar — filter the grid to countries whose localized name starts with a letter.
          Hidden while searching; letters with no country in the current region are disabled. */}
      {!searching && barLetters.length > 0 && (
        <div className="flex flex-wrap gap-1" role="group" aria-label={t("ctry.title")}>
          <button
            type="button"
            onClick={() => setLetter(null)}
            aria-pressed={!letter}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${!letter ? "bg-brand/20 text-brand ring-1 ring-brand/40" : "bg-veil text-ink-soft hover:bg-veil-strong hover:text-ink"}`}
          >
            {t("evh.filterAll")}
          </button>
          {barLetters.map((L) => {
            const has = availableLetters.has(L);
            const sel = letter === L;
            return (
              <button
                key={L}
                type="button"
                disabled={!has}
                onClick={() => setLetter(sel ? null : L)}
                aria-pressed={sel}
                className={`min-w-[1.9rem] rounded-lg px-2 py-1 text-xs font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${sel ? "bg-brand/20 text-brand ring-1 ring-brand/40" : has ? "bg-veil text-ink-soft hover:bg-veil-strong hover:text-ink" : "cursor-default text-ink-dim/30"}`}
              >
                {L}
              </button>
            );
          })}
        </div>
      )}

      {/* Sort toggle — same affordance as the city list (A–Z / warmest). Hidden while
          searching (results are already relevance-ordered). */}
      {!searching && filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-1.5 text-xs">
          <span className="text-ink-dim">{t("sort.by")}</span>
          <button
            type="button"
            onClick={() => setSortMode((m) => (m === "name" ? null : "name"))}
            aria-pressed={sortMode === "name"}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${sortMode === "name" ? "bg-brand/15 text-brand ring-1 ring-brand/30" : "text-ink-dim hover:bg-veil hover:text-ink"}`}
          >
            <ArrowDownAZ className="size-3.5" aria-hidden="true" />
            A–Z
          </button>
          <button
            type="button"
            onClick={() => setSortMode((m) => (m === "temp" ? null : "temp"))}
            aria-pressed={sortMode === "temp"}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${sortMode === "temp" ? "bg-brand/15 text-brand ring-1 ring-brand/30" : "text-ink-dim hover:bg-veil hover:text-ink"}`}
          >
            <Thermometer className="size-3.5" aria-hidden="true" />
            {t("sort.warm")}
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-dim">{t("ctry.none")}</p>
      ) : (
        // Plain (non-glass) cards: glass carries a backdrop-blur + a film-grain ::after that
        // is fine for a few panels but, multiplied across ~250 cards, turned the page grainy
        // and janky. inset-surface is a cheap recessed surface — crisp + fast at this scale.
        <div className={PLACE_GRID}>
          {visible.map((c, i) => {
            const temp = effTemps[c.cc];
            return (
              <Fragment key={c.slug}>
              {/* In-feed native ad at the grid midpoint — separated by ~half the country
                  cards on either side, so it no longer stacks against the footer units
                  (this used to be a 3-ad cluster with no content between them). Full-width
                  row via col-span so it doesn't sit inside a 2/3/4-col cell. */}
              {i === (visible.length >> 1) && visible.length >= 12 && (
                // col-span-full, not col-span-2: below 480 px PLACE_GRID is ONE column, and a span of
                // two created an implicit second auto column — tiles in two unequal columns with names
                // cut to "Greec" / "Niger" (live probe 17.09.2026, 320-414 px).
                <div className="col-span-full">
                  <AdInArticle />
                </div>
              )}
              <Link
                href={`${seoPrefix}/country/${c.slug}`}
                // content-visibility:auto cheaply "virtualizes" this ~250-card grid:
                // the browser skips layout/paint AND defers the flag <img> for cards
                // outside the viewport, so the initial render + load event no longer
                // wait on ~220 offscreen cards. contain-intrinsic-size reserves each
                // card's height so the scrollbar stays stable and find-in-page works.
                className="group inset-surface flex flex-col items-start gap-1 rounded-2xl px-2.5 py-2 transition duration-200 [content-visibility:auto] [contain-intrinsic-size:auto_66px] hover:-translate-y-0.5 hover:bg-veil hover:shadow-[0_10px_28px_-16px_rgba(0,0,0,0.7)] hover:ring-1 hover:ring-brand/40"
              >
                {/* Stacked at EVERY width (name, then the temperatures) — the phone layout. Side by side
                    from `sm` the temperatures took ~110 px of a 237 px desktop tile and left the name
                    38–92 px: "Vereinigte Arabische Emirate" was cut to "Vereinigte…" (check of
                    12.09.2026). Stacked, the name has the tile's full width and two lines. */}
                <span className="flex w-full min-w-0 items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-veil text-base ring-1 ring-veil-strong transition group-hover:scale-105 group-hover:ring-brand/30">
                    <Flag code={c.cc} />
                  </span>
                  <span suppressHydrationWarning className="line-clamp-2 hyphens-auto text-sm font-medium leading-tight text-ink-soft transition group-hover:text-ink">{c.label}</span>
                </span>
                {temp && (
                  <span className="flex shrink-0 items-center gap-1.5">
                    {temp.code != null && (
                      <InViewWeatherIcon code={temp.code} isDay={temp.isDay} temp={temp.max} label={localizedCondition(temp.code, code)} className="size-5" />
                    )}
                    <span className="tnum flex items-baseline gap-0.5 text-xs" aria-label={`${fmtTemp(temp.max, units, true, tag)} / ${fmtTemp(temp.min, units, true, tag)}`}>
                      <span className={hotCls("font-semibold text-hot", temp.max)} style={hotStyle(temp.max)}>{fmtTemp(temp.max, units, false, tag)}°</span>
                      <span className="text-ink-dim">/</span>
                      <span className="text-cold">{fmtTemp(temp.min, units, false, tag)}°</span>
                    </span>
                  </span>
                )}
              </Link>
              </Fragment>
            );
          })}
        </div>
      )}

      {/* Footer ad cluster below the grid — only when there ARE countries (an empty filter
          result must not carry ads on a "none" page). The in-article unit now lives mid-grid
          (above), so the footer holds the tablet/desktop rectangle + a phone banner + a
          desktop leaderboard: on any single viewport at most two show, and they're separated
          from the mid-grid unit by half the country list. */}
      {visible.length > 0 && (
        <>
          <AdRectangle />
          {/* Phone-only unit — the rectangle + leaderboard are invisible on phones, where
              almost three quarters of the visits are. */}
          <AdMobileBanner />
          <AdBanner visibilityClassName="hidden lg:block" />
        </>
      )}
    </div>
  );
}
