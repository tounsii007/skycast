import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { tstr } from "@/lib/i18n-server";
import { citiesHubMetadata, citiesHubLd, buildCitiesGroups, buildPopularCities } from "@/lib/seo/cities-hub";
import { CitiesDirectory } from "@/components/seo/CitiesDirectory";
import { ViewHubLive } from "@/components/seo/ViewHubLive";

// 30 Minuten statt eines Tages: die Seite traegt seit v1.28.10 aktuelle Messwerte, und ein
// ISR-Fenster von 24 Stunden haette gestern Abend neben heutige Ortsnamen gestellt.
export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `cities-hub` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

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
  const cityTotal = groups.reduce((s, g) => s + (g.count || 0), 0) || null;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: citiesHubLd(seed, groups) }} />
      {/* Ein Verzeichnis mit 1,15 Mio. Namen und keiner einzigen Zahl.
          Am 19.09.2026 live nachgemessen trug /de/weather-cities 211 Woerter Fliesstext und
          NULL Messwerte. Zwoelf Staedte mit ihrem aktuellen Wert, darueber ein Satz aus eben
          diesen Zahlen — die Auskunft, die nur eine Uebersicht geben kann und keine der
          verzeichneten Stadtseiten. */}
      {/* Die Zahl ist die des VERZEICHNISSES, nicht die der zwoelf Chips: die Gruppen tragen je
          Land den Bestand des Ortsspeichers. Steht der Speicher nicht, sind alle Zaehler 0 — dann
          lieber gar kein Zaehlsatz als „0 Städte auf dieser Seite". */}
      <CitiesDirectory groups={groups} popular={popular} lang={seed} live={<ViewHubLive view="cities" lang={seed} total={cityTotal} />} />
      <p className="mt-5 text-sm text-ink-soft">
        <Link href={`${prefix}/weather-countries`} className="inline-flex min-h-6 items-center font-medium text-brand hover:underline">{tstr(seed, "ctry.title")}</Link>
      </p>
    </>
  );
}
