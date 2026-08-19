import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { tstr } from "@/lib/i18n-server";
import { citiesHubMetadata, citiesHubLd, buildCitiesGroups, buildPopularCities } from "@/lib/seo/cities-hub";
import { CitiesDirectory } from "@/components/seo/CitiesDirectory";

export const revalidate = 86400;

// Localized twin of /weather-cities. The dir.* hub strings ship in all 33 languages, so a
// translated language gets a native <title>, a self-canonical and a reciprocal hreflang cluster
// (see citiesHubMetadata); an unknown one falls back to the English copy with an EN canonical.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return citiesHubMetadata(lang);
}

export default async function LocalizedCitiesDirectoryPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated hub chrome → EN copy (the canonical already points to EN); city NAMES localize
  // via localizedCity regardless.
  const seed = hasHubLocale(lang) ? lang : "en";
  const [groups, popular] = await Promise.all([buildCitiesGroups(), buildPopularCities()]);
  const prefix = seed !== "en" ? `/${seed}` : "";
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: citiesHubLd(seed, groups) }} />
      <CitiesDirectory groups={groups} popular={popular} lang={seed} />
      <p className="mt-5 text-sm text-ink-soft">
        <Link href={`${prefix}/weather-countries`} className="font-medium text-brand hover:underline">{tstr(seed, "ctry.title")}</Link>
      </p>
    </>
  );
}
