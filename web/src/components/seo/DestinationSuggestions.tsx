import Link from "next/link";
import { MapPin } from "lucide-react";
import { nearbyDestinations, curatedSlug } from "@/lib/seo/curated";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { Flag } from "@/components/ui/Flag";

/**
 * "More <beaches|resorts> nearby" — the curated destinations closest to this one, so a
 * beach/ski page is never a crawl dead-end and readers can hop to a neighbour. Each card
 * shows the COUNTRY (and, where present, distinguishes same-named spots) so the link is
 * unambiguous. Server component. `lang` localizes the place + country names; the English
 * `blurb` is shown only on the EN pages (it isn't translated).
 */
export function DestinationSuggestions({ kind, lat, lon, excludeName, heading, prefix = "", lang = "en" }: { kind: "beach" | "ski"; lat: number; lon: number; excludeName: string; heading: string; prefix?: string; lang?: string }) {
  const near = nearbyDestinations(kind, lat, lon, 6, excludeName);
  if (!near.length) return null;
  const base = `${prefix}${kind === "ski" ? "/ski-weather" : "/beach-weather"}`;
  return (
    <section className="rounded-3xl glass p-5" aria-label={heading}>
      <h2 className="text-sm font-semibold text-ink">{heading}</h2>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {near.map((d) => (
          <Link
            key={`${d.name}-${d.lat}`}
            href={`${base}/${curatedSlug(d.name)}`}
            className="group flex items-center gap-3 rounded-2xl bg-white/[0.03] px-3 py-2.5 transition hover:-translate-y-0.5 hover:bg-white/[0.06] hover:ring-1 hover:ring-white/15"
          >
            <Flag code={d.countryCode} className="text-lg" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-ink">{localizedCity(d.name, lang)}</span>
              <span className="block truncate text-[11px] text-ink-dim">{lang === "en" && d.blurb ? `${d.blurb} · ` : ""}{localizedCountry(d.countryCode, lang, countryName(d.countryCode) || d.country)}</span>
            </span>
            <MapPin className="size-3.5 shrink-0 text-ink-dim transition group-hover:text-ink" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}
