"use client";

// Reusable regional beach sub-hub (top beaches in a continent or a country). Client component so
// the list is searchable. The server route passes the quality-gated beach seeds + the localized
// region name. Beach names localize deterministically (beach-names-l10n, then the localizedCity
// map); the COUNTRY name uses
// Intl.DisplayNames (Node↔browser ICU differs) so it renders the static English name on SSR + the
// first client paint and localizes after mount — no hydration mismatch.
import { useMemo, useState } from "react";
import Link from "next/link";

import { ViewHero } from "@/components/seo/ViewHero";
import { Flag } from "@/components/ui/Flag";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { seoDict, isRtlLang, BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedBeachName } from "@/lib/seo/beach-names-l10n";
import { fmtNum } from "@/lib/units";
import { regionHubLd } from "@/lib/seo/jsonld";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { FaqList } from "@/components/seo/FaqList";
import type { RelatedHubs } from "@/lib/seo/region-related";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { SearchField } from "@/components/ui/SearchField";
import { ExploreGroup, ExploreMore } from "@/components/seo/ExploreMore";
import { SEA_COMFORT_ORDER, SEA_COMFORT_RAMP, seaComfortOf } from "@/lib/seo/sea-comfort";

export interface BeachSeed {
  slug: string;
  cc: string;
  name: string;
  /** Static English country name (from the dataset) — safe to render on SSR without Intl. */
  country: string;
  /** Latitude, for the one thing a hub can say about its own list — see the FAQ below. */
  lat: number;
  /** Longitude — nur fuer den serverseitigen Live-Abruf (seo/collection-live.ts). */
  lon: number;
}

