import Link from "next/link";
import { COUNTRY_CODES } from "@/lib/country-geo";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { tstr } from "@/lib/i18n-server";

/**
 * Crawlable index of every country outlook.
 *
 * The view's own country switcher is `CountryPicker` — a client combobox — so until now the
 * 221 /weather-map-forecast/<cc> pages existed, were indexable and self-canonical, and were
 * linked from precisely nowhere: not the home page, not the map, not the layer pages, not the
 * country hub, not even the outlook hub itself. Finished pages that a crawler had no path to.
 *
 * This is the path. Plain server-rendered <a> elements, sorted by the LOCALIZED country name so
 * the order matches what the reader sees, rendered on the hub and on every country page — which
 * also cross-links the 221 pages to each other. `current` drops the page's own country so a page
 * never links to itself.
 *
 * Heading reuses `foot.allCountries` ("All countries"), which already exists in all 35 languages;
 * a new key would have meant 35 translations for two words.
 */
export function OutlookCountryLinks({ lang = "en", current }: { lang?: string; current?: string }) {
  const prefix = lang === "en" ? "" : `/${lang}`;
  const cur = (current || "").toUpperCase();
  const items = COUNTRY_CODES.filter((cc) => cc !== cur)
    .map((cc) => ({ cc, name: localizedCountry(cc, lang, countryName(cc)) }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));

  return (
    <nav aria-labelledby="outlook-countries" className="mt-6 rounded-3xl glass p-4">
      <h2 id="outlook-countries" className="mb-2 text-sm font-semibold text-ink">
        {tstr(lang, "foot.allCountries")}
      </h2>
      <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-ink-soft">
        {items.map(({ cc, name }) => (
          <li key={cc}>
            <Link href={`${prefix}/weather-map-forecast/${cc.toLowerCase()}`} className="hover:text-ink">
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
