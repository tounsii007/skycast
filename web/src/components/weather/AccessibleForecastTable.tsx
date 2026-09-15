// Reusable, accessible SSR forecast table — the semantic no-JS alternative to the
// interactive charts/map. Real column headers with scope, a caption, units per column, RTL
// via the locale. Two render modes: a visible <figure> (used where there is no chart above,
// e.g. the /hourly and /map SSR examples) or a collapsible <details> "Show as table" (used
// as the fallback UNDER an interactive chart, so it doesn't duplicate the visual).
import type { HourRow, DailyRow } from "@/lib/weather/table-rows";
import { isRtlLang } from "@/lib/seo/i18n-seo";
import { SUMMARY_ROW, SummaryChevron } from "@/components/ui/summary";

interface Copy {
  showTable: string;
  hourly: { time: string; temp: string; rainChance: string; rain: string; wind: string };
  daily: { date: string; high: string; low: string; rainChance: string; wind: string };
}

const EN: Copy = {
  showTable: "Show as table",
  hourly: { time: "Time", temp: "Temp (°C)", rainChance: "Rain chance (%)", rain: "Rain (mm)", wind: "Wind (km/h)" },
  daily: { date: "Date", high: "High (°C)", low: "Low (°C)", rainChance: "Rain chance (%)", wind: "Wind (km/h)" },
};
const DE: Copy = {
  showTable: "Als Tabelle anzeigen",
  hourly: { time: "Zeit", temp: "Temp (°C)", rainChance: "Regen (%)", rain: "Regen (mm)", wind: "Wind (km/h)" },
  daily: { date: "Datum", high: "Max (°C)", low: "Min (°C)", rainChance: "Regen (%)", wind: "Wind (km/h)" },
};
const BUNDLES: Record<string, Copy> = { en: EN, de: DE };

type Props =
  | { kind: "hourly"; rows: HourRow[]; lang: string; caption: string; summary?: string; collapsible?: boolean }
  | { kind: "daily"; rows: DailyRow[]; lang: string; caption: string; summary?: string; collapsible?: boolean };

export function AccessibleForecastTable(props: Props) {
  const { kind, lang, caption, summary, collapsible } = props;
  if (!props.rows.length) return null;
  const t = BUNDLES[lang] ?? EN;
  const dir = isRtlLang(lang) ? "rtl" : undefined;

  const table = (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm" dir={dir}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-start text-xs text-black/60 dark:text-white/60">
            {kind === "hourly" ? (
              <>
                <th scope="col" className="py-1 pe-3 font-medium">{t.hourly.time}</th>
                <th scope="col" className="py-1 pe-3 font-medium">{t.hourly.temp}</th>
                <th scope="col" className="py-1 pe-3 font-medium">{t.hourly.rainChance}</th>
                <th scope="col" className="py-1 pe-3 font-medium">{t.hourly.rain}</th>
                <th scope="col" className="py-1 font-medium">{t.hourly.wind}</th>
              </>
            ) : (
              <>
                <th scope="col" className="py-1 pe-3 font-medium">{t.daily.date}</th>
                <th scope="col" className="py-1 pe-3 font-medium">{t.daily.high}</th>
                <th scope="col" className="py-1 pe-3 font-medium">{t.daily.low}</th>
                <th scope="col" className="py-1 pe-3 font-medium">{t.daily.rainChance}</th>
                <th scope="col" className="py-1 font-medium">{t.daily.wind}</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {kind === "hourly"
            ? props.rows.map((r) => (
                <tr key={r.time} className="border-t border-black/5 dark:border-white/5">
                  <th scope="row" className="py-1 pe-3 font-normal">{r.time}</th>
                  <td className="py-1 pe-3">{r.temp}</td>
                  <td className="py-1 pe-3">{r.precipProb}</td>
                  <td className="py-1 pe-3">{r.precip}</td>
                  <td className="py-1">{r.wind}</td>
                </tr>
              ))
            : props.rows.map((r) => (
                <tr key={r.date} className="border-t border-black/5 dark:border-white/5">
                  <th scope="row" className="py-1 pe-3 font-normal">{r.date}</th>
                  <td className="py-1 pe-3">{r.tempMax}</td>
                  <td className="py-1 pe-3">{r.tempMin}</td>
                  <td className="py-1 pe-3">{r.precipProb}</td>
                  <td className="py-1">{r.wind}</td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );

  if (collapsible) {
    // Vorher: das Standard-Dreieck des Browsers (der Marker war nie versteckt) und
    // `text-black/70 dark:text-white/70` — feste Farben mit einer `dark:`-Variante, waehrend
    // diese App ihr Thema ueber `data-theme` und Token steuert. Beides ersetzt.
    return (
      <details className="mt-3 text-ink-soft">
        <summary className={SUMMARY_ROW}>
          <span className="text-sm font-medium">{caption || t.showTable}</span>
          <SummaryChevron />
        </summary>
        <div className="mt-2">{table}</div>
      </details>
    );
  }

  return (
    <figure className="mt-4">
      <figcaption className="text-sm font-semibold">{caption}{summary ? <span className="ms-1 font-normal text-black/60 dark:text-white/60">— {summary}</span> : null}</figcaption>
      <div className="mt-2">{table}</div>
    </figure>
  );
}
