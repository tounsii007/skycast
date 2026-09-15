import Link from "next/link";
import { MapPin } from "lucide-react";
import { nearbyDestinations, curatedSlug } from "@/lib/seo/curated";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { localizedBeachName } from "@/lib/seo/beach-names-l10n";
import { localizedSkiName } from "@/lib/seo/ski-names-l10n";
import type { PageLang } from "@/lib/seo/i18n-seo";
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
        {near.map((d) => {
          const slug = curatedSlug(d.name);
          // The name the neighbour's OWN page carries: its slug table first, the city table as the
          // fallback — BeachView and SkiView resolve their H1 exactly so. localizedCity alone left
          // 2,302 of 2,405 beaches and 535 of 546 resorts Latin in these cards on /ar (Dahab, Naama
          // Bay and Ras Mohammed under Sharm el-Sheikh; Mavrovo and Popova Šapka under Dardhë).
          const city = localizedCity(d.name, lang, d.countryCode);
          const name = kind === "ski" ? localizedSkiName(slug, city, lang as PageLang) : localizedBeachName(slug, city, lang as PageLang);
          return (
            <Link
              key={`${d.name}-${d.lat}`}
              href={`${base}/${slug}`}
              className="group flex items-center gap-3 rounded-2xl bg-veil px-3 py-2.5 transition hover:-translate-y-0.5 hover:bg-veil hover:ring-1 hover:ring-white/15"
            >
              <Flag code={d.countryCode} className="text-lg" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{name}</span>
                <span className="block truncate text-[11px] text-ink-dim">{lang === "en" && d.blurb ? `${d.blurb} · ` : ""}{localizedCountry(d.countryCode, lang, countryName(d.countryCode) || d.country)}</span>
              </span>
              <MapPin className="size-3.5 shrink-0 text-ink-dim transition group-hover:text-ink" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
