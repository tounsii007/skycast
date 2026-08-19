import type { Metadata } from "next";
import Link from "next/link";
import { citiesHubMetadata, citiesHubLd, buildCitiesGroups, buildPopularCities } from "@/lib/seo/cities-hub";
import { CitiesDirectory } from "@/components/seo/CitiesDirectory";

export const revalidate = 86400;

// English (x-default) directory. The localized copy lives at /<lang>/weather-cities (app/(intl)/[lang]);
// metadata + JSON-LD come from the shared cities-hub module so both routes stay in step.
export function generateMetadata(): Metadata {
  return citiesHubMetadata("en");
}

export default async function CitiesDirectoryPage() {
  const [groups, popular] = await Promise.all([buildCitiesGroups(), buildPopularCities()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: citiesHubLd("en", groups) }} />
      <CitiesDirectory groups={groups} popular={popular} />
      {/* Role-clarifying cross-link → distinguishes this city-first directory from the
          country-first /countries hub (reduces internal browse-intent cannibalisation). */}
      <p className="mt-5 text-sm text-ink-soft">
        Prefer to start from a whole country? Browse{" "}
        <Link href="/weather-countries" className="font-medium text-brand hover:underline">weather by country</Link>.
      </p>
    </>
  );
}
