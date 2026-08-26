// SSR crawlable "nearby cities, same view" strip for the high-volume per-city SEO leaves
// (climate, weather-history, outdoor-weather, …). Those pages otherwise dead-ended into only a
// couple of same-city chips; this adds the missing SIDEWAYS internal links between sibling
// programmatic pages in the SAME cluster — the link shape search engines weight most for topic
// coverage and crawl depth. Server component (pulls the server-only place dataset), so it renders
// straight into the SSR HTML at zero client cost. Copy comes from the 34-language nearby table.
import Link from "next/link";
import { nearbyCities } from "@/lib/db/seo";
import { citySecondaryIndexable, SECONDARY_CITY_MIN_POP } from "@/lib/seo/robots";
import { localizedCity } from "@/lib/place-i18n";
import { Flag } from "@/components/ui/Flag";
import { nearbyStrings } from "@/lib/seo/nearby-i18n";
import type { City } from "@/lib/world-cities";
import type { PageLang } from "@/lib/seo/i18n-seo";

/**
 * `hrefFor` builds each neighbour's URL in the SAME view as the host page — the caller owns it
 * because the views don't share one URL shape (climate is a single `/climate/<citySlug>` segment;
 * weather-history / outdoor-weather are `/weather/<cc>/<slug>` catch-alls rewritten per segment).
 * The caller is responsible for the locale prefix so a language cluster never leaks to the English
 * twin. Neighbours come straight from the place DB, so every target is a valid page. Renders
 * nothing when fewer than three neighbours resolve (keeps sparse regions from shipping a stub).
 */
export async function NearbyInView({
  city,
  lang,
  hrefFor,
  count = 8,
  indexable = citySecondaryIndexable,
}: {
  city: City;
  lang: PageLang;
  hrefFor: (c: City) => string;
  count?: number;
  /** Keep only neighbours whose target page in this view is INDEXABLE — every consumer of this
   *  strip (climate · weather-history · outdoor-weather) is a 50k `cityDataRobots` vertical, so the
   *  default mirrors that gate. A neighbour below the gate renders noindex, so linking it would just
   *  fan Googlebot into the noindex tail. Fetch a wider radius first so the filter rarely starves
   *  the strip below its 3-link floor. Callers on a 300k micro-niche view pass cityMicroNicheIndexable. */
  indexable?: (c: City) => boolean;
}) {
  // Ask the store for the nearest LINKABLE places, not the nearest rows. Distance alone returns a
  // big city's own quarters — the 100 places closest to Florence are Centro Storico, Oltrarno,
  // San Frediano and friends, every one stored with population 0. `indexable` below then discarded
  // all of them, the strip fell under its three-link floor and rendered NOTHING, on every city and
  // in every view that uses it — while Prato (195k) and Pistoia (90k) sat 20 km away, fully
  // indexable, and never made it into the first hundred rows. Pushing the floor into the query is
  // what makes the strip exist at all; `indexable` stays as the exact per-view gate on top.
  const near = (await nearbyCities(city, count * 4 + 6, SECONDARY_CITY_MIN_POP))
    .filter((c) => c.name.toLowerCase() !== city.name.toLowerCase())
    .filter(indexable)
    .slice(0, count);
  if (near.length < 3) return null;
  const t = nearbyStrings(lang);
  return (
    <section aria-label={t("aria")} className="rounded-3xl glass p-5">
      <h2 className="text-sm font-semibold text-ink">{t("heading")}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {near.map((c, i) => (
          <Link
            key={`${hrefFor(c)}-${i}`}
            href={hrefFor(c)}
            className="inline-flex items-center gap-1.5 inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink"
          >
            <Flag code={c.countryCode} className="-ms-0.5" />
            {localizedCity(c.name, lang)}
          </Link>
        ))}
      </div>
    </section>
  );
}
