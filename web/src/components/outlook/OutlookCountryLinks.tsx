import Link from "next/link";
import { COUNTRY_CODES } from "@/lib/country-geo";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { tstr } from "@/lib/i18n-server";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { Flag } from "@/components/ui/Flag";
import { SUGGEST_CC } from "@/lib/seo/suggest-scope";
import { ExploreMore, ExploreGroup } from "@/components/seo/ExploreMore";

/**
 * Country navigation for the outlook view: a curated set of top countries grouped by continent,
 * each as a flag chip. The collapsed A–Z list of all ~220 countries was removed on request
 * (11.09.2026); the remaining country outlooks are discovered through the sitemap
 * (sitemap-source.ts lists every /weather-map-forecast/<cc>). Continent headings reuse the
 * localized `beach.continent.*` keys (34 languages). `current` drops the page's own country.
 */
const TOP: Array<{ key: string; ccs: string[] }> = [
  { key: "europe", ccs: ["DE", "GB", "FR", "IT", "ES", "NL", "CH", "AT", "PL", "PT", "GR", "SE", "NO", "IE", "BE", "CZ", "DK"] },
  { key: "americas", ccs: ["US", "CA", "MX", "BR", "AR", "CO", "CL", "PE", "CR"] },
  { key: "asia", ccs: ["CN", "JP", "IN", "KR", "TH", "ID", "TR", "AE", "SA", "VN", "PH", "MY", "SG"] },
  { key: "africa", ccs: ["ZA", "EG", "MA", "TN", "NG", "KE", "GH", "DZ"] },
  { key: "oceania", ccs: ["AU", "NZ", "FJ"] },
];

/**
 * Der Betreiberzuschnitt (26.09.2026, lib/seo/suggest-scope.ts) gilt auch hier: gezeigt werden
 * nur Laender aus Westeuropa, Grossbritannien, USA, Kanada und Japan — ausdruecklich keine
 * chinesischen Vorschlaege. Aus den fuenf Erdteilgruppen bleiben damit drei uebrig (Europa elf,
 * Amerika zwei, Asien eins); leere Gruppen fallen unten ohnehin weg.
 *
 * Die LISTE oben bleibt vollstaendig stehen und wird nicht zusammengestrichen: sie ist die
 * Herkunft, der Zuschnitt ist die Auswahl. Wer ihn einmal weitet, bekommt die alten Laender
 * unveraendert zurueck, statt sie aus der Erinnerung neu tippen zu muessen.
 *
 * PREIS: /weather-map-forecast/<cc> ist fuer die uebrigen Laender jetzt nur noch ueber die
 * Sitemap erreichbar (sitemap-source.ts listet jedes) — dasselbe, was fuer die ~170 Laender
 * ausserhalb der TOP-Liste seit dem 11.09.2026 schon galt, nur fuer mehr Laender.
 */

export function OutlookCountryLinks({ lang = "en", current }: { lang?: string; current?: string }) {
  const prefix = lang === "en" ? "" : `/${lang}`;
  const cur = (current || "").toUpperCase();
  const hs = hubStrings(lang);
  const valid = new Set(COUNTRY_CODES);
  const href = (cc: string) => `${prefix}/weather-map-forecast/${cc.toLowerCase()}`;

  const groups = TOP.map((g) => ({
    label: hs(`beach.continent.${g.key}`),
    items: g.ccs
      .filter((cc) => valid.has(cc) && cc !== cur && SUGGEST_CC.has(cc))
      .map((cc) => ({ cc, name: localizedCountry(cc, lang, countryName(cc)) })),
  })).filter((g) => g.items.length > 0);

  // Dieselbe Karte wie am Fuss der Nebenansichten: EINE Ueberschrift, darunter benannte Zeilen
  // mit Trennstrichen. Die Erdteile standen hier als 10-px-Versalien-Eyebrow - die Hausregel der
  // Durchsicht vom 22.09.2026 sagt: keine Versalien-Eyebrows, und ein Zeilentitel ist eine h3,
  // kein fett gefaerbtes div (die Gliederung der Seite fuehrte ihn vorher gar nicht).
  return (
    <div className="mt-6">
      <ExploreMore heading={tstr(lang, "nav.countries")}>
        {groups.map((g) => (
          <ExploreGroup key={g.label} label={g.label}>
            {g.items.map(({ cc, name }) => (
              <Link
                key={cc}
                href={href(cc)}
                className="inset-surface flex items-center gap-2 rounded-full py-1.5 pe-3.5 ps-2 text-sm text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30"
              >
                <Flag code={cc} className="size-5 shrink-0 overflow-hidden rounded-full" />
                {name}
              </Link>
            ))}
          </ExploreGroup>
        ))}
      </ExploreMore>
    </div>
  );
}
