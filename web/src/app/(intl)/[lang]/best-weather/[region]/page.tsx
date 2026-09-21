import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { countryCodeForSlug } from "@/lib/db/seo";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { BestWeather } from "@/components/seo/BestWeather";

export const revalidate = 3600;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `BestWeather` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; region: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, region } = await params;
  if (!isSeoLang(lang)) return { title: "Best weather — not found" };
  const cc = await countryCodeForSlug(region);
  if (!cc) return { title: "Best weather — region not found" };
  // Derselbe Laendername wie im H1 (BestWeather): lokalisiert. Hier stand `countryName(cc)`, der
  // ENGLISCHE Name — live am 21.09.2026: <title> "Bestes Wetter in Germany gerade jetzt" ueber dem
  // H1 "Bestes Wetter in Deutschland gerade jetzt", in allen 33 Sprachen, auch in Beschreibung
  // und OG-Karte.
  const country = localizedCountry(cc, lang, countryName(cc));
  const path = `/best-weather/${countrySlug(cc)}`;
  const canonical = `${SITE_URL}/${lang}${path}`;
  const title = ps(lang, "best.metaTitle", { country });
  const description = ps(lang, "best.metaDesc", { country });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(country, "", lang, title, { kind: "best", cc: cc }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(country, "", lang, title, { kind: "best", cc: cc }) },
  };
}

export default async function LocalizedBestWeatherPage({ params }: Props) {
  const { lang, region } = await params;
  if (!isSeoLang(lang)) notFound();
  const cc = await countryCodeForSlug(region);
  if (!cc) notFound();
  return <BestWeather countryCode={cc} lang={lang} />;
}
