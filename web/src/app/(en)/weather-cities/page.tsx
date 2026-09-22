import type { Metadata } from "next";
import Link from "next/link";
import { citiesHubMetadata, citiesHubLd, buildCitiesGroups, buildPopularCities } from "@/lib/seo/cities-hub";
import { CitiesDirectory } from "@/components/seo/CitiesDirectory";
import { ViewHubLive } from "@/components/seo/ViewHubLive";

// 30 Minuten statt eines Tages: die Seite traegt seit v1.28.10 aktuelle Messwerte, und ein
// ISR-Fenster von 24 Stunden haette gestern Abend neben heutige Ortsnamen gestellt.
export const revalidate = 1800;

// English (x-default) directory. The localized copy lives at /<lang>/weather-cities (app/(intl)/[lang]);
// metadata + JSON-LD come from the shared cities-hub module so both routes stay in step.
export function generateMetadata(): Metadata {
  return citiesHubMetadata("en");
}

export default async function CitiesDirectoryPage() {
  const [groups, popular] = await Promise.all([buildCitiesGroups(), buildPopularCities()]);
  const cityTotal = groups.reduce((s, g) => s + (g.count || 0), 0) || null;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: citiesHubLd("en", groups) }} />
      {/* Ein Verzeichnis mit 1,15 Mio. Namen und keiner einzigen Zahl.
          Am 19.09.2026 live nachgemessen trug /de/weather-cities 211 Woerter Fliesstext und
          NULL Messwerte. Zwoelf Staedte mit ihrem aktuellen Wert, darueber ein Satz aus eben
          diesen Zahlen — die Auskunft, die nur eine Uebersicht geben kann und keine der
          verzeichneten Stadtseiten. */}
      {/* Die Zahl ist die des VERZEICHNISSES, nicht die der zwoelf Chips: die Gruppen tragen je
          Land den Bestand des Ortsspeichers. Steht der Speicher nicht, sind alle Zaehler 0 — dann
          lieber gar kein Zaehlsatz als „0 Städte auf dieser Seite". */}
      <CitiesDirectory groups={groups} popular={popular} live={<ViewHubLive view="cities" lang="en" total={cityTotal} />} />
      {/* Role-clarifying cross-link → distinguishes this city-first directory from the
          country-first /countries hub (reduces internal browse-intent cannibalisation). */}
      <p className="mt-5 text-sm text-ink-soft">
        Prefer to start from a whole country? Browse{" "}
        <Link href="/weather-countries" className="font-medium text-brand hover:underline">weather by country</Link>.
      </p>
    </>
  );
}
