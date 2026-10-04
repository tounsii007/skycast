"use client";

// Regional best-time-to-visit sub-hub (top destinations in a continent or a country). Mirrors
// SkiRegionHub: a client component so the list is searchable; the server route passes the
// quality-gated destination seeds + the localized region name. Destination names localize
// deterministically (localizedCity map); the COUNTRY name uses Intl.DisplayNames (Node↔browser
// ICU differs) so it renders the static English name on SSR + first paint and localizes after
// mount — no hydration mismatch. Continent labels reuse the vertical-agnostic beach.continent.*
// / beach.byContinent keys (all 34 languages). Emits ItemList + BreadcrumbList JSON-LD.
import { useMemo, useState } from "react";
import Link from "next/link";

import { ViewHero } from "@/components/seo/ViewHero";
import { Flag } from "@/components/ui/Flag";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { seoDict, isRtlLang, BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { fmtNum } from "@/lib/units";
import { regionHubLd } from "@/lib/seo/jsonld";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { FaqList } from "@/components/seo/FaqList";
import type { BestTimeSeed } from "@/lib/seo/besttime-region";
import type { RelatedHubs } from "@/lib/seo/region-related";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { SearchField } from "@/components/ui/SearchField";
import { BestTimeMethod } from "@/components/seo/BestTimeMethod";

export function BestTimeRegionHub({
  lang,
  regionName,
  dests,
  showCountry = false,
  related,
}: {
  lang: PageLang;
  regionName: string;
  dests: BestTimeSeed[];
  showCountry?: boolean;
  related?: RelatedHubs;
}) {
  const rtl = isRtlLang(lang);
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const t = hubStrings(lang);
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
      dests.map((d) => ({
        ...d,
        label: localizedCity(d.name, lang, d.cc),
        countryLabel: localizedCountry(d.cc, lang, d.country),
      })),
    [dests, lang],
  );
  const filtered = q ? rows.filter((r) => r.label.toLowerCase().includes(q) || r.countryLabel.toLowerCase().includes(q)) : rows;

  // Three region-specific questions, rendered on the page AND fed to the FAQPage node below.
  // Every question interpolates the region, so the hub for Spain and the hub for Portugal do
  // not repeat the same three sentences under two URLs.
  const faqs = ([1, 2, 3] as const).map((i) => ({
    q: ps(lang, `rhub.besttime.faqQ${i}`, { region: regionName }),
    a: ps(lang, `rhub.besttime.faqA${i}`, { region: regionName }),
  }));

  const ld = regionHubLd({
    homeLabel: t("home"),
    homeUrl: prefix || "/",
    hubLabel: t("bt.crumb"),
    hubUrl: `${prefix}/best-time-to-visit`,
    regionName,
    listName: tv("bt.regionH1", { region: regionName }),
    items: dests.map((d) => ({ name: localizedCity(d.name, lang, d.cc), url: `${prefix}/best-time-to-visit/${d.slug}` })),
    faqs,
  });

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={seoDict(lang).breadcrumb}>
        <Link href={prefix || "/"} className="crumb-link">{t("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/best-time-to-visit`} className="crumb-link">{t("bt.crumb")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{regionName}</span>
      </nav>

      <ViewHero view="best-time" title={tv("bt.regionH1", { region: regionName })} summary={tv("bt.regionLead", { region: regionName, count: dests.length })} />

      <SearchField value={query} label={t("dir.search")} onChange={(v) => setQuery(v)} />

      {/* Hoefliche Meldung fuer Screenreader — siehe BeachHubView. */}
      {filtered.length === 0 ? (
        <p role="status" className="py-12 text-center text-sm text-ink-dim">{t("dir.none")}</p>
      ) : (
        <section className="rounded-3xl glass p-5" aria-label={tv("bt.regionH1", { region: regionName })}>
          <SuggestRow className="flex flex-wrap gap-2" forceOpen={query.trim() !== ""}>
            {filtered.map((r) => (
              <Link
                key={r.slug}
                href={`${prefix}/best-time-to-visit/${r.slug}`}
                className="group chip-lead"
              >
                <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10 transition group-hover:ring-brand/30">
                  <Flag code={r.cc} />
                </span>
                <span className="font-medium">{r.label}</span>
                {showCountry && <span suppressHydrationWarning className="text-ink-dim">· {r.countryLabel}</span>}
              </Link>
            ))}
          </SuggestRow>
        </section>
      )}

      {related && (related.neighbors.length > 0 || related.european.length > 0 || related.sameContinent.length > 0 || related.continents.length > 0) && (
        <section className="rounded-3xl glass p-5" aria-labelledby="bt-explore-h">
          <h2 id="bt-explore-h" className="text-sm font-semibold text-ink">{t("bt.regionExplore")}</h2>

          {/* AUF EINER KONTINENTSEITE DIE LAENDER DIESES KONTINENTS. Derselbe Befund wie auf
              /de/beach-weather/continent/* (04.10.2026, v1.36.99): `related.european` wird ohne
              Blick auf den Kontinent gebaut, also standen auf JEDER Kontinentseite dieselben
              europaeischen Laender — und die Laender-Hubs des eigenen Kontinents bekamen von
              ihrer eigenen Kontinentseite keinen Link. Das Etikett ist `beach.byCountry` — dieselbe
              vertikal-neutrale Beschriftung, die hier schon ueber den Kontinenten steht; es stimmt
              fuer jeden Kontinent und steht in allen 34 Sprachen, waehrend „Reiseziele in
              europaeischen Laendern" auf der Asien-Seite auch mit richtigen Links noch falsch waere. */}
          {related.sameContinent.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{t("beach.byCountry")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.sameContinent.map((c) => (
                  <Link key={c.slug} href={`${prefix}/best-time-to-visit/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.neighbors.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{t("bt.neighborHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.neighbors.map((c) => (
                  <Link key={c.slug} href={`${prefix}/best-time-to-visit/country/${c.slug}`} className="group chip-lead">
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
              <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{t("bt.europeHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.european.map((c) => (
                  <Link key={c.slug} href={`${prefix}/best-time-to-visit/country/${c.slug}`} className="group chip-lead">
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
                  <Link key={c.slug} href={`${prefix}/best-time-to-visit/continent/${c.slug}`} className="chip">
                    {t(`beach.continent.${c.key}`)} <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
        </section>
      )}

      {/* The same account of the method the main hub carries. A country hub was a search field,
          six chips, a row of neighbour links and three questions — plenty of crawl paths, and
          nothing that answered the question in its own title. Every string is already translated
          into all 34 languages, so it costs nothing to say here. */}
      <BestTimeMethod
        labels={{
          title: t("bt.methodTitle"),
          lead: t("bt.method"),
          factors: [["bt.f1L", "bt.f1"], ["bt.f2L", "bt.f2"], ["bt.f3L", "bt.f3"]].map(([l, x]) => ({ label: t(l), text: t(x) })),
          limits: t("bt.limits"),
        }}
      />

      <FaqList faqs={faqs} lang={lang} />

      <Link href={`${prefix}/best-time-to-visit`} className="inline-flex min-h-6 items-center px-1 text-[12px] text-ink-dim transition hover:text-ink-soft">← {t("bt.crumb")}</Link>
    </div>
  );
}
