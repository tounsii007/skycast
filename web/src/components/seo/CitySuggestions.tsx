import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { topCitiesOf, nearestCityToCoord, nearbyCities, looseCitySlug } from "@/lib/db/seo";
import { countryName } from "@/lib/seo/place-format";
import type { City } from "@/lib/world-cities";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { Flag } from "@/components/ui/Flag";

/**
 * "More cities to visit" for the loose city verticals (best-time-to-visit, …). Suggests the
 * country's MOST PROMINENT cities (curated/most-populous via topCitiesOf → real, high-SEO,
 * mostly-touristic destinations like Sousse/Kairouan/Hammamet), NOT the geographically
 * nearest hamlets (which have little search value). Falls back to nearby cities only when
 * no country is known. Links use each city's DISAMBIGUATED slug; the current place is
 * excluded by slug (robust against name localization). Server component.
 */
export async function CitySuggestions({ lat, lon, basePath, heading, lang = "en", countryCode, excludeSlug }: { lat: number; lon: number; basePath: string; heading: string; lang?: string; countryCode?: string; excludeSlug?: string }) {
  const cc = countryCode || (await nearestCityToCoord(lat, lon))?.countryCode;
  let pool: City[];
  if (cc) {
    pool = await topCitiesOf(cc, 16);
  } else {
    const a = await nearestCityToCoord(lat, lon);
    pool = a ? await nearbyCities(a, 16) : [];
  }
  const seen = new Set<string>();
  const withSlugs = await Promise.all(pool.map(async (c) => ({ c, slug: await looseCitySlug(c) })));
  const list = withSlugs
    .filter(({ slug }) => slug !== excludeSlug)
    .filter(({ slug }) => (seen.has(slug) ? false : (seen.add(slug), true)))
    .slice(0, 8);
  if (!list.length) return null;
  return (
    <section className="rounded-3xl glass p-5" aria-label={heading}>
      <h2 className="text-sm font-semibold text-ink">{heading}</h2>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {list.map(({ c, slug }) => (
          <Link
            key={slug}
            href={`${basePath}/${slug}`}
            className="group flex items-center gap-2.5 rounded-2xl bg-white/[0.03] px-3 py-2.5 transition hover:-translate-y-0.5 hover:bg-white/[0.06] hover:ring-1 hover:ring-white/15"
          >
            <Flag code={c.countryCode} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-ink">{localizedCity(c.name, lang)}</span>
              <span className="block truncate text-[11px] text-ink-dim">{localizedCountry(c.countryCode, lang, countryName(c.countryCode))}</span>
            </span>
            <ArrowRight className="size-3.5 shrink-0 text-ink-dim opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}
