"use client";

// Reusable regional mountains sub-hub (top mountains in a continent or a country). A client
// component so the peak list is searchable. The server route resolves the (quality-gated) peak
// seeds + the localized region name and passes them in; this renders the ViewHero, a search box
// and flag chips. Peak names localize deterministically from a static map; the COUNTRY name uses
// Intl.DisplayNames (Node↔browser ICU differs), so it renders the static English name on SSR + the
// first client paint and localizes after mount — no hydration mismatch (see EventsHubView).
import { useMemo, useState } from "react";
import Link from "next/link";

import { ViewHero } from "@/components/seo/ViewHero";
import { Flag } from "@/components/ui/Flag";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { fmtNum } from "@/lib/units";
import { localizedMountainName } from "@/lib/seo/mountains-l10n";
import { localizedCountry } from "@/lib/place-i18n-pure";
import { summitTempColor, LAPSE_C_PER_KM } from "@/lib/seo/mountain-bands";
import { regionHubLd } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import type { RelatedHubs } from "@/lib/seo/region-related";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { SearchField } from "@/components/ui/SearchField";

export interface PeakSeed {
  slug: string;
  cc: string;
  name: string;
  /** Static English country name (from the dataset) — safe to render on SSR without Intl. */
  country: string;
  summitM: number;
  /** Koordinate — nur fuer den gebuendelten Live-Abruf der Sammel-Hubs. */
  lat: number;
  lon: number;
}

