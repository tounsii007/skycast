import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { continentBestTimeHub, bestTimeRegionMeta } from "@/lib/seo/besttime-region";
import { BestTimeRegionHub } from "@/components/seo/BestTimeRegionHub";
import { ogCityImage } from "@/lib/seo/og-url";

export const revalidate = 86400;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `besttime-region` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; continent: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) return { title: "Best time to visit — not found" };
  const data = await continentBestTimeHub(continent, lang);
  if (!data) return { title: "Best time to visit — region not found" };
  const { title, description } = bestTimeRegionMeta(data, lang);
  const path = `/best-time-to-visit/continent/${continent}`;
  const canonical = `${SITE_URL}/${lang}${path}`;
  // Region hubs previously shipped NO og:image at all — an `openGraph` block without
  // `images` suppresses the root file-convention card too, so a share of e.g.
  // /beach-weather/country/spain previewed as a bare text link.
  const images = ogCityImage(data.regionName, "", lang, title, { kind: "besttime" });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function LocalizedBestTimeContinentPage({ params }: Props) {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) notFound();
  const data = await continentBestTimeHub(continent, lang);
  if (!data) notFound();
  return <BestTimeRegionHub lang={lang} regionName={data.regionName} dests={data.dests} showCountry={data.showCountry} related={data.related} />;
}
