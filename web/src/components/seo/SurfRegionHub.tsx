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
import { ps } from "@/lib/seo/i18n-seo-pages";
import { regionHubLd } from "@/lib/seo/jsonld";
import { isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCountry } from "@/lib/place-i18n";
import type { SurfSeed } from "@/lib/seo/surf-region";
import type { RelatedHubs } from "@/lib/seo/region-related";

const HUB_PATH = "/surf-spots";

export function SurfRegionHub({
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

  // ItemList + BreadcrumbList JSON-LD — the crawlable structured record of this region's breaks.
  const ld = regionHubLd({
    homeLabel: ps(lang, "common.weatherForecast"),
    homeUrl: prefix || "/",
    hubLabel: p("surfspot.breadcrumb"),
    hubUrl: `${prefix}${HUB_PATH}`,
    regionName,
    listName: p("surfspot.regionH1", { region: regionName }),
    items: spots.map((s) => ({ name: s.name, url: `${prefix}${HUB_PATH}/${s.slug}` })),
  });

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${prefix}${HUB_PATH}`} className="transition hover:text-ink">{p("surfspot.breadcrumb")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{regionName}</span>
      </nav>

      <ViewHero view="surf" eyebrow={p("surfspot.breadcrumb")} title={p("surfspot.regionH1", { region: regionName })} summary={p("surfspot.regionLead", { region: regionName, count: spots.length })} dir={rtl ? "rtl" : "ltr"} />

      <AdBanner />
      <AdMobileBanner />

      <section className="rounded-3xl glass p-5">
        <div className="flex flex-wrap gap-2">
          {spots.map((s) => (
            <Link
              key={s.slug}
              href={`${prefix}${HUB_PATH}/${s.slug}`}
              className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pe-3.5 ps-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30"
            >
              <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.05] text-[13px] ring-1 ring-white/10 transition group-hover:ring-brand/30">
                <Flag code={s.cc} />
              </span>
              <span className="font-medium">{s.name}</span>
              {showCountry && <span className="text-ink-dim">· {localizedCountry(s.cc, lang, s.country)}</span>}
            </Link>
          ))}
        </div>
      </section>

      {/* Related surf hubs — foot-of-page internal linking: neighbouring countries (non-European
          hubs only), European country hubs, and the continent hubs. */}
      {related && (related.neighbors.length > 0 || related.european.length > 0 || related.continents.length > 0) && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{p("surfspot.regionExplore")}</h2>

          {related.neighbors.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("surfspot.neighborHubs")}</p>
              <div className="flex flex-wrap gap-2">
                {related.neighbors.map((c) => (
                  <Link key={c.slug} href={`${prefix}${HUB_PATH}/country/${c.slug}`} className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pe-3 ps-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.05] text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    {localizedCountry(c.cc, lang, c.name)} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </div>
            </>
          )}

          {related.european.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("surfspot.europeHubs")}</p>
              <div className="flex flex-wrap gap-2">
                {related.european.map((c) => (
                  <Link key={c.slug} href={`${prefix}${HUB_PATH}/country/${c.slug}`} className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pe-3 ps-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.05] text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    {localizedCountry(c.cc, lang, c.name)} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </div>
            </>
          )}

          {related.continents.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("summit.byContinent")}</p>
              <div className="flex flex-wrap gap-2">
                {related.continents.map((c) => (
                  <Link key={c.slug} href={`${prefix}${HUB_PATH}/continent/${c.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">
                    {p(`surfspot.continent.${c.key}`)} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      <Link href={`${prefix}${HUB_PATH}`} className="inline-block px-1 text-[12px] text-ink-dim transition hover:text-ink-soft">← {p("surfspot.hubH1")}</Link>
    </div>
  );
}
