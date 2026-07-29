import type { Metadata } from "next";
import Link from "next/link";
import { ViewHero } from "@/components/seo/ViewHero";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SURF_SPOTS } from "@/lib/seo/surf-spots";
import { slugify } from "@/lib/slug";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { webPageLd, itemListLd, trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";

const HUB_PATH = "/surf-spots";
export const revalidate = 86400;

const LANG: PageLang = "en";

export function generateMetadata(): Metadata {
  const title = ps(LANG, "surfspot.hubMetaTitle");
  const description = ps(LANG, "surfspot.hubMetaDesc");
  const url = `${SITE_URL}${HUB_PATH}`;
  const images = [
    { url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("Surf")}&title=${encodeURIComponent(ps(LANG, "surfspot.hubH1"))}`, width: 1200, height: 630, alt: title },
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website", locale: OG_LOCALE[LANG], images },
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

export default function SurfSpotsHubPage() {
  const groups = groupByCountry(LANG);
  const p = (k: string, vars?: Record<string, string | number>) => ps(LANG, k, vars);

  const ld = jsonLdScript([
    trailLd([
      { name: ps(LANG, "common.weatherForecast"), url: "/" },
      { name: p("surfspot.breadcrumb"), url: HUB_PATH },
    ]),
    webPageLd({ path: HUB_PATH, name: p("surfspot.hubH1") }),
    itemListLd(
      p("surfspot.hubH1"),
      SURF_SPOTS.map((s) => ({ name: s.name, url: `${HUB_PATH}/${slugify(s.name)}` })),
      SITE_URL,
    ),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">{ps(LANG, "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{p("surfspot.breadcrumb")}</span>
      </nav>

      <ViewHero view="surf" eyebrow={p("surfspot.breadcrumb")} title={p("surfspot.hubH1")} summary={p("surfspot.hubTagline")} />

      <section className="rounded-3xl glass p-5">
        <p className="max-w-3xl text-[13px] leading-relaxed text-ink-dim">{p("surfspot.hubIntro")}</p>
      </section>

      <AdBanner />

      {groups.map((g) => (
        <section key={g.cc} className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{g.country}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {g.spots.map((s) => (
              <Link key={s.name} href={`${HUB_PATH}/${slugify(s.name)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                {s.name}
              </Link>
            ))}
          </div>
        </section>
      ))}

      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("surf.source")}</p>
    </div>
  );
}
