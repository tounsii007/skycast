// Accessible SSR "current conditions in major cities" table — the semantic, crawlable data
// alternative to the visual weather map (which is client-only WebGL). Gives the /map view
// real data content + a no-JS fallback. Presentational: the page supplies the rows.
import { isRtlLang } from "@/lib/seo/i18n-seo";

export interface CityConditionRow {
  name: string;
  country: string;
  href: string;
  temp: number; // °C
  high: number;
  low: number;
  condition: string; // already-localized label
}

interface Copy {
  city: string;
  now: string;
  high: string;
  low: string;
  conditions: string;
}
const EN: Copy = { city: "City", now: "Now (°C)", high: "High (°C)", low: "Low (°C)", conditions: "Conditions" };
const DE: Copy = { city: "Stadt", now: "Jetzt (°C)", high: "Max (°C)", low: "Min (°C)", conditions: "Wetterlage" };
const BUNDLES: Record<string, Copy> = { en: EN, de: DE };

export function MajorCitiesTable({ rows, lang, caption }: { rows: CityConditionRow[]; lang: string; caption: string }) {
  if (!rows.length) return null;
  const t = BUNDLES[lang] ?? EN;
  const dir = isRtlLang(lang) ? "rtl" : undefined;
  return (
    <figure className="mt-6">
      <figcaption className="text-sm font-semibold">{caption}</figcaption>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full border-collapse text-sm" dir={dir}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="text-left text-xs text-black/60 dark:text-white/60">
              <th scope="col" className="py-1 pr-3 font-medium">{t.city}</th>
              <th scope="col" className="py-1 pr-3 font-medium">{t.now}</th>
              <th scope="col" className="py-1 pr-3 font-medium">{t.high}</th>
              <th scope="col" className="py-1 pr-3 font-medium">{t.low}</th>
              <th scope="col" className="py-1 font-medium">{t.conditions}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.href} className="border-t border-black/5 dark:border-white/5">
                <th scope="row" className="py-1 pr-3 font-normal">
                  <a href={r.href} className="underline-offset-2 hover:underline">{r.name}</a>
                </th>
                <td className="py-1 pr-3">{r.temp}</td>
                <td className="py-1 pr-3">{r.high}</td>
                <td className="py-1 pr-3">{r.low}</td>
                <td className="py-1">{r.condition}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
