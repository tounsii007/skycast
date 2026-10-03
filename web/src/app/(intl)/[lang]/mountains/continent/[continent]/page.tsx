import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { continentHub } from "@/lib/seo/mountains-region";
import { MountainRegionHub } from "@/components/seo/MountainRegionHub";
import { collectionLive } from "@/lib/seo/collection-live";
import { ogCityImage } from "@/lib/seo/og-url";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: this page reads only BUNDLED data, so a build-time render would be
// correct — but its parameter space is lang x `[continent]`, and prerendering that is
// not worth it when ISR fills each URL on first request and caches it from then on.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; continent: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) return { title: "Mountains — not found" };
  const data = continentHub(continent, lang);
  if (!data) return { title: "Mountains — region not found" };
  const title = ps(lang, "summit.regionMetaTitle", { region: data.regionName });
  const description = ps(lang, "summit.regionMetaDesc", { region: data.regionName, count: data.peaks.length });
  const path = `/mountains/continent/${continent}`;
  const canonical = `${SITE_URL}/${lang}${path}`;
  // Region hubs previously shipped NO og:image at all — an `openGraph` block without
  // `images` suppresses the root file-convention card too, so a share of e.g.
  // /beach-weather/country/spain previewed as a bare text link.
  const images = ogCityImage(data.regionName, "", lang, title, { kind: "summit" });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function LocalizedMountainsContinentPage({ params }: Props) {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) notFound();
  const data = continentHub(continent, lang);
  if (!data) notFound();
    const live = await collectionLive({
    entries: data.peaks.map((e) => ({ name: e.name, lat: e.lat, lon: e.lon, elevationM: e.summitM })),
    lang: lang, vertical: "mountain", region: data.regionName, seedKey: `mountain:continent:${continent}`,
  });
  return <MountainRegionHub lang={lang} regionName={data.regionName} peaks={data.peaks} showCountry={data.showCountry} related={data.related} live={live.chips} liveValues={live.values} liveLabel={live.chipLabel} prose={live.prose} />;
}
