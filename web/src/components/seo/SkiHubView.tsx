"use client";

// Client-localized directory of every curated ski resort, grouped by country. SSR renders the
// route language (bare /ski = English x-default for crawlers, /<lang>/ski = that language), so
// the crawlable HTML stays correct; after mount the view re-localizes headings, COUNTRY names
// and RESORT names to the visitor's APP language — so a German user on /ski sees German without
// a redirect. The server page passes lightweight English-name seeds + emits the JSON-LD, so the
// 187 KB travel-data + the locations dataset never reach the client bundle.
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Mountain, Search } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { CardGrid } from "@/components/ui/CardGrid";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedSkiName } from "@/lib/seo/ski-names-l10n";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { indexBucket, indexLetters } from "@/lib/letter-index";
import { HubNearby } from "@/components/seo/HubNearby";
import { seoDict, isRtlLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { showLessLabel } from "@/lib/disclosure-labels";
import { continentOf } from "@/lib/travel";
import { countrySlugFromCode } from "@/lib/slug";
import { SkiScene } from "@/components/seo/SkiScene";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { FaqList } from "@/components/seo/FaqList";

/** Continent-region → URL slug, for the "explore by region" sub-hub links. Gate mirrors
 *  SKI_COUNTRY_MIN / SKI_CONTINENT_MIN in ski-region.ts so every link resolves to a built hub. */
const REGION_SLUG: Record<"EU" | "AS" | "AF" | "AMER" | "OC", string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };
const REGION_MIN = 3;

/** English-name seed for one curated resort — the server resolves these; the client localizes. */
export interface ResortSeed {
  cc: string;
  name: string;
  country: string;
  slug: string;
  /** Latitude of the resort — the region sub-hub answers a question about latitude and had
   *  no way to answer it. See SkiRegionHub. */
  lat: number;
  /** Laengengrad — nur fuer den gebuendelten Live-Abruf der Sammel-Hubs. */
  lon: number;
}

