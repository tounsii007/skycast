"use client";

// Client-localized directory of every curated beach/island, grouped by country. SSR renders the
// route language (bare /beach = English x-default for crawlers, /<lang>/beach = that language),
// so the crawlable HTML stays correct; after mount the view re-localizes headings, COUNTRY names
// and BEACH names to the visitor's APP language — so a German user on /beach sees German without
// a redirect. The server page passes lightweight English-name seeds + emits the JSON-LD, so the
// 187 KB travel-data + the locations dataset never reach the client bundle. Mirrors SkiHubView.
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Waves } from "lucide-react";
import { SpriteIcon, WAVES_ID } from "@/components/ui/SpriteIcon";
import { useLocale } from "@/lib/i18n";
import { CardGrid } from "@/components/ui/CardGrid";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { RegionExplore } from "@/components/ui/RegionExplore";
import { SceneHero } from "@/components/ui/SceneHero";
import { LetterBar } from "@/components/ui/LetterBar";
import { SearchField } from "@/components/ui/SearchField";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedBeachName } from "@/lib/seo/beach-names-l10n";
import { beachCountLabel, hubStrings } from "@/lib/seo/hub-i18n";
import { indexBucket, indexLetters } from "@/lib/letter-index";
import { HubNearby } from "@/components/seo/HubNearby";
import { seoDict, isRtlLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { showLessLabel } from "@/lib/disclosure-labels";
import { continentOf } from "@/lib/travel";
import { countrySlugFromCode } from "@/lib/slug";
import { BeachScene } from "@/components/seo/BeachScene";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { FaqList } from "@/components/seo/FaqList";

/** Continent-region → URL slug + label key, for the "explore by region" sub-hub links. */
const REGION_SLUG: Record<"EU" | "AS" | "AF" | "AMER" | "OC", string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };
const REGION_MIN = 4;

/** English-name seed for one curated beach/island — the server resolves these; client localizes. */
export interface PlaceSeed {
  cc: string;
  name: string;
  country: string;
  slug: string;
  /** Latitude of the beach. Carried because the region sub-hubs answer a question about
   *  latitude and had no way to answer it — see BeachRegionHub. */
  lat: number;
  /** Laengengrad — gebraucht fuer den gebuendelten Live-Abruf der Sammel-Hubs
   *  (seo/collection-live.ts). Die Listenansicht selbst zeichnet ihn nicht. */
  lon: number;
}

