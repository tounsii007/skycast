// A crawlable list of OTHER cities' air-quality / pollen pages, each a real <Link> button
// with a live score badge (US AQI, or peak pollen grains coloured by risk). Server-rendered,
// so the whole list sits in the SSR HTML — an internal-link mesh across the air-quality /
// pollen page family (strong SEO) that also lets a reader jump straight to another city.
// Shared by the AirQuality + Pollen pages via the `kind` prop.
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { viewPath } from "@/lib/seo/view-path";
import { aqiBand, fmtNum } from "@/lib/units";
import { pollenRank, RANK_COLOR } from "@/lib/seo/pollen-rank";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { ps } from "@/lib/seo/i18n-seo-pages";
import type { AirBrief } from "@/lib/forecast-server";
import { ExploreGroup } from "./ExploreMore";

export interface AirCityItem {
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
  brief: AirBrief | null;
  /** The store's canonical slug + shadow fields of the RESOLVED place — the caller feeds this
   *  list from topCitiesOf(), i.e. real DB rows, so the URL below can name the same page the
   *  sitemap lists instead of re-slugifying the display name. Optional only because a caller may
   *  hand over a coordinate-only place; such a row simply gets no link. */
  slug?: string;
  shadowed?: boolean;
  region?: string;
}

export function AirCityList({
  kind,
  heading,
  items,
  lang,
  prefix,
  asGroup = false,
}: {
  kind: "air-quality" | "pollen";
  heading: string;
  items: AirCityItem[];
  lang: PageLang;
  /** "" on the EN route, "/de" etc. on a localized route. */
  prefix: string;
  /** Rendert die Liste als Zeile INNERHALB der ExploreMore-Karte statt als eigene Karte. */
  asGroup?: boolean;
}) {
  const bcp = BCP47[lang];
  const rows = items
    .map((c) => {
      // The neighbour's URL comes from ITS OWN place record, through the one shared rule
      // (lib/seo/view-path) — the store slug first, the slugified name only as a fallback. This
      // used to be cityWeatherPath(name, cc) = slugify(name) unconditionally, which is a DIFFERENT
      // page for every curated-exonym city. Measured live 30.08.2026: /air-quality/germany/berlin
      // offered /air-quality/germany/munchen and /air-quality/germany/nurnberg, and both of those
      // answer 200 while canonicalising to /air-quality/germany/munich and …/nuremberg — twelve
      // chips per page, on every air-quality and pollen page in 34 languages.
      const path = viewPath(kind, c);
      if (!path) return null; // no publishable URL → skip (never emit a broken href)
      return { ...c, href: `${prefix}${path}`, label: localizedCity(c.name, lang, c.countryCode) };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);
  if (!rows.length) return null;

  const body = (
      <div className="flex flex-wrap gap-2 suggest-row">
        {rows.map((c) => {
          let badge = null;
          if (kind === "air-quality" && c.brief?.usAqi != null) {
            badge = (
              <span className="tnum font-semibold" style={{ color: aqiBand(c.brief.usAqi, lang).color }}>
                {fmtNum(Math.round(c.brief.usAqi), bcp)}
              </span>
            );
          } else if (kind === "pollen" && c.brief?.pollen != null) {
            // Das BANDWORT, nicht nur die Zahl.
            //
            // Befund 11.10.2026 am ausgelieferten HTML von /pollen: 21 der 22 Staedtechips
            // trugen „0" (nur Paris „1"). Die Zahl ist richtig — Oktober liegt ausserhalb
            // jeder Pollensaison —, aber eine nackte Null ist keine Aussage: der Leser
            // erfaehrt nicht, ob gerade nichts fliegt oder ob nichts gemessen wurde. Die
            // Ueberschrift der Seite verspricht „today's pollen count", und was ankam, war
            // ein Wall aus Nullen. Genau das ist der Eindruck, den der AdSense-Pruefcrawl
            // am 01.10.2026 mitgenommen hat.
            //
            // Die Baender stehen seit langem in der Prosa weiter unten — der Zahlenwall
            // benutzte sie nur nicht. `ps(lang,"pollen.risk.<rang>")` beschriftet dieselben
            // Raenge schon auf den Ortsseiten (Pollen.tsx), kostet also keine Uebersetzung.
            //
            // Rang 0 heisst genau 0 Koerner (pollenRank: `grains <= 0`). Dort ersetzt das
            // Wort die Zahl, statt sie zu verdoppeln: „Keine" sagt alles, was „0 Keine"
            // sagen wuerde. Ab Rang 1 traegt die Zahl eine eigene Information und bleibt
            // vor dem Wort stehen.
            const rank = pollenRank(c.brief.pollen);
            const color = RANK_COLOR[rank];
            const band = ps(lang, `pollen.risk.${rank}`);
            badge = (
              <span className="inline-flex items-center gap-1">
                <span className="size-1.5 rounded-full" style={{ background: color }} aria-hidden="true" />
                {rank > 0 && (
                  <span className="tnum font-semibold" style={{ color }}>{fmtNum(Math.round(c.brief.pollen), bcp)}</span>
                )}
                <span className="text-[11px] font-medium" style={{ color }}>{band}</span>
              </span>
            );
          }
          return (
            <Link
              key={`${c.name}-${c.lat}-${c.lon}`}
              href={c.href}
              className="chip-icon"
            >
              {/* label: on a chip that shows only a city name, the flag is the ONLY thing carrying the
                    country — a sighted reader gets it, a screen reader got nothing. (Where a country
                    name sits next to the flag it stays decorative; see the Flag docblock.) */}
                <Flag code={c.countryCode} label={localizedCountry(c.countryCode, lang, countryName(c.countryCode))} className="-ms-0.5" />
              {c.label}
              {badge}
            </Link>
          );
        })}
      </div>
  );
  if (asGroup) return <ExploreGroup label={heading} raw>{body}</ExploreGroup>;
  return (
    <section className="rounded-3xl glass p-5">
      <h2 className="mb-3 text-sm font-semibold text-ink">{heading}</h2>
      {body}
    </section>
  );
}
