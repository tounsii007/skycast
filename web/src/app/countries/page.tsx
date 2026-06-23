// All-countries index — flattens the ~200-country long tail into one hub so every
// country page is two clicks from the root (root → /countries → /country/<x> → city).
// Server shell (SSR English for SEO + the full country-link crawl bridge) + the client
// CountriesExplorer (localized names, flags, live min/max temps, search + continent filter).
import type { Metadata } from "next";
import { allCountriesDetailed } from "@/lib/seo/locations";
import { SITE_URL } from "@/lib/site";
import { jsonLdScript, trailLd } from "@/lib/seo/jsonld";
import { CountriesExplorer } from "@/components/seo/CountriesExplorer";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Weather by Country — Every Country Worldwide",
  description:
    "Browse the live weather and 16-day forecast by country — every country worldwide, with its major cities, regions and airports.",
  alternates: { canonical: `${SITE_URL}/countries` },
  openGraph: {
    title: "Weather by Country — Every Country Worldwide",
    description: "Live weather and forecasts for every country worldwide.",
    url: `${SITE_URL}/countries`,
    siteName: "SkyCast",
    type: "website",
  },
};

export default function CountriesPage() {
  const countries = allCountriesDetailed();
  const ld = jsonLdScript([trailLd([{ name: "Home", url: "" }, { name: "Countries", url: "/countries" }])]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <CountriesExplorer countries={countries} />
    </>
  );
}
