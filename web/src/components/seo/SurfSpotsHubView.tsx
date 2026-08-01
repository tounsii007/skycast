// /surf-spots directory hub — a country-grouped index of the curated named surf breaks, shared by
// the English root and every /<lang>/ twin. Server component, ISR. Localized through ps(); an
// untranslated language falls back to English copy and canonicalises onto the English hub (gate =
// hasSurfSpotLocale), mirroring the summit / beach hubs.
import Link from "next/link";
import type { Metadata } from "next";
import { ViewHero } from "@/components/seo/ViewHero";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { SURF_SPOTS } from "@/lib/seo/surf-spots";
import { surfRegionLinks } from "@/lib/seo/surf-region";
import { slugify } from "@/lib/slug";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { Flag } from "@/components/ui/Flag";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { webPageLd, itemListLd, trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { OG_LOCALE, isRtlLang, localizedHreflang, type PageLang } from "@/lib/seo/i18n-seo";
import { hasSurfSpotLocale } from "@/lib/seo/surfspot-i18n";

const HUB_PATH = "/surf-spots";

export function surfSpotsHubMetadata(lang: PageLang): Metadata {
  const title = ps(lang, "surfspot.hubMetaTitle");
  const description = ps(lang, "surfspot.hubMetaDesc");
  const translated = lang !== "en" && hasSurfSpotLocale(lang);
  const url = `${SITE_URL}${translated ? `/${lang}` : ""}${HUB_PATH}`;
  const images = [
    { url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("Surf")}&title=${encodeURIComponent(ps(lang, "surfspot.hubH1"))}`, width: 1200, height: 630, alt: title },
  ];
  return {
    title,
    description,
    alternates: { canonical: url, languages: localizedHreflang(HUB_PATH, SITE_URL, hasSurfSpotLocale) },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Group the curated breaks by localized country name, countries sorted by their break count. */
function groupByCountry(lang: PageLang) {
  const by = new Map<string, { country: string; cc: string; spots: typeof SURF_SPOTS }>();
  for (const s of SURF_SPOTS) {
    const g = by.get(s.countryCode) ?? { country: localizedCountry(s.countryCode, lang, countryName(s.countryCode)), cc: s.countryCode, spots: [] as typeof SURF_SPOTS };
    g.spots.push(s);
    by.set(s.countryCode, g);
  }
  return [...by.values()].sort((a, b) => b.spots.length - a.spots.length || a.country.localeCompare(b.country));
}

export function SurfSpotsHubView({ lang }: { lang: PageLang }) {
  const groups = groupByCountry(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const rtl = isRtlLang(lang);
  const { continents, countries } = surfRegionLinks(lang);

  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: p("surfspot.breadcrumb"), url: `${prefix}${HUB_PATH}` },
    ]),
    webPageLd({ path: `${prefix}${HUB_PATH}`, name: p("surfspot.hubH1") }),
    itemListLd(
      p("surfspot.hubH1"),
      SURF_SPOTS.map((s) => ({ name: s.name, url: `${prefix}${HUB_PATH}/${slugify(s.name)}` })),
      SITE_URL,
    ),
  ]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{p("surfspot.breadcrumb")}</span>
      </nav>

      <ViewHero view="surf" eyebrow={p("surfspot.breadcrumb")} title={p("surfspot.hubH1")} summary={p("surfspot.hubTagline")} dir={rtl ? "rtl" : "ltr"} />

      <section className="rounded-3xl glass p-5">
        <p className="max-w-3xl text-[13px] leading-relaxed text-ink-dim">{p("surfspot.hubIntro")}</p>
      </section>

      {/* Ad zone 1 — viewport-exclusive pair right after the intro, so phone and
          tablet/desktop get the ad in the SAME position (previously the desktop banner
          sat here at the top while the only mobile unit was stranded at the very bottom
          — different placement per viewport). */}
      <AdBanner />
      <AdMobileBanner />

      {/* ── Explore by region — continent + country sub-hubs (crawlable internal linking) ── */}
      {(continents.length > 0 || countries.length > 0) && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{p("surfspot.regionExplore")}</h2>
          {continents.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("summit.byContinent")}</p>
              <div className="flex flex-wrap gap-2">
                {continents.map((c) => (
                  <Link key={c.slug} href={`${prefix}${HUB_PATH}/continent/${c.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">
                    {c.label} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
          {countries.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("summit.byCountry")}</p>
              <div className="flex flex-wrap gap-2">
                {countries.map((c) => (
                  <Link key={c.slug} href={`${prefix}${HUB_PATH}/country/${c.slug}`} className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pe-3 ps-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.05] text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    {c.label} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {groups.map((g) => (
        <section key={g.cc} className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{g.country}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {g.spots.map((s) => (
              <Link key={s.name} href={`${prefix}${HUB_PATH}/${slugify(s.name)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                {s.name}
              </Link>
            ))}
          </div>
        </section>
      ))}

      {/* Ad zone 2 — tablet/desktop rectangle + a phone banner after the country groups,
          matching the beach / ski hubs so surf-spots is no longer under-monetised (it used
          to carry a single ad). */}
      <AdRectangle />
      <AdMobileBanner />

      {/* Ad zone 3 — desktop-only before-footer leaderboard (the 3rd unit on large screens,
          as on the sister hubs). */}
      <AdBanner visibilityClassName="hidden lg:block" />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("surf.source")}</p>
    </div>
  );
}
