// Pure builder for the per-city long-range page (/long-range-forecast/<city>). An honest 6-week
// outlook: the first ~16 days are the real model forecast; weeks 3–6 are the CLIMATOLOGICAL
// expectation drawn from ERA5 monthly normals (what's typical for that calendar period) — clearly
// separated so we never present climatology as a forecast. Pure + deterministic (all dates derived
// from the forecast payload) so it unit-tests without a network.
import type { Forecast } from "@/lib/types";
import type { Climate } from "@/lib/climate";
import { numRange, wideRange } from "./i18n-punctuation";

export interface LongRangeDay {
  date: string;
  tempMax: number;
  tempMin: number;
  precipProb: number;
  code: number;
}
export interface OutlookWeek {
  from: string;
  to: string;
  label: string; // "18–24 Aug"
  normalMeanC: number; // climatological mean temp for the week's month
  normalPrecipMm: number; // typical weekly rainfall
}
export interface LongRange {
  days: LongRangeDay[]; // up to 16 model-forecast days
  outlook: OutlookWeek[]; // climatological weeks after the forecast (up to 4)
  forecastTo: string; // last forecast date
  outlookTo: string | null; // last outlook date, or null
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const monthOf = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCMonth(); // 0–11
const fmtRange = (from: string, to: string) => {
  const f = new Date(`${from}T00:00:00Z`);
  const t = new Date(`${to}T00:00:00Z`);
  const day = (d: Date) => d.getUTCDate();
  const mon = (d: Date) => d.toLocaleDateString("en", { month: "short", timeZone: "UTC" });
  // Der Monatsname kommt hier aus `toLocaleDateString("en")`: dieses Etikett ist englisch,
  // und der Bereichsstrich deshalb ausdrücklich der lateinische. Wer das Etikett je
  // lokalisiert, reicht die Sprache an beide Stellen durch — nicht nur an den Monat.
  return f.getUTCMonth() === t.getUTCMonth()
    ? `${numRange(day(f), day(t), "en")} ${mon(t)}`
    : wideRange(`${day(f)} ${mon(f)}`, `${day(t)} ${mon(t)}`, "en");
};
const num = (x: number | null | undefined): number => (x == null ? NaN : Number(x));

/**
 * Build the long-range view. `forecast` supplies the near-term days; `climate` (optional) supplies
 * the monthly normals for the climatological outlook weeks. Returns null without a usable forecast.
 */
export function buildLongRange(forecast: Forecast | null, climate: Climate | null, weeks = 4): LongRange | null {
  const daily = forecast?.daily;
  if (!daily || daily.length < 5) return null;
  const days: LongRangeDay[] = daily.slice(0, 16).map((d) => ({
    date: d.date,
    tempMax: round1(d.tempMax),
    tempMin: round1(d.tempMin),
    precipProb: Math.round(num(d.precipitationProbability) || 0),
    code: d.weatherCode,
  }));
  const forecastTo = days[days.length - 1].date;

  const outlook: OutlookWeek[] = [];
  const tNorm = climate?.monthlyTempNormal;
  const pNorm = climate?.monthlyPrecipNormal;
  if (tNorm && tNorm.length === 12) {
    for (let w = 0; w < weeks; w++) {
      const from = addDays(forecastTo, 1 + w * 7);
      const to = addDays(from, 6);
      const mid = addDays(from, 3);
      const m = monthOf(mid);
      const meanC = num(tNorm[m]);
      if (!Number.isFinite(meanC)) continue; // skip a month with no normal rather than emit a hole
      const monthlyP = pNorm ? num(pNorm[m]) : NaN;
      outlook.push({
        from,
        to,
        label: fmtRange(from, to),
        normalMeanC: round1(meanC),
        normalPrecipMm: Number.isFinite(monthlyP) ? round1((monthlyP * 7) / 30.4) : 0,
      });
    }
  }

  return { days, outlook, forecastTo, outlookTo: outlook.length ? outlook[outlook.length - 1].to : null };
}
