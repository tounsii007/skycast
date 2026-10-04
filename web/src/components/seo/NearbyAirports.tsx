// SERVER-ONLY (imports the airport dataset through lib/seo/airports; never client-bundle).
//
// The city half of the city⇄airport edge. The airport page has linked its nearest city since it
// shipped; the city page linked no airport at all, so nobody standing on their own city's page
// could learn that a page with runways, METAR, flight category and a wind rose exists for the
// airport they fly from. Mirrors <NearbyCityLink>, which does the same job in the other
// direction for the beach / ski / best-time / event verticals.
//
// Ranking, radius and which kinds qualify are decided (and justified, with the measurements)
// in lib/seo/airports → cityAirports. This component only renders what it returns.
import Link from "next/link";
import { cityAirports, cityAirportLimit, airportPath, isIndexableAirport } from "@/lib/seo/airports";
import { airportLabel } from "@/lib/seo/airport-label";
import { seoDict, BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { fmtNum } from "@/lib/units";
import { ExploreGroup } from "@/components/seo/ExploreMore";

export function NearbyAirports({ lat, lon, pop, lang, prefix = "", asGroup = false }: { lat: number; lon: number; pop?: number; lang: PageLang; prefix?: string;
  /** Rendert die Reihe als Zeile INNERHALB der ExploreMore-Karte statt als eigene Karte. */
  asGroup?: boolean }) {
  // A metropolis lists more, because it HAS more — see cityAirportLimit.
  // Only airports whose own page is indexable (isIndexableAirport): every chip here is a crawl path
  // from a city page in 34 languages, and the small fields' pages answer noindex since 16.09.2026.
  const list = cityAirports(lat, lon, { limit: cityAirportLimit(pop) + 6 })
    .filter(({ airport }) => isIndexableAirport(airport))
    .slice(0, cityAirportLimit(pop));
  if (!list.length) return null;
  const heading = seoDict(lang).nearbyAirports;
  const bcp = BCP47[lang];
  const body = (
      <div className="mt-3 flex flex-wrap gap-2 suggest-row">
        {list.map(({ airport, distanceKm }) => (
          <Link key={airport.iata} href={`${prefix}${airportPath(airport)}`} className="chip-icon">
            {airportLabel(airport, lang)} ({airport.iata})
            {/* The distance is what makes "nearby" honest at a 120 km radius — Frankfurt-Hahn is
                120 km from Frankfurt and still calls itself Frankfurt. `tnum` so the numbers in a
                row of chips line up, and the same km unit every other view on the site renders. */}
            <span className="tnum text-ink-dim">{fmtNum(Math.round(distanceKm), bcp, { maximumFractionDigits: 0 })} km</span>
          </Link>
        ))}
      </div>
  );
  if (asGroup) return <ExploreGroup label={heading} raw>{body}</ExploreGroup>;
  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="nearby-airports-heading">
      <h2 id="nearby-airports-heading" className="text-sm font-semibold text-ink">{heading}</h2>
      {body}
    </section>
  );
}
