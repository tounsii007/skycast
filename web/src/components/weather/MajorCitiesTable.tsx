// Accessible SSR "current conditions in major cities" table — the semantic, crawlable data
// alternative to the visual weather map (which is client-only WebGL). Gives the /map view
// real data content + a no-JS fallback. Presentational: the page supplies the rows.
//
// Server component: the client islands are <Flag> (an <img> with a retry chain) and the
// temperature figures (CityTemp/UnitBadge, so the header's °C/°F toggle drives this table).
// The weather glyphs are static lucide SVGs (no framer-motion) and everything else — names,
// flags, localized conditions — streams in the SSR HTML.
import { isRtlLang } from "@/lib/seo/i18n-seo";
import { majorCitiesCopy } from "./major-cities-i18n";
import { CityTemp, UnitBadge } from "./major-cities-client";
import { Flag } from "@/components/ui/Flag";
import { weatherKind, kindAccent } from "@/lib/weather-codes";
import { inkSafe } from "@/lib/colors";
import { tint } from "@/lib/colors";
import type { WeatherKind } from "@/lib/types";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun, type LucideIcon } from "lucide-react";

export interface CityConditionRow {
  name: string;
  country: string;
  countryCode: string;
  href: string;
  temp: number; // °C
  high: number;
  low: number;
  code: number; // WMO weather code (drives the icon)
  isDay: boolean;
  condition: string; // already-localized label
}

const KIND_ICON: Record<WeatherKind, LucideIcon> = {
  clear: Sun,
  partly: CloudSun,
  cloudy: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  thunder: CloudLightning,
};

// Cold → warm accent for the current-temperature figure, so the eye reads the hot cities
// (Dubai) apart from the cold ones (Sydney in winter) at a glance. Buckets are °C.
//
// Durch inkSafe(): die Stufen sind für den dunklen Modus gewählt und standen im hellen
// unverändert auf weißem Glas — am 31.08.2026 auf /weather-map mit 1,38:1 gemessen. inkSafe
// dunkelt sie per light-dark() nur für den hellen Modus nach und lässt den Farbton exakt.
function tempColor(t: number): string {
  if (t <= 0) return inkSafe("#8ec5ff");
  if (t <= 10) return inkSafe("#7fd8ff");
  if (t <= 18) return inkSafe("#69dcc0");
  if (t <= 26) return inkSafe("#ffd36b");
  if (t <= 32) return inkSafe("#ff9f5a");
  return inkSafe("#ff6b6b");
}

export function MajorCitiesTable({ rows, lang }: { rows: CityConditionRow[]; lang: string }) {
  if (!rows.length) return null;
  const t = majorCitiesCopy(lang);
  const dir = isRtlLang(lang) ? "rtl" : undefined;
  // Always hottest-first by current temperature — a stable, at-a-glance ranking (ties keep
  // the source order). Copy first so we never mutate the caller's array.
  const sorted = [...rows].sort((a, b) => b.temp - a.temp);
  return (
    <figure className="mt-6">
      <figcaption className="mb-3 text-sm font-semibold text-ink">
        {t.caption}
        <UnitBadge className="ms-2 font-normal text-ink-dim" />
      </figcaption>
      <div className="overflow-x-auto rounded-3xl glass">
        <table className="w-full border-collapse text-sm" dir={dir}>
          <caption className="sr-only">{t.caption}</caption>
          <thead>
            <tr className="text-xs uppercase tracking-wide text-ink-dim">
              <th scope="col" className="px-2.5 py-3 text-start font-medium sm:px-4">{t.city}</th>
              <th scope="col" className="px-2 py-3 text-end font-medium sm:px-3">{t.now}</th>
              <th scope="col" className="px-2 py-3 text-end font-medium sm:px-3">{t.high}</th>
              <th scope="col" className="px-2 py-3 text-end font-medium sm:px-3">{t.low}</th>
              <th scope="col" className="px-2.5 py-3 text-start font-medium sm:px-4">
                <span className="sr-only sm:not-sr-only">{t.conditions}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => {
              const kind = weatherKind(r.code);
              const Icon = KIND_ICON[kind];
              const accent = kindAccent(kind, r.isDay);
              return (
                <tr key={r.href} className="border-t border-veil transition-colors hover:bg-veil/60">
                  <th scope="row" className="whitespace-nowrap px-2.5 py-2.5 text-start font-normal sm:px-4">
                    {/* min-h-6: die Stadtlinks massen 20 px Hoehe (WCAG 2.2 / 2.5.8 verlangt 24). */}
                    <a href={r.href} className="group inline-flex min-h-6 items-center gap-2.5 py-0.5 text-ink">
                      <Flag code={r.countryCode} className="shrink-0 text-base" />
                      <span className="font-medium underline-offset-2 group-hover:underline">{r.name}</span>
                    </a>
                  </th>
                  <td className="px-2 py-2.5 text-end font-semibold tabular-nums sm:px-3">
                    <CityTemp celsius={r.temp} style={{ color: tempColor(r.temp) }} />
                  </td>
                  <td className="px-2 py-2.5 text-end tabular-nums text-ink-soft sm:px-3"><CityTemp celsius={r.high} /></td>
                  <td className="px-2 py-2.5 text-end tabular-nums text-ink-dim sm:px-3"><CityTemp celsius={r.low} /></td>
                  <td className="px-2.5 py-2.5 sm:px-4">
                    <span className="inline-flex items-center gap-2 text-ink-soft">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full" style={{ background: tint(accent, 14) }}>
                        <Icon className="size-4" style={{ color: accent }} aria-hidden="true" />
                      </span>
                      {/* Icon-only on phones (the label would force a horizontal scroll); the
                          text stays in the a11y tree via sr-only so screen readers still read it. */}
                      <span className="sr-only sm:not-sr-only">{r.condition}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
