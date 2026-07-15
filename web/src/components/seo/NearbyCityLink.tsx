// Onward edge from a leaf vertical page (event / ski / beach / best-time) into the
// city-weather tree, so those families aren't crawl dead-ends that only link the
// generic footer. Async server component — nearest-place resolution now runs through the
// Java-primary lib/db/seo (no in-memory dataset). Mirrors the airport page's onward
// city+country edge. Localized via `lang` (default "en"); `prefix` keeps links in-language.
import Link from "next/link";
import { cityPath, countrySlug, countryName } from "@/lib/seo/place-format";
import { nearestCityToCoord } from "@/lib/db/seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { nearbyStrings } from "@/lib/seo/nearby-i18n";

export async function NearbyCityLink({ lat, lon, countryCode, lang = "en", prefix = "" }: { lat: number; lon: number; countryCode?: string; lang?: string; prefix?: string }) {
  const near = await nearestCityToCoord(lat, lon);
  if (!near) return null;
  const t = nearbyStrings(lang);
  return (
    <section className="rounded-3xl glass p-5" aria-label={t("aria")}>
      <h2 className="text-sm font-semibold text-ink">{t("heading")}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={`${prefix}${cityPath(near)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
          {t("cityWeather", { city: localizedCity(near.name, lang) })}
        </Link>
        {countryCode && (
          <Link href={`${prefix}/country/${countrySlug(countryCode)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
            {t("allCities", { country: localizedCountry(countryCode, lang, countryName(countryCode)) })}
          </Link>
        )}
      </div>
    </section>
  );
}