export function BeachRegionHub({
  lang,
  regionName,
  beaches,
  showCountry = false,
  related,
  latSpan = null,
  live,
  liveValues,
  liveLabel,
  prose,
}: {
  lang: PageLang;
  regionName: string;
  beaches: BeachSeed[];
  showCountry?: boolean;
  related?: RelatedHubs;
  /** Formatted on the server — see BeachRegionData.latSpan for why it is not computed here. */
  latSpan?: { south: string; north: string } | null;
  /** Index-gleich zu `beaches`: der fertig formatierte Live-Wert, serverseitig geholt
   *  (seo/collection-live.ts). Bis 18.09.2026 trug diese Liste NUR Namen — die FAQ versprach
   *  „jeder Strand traegt einen Live-Score", und auf der Seite stand keine einzige Zahl. */
  live?: Array<string | null>;
  /**
   * Index-gleich zu `live`: derselbe Wert als ROHE Zahl.
   *
   * Ohne sie konnte diese Seite ihre eigene Frage nicht beantworten. Die FAQ darunter fragt
   * „Wo ist das Strandwetter in {region} gerade am besten?" — und die Liste stand in der
   * kuratierten Reihenfolge, also in keiner, die darauf antwortet. Die formatierte
   * Zeichenkette hilft nicht: je nach Sprache Dezimalkomma, arabische Einheit, nachgestelltes
   * Gradzeichen.
   */
  liveValues?: Array<number | null>;
  /** Wofuer der Wert im Chip steht, fertig uebersetzt — nur fuer Screenreader sichtbar. */
  liveLabel?: string;
  /** Der Absatz aus den Werten DIESER Seite, serverseitig formuliert und variiert. */
  prose?: string;
}) {
  const rtl = isRtlLang(lang);
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const t = hubStrings(lang);
  const listHeadingId = "beach-region-list";
  /** hubStrings has no placeholder interpolation — fill {tokens} here. */
  const tv = (k: string, vars: Record<string, string | number>) => {
    let s = t(k);
    for (const [kk, v] of Object.entries(vars)) s = s.split(`{${kk}}`).join(String(v));
    return s;
  };

  // Country names are localized on the SERVER. They used to be gated on a mount effect, to hide
  // the handful of regions whose Intl.DisplayNames spelling differs between Node and the browser
  // — but that put the ENGLISH name in the served HTML, which is what crawlers index, what a
  // no-JS visitor keeps and what everyone sees until hydration lands. `lang` is the route
  // language, so the server already knows the right one; suppressHydrationWarning at the render
  // sites absorbs the rare ICU spelling difference instead.
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  // DIE LISTE BEANTWORTET JETZT IHRE EIGENE FRAGE. Sie stand in der kuratierten Reihenfolge,
  // waehrend die FAQ darunter „Wo ist das Strandwetter in {region} gerade am besten?" fragte.
  // Waermstes Wasser zuerst; wo keine Messung vorliegt, bleibt der Eintrag in seiner alten
  // Reihenfolge am Ende stehen, statt als „0 Grad" nach unten sortiert zu werden.
  const rows = useMemo(() => {
    const mapped = beaches.map((b, i) => ({
      ...b,
      label: localizedBeachName(b.slug, localizedCity(b.name, lang, b.cc), lang),
      countryLabel: localizedCountry(b.cc, lang, b.country),
      now: live?.[i] ?? null,
      value: liveValues?.[i] ?? null,
      order: i,
    }));
    const measured = mapped.some((r) => r.value != null);
    if (!measured) return mapped;
    return mapped.sort((a, b) => {
      if (a.value == null && b.value == null) return a.order - b.order;
      if (a.value == null) return 1;
      if (b.value == null) return -1;
      // Gleichstand nach kuratierter Reihenfolge — sonst springt die Liste bei jedem
      // Zwischenspeicher-Fenster, obwohl sich nichts geaendert hat.
      return b.value - a.value || a.order - b.order;
    });
  }, [beaches, lang, live, liveValues]);
  const filtered = q ? rows.filter((r) => r.label.toLowerCase().includes(q) || r.countryLabel.toLowerCase().includes(q)) : rows;

  // Three region-specific questions, rendered on the page AND fed to the FAQPage node below.
  // Every question interpolates the region, so the hub for Spain and the hub for Portugal do
  // not repeat the same three sentences under two URLs.
  const faqs = ([1, 2, 3] as const).map((i) => {
    const a = ps(lang, `rhub.beach.faqA${i}`, { region: regionName });
    // Question 3 answers "when is the water warm enough?" with "it depends on LATITUDE" and then
    // never gives this region's — 51 words with no placeholder, the same on every continent and
    // country hub. The beach list has held every coordinate all along.
    return {
      q: ps(lang, `rhub.beach.faqQ${i}`, { region: regionName }),
      a: i === 3 && latSpan
        ? `${a} ${ps(lang, "rhub.beach.faqA3Site", { region: regionName, south: latSpan.south, north: latSpan.north })}`
        : a,
    };
  });

  // ItemList + BreadcrumbList JSON-LD — the crawlable structured record of this region's beaches
  // (localizedCity is a static map, so it is deterministic on SSR — no hydration concern).
  const ld = regionHubLd({
    homeLabel: t("home"),
    homeUrl: prefix || "/",
    hubLabel: t("beach.crumb"),
    hubUrl: `${prefix}/beach-weather`,
    regionName,
    listName: tv("beach.regionH1", { region: regionName }),
    // In derselben Reihenfolge wie die sichtbare Liste: eine ItemList, deren Positionen von dem
    // abweichen, was auf der Seite steht, beschreibt eine andere Seite.
    items: rows.map((r) => ({ name: r.label, url: `${prefix}/beach-weather/${r.slug}` })),
    faqs,
  });

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={seoDict(lang).breadcrumb}>
        <Link href={prefix || "/"} className="crumb-link">{t("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/beach-weather`} className="crumb-link">{t("beach.crumb")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{regionName}</span>
      </nav>

      <ViewHero view="beach" title={tv("beach.regionH1", { region: regionName })} summary={tv("beach.regionLead", { region: regionName, count: beaches.length })} />

      {prose && (
        <section className="rounded-3xl glass p-5">
          <p className="text-sm leading-relaxed text-ink-soft">{prose}</p>
        </section>
      )}

      <SearchField value={query} label={t("beach.search")} onChange={(v) => setQuery(v)} />

      {/* Hoefliche Meldung fuer Screenreader — siehe BeachHubView. */}
      {filtered.length === 0 ? (
        <p role="status" className="py-12 text-center text-sm text-ink-dim">{t("beach.none")}</p>
      ) : (
        <section className="rounded-3xl glass p-5" aria-labelledby={listHeadingId}>
          {/* DIE LISTE, FUER DIE ES DIESE SEITE GIBT, HATTE KEINE UEBERSCHRIFT. Gemessen am
              04.10.2026 auf /de/beach-weather/continent/europe: die Gliederung sprang von der
              H1 direkt auf „Strände nach Region entdecken" — der Block mit allen 601
              Strandlinks dazwischen kam darin gar nicht vor. Wer nach Ueberschriften
              navigiert, kann ihn so nicht erreichen (SC 2.4.6), und fuer die Seite selbst
              steht ihr Hauptinhalt ohne Benennung da.

              Das Wort kommt von der Schwesterkarte auf /beach-weather, die ueber genau so
              einer Reihe schon „Wassertemperatur" schreibt — und es sagt mehr als „Strände",
              denn es erklaert, warum Antalya oben steht. Traegt KEIN Chip einen Messwert,
              waere es eine Luege; dann nennt die Ueberschrift schlicht die Straende. */}
          <h2 id={listHeadingId} className="mb-3 text-sm font-semibold text-ink">
            {filtered.some((r) => r.now) ? ps(lang, "surf.waterTemp") : t("beach.crumb")}
          </h2>
          <SuggestRow className="flex flex-wrap gap-2" forceOpen={query.trim() !== ""}>
            {filtered.map((r) => {
              const key = seaComfortOf(r.value);
              const band = key ? SEA_COMFORT_RAMP[SEA_COMFORT_ORDER.indexOf(key)] : null;
              return (
                <Link
                  key={r.slug}
                  href={`${prefix}/beach-weather/${r.slug}`}
                  className="group chip-lead"
                >
                  {/* DIE FLAGGE NUR, WO SIE ETWAS SAGT. Auf einer Laenderseite trug jeder der
                      65 Chips dieselbe spanische Flagge — 65-mal dieselbe Auskunft, die schon
                      in der Ueberschrift und im Brotkrumenpfad steht. Auf den Kontinentseiten
                      wechselt sie je Eintrag, dort bleibt sie. */}
                  {showCountry && (
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10 transition group-hover:ring-brand/30">
                      <Flag code={r.cc} />
                    </span>
                  )}
                  <span className="font-medium">{r.label}</span>
                  {showCountry && <span suppressHydrationWarning className="text-ink-dim">· {r.countryLabel}</span>}
                  {r.now && (
                    // Der Wert traegt sein Band — dieselben vier Stufen und dieselben Farben
                    // wie auf der Strandseite und in der Weltreihe des Hubs. Vorher standen
                    // 26 Grad und 16 Grad in derselben gedaempften Tinte nebeneinander.
                    <span dir="ltr" className="tnum font-semibold" style={band ? { color: band } : undefined}>
                      {r.now}
                      {liveLabel && <span className="sr-only"> {liveLabel}</span>}
                    </span>
                  )}
                </Link>
              );
            })}
          </SuggestRow>
        </section>
      )}

      {/* Related beach hubs — foot-of-page internal linking: neighbouring countries (non-European
          hubs only), European country hubs, and the continent hubs. */}
      {/* Der Navigationsschwanz als EINE Karte mit benannten Untergruppen — die Hausform der
          Nebenansichten (components/seo/ExploreMore). Hier standen drei Chipreihen, deren
          Ueberschriften blosse `<p>` waren: optisch eine Gliederung, in der Gliederung der
          Seite nichts. Jetzt ein h2 mit h3-Zeilen, wie auf den 14 Ansichten daneben. */}
      {related && (related.neighbors.length > 0 || related.european.length > 0 || related.sameContinent.length > 0 || related.continents.length > 0) && (
        <ExploreMore heading={t("beach.regionExplore")}>
          {/* AUF EINER KONTINENTSEITE DIE LAENDER DIESES KONTINENTS. Gemessen am 04.10.2026:
              die einzigen Laenderlinks der Asien-Seite waren Spanien, Griechenland, Italien,
              Portugal, Kroatien und Frankreich — unter der Ueberschrift „Strände in
              europäischen Ländern". Dieselben sechs auf Afrika und auf Amerika. Thailand,
              Indonesien und die Philippinen bekamen von ihrer eigenen Kontinentseite keinen
              einzigen Link, und jede Kontinentseite schob dieselben sechs europaeischen
              Seiten nach oben. Das Etikett ist `beach.byCountry` — es stimmt fuer jeden
              Kontinent und steht in allen 34 Sprachen; „europäische Länder" waere auf der
              Asien-Seite auch mit richtigen Links noch falsch. */}
          {related.sameContinent.length > 0 && (
            <ExploreGroup label={t("beach.byCountry")}>
              {related.sameContinent.map((c) => (
                <Link key={c.slug} href={`${prefix}/beach-weather/country/${c.slug}`} className="group chip-lead">
                  <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                  <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                </Link>
              ))}
            </ExploreGroup>
          )}

          {related.neighbors.length > 0 && (
            <ExploreGroup label={t("beach.neighborHubs")}>
              {related.neighbors.map((c) => (
                <Link key={c.slug} href={`${prefix}/beach-weather/country/${c.slug}`} className="group chip-lead">
                  <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                  <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                </Link>
              ))}
            </ExploreGroup>
          )}

          {/* Die europaeische Liste bleibt, wo sie hingehoert: auf den LAENDERseiten. Auf einer
              Kontinentseite steht jetzt die Liste darueber, und beide zugleich waeren auf der
              Europa-Seite dieselben Laender zweimal. */}
          {related.sameContinent.length === 0 && related.european.length > 0 && (
            <ExploreGroup label={t("beach.europeHubs")}>
              {related.european.map((c) => (
                <Link key={c.slug} href={`${prefix}/beach-weather/country/${c.slug}`} className="group chip-lead">
                  <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                  <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                </Link>
              ))}
            </ExploreGroup>
          )}

          {related.continents.length > 0 && (
            <ExploreGroup label={t("beach.byContinent")}>
              {related.continents.map((c) => (
                <Link key={c.slug} href={`${prefix}/beach-weather/continent/${c.slug}`} className="chip">
                  {t(`beach.continent.${c.key}`)} <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                </Link>
              ))}
            </ExploreGroup>
          )}
        </ExploreMore>
      )}

      <FaqList faqs={faqs} lang={lang} />

      <Link href={`${prefix}/beach-weather`} className="inline-flex min-h-6 items-center px-1 text-[12px] text-ink-dim transition hover:text-ink-soft">← {t("beach.h1")}</Link>
    </div>
  );
}