export function MountainRegionHub({
  lang,
  regionName,
  peaks,
  showCountry = false,
  related,
  live,
  liveValues,
  liveLabel,
  prose,
}: {
  lang: PageLang;
  regionName: string;
  peaks: PeakSeed[];
  showCountry?: boolean;
  related?: RelatedHubs;
  /** Index-gleich zur Liste: der fertig formatierte Live-Wert, serverseitig geholt. */
  live?: Array<string | null>;
  /**
   * Index-gleich zu `live`: dieselbe Groesse als ROHE Zahl, nur zum Einstufen.
   *
   * Die formatierte Zeichenkette ist je Sprache anders (Dezimalkomma, nachgestelltes
   * Gradzeichen, arabische Einheit) und laesst sich nicht zurueckrechnen — wer -22 Grad von
   * +12 Grad unterscheiden will, braucht die Zahl selbst. Dieselbe Trennung wie in
   * CollectionLive.
   */
  liveValues?: Array<number | null>;
  /** Wofuer der Wert steht, fertig uebersetzt — nur fuer Screenreader. */
  liveLabel?: string;
  /** Der Absatz aus den Werten DIESER Seite, serverseitig formuliert und variiert. */
  prose?: string;
}) {
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `summit.${k}`, vars);
  /** Hoehe in Metern, mit Tausendertrennung — `fmtNum` hat `useGrouping` standardmaessig AUS. */
  const m = (v: number) => `${fmtNum(Math.round(v), bcp, { maximumFractionDigits: 0, useGrouping: true })} m`;

  // Country names are localized on the SERVER. They used to be gated on a mount effect, to hide
  // the handful of regions whose Intl.DisplayNames spelling differs between Node and the browser
  // — but that put the ENGLISH name in the served HTML, which is what crawlers index, what a
  // no-JS visitor keeps and what everyone sees until hydration lands. `lang` is the route
  // language, so the server already knows the right one; suppressHydrationWarning at the render
  // sites absorbs the rare ICU spelling difference instead.
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const rows = useMemo(
    () =>
      peaks.map((pk, __i) => ({
        ...pk,
        label: localizedMountainName(pk.slug, pk.name, lang),
        now: live?.[__i] ?? null,
        nowColor: summitTempColor(liveValues?.[__i] ?? null),
        countryLabel: localizedCountry(pk.cc, lang, pk.country),
      })),
    [peaks, lang, live, liveValues],
  );
  const filtered = q ? rows.filter((r) => r.label.toLowerCase().includes(q) || r.countryLabel.toLowerCase().includes(q)) : rows;

  // Three region-specific questions, rendered on the page AND fed to the FAQPage node below.
  // Every question interpolates the region, so the hub for Spain and the hub for Portugal do
  // not repeat the same three sentences under two URLs.
  // Question 2 states the lapse rate — about 6 °C per 1,000 m — and then never applies it to the
  // list standing right underneath, whose summit heights have been there all along. The spread is
  // derived FROM the stated rule, not from a model, which is why the sentence says "on that rule
  // alone". Silent under 500 m of spread, where the answer would be about three degrees and the
  // list is effectively one altitude band.
  // DIE ZAHL, DIE DER SATZ DARUEBER NENNT.
  //
  // Hier stand eine eigene 6, waehrend `rhub.mountain.faqA2` zwei Zeilen darueber "etwa 6,5
  // Grad je 1.000 m Aufstieg" sagt und der angehaengte Satz mit "nach dieser Regel allein"
  // ausdruecklich darauf verweist. Gemessen am 04.10.2026: Schweiz 1.798 bis 4.634 m, gedruckt
  // "etwa 17 Grad" statt 18; Frankreich 20 statt 22; Nepal 21 statt 23. Eine Antwort, die ihre
  // eigene Regel um ein bis zwei Grad verfehlt - und sie wandert als FAQPage-Markup in die
  // strukturierten Daten, auf rund 36 Regions-Hubs in 34 Sprachen.
  const summits = peaks.map((p) => p.summitM).filter((v) => Number.isFinite(v));
  const band = summits.length >= 2 ? { low: Math.min(...summits), high: Math.max(...summits) } : null;
  const elevSpan = band && band.high - band.low >= 500 ? band : null;

  const faqs = ([1, 2, 3] as const).map((i) => {
    const a = ps(lang, `rhub.mountain.faqA${i}`, { region: regionName });
    return {
      q: ps(lang, `rhub.mountain.faqQ${i}`, { region: regionName }),
      a: i === 2 && elevSpan
        ? `${a} ${ps(lang, "rhub.mountain.faqA2Site", {
            region: regionName,
            low: m(elevSpan.low),
            high: m(elevSpan.high),
            delta: `${fmtNum(Math.round(((elevSpan.high - elevSpan.low) / 1000) * LAPSE_C_PER_KM), bcp, { maximumFractionDigits: 0 })} °C`,
          })}`
        : a,
    };
  });

  // ItemList + BreadcrumbList JSON-LD — the crawlable structured record of this region's peaks.
  const ld = regionHubLd({
    homeLabel: ps(lang, "common.weatherForecast"),
    homeUrl: prefix || "/",
    hubLabel: p("breadcrumb"),
    hubUrl: `${prefix}/mountains`,
    regionName,
    listName: p("regionH1", { region: regionName }),
    items: peaks.map((pk) => ({ name: localizedMountainName(pk.slug, pk.name, lang), url: `${prefix}/mountains/${pk.slug}` })),
    faqs,
  });

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/mountains`} className="crumb-link">{p("breadcrumb")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{regionName}</span>
      </nav>

      <ViewHero view="summit" title={p("regionH1", { region: regionName })} summary={p("regionLead", { region: regionName, count: fmtNum(peaks.length, bcp, { maximumFractionDigits: 0, useGrouping: true }) })} />

      {prose && (
        <section className="rounded-3xl glass p-5">
          <p className="text-sm leading-relaxed text-ink-soft">{prose}</p>
        </section>
      )}

      <SearchField value={query} label={p("search")} onChange={(v) => setQuery(v)} />

      {/* Hoefliche Meldung fuer Screenreader — siehe BeachHubView. */}
      {filtered.length === 0 ? (
        <p role="status" className="py-12 text-center text-sm text-ink-dim">{p("none")}</p>
      ) : (
        <section className="rounded-3xl glass p-5">
          <SuggestRow className="flex flex-wrap gap-2" forceOpen={query.trim() !== ""}>
            {filtered.map((r) => (
              <Link
                key={r.slug}
                href={`${prefix}/mountains/${r.slug}`}
                className="group chip-lead"
              >
                <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10 transition group-hover:ring-brand/30">
                  <Flag code={r.cc} />
                </span>
                <span className="font-medium">{r.label}</span>
                <span suppressHydrationWarning className="text-ink-dim">· {showCountry ? `${r.countryLabel} · ${m(r.summitM)}` : m(r.summitM)}</span>
                {r.now && (
                  <span className="tnum" style={r.nowColor ? { color: r.nowColor } : { color: "var(--color-ink-dim)" }}>
                    · {r.now}
                    {liveLabel && <span className="sr-only"> {liveLabel}</span>}
                  </span>
                )}
              </Link>
            ))}
          </SuggestRow>
        </section>
      )}

      {/* Related mountain hubs — foot-of-page internal linking: on a CONTINENT page the country
          hubs of that continent, on a COUNTRY page its neighbours plus the European country
          hubs, and in both cases the continent hubs. */}
      {related && (related.neighbors.length > 0 || related.european.length > 0 || related.sameContinent.length > 0 || related.continents.length > 0) && (
        <section className="rounded-3xl glass p-5" aria-labelledby="rhub-explore">
          <h2 id="rhub-explore" className="text-sm font-semibold text-ink">{p("regionExplore")}</h2>

          {/* AUF EINER KONTINENTSEITE DIE LAENDER DIESES KONTINENTS. Derselbe Befund wie auf
              /de/beach-weather/continent/* (04.10.2026, v1.36.99): `related.european` wird ohne
              Blick auf den Kontinent gebaut, also standen auf JEDER Kontinentseite dieselben
              europaeischen Laender — und die Laender-Hubs des eigenen Kontinents bekamen von
              ihrer eigenen Kontinentseite keinen Link. Das Etikett ist `summit.byCountry`: es
              stimmt fuer jeden der sieben Kontinente und steht in allen 34 Sprachen, waehrend
              „Berge in europaeischen Laendern" auf der Asien-Seite auch mit richtigen Links
              noch falsch waere. */}
          {related.sameContinent.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{p("byCountry")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.sameContinent.map((c) => (
                  <Link key={c.slug} href={`${prefix}/mountains/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.neighbors.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{p("neighborHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.neighbors.map((c) => (
                  <Link key={c.slug} href={`${prefix}/mountains/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {/* Die europaeische Liste bleibt, wo sie hingehoert: auf den LAENDERseiten. Auf einer
              Kontinentseite steht jetzt die Liste darueber, und beide zugleich waeren auf der
              Europa-Seite dieselben Laender zweimal. */}
          {related.sameContinent.length === 0 && related.european.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{p("europeHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.european.map((c) => (
                  <Link key={c.slug} href={`${prefix}/mountains/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.continents.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{p("byContinent")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.continents.map((c) => (
                  <Link key={c.slug} href={`${prefix}/mountains/continent/${c.slug}`} className="chip">
                    {p(`continent.${c.key}`)} <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
        </section>
      )}

      <FaqList faqs={faqs} lang={lang} />

      <Link href={`${prefix}/mountains`} className="inline-flex min-h-6 items-center px-1 text-[12px] text-ink-dim transition hover:text-ink-soft">← {p("hubH1")}</Link>
    </div>
  );
}
