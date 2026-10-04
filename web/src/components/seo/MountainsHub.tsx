// Hub for the per-summit vertical: /mountains and its /<lang>/ twins. Server component.
// Lists the curated peaks — national highpoints, the highest summits, and by-continent groups —
// each linking to its /mountains/<slug> page. All copy localised via ps("…","summit.*").
import type { ReactNode } from "react";
import Link from "next/link";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { trailLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { ViewHero } from "@/components/seo/ViewHero";
import { ElevationRanking } from "@/components/seo/ElevationRanking";
import { HubNearby } from "@/components/seo/HubNearby";
import { PeakChipList } from "@/components/seo/PeakChipList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { fmtNum } from "@/lib/units";
import { nationalPeaks, highestMountains, mountainsByContinentGroups } from "@/lib/seo/mountains";
import { regionHubLinks } from "@/lib/seo/mountains-region";
import { localizedMountainName } from "@/lib/seo/mountains-l10n";
import { MOUNTAIN_COUNT } from "@/lib/mountains-data";
import { RegionExplore } from "@/components/ui/RegionExplore";

const CONTINENT_KEY: Record<string, string> = {
  Europe: "europe", Asia: "asia", "North America": "northAmerica", "South America": "southAmerica",
  Africa: "africa", Oceania: "oceania", Antarctica: "antarctica",
};

// Defined at module scope rather than inside the hub. A component created during render is a fresh
// type on every pass, so React tears the subtree down and rebuilds it instead of updating in place.
// The peak chips themselves live in PeakChipList (compact rows instead of ~1.800 element trees).
function SectionHead({ id, title, note }: { id: string; title: string; note?: string }) {
  return (
    <>
      {/* Ohne Symbol vor der Ueberschrift, wie jede Karte auf Uebersicht und Wetterseite; das
          Berg-Symbol steht einmal im Seitenkopf (22.09.2026).

          Die `id` ist der Name des Abschnitts: ein `<section>` OHNE zugaenglichen Namen ist
          keine Landmarke, und damit waren die neun Abschnitte dieser Seite — nationale
          Hoehepunkte, hoechste Gipfel und sieben Kontinente — fuer einen Screenreader kein
          Geruest, sondern eine Folge von 1.747 Verweisen. Jetzt zeigt jeder Abschnitt auf
          seine eigene Ueberschrift. */}
      <h2 id={id} className="text-sm font-semibold text-ink">{title}</h2>
      {note && <p className="mb-3 mt-0.5 text-[12px] text-ink-dim">{note}</p>}
    </>
  );
}

export function MountainsHub({ lang, live }: { lang: PageLang; live?: ReactNode }) {
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `summit.${k}`, vars);
  /** Hoehe in Metern, mit Tausendertrennung — `fmtNum` hat `useGrouping` standardmaessig AUS. */
  const m = (v: number) => `${fmtNum(v, bcp, { maximumFractionDigits: 0, useGrouping: true })} m`;
  /**
   * Die Zahl der Gipfel, in der Schreibweise der Sprache.
   *
   * Vorher ging sie als ROHE Zahl in die Vorlage, und `ps()` setzt `String(vars[k])`. Auf
   * /de/mountains stand deshalb "1550 der hoechsten Berge" im Vorspann und in der
   * FAQ-Antwort — waehrend der Absatz zwei Zeilen darunter "1.550 Gipfel auf dieser Seite"
   * schrieb, weil der aus collection-live kommt und dort formatiert wird. Gemessen am
   * 04.10.2026: achtmal "1550", zweimal "1.550", auf einer Seite.
   *
   * `useGrouping` muss ausdruecklich dabeistehen — `fmtNum` hat es standardmaessig AUS.
   */
  const peakCount = fmtNum(MOUNTAIN_COUNT, bcp, { maximumFractionDigits: 0, useGrouping: true });
  const path = `${prefix}/mountains`;

  const national = nationalPeaks();
  const highest = highestMountains(12);
  const groups = mountainsByContinentGroups();
  const regionLinks = regionHubLinks(lang);

  const faqs = [
    { q: p("hubFaqQ1"), a: p("hubFaqA1", { count: peakCount }) },
    { q: p("hubFaqQ2"), a: p("hubFaqA2") },
    { q: p("hubFaqQ3"), a: p("hubFaqA3") },
  ];
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: p("breadcrumb"), url: path },
    ]),
    webPageLd({ path, name: p("hubH1"), description: p("hubMetaDesc"), dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("breadcrumb")}</span>
      </nav>

      <ViewHero view="summit" title={p("hubH1")} summary={p("hubLead", { count: peakCount })} />

      {/* ZUERST DIE ANTWORT, dann das Verzeichnis. Bis v1.24.13 begann diese Seite direkt
          mit dem Weltatlas darunter: sechs Kontinente und ueber sechzig Laender als Chips,
          aber kein Weg zu den Gipfeln in der Naehe (Befund vom 31.08.2026). Client-seitig,
          weil das Ergebnis am Besucher haengt und nicht an der URL — siehe HubNearby. */}
      <HubNearby kind="summit" lang={lang} title={p("nearby")} prefix={prefix} />
      {live}

      {/* Geteilt mit Strand-, Ski-, Reisezeit- und Surf-Hub (components/ui/RegionExplore). Der
          Abschnitt stand hier in einer sofort aufgerufenen Funktion mitten im JSX, nur um
          regionHubLinks() einmal auszuwerten — das geht eine Zeile weiter oben. */}
      <RegionExplore
        heading={p("regionExplore")}
        continentLabel={p("byContinent")}
        countryLabel={p("byCountry")}
        continents={regionLinks.continents}
        countries={regionLinks.countries}
        base={path}
        tag={bcp}
      />

      {/* National highpoints */}
      <section className="rounded-3xl glass p-5" aria-labelledby="hub-national">
        <SectionHead id="hub-national" title={p("hubNational")} note={p("hubNationalNote")} />
        <PeakChipList
          className="flex flex-wrap gap-2"
          base={path}
          rows={national.map((mt) => [mt.slug, mt.countryCode, localizedMountainName(mt.slug, mt.name, lang), `${localizedCountry(mt.countryCode, lang, countryName(mt.countryCode))} · ${m(mt.summitM)}`])}
        />
      </section>

      {/* Highest summits — ranked by elevation with an altitude-tinted bar chart. */}
      <section className="rounded-3xl glass p-5" aria-labelledby="hub-highest">
        <SectionHead id="hub-highest" title={p("hubHighest")} />
        <ElevationRanking
          ariaLabel={p("hubHighest")}
          max={highest.length ? highest[0].summitM : 1}
          rows={highest.map((mt, i) => ({
            name: localizedMountainName(mt.slug, mt.name, lang),
            cc: mt.countryCode,
            elevM: mt.summitM,
            elevLabel: m(mt.summitM),
            href: `${prefix}/mountains/${mt.slug}`,
            rankLabel: fmtNum(i + 1, bcp),
          }))}
        />
      </section>

      <AdInArticle />

      {/* By continent */}
      {groups.map((g) => (
        <section key={g.continent} className="rounded-3xl glass p-5 [content-visibility:auto] [contain-intrinsic-size:auto_244px]" aria-labelledby={`hub-c-${CONTINENT_KEY[g.continent] ?? "europe"}`}>
          <SectionHead id={`hub-c-${CONTINENT_KEY[g.continent] ?? "europe"}`} title={p(`continent.${CONTINENT_KEY[g.continent] ?? "europe"}`)} />
          <PeakChipList className="mt-3 flex flex-wrap gap-2" base={path} rows={g.peaks.map((mt) => [mt.slug, mt.countryCode, localizedMountainName(mt.slug, mt.name, lang), m(mt.summitM)])} />
        </section>
      ))}

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
    </div>
  );
}
