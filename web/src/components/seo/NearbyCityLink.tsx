// Onward edge from a leaf vertical page (event / ski / beach / best-time) into the
// city-weather tree, so those families aren't crawl dead-ends that only link the
// generic footer. Server component — imports locations (heavy place dataset), which is
// fine for these on-demand SSG/ISR pages but must NEVER be pulled into a client/global
// component. Mirrors the airport page's onward city+country edge.
import Link from "next/link";
import { nearestCityToCoord, cityPath, countrySlug, countryName } from "@/lib/seo/locations";

export function NearbyCityLink({ lat, lon, countryCode }: { lat: number; lon: number; countryCode?: string }) {
  const near = nearestCityToCoord(lat, lon);
  if (!near) return null;
  return (
    <section className="rounded-3xl glass p-5" aria-label="Nearby city weather">
      <h2 className="text-sm font-semibold text-ink">Nearby weather</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={cityPath(near)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
          {near.name} weather
        </Link>
        {countryCode && (
          <Link href={`/country/${countrySlug(countryCode)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
            All {countryName(countryCode)} cities
          </Link>
        )}
      </div>
    </section>
  );
}
