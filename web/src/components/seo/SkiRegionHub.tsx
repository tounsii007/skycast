"use client";

// Reusable regional ski sub-hub (top resorts in a continent or a country). Mirrors BeachRegionHub:
// client component so the list is searchable; the server route passes the quality-gated resort
// seeds + localized region name. Resort names localize deterministically (ski-names-l10n, then the
// localizedCity map); the
// COUNTRY name uses Intl.DisplayNames (Node↔browser ICU differs) so it renders the static English
// name on SSR + the first client paint and localizes after mount — no hydration mismatch. Continent
// labels reuse the vertical-agnostic beach.continent.* / beach.byContinent keys (all 34 languages).
import { useMemo, useState } from "react";
import Link from "next/link";

import { ViewHero } from "@/components/seo/ViewHero";
import { Flag } from "@/components/ui/Flag";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { seoDict, isRtlLang, BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedSkiName } from "@/lib/seo/ski-names-l10n";
import { fmtNum } from "@/lib/units";
import { regionHubLd } from "@/lib/seo/jsonld";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { FaqList } from "@/components/seo/FaqList";
import type { ResortSeed } from "@/components/seo/SkiHubView";
import type { RelatedHubs } from "@/lib/seo/region-related";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { SearchField } from "@/components/ui/SearchField";