export function BeachHubView({
  lang,
  places,
  live,
  liveByCc,
  liveLabel = "",
}: {
  lang: string;
  places: PlaceSeed[];
  live?: ReactNode;
  /** Je Land EIN gemessener Strand — Wert, Bandfarbe und der Slug, dem beides gehoert. */
  liveByCc?: Record<string, { slug: string; chip: string; color: string | null }>;
  /** Das Vorlesewort dazu. Steht in der ROUTENsprache, wie der Live-Block darueber: beide
   *  kommen vom Server und wandern nicht mit der App-Sprache mit. */
  liveLabel?: string;
}) {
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

  // Group beaches by country, localizing country + beach names. Items keep curated order
  // (most-popular-first per country); countries are sorted by their localized name.
  const byCountry = new Map<string, { cc: string; country: string; items: Array<{ name: string; slug: string }> }>();
  for (const p of places) {
    const g = byCountry.get(p.cc) ?? { cc: p.cc, country: localizedCountry(p.cc, loc, p.country), items: [] };
    g.items.push({ name: localizedBeachName(p.slug, localizedCity(p.name, loc, p.cc), loc as never), slug: p.slug });
    byCountry.set(p.cc, g);
  }
  const groups = [...byCountry.values()].sort((a, b) => a.country.localeCompare(b.country, localeTag));

  // ── Interactive A–Z country filter + beach/country search (client-only; SSR shows everything) ──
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
  // A letter filters to countries whose (localized) name starts with it; the search box matches a
  // beach OR a country name — a country hit keeps all its beaches, else only the matching beaches.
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
  const totalBeaches = filtered.reduce((n, g) => n + g.items.length, 0);

  // Region sub-hub links (top beaches by continent / by country), computed from the seeds.
  const regionCounts = new Map<string, number>();
  const countryCounts = new Map<string, string>(); // cc → country (English)
  const ccCounts = new Map<string, number>();
  for (const pl of places) {
    const r = continentOf(pl.cc);
    if (r) regionCounts.set(r, (regionCounts.get(r) ?? 0) + 1);
    ccCounts.set(pl.cc, (ccCounts.get(pl.cc) ?? 0) + 1);
    countryCounts.set(pl.cc, pl.country);
  }
  const continentLinks = (Object.keys(REGION_SLUG) as Array<keyof typeof REGION_SLUG>)
    .map((r) => ({ slug: REGION_SLUG[r], label: t(`beach.continent.${REGION_SLUG[r]}`), count: regionCounts.get(r) ?? 0 }))
    .filter((c) => c.count >= REGION_MIN)
    .sort((a, b) => b.count - a.count);
  const countryLinks = [...ccCounts.entries()]
    .filter(([, n]) => n >= REGION_MIN)
    .sort((a, b) => b[1] - a[1])
    .map(([cc, n]) => ({ cc, slug: countrySlugFromCode(cc), label: localizedCountry(cc, loc, countryCounts.get(cc) ?? cc), count: n }));

  return (
    <div dir={dir} className="space-y-4 pb-6">
      <nav className="text-xs text-ink-dim" aria-label={seoDict(loc as PageLang).breadcrumb}>
        <Link href={prefix ? `${prefix}/` : "/"} className="crumb-link">{t("home")}</Link>
        <span className="mx-1.5">/</span>
        <span className="capitalize text-ink-soft">{t("beach.crumb")}</span>
      </nav>

      {/* Der Kopf mit der animierten Szene — geteilt mit dem Schwester-Hub
          (components/ui/SceneHero); dort steht auch, warum er so gebaut ist. */}
      <SceneHero
        scene={<BeachScene />}
        icon={<Waves className="size-6 text-white" aria-hidden="true" />}
        title={t("beach.h1")}
        intro={t("beach.intro")}
      />

      {/* ZUERST DIE ANTWORT, dann das Verzeichnis. Diese Seite begann direkt mit dem
          Weltatlas darunter — Kontinente und Länder als Chips, aber kein Weg zu dem, was
          in der Nähe liegt (Befund vom 31.08.2026, dort am Berg-Hub beschrieben und
          ausdrücklich „stellvertretend für die Profi-Seiten"). Client-seitig, weil das
          Ergebnis am Besucher hängt und nicht an der URL — siehe HubNearby. */}
      <HubNearby kind="beach" lang={loc} title={t("beach.nearby")} prefix={prefix} />
      {live}

      <AdBanner />
      <AdMobileBanner />

      {/* „Nach Region erkunden" — die Chipreihen auf die Kontinent- und Land-Unterhubs,
          geteilt mit Ski-, Reisezeit-, Surf- und Gipfel-Hub (components/ui/RegionExplore). */}
      <RegionExplore
        heading={t("beach.regionExplore")}
        continentLabel={t("beach.byContinent")}
        countryLabel={t("beach.byCountry")}
        continents={continentLinks}
        countries={countryLinks}
          base={`${prefix}/beach-weather`}
        tag={localeTag}
      />

      {/* ── Filter: search box + A–Z country jump bar ─────────────────────── */}
      <div className="space-y-3">
        <SearchField value={query} label={t("beach.search")} onChange={(v) => { setQuery(v); if (v) setLetter(null); }} />
        <LetterBar
          letters={barLetters}
          available={availableLetters}
          value={letter}
          onSelect={(L) => { setLetter(L); setQuery(""); }}
          allLabel={t("beach.all")}
          allActive={!letter && !q}
          groupLabel={t("beach.crumb")}
        />
        {/* EINE MELDUNG, DIE AUCH ANKOMMT. Wer mit einem Screenreader tippt, hoerte bis hierher
            nichts: die Liste darunter wurde still ausgetauscht. `role="status"` macht diese Zeile zu
            einer hoeflichen Meldung — sie unterbricht nicht, wird aber vorgelesen, sobald sie sich
            aendert. Sie steht IMMER da und nennt beide Zahlen, deckt also Tippen, Buchstabenfilter
            und das leere Ergebnis mit EINER Meldung ab; die uebrigen Hubs haben keine solche Zeile
            und melden deshalb an ihrem leeren Fall. (24.09.2026) */}
        <p role="status" className="text-xs text-ink-dim tabular-nums">{t("beach.countCountries").replace("{countries}", String(filtered.length)).replace("{beaches}", String(totalBeaches))}</p>
      </div>

      {/* SECHS LAENDERKARTEN, dann ein Knopf. 179 Karten untereinander waren 82 Telefon-
          bildschirme (gemessen 05.09.2026) — und wer ein Land sucht, scrollt nicht 82 Bild-
          schirme, er nimmt die Suche oder die Reihe „nach Land" darueber. Die restlichen
          Karten bleiben im HTML: dieser Hub IST der Verteiler auf 2.405 Strandseiten. */}
      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-dim">{t("beach.none")}</p>
      ) : (
      <section aria-label={t("beach.byCountry")}>
      {/* DIE LAENDERKARTEN SIND h3, NICHT h2. Jede trug eine h2 mit ihrem Laendernamen — auf
          diesem Hub 180 Stueck, auf dem Nachrichten-Hub 121, auf dem Ski-Hub 59 (gezaehlt im
          ausgelieferten HTML am 24.09.2026). Damit stand der Name jedes Landes auf derselben
          Ebene wie "Nach Region erkunden" und "Haeufige Fragen", und die Seite hatte keine
          Gliederung mehr, sondern eine Liste von 180 gleichrangigen Ueberschriften.
          Das Staedteverzeichnis machte es von Anfang an richtig: eine benannte Sektion, darin
          h3 je Land. Genau das hier — die Sektion traegt ihren Namen ueber aria-label, damit
          nichts doppelt auf dem Schirm steht. */}
      <CardGrid className="grid gap-4 lg:grid-cols-2" labelMore={tApp("nav.more")} labelLess={showLessLabel(code)} tag={tag}>
        {filtered.map((g) => {
          return (
            <section key={g.cc} className="relative overflow-hidden rounded-3xl glass p-5 [content-visibility:auto] [contain-intrinsic-size:auto_200px]">

              {/* Kopf in der Form der Ortsseiten-Karten (v1.33.42): 14-px-Ueberschrift, kleine Flagge,
                  neutrale Anzahl. Hier standen ein farbiger Kontinent-Verlauf, eine Flagge im Kasten,
                  ein 16-18-px-Laendername und eine farbige Trennlinie — die einzige Kartenart der App
                  mit eigenem Kopf (21.09.2026). */}
              <div className="relative flex items-center justify-between gap-3">
                {/* KEIN DECKEL AUF EINER UEBERSCHRIFT. Der Name stand mit `truncate` da: bei 320 px
                    bleiben ihm nach Polsterung, Flagge und Zaehler 167 px, "Vereinigte Arabische
                    Emirate" braucht 200, "Kongon demokraattinen tasavalta" sogar drei Zeilen
                    (gemessen 24.09.2026, hub-audit, de und fi). Eine Kachel in einem dichten
                    Raster braucht einen Deckel, damit die Reihen gleich hoch bleiben — diese
                    Karte steht in einem Raster mit freier Zeilenhoehe und hat keinen Grund dazu.
                    Der Zaehler bleibt shrink-0: es wandert nichts, die Karte wird hoeher. */}
                <h3 className="flex min-w-0 items-center gap-2">
                  <Flag code={g.cc} className="size-4 shrink-0 rounded-[3px]" />
                  <span suppressHydrationWarning className="hyphens-auto text-sm font-semibold leading-snug text-ink">{g.country}</span>
                </h3>
                {/* DIE ZAHL BRAUCHT EINEN GEGENSTAND. Hier stand ein Wellensymbol und „25", sonst
                    nichts; das Symbol ist `aria-hidden`, wie es sich gehoert, und damit las ein
                    Screenreader „Ägypten 25" (SC 1.3.1). Das Wort kommt aus der Zeile, die auf
                    derselben Seite schon steht — siehe `beachCountLabel`, keine neue Uebersetzung. */}
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-veil px-2 py-0.5 text-[11px] font-semibold tabular-nums text-ink-dim">
                  <SpriteIcon id={WAVES_ID} className="size-3" />
                  <span aria-hidden="true">{g.items.length}</span>
                  <span className="sr-only">{beachCountLabel(loc, g.items.length)}</span>
                </span>
              </div>

              {/* Strand-Chips — drei bis fuenf, und ein Knopf fuer die uebrigen. Die Karte
                  fuehrt DIESES Land vollstaendig und schreibt seine Zahl ins Abzeichen
                  daneben; drei von 25 ohne Weg zum Rest waeren ein abgeschnittener Satz. */}
              <SuggestRow className="relative mt-3 flex flex-wrap gap-2" tight labelMore={tApp("nav.more")} labelLess={showLessLabel(code)} tag={tag}>
                {g.items.map((it) => {
                  // DER WERT GEHOERT AN DEN STRAND, NICHT AN DAS LAND: „Spanien 21°" waere
                  // erfunden, die Kueste reicht von den Kanaren bis ans Kantabrische Meer.
                  // Zugeordnet ueber den Slug, nicht ueber die Stellung — Suche und
                  // Buchstabenfilter ordnen die Chips um.
                  const l = liveByCc?.[g.cc];
                  const hit = l && l.slug === it.slug ? l : null;
                  return (
                    <Link key={it.slug} href={`${prefix}/beach-weather/${it.slug}`} className="group link-chip">
                      {it.name}
                      {hit && (
                        <>
                          {" "}
                          <span dir="ltr" className="tnum font-semibold" style={hit.color ? { color: hit.color } : undefined}>{hit.chip}</span>
                          <span className="sr-only"> {liveLabel}</span>
                        </>
                      )}
                    </Link>
                  );
                })}
              </SuggestRow>
            </section>
          );
        })}
      </CardGrid>
      </section>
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
      <FaqList heading={t("beach.faqTitle")} faqs={[1, 2, 3].map((n) => ({ q: t(`beach.faqQ${n}`), a: t(`beach.faqA${n}`) }))} />

      {/* Ad zone 3 — desktop-only before-footer leaderboard (the 3rd unit on large screens).
          Also gated on a non-empty listing, so the "none" state stays ad-free. */}
      {filtered.length > 0 && <AdBanner visibilityClassName="hidden lg:block" />}
    </div>
  );
}
