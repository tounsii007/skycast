// A crawlable list of OTHER cities' air-quality / pollen pages, each a real <Link> button
// with a live score badge (US AQI, or peak pollen grains coloured by risk). Server-rendered,
// so the whole list sits in the SSR HTML — an internal-link mesh across the air-quality /
// pollen page family (strong SEO) that also lets a reader jump straight to another city.
// Shared by the AirQuality + Pollen pages via the `kind` prop.
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { localizedCity } from "@/lib/place-i18n";
import { cityWeatherPath } from "@/lib/slug";
import { aqiBand, fmtNum } from "@/lib/units";
import { pollenRank, RANK_COLOR } from "@/lib/seo/pollen-rank";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import type { AirBrief } from "@/lib/forecast-server";

export interface AirCityItem {
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
  brief: AirBrief | null;
}

export function AirCityList({
  kind,
  heading,
  items,
  lang,
  prefix,
}: {
  kind: "air-quality" | "pollen";
  heading: string;
  items: AirCityItem[];
  lang: PageLang;
  /** "" on the EN route, "/de" etc. on a localized route. */
  prefix: string;
}) {
  const bcp = BCP47[lang];
  const rows = items
    .map((c) => {
      const base = cityWeatherPath(c.name, c.countryCode);
      if (!base) return null; // unresolvable slug → skip (never emit a broken href)
      return { ...c, href: `${prefix}${base.replace("/weather/", `/${kind}/`)}`, label: localizedCity(c.name, lang) };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);
  if (!rows.length) return null;

  return (
    <section className="rounded-3xl glass p-5">
      <h2 className="mb-3 text-sm font-semibold text-ink">{heading}</h2>
      <div className="flex flex-wrap gap-2">
        {rows.map((c) => {
          let badge = null;
          if (kind === "air-quality" && c.brief?.usAqi != null) {
            badge = (
              <span className="tnum font-semibold" style={{ color: aqiBand(c.brief.usAqi, lang).color }}>
                {fmtNum(Math.round(c.brief.usAqi), bcp)}
              </span>
            );
          } else if (kind === "pollen" && c.brief?.pollen != null) {
            const color = RANK_COLOR[pollenRank(c.brief.pollen)];
            badge = (
              <span className="inline-flex items-center gap-1">
                <span className="size-1.5 rounded-full" style={{ background: color }} aria-hidden="true" />
                <span className="tnum font-semibold" style={{ color }}>{fmtNum(Math.round(c.brief.pollen), bcp)}</span>
              </span>
            );
          }
          return (
            <Link
              key={`${c.name}-${c.lat}-${c.lon}`}
              href={c.href}
              className="inset-surface inline-flex items-center gap-1.5 rounded-full pointer-coarse:min-h-11 px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink"
            >
              <Flag code={c.countryCode} className="-ms-0.5" />
              {c.label}
              {badge}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
