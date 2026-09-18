"use client";

// Reusable regional beach sub-hub (top beaches in a continent or a country). Client component so
// the list is searchable. The server route passes the quality-gated beach seeds + the localized
// region name. Beach names localize deterministically (beach-names-l10n, then the localizedCity
// map); the COUNTRY name uses
// Intl.DisplayNames (Node↔browser ICU differs) so it renders the static English name on SSR + the
// first client paint and localizes after mount — no hydration mismatch.
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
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
  /** Wofuer der Wert im Chip steht, fertig uebersetzt — nur fuer Screenreader sichtbar. */
  liveLabel?: string;
  /** Der Absatz aus den Werten DIESER Seite, serverseitig formuliert und variiert. */
  prose?: string;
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
      beaches.map((b, i) => ({
        ...b,
        label: localizedBeachName(b.slug, localizedCity(b.name, lang, b.cc), lang),
        countryLabel: localizedCountry(b.cc, lang, b.country),
        now: live?.[i] ?? null,
      })),
    [beaches, lang, live],
  );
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
    items: beaches.map((b) => ({ name: localizedBeachName(b.slug, localizedCity(b.name, lang, b.cc), lang), url: `${prefix}/beach-weather/${b.slug}` })),
    faqs,
  });

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={seoDict(lang).breadcrumb}>
        <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{t("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/beach-weather`} className="inline-flex min-h-6 items-center transition hover:text-ink">{t("beach.crumb")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{regionName}</span>
      </nav>

      <ViewHero view="beach" eyebrow={t("beach.crumb")} title={tv("beach.regionH1", { region: regionName })} summary={tv("beach.regionLead", { region: regionName, count: beaches.length })} dir={rtl ? "rtl" : "ltr"} />

      {prose && (
        <section className="rounded-3xl glass p-5">
          <p className="text-sm leading-relaxed text-ink-soft">{prose}</p>
        </section>
      )}

      <div className="relative">
        <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
        <input
          suppressHydrationWarning
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("beach.search")}
          aria-label={t("beach.search")}
          className="w-full rounded-2xl glass py-3.5 ps-12 pe-4 text-base text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-dim">{t("beach.none")}</p>
      ) : (
        <section className="rounded-3xl glass p-5">
          <SuggestRow className="flex flex-wrap gap-2" forceOpen={query.trim() !== ""}>
            {filtered.map((r) => (
              <Link
                key={r.slug}
                href={`${prefix}/beach-weather/${r.slug}`}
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

      {/* Related beach hubs — foot-of-page internal linking: neighbouring countries (non-European
          hubs only), European country hubs, and the continent hubs. */}
      {related && (related.neighbors.length > 0 || related.european.length > 0 || related.continents.length > 0) && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{t("beach.regionExplore")}</h2>

          {related.neighbors.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{t("beach.neighborHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.neighbors.map((c) => (
                  <Link key={c.slug} href={`${prefix}/beach-weather/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.european.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{t("beach.europeHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.european.map((c) => (
                  <Link key={c.slug} href={`${prefix}/beach-weather/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.continents.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{t("beach.byContinent")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.continents.map((c) => (
                  <Link key={c.slug} href={`${prefix}/beach-weather/continent/${c.slug}`} className="chip">
                    {t(`beach.continent.${c.key}`)} <span className="text-ink-dim">{fmtNum(c.count, bcp, { maximumFractionDigits: 0 })}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
        </section>
      )}

      <FaqList faqs={faqs} lang={lang} />

      <Link href={`${prefix}/beach-weather`} className="inline-flex min-h-6 items-center px-1 text-[12px] text-ink-dim transition hover:text-ink-soft">← {t("beach.h1")}</Link>
    </div>
  );
}
