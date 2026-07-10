import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { nearestCityToCoord, nearbyCities, looseCitySlug, countryName } from "@/lib/seo/locations";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { Flag } from "@/components/ui/Flag";

/**
 * "More cities nearby" for the loose city verticals (best-time-to-visit, …). Lists the
 * closest towns and links each with its DISAMBIGUATED slug (so a same-named city elsewhere
 * gets its own URL) while showing the country in the label so the reader always knows
 * which "Cambridge" or "Springfield" they're clicking. Server component.
 */
export function CitySuggestions({ lat, lon, basePath, heading, excludeName, lang = "en" }: { lat: number; lon: number; basePath: string; heading: string; excludeName?: string; lang?: string }) {
  const anchor = nearestCityToCoord(lat, lon);
  if (!anchor) return null;
  const seen = new Set<string>();
  const list = nearbyCities(anchor, 12)
    .filter((c) => c.name !== excludeName)
    .filter((c) => {
      const k = `${c.name}|${c.countryCode}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 8);
  if (!list.length) return null;
  return (
    <section className="rounded-3xl glass p-5" aria-label={heading}>
      <h2 className="text-sm font-semibold text-ink">{heading}</h2>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((c) => (
          <Link
            key={`${c.name}-${c.lat}-${c.lon}`}
            href={`${basePath}/${looseCitySlug(c)}`}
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