export function SkiRegionHub({
  lang,
  regionName,
  resorts,
  showCountry = false,
  related,
  latSpan = null,
  live,
  liveLabel,
  prose,
}: {
  lang: PageLang;
  regionName: string;
  resorts: ResortSeed[];
  showCountry?: boolean;
  related?: RelatedHubs;
  /** Index-gleich zur Liste: der fertig formatierte Live-Wert, serverseitig geholt. */
  live?: Array<string | null>;
  /** Wofuer der Wert steht, fertig uebersetzt — nur fuer Screenreader. */
  liveLabel?: string;
  /** Der Absatz aus den Werten DIESER Seite, serverseitig formuliert und variiert. */
  prose?: string;
  /** Formatted on the server — localizedLatitude drags the 34-language climate-prose module in,
   *  and this is a client component. See ski-region.ts. */
  latSpan?: { south: string; north: string } | null;
}) {
  const rtl = isRtlLang(lang);
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const t = hubStrings(lang);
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

  const rows = useMemo(
    () =>
      resorts.map((r, __i) => ({
        ...r,
        label: localizedSkiName(r.slug, localizedCity(r.name, lang, r.cc), lang),
        now: live?.[__i] ?? null,
        countryLabel: localizedCountry(r.cc, lang, r.country),
      })),
    [resorts, lang, live],
  );
  const filtered = q ? rows.filter((r) => r.label.toLowerCase().includes(q) || r.countryLabel.toLowerCase().includes(q)) : rows;

  // Three region-specific questions, rendered on the page AND fed to the FAQPage node below.
  // Every question interpolates the region, so the hub for Spain and the hub for Portugal do
  // not repeat the same three sentences under two URLs.
  const faqs = ([1, 2, 3] as const).map((i) => {
    const a = ps(lang, `rhub.ski.faqA${i}`, { region: regionName });
    // Question 3 says the season window is set by latitude and altitude, then gives neither for
    // this region. The resort list has held every coordinate all along. Altitude stays unnamed on
    // purpose: the ski dataset does not carry it, and the sentence says so rather than inventing.
    return {
      q: ps(lang, `rhub.ski.faqQ${i}`, { region: regionName }),
      a: i === 3 && latSpan
        ? `${a} ${ps(lang, "rhub.ski.faqA3Site", { region: regionName, south: latSpan.south, north: latSpan.north })}`
        : a,
    };
  });

  // ItemList + BreadcrumbList JSON-LD — the crawlable structured record of this region's resorts.
  const ld = regionHubLd({
    homeLabel: t("home"),
    homeUrl: prefix || "/",
    hubLabel: t("ski.crumb"),
    hubUrl: `${prefix}/ski-weather`,
    regionName,
    listName: tv("ski.regionH1", { region: regionName }),
    items: resorts.map((r) => ({ name: localizedSkiName(r.slug, localizedCity(r.name, lang, r.cc), lang), url: `${prefix}/ski-weather/${r.slug}` })),
    faqs,
  });

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={seoDict(lang).breadcrumb}>
        <Link href={prefix || "/"} className="crumb-link">{t("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/ski-weather`} className="crumb-link">{t("ski.crumb")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{regionName}</span>
      </nav>

      <ViewHero view="ski" title={tv("ski.regionH1", { region: regionName })} summary={tv("ski.regionLead", { region: regionName, count: resorts.length })} />

      {prose && (
        <section className="rounded-3xl glass p-5">
          <p className="text-sm leading-relaxed text-ink-soft">{prose}</p>
        </section>
      )}

      <SearchField value={query} label={t("ski.search")} onChange={(v) => setQuery(v)} />

      {/* Hoefliche Meldung fuer Screenreader — siehe BeachHubView. */}
      {filtered.length === 0 ? (
        <p role="status" className="py-12 text-center text-sm text-ink-dim">{t("ski.none")}</p>
      ) : (
        <section className="rounded-3xl glass p-5">
          <SuggestRow className="flex flex-wrap gap-2" forceOpen={query.trim() !== ""}>
            {filtered.map((r) => (
              <Link
                key={r.slug}
                href={`${prefix}/ski-weather/${r.slug}`}
                className="group chip-lead"
              >
                <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10 transition group-hover:ring-brand/30">
                  <Flag code={r.cc} />
                </span>
                <span className="font-medium">{r.label}</span>
                {showCountry && <span suppressHydrationWarning className="text-ink-dim">· {r.countryLabel}</span>}
                {r.now && (
                  <span className="tnum text-ink-dim">
                    · {r.now}
                    {liveLabel && <span className="sr-only"> {liveLabel}</span>}
                  </span>
                )}
              </Link>
            ))}
          </SuggestRow>
        </section>
      )}

      {/* Related ski hubs — foot-of-page internal linking: on a CONTINENT page the country hubs
          of that continent, on a COUNTRY page its neighbours plus the European country hubs,
          and in both cases the continent hubs. */}
      {related && (related.neighbors.length > 0 || related.european.length > 0 || related.sameContinent.length > 0 || related.continents.length > 0) && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{t("ski.regionExplore")}</h2>

          {/* AUF EINER KONTINENTSEITE DIE LAENDER DIESES KONTINENTS. Derselbe Befund wie auf
              /de/beach-weather/continent/* (04.10.2026, v1.36.99): `related.european` wird ohne
              Blick auf den Kontinent gebaut, also standen auf JEDER Kontinentseite dieselben
              europaeischen Laender — und die Laender-Hubs des eigenen Kontinents bekamen von
              ihrer eigenen Kontinentseite keinen Link. Das Etikett ist `beach.byCountry`: es
              stimmt fuer jeden Kontinent und steht in allen 34 Sprachen, waehrend
              „Skigebiete in europaeischen Laendern" auf der Asien-Seite auch mit richtigen
              Links noch falsch waere. */}
          {related.sameContinent.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{t("beach.byCountry")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.sameContinent.map((c) => (
                  <Link key={c.slug} href={`${prefix}/ski-weather/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.neighbors.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{t("ski.neighborHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.neighbors.map((c) => (
                  <Link key={c.slug} href={`${prefix}/ski-weather/country/${c.slug}`} className="group chip-lead">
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
              <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{t("ski.europeHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.european.map((c) => (
                  <Link key={c.slug} href={`${prefix}/ski-weather/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.continents.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{t("beach.byContinent")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.continents.map((c) => (
                  <Link key={c.slug} href={`${prefix}/ski-weather/continent/${c.slug}`} className="chip">
                    {t(`beach.continent.${c.key}`)} <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
        </section>
      )}

      <FaqList faqs={faqs} lang={lang} />

      <Link href={`${prefix}/ski-weather`} className="inline-flex min-h-6 items-center px-1 text-[12px] text-ink-dim transition hover:text-ink-soft">← {t("ski.h1")}</Link>
    </div>
  );
}
