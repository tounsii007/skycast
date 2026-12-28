import { ViewTitle } from "@/components/shell/ViewTitle";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { trailLd, faqLd, itemListLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { apStr, airportKindLabel } from "@/lib/seo/airport-locales";
import { airportLabel } from "@/lib/seo/airport-label";
import { airportHubStr, hasAirportHubLocale } from "@/lib/seo/airport-hub-locales";
import { airportHubCopy } from "@/lib/seo/airport-hub-copy";
import { AirportHubBoard } from "@/components/seo/AirportHubBoard";
import { HubNearby } from "@/components/seo/HubNearby";
import { SUMMARY_ROW, SummaryChevron } from "@/components/ui/summary";
import { fmtNum } from "@/lib/units";
import {
  allAirports,
  countryTileAirports,
  isIndexableAirport,
  isIndexableAirportCountry,
  type Airport,
} from "@/lib/seo/airports";
import { airportTiles } from "@/lib/seo/airport-tiles";
import { AirportTileGrid } from "@/components/seo/AirportTileGrid";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { AdInArticle } from "@/components/ads";
import { ps } from "@/lib/seo/i18n-seo-pages";

/**
 * ── /airport-weather — 8,606 pages that had no index above them ────────────────────────────
 *
 * The per-airport pages are indexable and sitemap-listed, but their only HTML inbound link was
 * the country hub's airport tier, which lists six per country. That left roughly 7,200 airports
 * reachable by crawler only through the XML sitemap — discoverable, but with no place in the
 * site's link graph and no page asserting that they belong together. Measured live 25.08.2026,
 * `/airport-weather` itself answered 404.
 *
 * TWO LEVELS, and the first draft taught me why. Listing all 8,606 airports on one page produced
 * 9.7 MB of HTML — one chip and one ItemList entry each — a page no crawler should be asked to
 * fetch and no phone should be asked to render, which would have undone the very crawl-budget work
 * this vertical is part of. So the hub lists the 238 COUNTRIES and each country page lists its own
 * airports (the largest, the United States, holds ~1,800). Every airport still gains exactly one
 * inbound link; the bytes are spread over 239 pages instead of stacked on one. That is also the
 * shape /beach-weather and /ski-weather already use.
 *
 * The FAQ is the per-airport set with no airport interpolated — the same four questions the
 * detail pages answer, asked once at the top of the family instead of 8,606 times.
 */

/** How many airports a country page names in its ItemList. See the note at the call site. */
const LD_ITEM_CAP = 100;

interface CountryGroup {
  cc: string;
  heading: string;
  airports: Airport[];
}

const KIND_ORDER: Record<string, number> = { mixed: 1, mil: 2, heli: 2, sea: 2, closed: 3 };
const kindOrder = (a: Airport) => (a.kind ? KIND_ORDER[a.kind] : 0);

/** Every airport grouped by country, countries sorted by their localized name and airports by
 *  theirs, so the order a reader scans matches the language they are reading in. */
export function airportGroups(lang: PageLang): CountryGroup[] {
  const byCc = new Map<string, Airport[]>();
  for (const a of allAirports()) {
    const list = byCc.get(a.countryCode) ?? [];
    list.push(a);
    byCc.set(a.countryCode, list);
  }
  return [...byCc.entries()]
    .map(([cc, airports]) => ({
      cc,
      heading: localizedCountry(cc, lang),
      // Plain civil airports first, then joint fields, then bases and heliports, closed last —
      // a list headed "Airports in <country>" should not open with a defunct runway.
      airports: airports.sort(
        (x, y) => kindOrder(x) - kindOrder(y) || x.name.localeCompare(y.name, lang),
      ),
    }))
    .sort((x, y) => x.heading.localeCompare(y.heading, lang));
}

/** Per-country metadata for /airport-weather/country/<slug>.
 *
 *  Der Indexboden liegt in lib/seo/airports.ts (isIndexableAirportCountry, Schwelle und Messung
 *  dort begruendet) — dieselbe Funktion, die unten die Anzeigen abschaltet, die Hub-Liste kuerzt
 *  und die Sitemap fuellt. Ein duennes Land antwortet `noindex, follow` und traegt dann wie jede
 *  nicht indexierbare Seite dieses Repos NUR das Canonical, keine hreflang-Alternates (dieselbe
 *  Form wie airportMetadata fuer einen nicht indexierbaren Flughafen). */
export function airportCountryMetadata(lang: PageLang, cc: string): Metadata {
  const country = localizedCountry(cc, lang);
  const title = airportHubStr(lang, "countryMetaTitle", { country });
  const description = airportHubStr(lang, "countryMetaDesc", { country });
  const translated = lang !== "en" && hasAirportHubLocale(lang);
  const path = `/airport-weather/country/${countrySlugFromCode(cc)}`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${path}`;
  const images = ogCityImage(country, "", translated ? lang : "en", title, { kind: "airport", cc });
  const indexable = isIndexableAirportCountry(cc);
  return {
    title,
    description,
    ...(indexable ? {} : { robots: { index: false, follow: true } }),
    alternates: indexable
      ? { canonical, languages: localizedHreflang(path, SITE_URL, hasAirportHubLocale) }
      : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Country slugs the directory has a page for, and the reverse lookup its route needs.
 *
 *  Built from the airport dataset rather than the country roster: a country with no airport in the
 *  set must not get an empty page, and the slug↔code mapping has to agree with the links the hub
 *  emits or half the directory 404s. */
export function airportCountryCodes(): string[] {
  return [...new Set(allAirports().map((a) => a.countryCode))].map(countrySlugFromCode).filter(Boolean).sort();
}

/** The ISO-2 code for an airport-directory country slug, or null when nothing matches. */
export function airportCountryFromSlug(slug: string): string | null {
  const want = slug.toLowerCase();
  for (const cc of new Set(allAirports().map((a) => a.countryCode))) {
    if (countrySlugFromCode(cc) === want) return cc;
  }
  return null;
}

export function airportHubMetadata(lang: PageLang): Metadata {
  const title = airportHubStr(lang, "hubMetaTitle");
  const description = airportHubStr(lang, "hubMetaDesc");
  const translated = lang !== "en" && hasAirportHubLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}/airport-weather`;
  const images = ogCityImage(title, "", translated ? lang : "en", title, { kind: "airport" });
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang("/airport-weather", SITE_URL, hasAirportHubLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/**
 * ── Der Hub, neu gebaut (18.09.2026) ───────────────────────────────────────────────────────
 *
 * Vorher, live gemessen: 78 Wörter — und das ist keine Untertreibung, sondern der GESAMTE
 * Seiteninhalt. „Nach Land · Afghanistan 33 · Ägypten 26 · … · Deutschland 120". Kein
 * Einleitungsabsatz, kein Messwert, keine Frage beantwortet, und das alles auf einer Seite,
 * die in der Hauptnavigation steht. Die schwächste Seite der Website.
 *
 * Jetzt, von oben: erklärender Einstieg (was Flugwetter ist, wen es betrifft, woher die Daten
 * kommen) → die meistgesuchten Flughäfen der Seitensprache mit LIVE-Werten → die Flughäfen am
 * Standort des Besuchers → erst danach das Verzeichnis, und das in einem <details>, weil eine
 * Liste aus 238 Ländern ein Nachschlagewerk ist und kein Seitenanfang → FAQ.
 *
 * Die Reihenfolge ist die Aussage: erst die Antwort, dann das Verzeichnis — dieselbe Lehre,
 * die die Berg-, Strand- und Ski-Hubs am 31.08.2026 gezogen haben (HubNearby).
 */
export function AirportHubView({ lang }: { lang: PageLang }) {
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  // ── Das Verzeichnis fuehrt nur noch in die indexierbare Gruppe (11.10.2026) ────────────────
  //
  // 139 von 238 Laendern, Tor und Begruendung in lib/seo/airports.ts. Der Grund, warum das
  // robots-Meta allein nicht genuegt: der AdSense-Pruefer folgt LINKS, nicht dem Suchindex.
  // Sein Crawl vom 01.10.2026 hat die Hub-Liste von oben abgearbeitet (afghanistan…botswana,
  // 28 Seiten, 14 davon duenn) — solange die 99 duennen Laender hier als Chip stehen, landet
  // der naechste Pruefcrawl wieder genau dort.
  //
  // Darum GEKUERZT und nicht in ein nachrangiges Verzeichnis gelegt: ein zweites <details>
  // waere derselbe Link in einem anderen Kasten. `rel="nofollow"` ist eine Bitte an
  // Suchmaschinen; der Pruefcrawler (Mediapartners-Google) ist keine, und auf den Chips der
  // Laenderseite steht nofollow seit dem 16.09.2026 genau deshalb schon drauf, ohne dass es
  // den Pruefer von irgendetwas abgehalten haette. Die 99 Seiten bleiben erreichbar (200,
  // noindex,follow) fuer wen sie direkt aufruft — nur eingeladen wird dorthin nicht mehr.
  const groups = airportGroups(lang).filter((g) => isIndexableAirportCountry(g.cc));
  const title = airportHubStr(lang, "hubMetaTitle");
  const description = airportHubStr(lang, "hubMetaDesc");
  const hub = hubStrings(lang);
  const ap = (k: string) => apStr(lang, k);
  const co = (k: string, v?: Record<string, string>) => airportHubCopy(lang, k, v);
  const bcp = BCP47[lang];
  const airportTotal = groups.reduce((n, g) => n + g.airports.length, 0);

  // Vier Fragen: zwei, die die Flughafenseiten selbst schon in 34 Sprachen beantworten (die
  // Kategorien und METAR/TAF — ohne Platzhalter, also ohne einen bestimmten Flughafen), und
  // zwei neue, die der Hub stellt, weil sie die ganze Vertikale betreffen.
  const faqs = [
    { q: ap("faqCatsQ"), a: ap("faqCatsA") },
    { q: co("faqCeilQ"), a: co("faqCeilA") },
    { q: co("faqXwindQ"), a: co("faqXwindA") },
    { q: ap("faqMetarQ"), a: ap("faqMetarA") },
  ].filter((f) => f.q && f.a && !/\{[a-zA-Z]+\}/.test(f.q) && !/\{[a-zA-Z]+\}/.test(f.a));

  const items = groups.map((g) => ({ name: g.heading, url: `/airport-weather/country/${countrySlugFromCode(g.cc)}` }));
  const ld = jsonLdScript([
    trailLd([
      { name: ap("home"), url: prefix || "/" },
      { name: title, url: `${prefix}/airport-weather` },
    ]),
    webPageLd({ path: `${prefix}/airport-weather`, name: title, description, inLanguage: BCP47[lang], speakable: ["[data-speakable]"] }),
    itemListLd(title, items, prefix),
    ...(faqs.length ? [faqLd(faqs)] : []),
  ]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ap("home")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{title}</span>
      </nav>

      {/* Derselbe Kopf wie jede Ansicht (ViewTitle: Menue-Symbol + h1), 22.09.2026. */}
      <ViewTitle view="airport" speakable title={title} summary={description} />

      {/* Die Live-Reihe — SSR, also im gecrawlten HTML, und unabhängig vom Standort. */}
      <AirportHubBoard lang={lang} prefix={prefix} heading={co("popularTitle")} />

      {/* … und dieselbe Frage für den Ort des Besuchers. Client, weil das Ergebnis am Besucher
          hängt und nicht an der URL (siehe HubNearby). */}
      <HubNearby kind="airport" lang={lang} title={ap("nearbyAirports")} prefix={prefix} />

      <AdInArticle />

      {/* Das Verzeichnis: unverändert vollständig, aber zugeklappt. 238 Länderchips waren der
          Seitenanfang; jetzt sind sie das Nachschlagewerk am Fuß. <details> statt eines Knopfes
          mit Zustand, damit der Inhalt auch ohne JavaScript in der SSR-Nutzlast steht (die
          KI-Crawler führen keins aus — siehe components/ui/summary). */}
      <details className="rounded-3xl glass p-5">
        <summary className={SUMMARY_ROW}>
          <span>
            <span className="block text-sm font-semibold text-ink">{co("directoryTitle")}</span>
            <span className="mt-0.5 block text-xs text-ink-dim">
              {co("directoryNote", {
                // useGrouping: true — fmtNum gruppiert von sich aus NICHT (units.ts), und
                // „8601 Flughaefen" liest sich wie eine Artikelnummer.
                airports: fmtNum(airportTotal, bcp, { maximumFractionDigits: 0, useGrouping: true }),
                countries: fmtNum(groups.length, bcp, { maximumFractionDigits: 0, useGrouping: true }),
              })}
            </span>
          </span>
          <SummaryChevron />
        </summary>
        <div className="mt-3">
          <h2 className="sr-only">{hub("beach.byCountry")}</h2>
          {/* SuggestRow, not a bare `suggest-row`: the bare class capped this list — the hub's only
              content — at three countries on a phone with no way to open it (235 of 238 unreachable,
              live check 12.09.2026). The count reads ink-dim, not opacity-60 (2.8:1 on the chip). */}
          <SuggestRow className="flex flex-wrap gap-1.5">
            {groups.map((g) => (
              <Link
                key={g.cc}
                href={`${prefix}/airport-weather/country/${countrySlugFromCode(g.cc)}`}
                className="chip"
              >
                {g.heading}
                <span className="ms-1.5 font-mono text-ink-dim">{g.airports.length}</span>
              </Link>
            ))}
          </SuggestRow>
        </div>
      </details>

      {faqs.length > 0 && <FaqList faqs={faqs} lang={lang} />}

      {/* Der erklärende Fließtext steht UNTEN, nicht unter der H1 (Nutzerwunsch 18.09.2026):
          oben gehört der Platz den Messwerten. Dieselbe Reihenfolge, die die Ansichten der
          Website ohnehin fahren — erst die Antwort, dann die FAQ, dann die Erklärung. */}
      {/* Zwei Absaetze Fliesstext: zweispaltig, sobald beide Spalten 34 rem bekommen, statt bei
          768 px abgeschnitten — dieselbe Regel wie proseSectionClass, hier ohne Kartenrahmen. */}
      <section className="text-sm leading-relaxed text-ink-soft columns-[34rem] gap-8 [&>p]:mb-3 [&>p:last-child]:mb-0 [&>p]:break-inside-avoid">
        <p data-speakable>{co("intro1")}</p>
        <p>{co("intro2")}</p>
      </section>
    </div>
  );
}

/** One country&apos;s airports — where the 8,606 chips actually live, spread over 238 pages.
 *
 *  Async seit dem 11.10.2026: die Seite sagt im Einleitungssatz „flight category, cloud ceiling,
 *  visibility and wind for each one" zu und zeigte darunter graue Namensplaketten und sonst
 *  leeren Platz — im Browser nachgesehen auf /airport-weather/country/antarctica: zwei Namen,
 *  kein einziger Messwert. Jetzt liefert sie, was sie zusagt (Kachelreihe, dieselbe Funktion und
 *  dieselbe Komponente wie der Hub darueber: airportTiles + AirportTileGrid, damit die Ebenen
 *  nicht zweimal verschieden urteilen). */
export async function AirportCountryView({ lang, cc }: { lang: PageLang; cc: string }) {
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const country = localizedCountry(cc, lang);
  const title = airportHubStr(lang, "countryMetaTitle", { country });
  const description = airportHubStr(lang, "countryMetaDesc", { country });
  const hubTitle = airportHubStr(lang, "hubMetaTitle");
  const ap = (k: string) => apStr(lang, k);
  const airports = airportGroups(lang).find((g) => g.cc === cc)?.airports ?? [];
  const indexable = isIndexableAirportCountry(cc);
  // Die Messwerte, die der Lead zusagt — hoechstens sechs, Auswahl und Deckel in airports.ts
  // begruendet. Faellt Open-Meteo aus, kommt eine leere Liste zurueck und der Abschnitt
  // verschwindet ganz, statt eine Ueberschrift ueber sechs Strichen stehen zu lassen
  // (dieselbe Regel wie AirportHubBoard).
  const tiles = await airportTiles(countryTileAirports(cc), lang, prefix);

  // The detail pages own four questions, asked once for the country. Any question whose text needs
  // a specific airport still carries its {airport}/{iata} placeholder after apStr, so it is dropped
  // rather than shown with a hole in it.
  const faqs = (["Cats", "Metar", "Weather", "Loc"] as const)
    .map((k) => ({ q: ap(`faq${k}Q`), a: ap(`faq${k}A`) }))
    .filter((f) => f.q && f.a && !/\{[a-zA-Z]+\}/.test(f.q) && !/\{[a-zA-Z]+\}/.test(f.a));

  const path = `/airport-weather/country/${countrySlugFromCode(cc)}`;
  const ld = jsonLdScript([
    trailLd([
      { name: ap("home"), url: prefix || "/" },
      { name: hubTitle, url: `${prefix}/airport-weather` },
      { name: country, url: `${prefix}${path}` },
    ]),
    webPageLd({ path: `${prefix}${path}`, name: title, description, inLanguage: BCP47[lang], speakable: ["[data-speakable]"] }),
    // Capped, unlike the HTML list below it. The United States alone holds ~1,800 airports, and
    // 1,800 ItemList members are ~200 KB of JSON-LD that buys nothing: a plain ItemList of links
    // produces no rich result, it only restates what the anchors already say. The anchors are what
    // carries crawl, and they stay complete. The node describes itself honestly: numberOfItems
    // counts the members it actually lists, so it is a sample rather than a claim about the page.
    itemListLd(
      title,
      airports.filter(isIndexableAirport).slice(0, LD_ITEM_CAP).map((a) =>({ name: `${airportLabel(a, lang)} (${a.iata})`, url: `/airport-weather/${a.iata.toLowerCase()}` })),
      prefix,
    ),
    ...(faqs.length ? [faqLd(faqs)] : []),
  ]);

  return (
    // Anzeigen-Tor aus DERSELBEN Funktion wie das robots-Meta oben (isIndexableAirportCountry),
    // nach der Regel, fuer die AdsAllowedContext gebaut ist: „monetize only what we index".
    // Keine zweite Liste, kein zweiter Schwellenwert — die Alternative waere genau die Drift,
    // die die Einzelseiten schon ein Tor haben liess und diese Ebene nicht.
    <AdsAllowedProvider value={indexable}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ap("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/airport-weather`} className="crumb-link">{hubTitle}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{country}</span>
      </nav>

      {/* Derselbe Kopf wie jede Ansicht (ViewTitle: Menue-Symbol + h1), 22.09.2026. */}
      <ViewTitle view="airport" speakable title={title} summary={description} />

      {/* Die Zusage des Leads, eingeloest: Flugkategorie, Sicht, Wind, Wolkenuntergrenze —
          SSR, also im gecrawlten HTML. Ueber den Plaketten, weil der Messwert die Antwort ist
          und das Verzeichnis darunter das Nachschlagewerk (dieselbe Reihenfolge wie der Hub). */}
      {tiles.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="airport-country-board-heading">
          {/* `flightCategory` („Flugkategorie") und nicht das `popularTitle` des Hubs
              („Meistgesuchte Flughaefen"): diese Reihe ist nach BAHNLAENGE geordnet, nicht nach
              Nachfrage — der Datensatz traegt keine Verkehrszahlen. Eine Ueberschrift, die
              „meistgesucht" behauptet, waere eine Aussage ohne Deckung, und der Schluessel steht
              in allen 34 Sprachen schon nebenan. */}
          <h2 id="airport-country-board-heading" className="text-sm font-semibold text-ink">
            {ap("flightCategory")}
          </h2>
          <AirportTileGrid tiles={tiles} />
          <p className="mt-3 text-xs text-ink-dim">{ap("estimateNote")}</p>
        </section>
      )}

      {/* SuggestRow: the bare `suggest-row` showed three of a country's airports (the United
          States holds ~1,800) and nothing to open the rest. */}
      <SuggestRow className="flex flex-wrap gap-1.5">
        {airports.map((a) => (
          <Link
            key={a.iata}
            href={`${prefix}/airport-weather/${a.iata.toLowerCase()}`}
            // The directory stays complete for visitors, but only an indexable airport's page is a
            // crawl path worth following; the rest answer noindex since 16.09.2026 (isIndexableAirport).
            rel={isIndexableAirport(a) ? undefined : "nofollow"}
            className="chip"
          >
            {airportLabel(a, lang)} <span className="font-mono text-ink-dim">{a.iata}</span>
            {a.kind ? (
              <span className="ms-1.5 rounded-sm bg-veil px-1 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-ink-dim">
                {airportKindLabel(lang, a.kind)?.label}
              </span>
            ) : null}
          </Link>
        ))}
      </SuggestRow>

      {/* Back up to the country weather hub — its airport tier links down here too. */}
      <p className="text-xs text-ink-dim">
        <Link href={`${prefix}/country/${countrySlugFromCode(cc)}`} className="text-accent hover:underline">{country}</Link>
      </p>

      <AdInArticle />
      {faqs.length > 0 && <FaqList faqs={faqs} lang={lang} />}

    </div>
    </AdsAllowedProvider>
  );
}
