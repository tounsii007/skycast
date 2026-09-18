// Regional surf sub-hub (top breaks in a continent or a country). Server component, ISR — mirrors
// SurfSpotsHubView's styling and the beach/ski/mountain regional hubs' structure. The server route
// passes the quality-gated break seeds + the localized region name. Localized through ps(); an
// untranslated language falls back to English copy (per-key) and the route consolidates onto the
// English URL via the hasSurfSpotLocale gate. Continent names use surfspot.continent.*; the
// "By continent" / "By country" chrome reuses the vertical-agnostic summit.byContinent/byCountry.
import Link from "next/link";
import { ViewHero } from "@/components/seo/ViewHero";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { Flag } from "@/components/ui/Flag";
import { SurfSpotSearch } from "@/components/seo/SurfSpotSearch";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { regionHubLd } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCountry } from "@/lib/place-i18n";
import type { SurfSeed } from "@/lib/seo/surf-region";
import { collectionLive } from "@/lib/seo/collection-live";
import type { RelatedHubs } from "@/lib/seo/region-related";
import { localizedSurfSpotName } from "@/lib/seo/surf-names-l10n";
import { SuggestRow } from "@/components/ui/SuggestRow";

const HUB_PATH = "/surf-spots";

export async function SurfRegionHub({
  lang,
  regionName,
  spots,
  showCountry = false,
  related,
}: {
  lang: PageLang;
  regionName: string;
  spots: SurfSeed[];
  showCountry?: boolean;
  related?: RelatedHubs;
}) {
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);

  // Three region-specific questions, rendered on the page AND fed to the FAQPage node below.
  // Every question interpolates the region, so the hub for Spain and the hub for Portugal do
  // not repeat the same three sentences under two URLs.
  const faqs = ([1, 2, 3] as const).map((i) => ({
    q: ps(lang, `rhub.surf.faqQ${i}`, { region: regionName }),
    a: ps(lang, `rhub.surf.faqA${i}`, { region: regionName }),
  }));

  // ItemList + BreadcrumbList JSON-LD — the crawlable structured record of this region's breaks.
  const ld = regionHubLd({
    homeLabel: ps(lang, "common.weatherForecast"),
    homeUrl: prefix || "/",
    hubLabel: p("surfspot.breadcrumb"),
    hubUrl: `${prefix}${HUB_PATH}`,
    regionName,
    listName: p("surfspot.regionH1", { region: regionName }),
    items: spots.map((s) => ({ name: localizedSurfSpotName(s.slug, s.name, lang), url: `${prefix}${HUB_PATH}/${s.slug}` })),
    faqs,
  });

  // Die Werte DIESER Seite, serverseitig: bis 18.09.2026 trug der Surf-Hub Namen und sonst
  // nichts — kein Messwert im gecrawlten HTML, und die Prosa war auf jedem Land dieselbe.
  const live = await collectionLive({
    entries: spots.map((s) => ({ name: s.name, lat: s.lat, lon: s.lon })),
    lang,
    vertical: "surf",
    region: regionName,
    seedKey: `surf:${regionName}`,
  });
  const spotsWithNow = spots.map((s, i) => ({ ...s, now: live.chips[i] ?? null }));

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}${HUB_PATH}`} className="inline-flex min-h-6 items-center transition hover:text-ink">{p("surfspot.breadcrumb")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{regionName}</span>
      </nav>

      <ViewHero view="surf" eyebrow={p("surfspot.breadcrumb")} title={p("surfspot.regionH1", { region: regionName })} summary={p("surfspot.regionLead", { region: regionName, count: spots.length })} dir={rtl ? "rtl" : "ltr"} />

      {live.prose && (
        <section className="rounded-3xl glass p-5">
          <p className="text-sm leading-relaxed text-ink-soft">{live.prose}</p>
        </section>
      )}

      <AdBanner />
      <AdMobileBanner />

      <SurfSpotSearch lang={lang} spots={spotsWithNow} showCountry={showCountry} liveLabel={live.chipLabel} />

      {/* Related surf hubs — foot-of-page internal linking: neighbouring countries (non-European
          hubs only), European country hubs, and the continent hubs. */}
      {related && (related.neighbors.length > 0 || related.european.length > 0 || related.continents.length > 0) && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{p("surfspot.regionExplore")}</h2>

          {related.neighbors.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("surfspot.neighborHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.neighbors.map((c) => (
                  <Link key={c.slug} href={`${prefix}${HUB_PATH}/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.european.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("surfspot.europeHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.european.map((c) => (
                  <Link key={c.slug} href={`${prefix}${HUB_PATH}/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, lang, c.name)}</span> <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.continents.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("summit.byContinent")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.continents.map((c) => (
                  <Link key={c.slug} href={`${prefix}${HUB_PATH}/continent/${c.slug}`} className="chip">
                    {p(`surfspot.continent.${c.key}`)} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
        </section>
      )}

      <FaqList faqs={faqs} lang={lang} />

      <Link href={`${prefix}${HUB_PATH}`} className="inline-flex min-h-6 items-center px-1 text-[12px] text-ink-dim transition hover:text-ink-soft">← {p("surfspot.hubH1")}</Link>
    </div>
  );
}