export function SkiHubView({ lang, resorts, live }: { lang: string; resorts: ResortSeed[]; live?: ReactNode }) {
  const { code, tag, t: tApp } = useLocale();
  // SSR + first paint use the route language (deterministic, crawlable); after mount reflect
  // the app locale — gated on `mounted` so there is no hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const loc = mounted ? code : lang;
  const localeTag = mounted ? tag : "en";

  const t = hubStrings(loc);
  const prefix = (SEO_LANGS as readonly string[]).includes(loc) && loc !== "en" ? `/${loc}` : "";
  const dir = isRtlLang(loc) ? "rtl" : "ltr";

  // Group resorts by country, localizing country + resort names to the effective locale.
  const byCountry = new Map<string, { cc: string; country: string; items: Array<{ name: string; slug: string }> }>();
  for (const r of resorts) {
    const g = byCountry.get(r.cc) ?? { cc: r.cc, country: localizedCountry(r.cc, loc, r.country), items: [] };
    g.items.push({ name: localizedSkiName(r.slug, localizedCity(r.name, loc, r.cc), loc as never), slug: r.slug });
    byCountry.set(r.cc, g);
  }
  const groups = [...byCountry.values()]
    .map((g) => ({ ...g, items: g.items.sort((a, b) => a.name.localeCompare(b.name, localeTag)) }))
    .sort((a, b) => a.country.localeCompare(b.country, localeTag));

  // ── Interactive A–Z country filter + resort/country search (client-only; SSR shows everything) ──
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const g of groups) set.add(indexBucket(g.country, loc));
    return set;
  }, [groups, loc]);
  // The bar in the reader's own alphabet (lib/letter-index) — none for Chinese, and "#" only when
  // a country actually files there.
  const barLetters = useMemo(() => {
    const letters = indexLetters(loc);
    return letters ? [...letters, ...(availableLetters.has("#") ? ["#"] : [])] : [];
  }, [loc, availableLetters]);
  const filtered = useMemo(() => {
    let gs = groups;
    if (letter) gs = gs.filter((g) => indexBucket(g.country, loc) === letter);
    if (q) {
      gs = gs
        .map((g) => {
          const countryHit = g.country.toLowerCase().includes(q);
          const items = countryHit ? g.items : g.items.filter((it) => it.name.toLowerCase().includes(q));
          return items.length ? { ...g, items } : null;
        })
        .filter((g): g is (typeof groups)[number] => g != null);
    }
    return gs;
  }, [groups, letter, q, loc]);
  const totalResorts = filtered.reduce((n, g) => n + g.items.length, 0);

  // ── "Explore by region" sub-hub links, computed client-side from the seeds (no server-only
  // import in this client component), gated identically to the generated country/continent hubs. ──
  const regionCounts = new Map<string, number>();
  const ccCounts = new Map<string, number>();
  const ccEnName = new Map<string, string>();
  for (const r of resorts) {
    const reg = continentOf(r.cc);
    if (reg) regionCounts.set(reg, (regionCounts.get(reg) ?? 0) + 1);
    ccCounts.set(r.cc, (ccCounts.get(r.cc) ?? 0) + 1);
    ccEnName.set(r.cc, r.country);
  }
  const continentLinks = (Object.keys(REGION_SLUG) as Array<keyof typeof REGION_SLUG>)
    .map((r) => ({ slug: REGION_SLUG[r], label: t(`beach.continent.${REGION_SLUG[r]}`), count: regionCounts.get(r) ?? 0 }))
    .filter((c) => c.count >= REGION_MIN)
    .sort((a, b) => b.count - a.count);
  const countryLinks = [...ccCounts.entries()]
    .filter(([, n]) => n >= REGION_MIN)
    .sort((a, b) => b[1] - a[1])
    .map(([cc, n]) => ({ cc, slug: countrySlugFromCode(cc), label: localizedCountry(cc, loc, ccEnName.get(cc) ?? cc), count: n }));

  return (
    <div dir={dir} className="space-y-4 pb-6">
      <nav className="text-xs text-ink-dim" aria-label={seoDict(loc as PageLang).breadcrumb}>
        <Link href={prefix ? `${prefix}/` : "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{t("home")}</Link>
        <span className="mx-1.5">/</span>
        <span className="capitalize text-ink-soft">{t("ski.crumb")}</span>
      </nav>

      {/* Hero: animierte Alpen-Szene mit H1 + Intro darüber — wie auf den Ski-Detailseiten */}
      <header className="animate-rise relative overflow-hidden rounded-3xl ring-1 ring-white/10">
        {/* The box grows with its text (min-h, content in flow) instead of a fixed h-44: on a phone a
            two-line title plus a three-line intro filled the whole 176 px, pushing the white title up
            into the pale sky where the scrim had already faded — unreadable in the light theme
            (seen 11.09.2026). Now the text always sits in the dark lower band, the scene above it. */}
        <div className="relative flex min-h-52 flex-col justify-end sm:min-h-56">
          <SkiScene />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/5" />
          <div className="relative flex flex-col gap-2 p-5 pt-20 sm:p-6 sm:pt-24">
            {/* Heading FIRST in the DOM, decorative icon after it — order-* keeps the row looking
                identical. Why it matters: seo/heading-icon-order.guard.test.ts. */}
            <div className="flex items-center gap-3">
              {/* `min-w-0` ist hier der Traeger, nicht `break-words`. Die automatische Mindestbreite
                  eines Flex-Kindes ist seine min-content-Breite — also sein LAENGSTES WORT —, und
                  `overflow-wrap: break-word` aendert daran nichts: die Regel wirkt beim Umbruch,
                  nicht bei der Berechnung dieser Mindestbreite. Auf Finnisch heisst die
                  Ski-Ueberschrift "Laskettelukeskusten sää ja lumitilanteet"; bei 320 px ragte sie
                  um 57 px aus ihrem Kasten, und weil der `overflow-hidden` traegt, rollte nichts —
                  sie war schlicht abgeschnitten (gemessen 24.09.2026, hub-audit mit fi). Mit
                  `min-w-0` darf die Ueberschrift schrumpfen, und erst dann greift `break-words`. */}
                <h1 className="order-2 min-w-0 text-2xl font-bold tracking-tight text-white drop-shadow-md text-balance hyphens-auto break-words sm:text-3xl">{t("ski.h1")}</h1>
              <span className="order-1 grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
                <Mountain className="size-6 text-white" aria-hidden="true" />
              </span>
            </div>
            <p className="text-sm text-white/85 drop-shadow">{t("ski.intro")}</p>
          </div>
        </div>
      </header>

      {/* ZUERST DIE ANTWORT, dann das Verzeichnis. Diese Seite begann direkt mit dem
          Weltatlas darunter — Kontinente und Länder als Chips, aber kein Weg zu dem, was
          in der Nähe liegt (Befund vom 31.08.2026, dort am Berg-Hub beschrieben und
          ausdrücklich „stellvertretend für die Profi-Seiten"). Client-seitig, weil das
          Ergebnis am Besucher hängt und nicht an der URL — siehe HubNearby. */}
      <HubNearby kind="ski" lang={loc} title={t("ski.nearby")} prefix={prefix} />
      {live}

      <AdBanner />
      <AdMobileBanner />

      {/* ── Explore by region — continent + country sub-hubs (crawlable internal linking) ── */}
      {(continentLinks.length > 0 || countryLinks.length > 0) && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{t("ski.regionExplore")}</h2>
          {continentLinks.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{t("beach.byContinent")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {continentLinks.map((c) => (
                  <Link key={c.slug} href={`${prefix}/ski-weather/continent/${c.slug}`} className="chip">
                    {c.label} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
          {countryLinks.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{t("beach.byCountry")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {countryLinks.map((c) => (
                  <Link key={c.slug} href={`${prefix}/ski-weather/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    {c.label} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
        </section>
      )}

      {/* ── Filter: search box + A–Z country jump bar ─────────────────────── */}
      <div className="space-y-3">
        <div className="relative">
          {/* z-10: das Eingabefeld dahinter ist Glas (eigener Stapelkontext) und uebermalte die
              Lupe — dasselbe wie auf dem Event-Hub (v1.26.1), gesehen 22.09.2026. */}
          <Search className="pointer-events-none absolute start-4 top-1/2 z-10 size-5 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
          <input
            suppressHydrationWarning
            value={query}
            onChange={(e) => { setQuery(e.target.value); if (e.target.value) setLetter(null); }}
            placeholder={t("ski.search")}
            aria-label={t("ski.search")}
            // Suchfeld mit Suchtastatur, ohne Autokorrektur — siehe BeachHubView.
            type="search"
            enterKeyHint="search"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-2xl glass py-3.5 ps-12 pe-4 text-base text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
          />
        </div>
        {barLetters.length > 0 && (
        <div className="flex flex-wrap gap-1" role="group" aria-label={t("ski.crumb")}>
          <button
            type="button"
            onClick={() => { setLetter(null); setQuery(""); }}
            aria-pressed={!letter && !q}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${!letter && !q ? "bg-brand/20 text-brand ring-1 ring-brand/40" : "bg-veil text-ink-soft hover:bg-veil hover:text-ink"}`}
          >
            {t("beach.all")}
          </button>
          {barLetters.map((L) => {
            const has = availableLetters.has(L);
            const sel = letter === L;
            return (
              <button
                key={L}
                type="button"
                disabled={!has}
                onClick={() => { setLetter(sel ? null : L); setQuery(""); }}
                aria-pressed={sel}
                className={`min-w-[1.9rem] rounded-lg px-2 py-1 text-xs font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${sel ? "bg-brand/20 text-brand ring-1 ring-brand/40" : has ? "bg-veil text-ink-soft hover:bg-veil hover:text-ink" : "cursor-default text-ink-dim/30"}`}
              >
                {L}
              </button>
            );
          })}
        </div>
        )}
        {/* Hoefliche Meldung fuer Screenreader, an der Zaehlzeile statt am leeren Fall — siehe
            BeachHubView. */}
        <p role="status" className="text-xs text-ink-dim tabular-nums">{t("ski.countCountries").replace("{countries}", String(filtered.length)).replace("{resorts}", String(totalResorts))}</p>
      </div>

      {/* Sechs Laenderkarten, dann ein Knopf — wie auf dem Strand-Hub. */}
            {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-dim">{t("ski.none")}</p>
      ) : (
      <CardGrid className="grid gap-4 lg:grid-cols-2" labelMore={tApp("nav.more")} labelLess={showLessLabel(code)} tag={tag}>
        {filtered.map((g) => {
          return (
            <section key={g.cc} className="relative overflow-hidden rounded-3xl glass p-5 [content-visibility:auto] [contain-intrinsic-size:auto_320px]">

              {/* Kopf in der Form der Ortsseiten-Karten (v1.33.42): 14-px-Ueberschrift, kleine Flagge,
                  neutrale Anzahl. Hier standen ein farbiger Kontinent-Verlauf, eine Flagge im Kasten,
                  ein 16-18-px-Laendername und eine farbige Trennlinie — die einzige Kartenart der App
                  mit eigenem Kopf (21.09.2026). */}
              <div className="relative flex items-center justify-between gap-3">
                <h2 className="flex min-w-0 items-center gap-2">
                  <Flag code={g.cc} className="size-4 shrink-0 rounded-[3px]" />
                  {/* Kein Deckel auf einer Ueberschrift — die Begruendung steht am Strand-Hub,
                      der dieselbe Laenderkarte fuehrt. */}
                  <span className="hyphens-auto text-sm font-semibold leading-snug text-ink">{g.country}</span>
                </h2>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-veil px-2 py-0.5 text-[11px] font-semibold tabular-nums text-ink-dim">
                  <Mountain className="size-3" aria-hidden="true" />
                  {g.items.length}
                </span>
              </div>


              {/* Skigebiet-Chips, mit Knopf fuer den Rest des Landes — wie am Strand-Hub. */}
              <SuggestRow className="relative mt-3 flex flex-wrap gap-2" tight labelMore={tApp("nav.more")} labelLess={showLessLabel(code)} tag={tag}>
                {g.items.map((it) => (
                  <Link key={it.slug} href={`${prefix}/ski-weather/${it.slug}`} className="group link-chip">
                    {it.name}                  </Link>
                ))}
              </SuggestRow>
            </section>
          );
        })}
      </CardGrid>
      )}

      {/* Ad zone 2 — tablet/desktop rectangle + a phone banner between the country grid and
          the FAQ (the rectangle is invisible on phones, where ~three quarters of the visits
          are). Suppressed when the continent filter matches no countries: an empty "none"
          listing must not carry ads. */}
      {filtered.length > 0 && (
        <>
          <AdRectangle />
          <AdMobileBanner />
        </>
      )}

      {/* FAQ — crawlable Q&A that matches the faqLd() emitted by the server page. */}
      <FaqList heading={t("ski.faqTitle")} faqs={[1, 2, 3].map((n) => ({ q: t(`ski.faqQ${n}`), a: t(`ski.faqA${n}`) }))} />

      {/* Ad zone 3 — desktop-only before-footer leaderboard (the 3rd unit on large screens).
          Also gated on a non-empty listing, so the "none" state stays ad-free. */}
      {filtered.length > 0 && <AdBanner visibilityClassName="hidden lg:block" />}
    </div>
  );
}
