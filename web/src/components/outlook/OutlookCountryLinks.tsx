import Link from "next/link";
import { COUNTRY_CODES } from "@/lib/country-geo";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { tstr } from "@/lib/i18n-server";
import { SUMMARY_ROW, SummaryChevron } from "@/components/ui/summary";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { Flag } from "@/components/ui/Flag";

/**
 * Country navigation for the outlook view. The PROMINENT display is a curated set of top countries
 * grouped by continent, each as a flag chip — far more scannable than the old flat A–Z wall of ~220
 * names. But that flat wall was ALSO the only crawlable path to every /weather-map-forecast/<cc>
 * page, so the full list is kept — just collapsed into a <details> below — so no country outlook is
 * orphaned (SEO). Continent headings reuse the localized `beach.continent.*` keys (34 languages);
 * the collapsed summary reuses `foot.allCountries`. `current` drops the page's own country.
 */
const TOP: Array<{ key: string; ccs: string[] }> = [
  { key: "europe", ccs: ["DE", "GB", "FR", "IT", "ES", "NL", "CH", "AT", "PL", "PT", "GR", "SE", "NO", "IE", "BE", "CZ", "DK"] },
  { key: "americas", ccs: ["US", "CA", "MX", "BR", "AR", "CO", "CL", "PE", "CR"] },
  { key: "asia", ccs: ["CN", "JP", "IN", "KR", "TH", "ID", "TR", "AE", "SA", "VN", "PH", "MY", "SG"] },
  { key: "africa", ccs: ["ZA", "EG", "MA", "TN", "NG", "KE", "GH", "DZ"] },
  { key: "oceania", ccs: ["AU", "NZ", "FJ"] },
];

export function OutlookCountryLinks({ lang = "en", current }: { lang?: string; current?: string }) {
  const prefix = lang === "en" ? "" : `/${lang}`;
  const cur = (current || "").toUpperCase();
  const hs = hubStrings(lang);
  const valid = new Set(COUNTRY_CODES);
  const href = (cc: string) => `${prefix}/weather-map-forecast/${cc.toLowerCase()}`;

  const groups = TOP.map((g) => ({
    label: hs(`beach.continent.${g.key}`),
    items: g.ccs.filter((cc) => valid.has(cc) && cc !== cur).map((cc) => ({ cc, name: localizedCountry(cc, lang, countryName(cc)) })),
  })).filter((g) => g.items.length > 0);

  const all = COUNTRY_CODES.filter((cc) => cc !== cur)
    .map((cc) => ({ cc, name: localizedCountry(cc, lang, countryName(cc)) }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));

  return (
    <section aria-labelledby="outlook-countries" className="mt-6 rounded-3xl glass p-5">
      <h2 id="outlook-countries" className="mb-4 text-sm font-semibold text-ink">{tstr(lang, "nav.countries")}</h2>

      <div className="space-y-4">
        {groups.map((g) => (
          <div key={g.label}>
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.05em] text-ink-dim">{g.label}</div>
            <div className="flex flex-wrap gap-2 suggest-row">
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
            </div>
          </div>
        ))}
      </div>

      {/* Full A–Z list kept crawlable (collapsed) so every country outlook keeps an internal link. */}
      {/* Das „→" hinter der Beschriftung war das einzige Zeichen dafuer, dass sich hier
          etwas oeffnet — ein Pfeil, der nach rechts zeigt, wo es nach unten geht. Jetzt
          dieselbe Zeile und dasselbe drehende Chevron wie ueberall. */}
      <details className="mt-5">
        <summary className={SUMMARY_ROW}>
          <span className="text-xs font-semibold text-ink-dim">{tstr(lang, "foot.allCountries")}</span>
          <SummaryChevron />
        </summary>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3.5 text-sm text-ink-soft">
          {all.map(({ cc, name }) => (
            <li key={cc}>
              {/* min-h-6: die 220 Laenderlinks massen 20 px Hoehe und stellten damit allein
                  die groesste Gruppe unter der 24x24-px-Grenze aus WCAG 2.2 (2.5.8) auf der
                  ganzen Seite (gemessen 31.08.2026). */}
              <Link href={href(cc)} className="inline-flex min-h-6 items-center gap-2 py-0.5 transition hover:text-ink">
                <Flag code={cc} className="size-4 shrink-0 overflow-hidden rounded-[3px]" />
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
