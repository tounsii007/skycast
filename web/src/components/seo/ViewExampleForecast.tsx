import { getForecastDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { DEFAULT_ANCHOR } from "@/lib/weather/anchor-cities";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { ExampleUntilLocated } from "@/components/dashboard/ExampleUntilLocated";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { fmtNum, fmtPercent, fmtTemp, speedUnit } from "@/lib/units";
import { tstr } from "@/lib/i18n-server";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { dtf } from "@/lib/intl-cache";

/**
 * Server-rendered example forecast for the geolocation-gated app views.
 *
 * These views (map, long-range, severe, copilot) render only client-side once the visitor's
 * location resolves, so their server HTML carried a description of the feature but not a single
 * forecast value. To a crawler that is a page ABOUT weather, not a weather page — and it competes
 * for "long-range forecast" or "weather warnings" against pages that actually show data.
 *
 * This fills that gap the same way /hourly already does: fetch the 16-day forecast for a fixed
 * anchor city on the server, render the columns each view is about, and hide it via
 * ExampleUntilLocated the moment the real location lands (so a located visitor never sees a
 * confusing second city). The anchor forecast comes from getForecastDirect, which falls back to
 * MET Norway, so it survives an exhausted Open-Meteo quota — unlike the client board.
 *
 * `variant` picks the columns: "outlook" for the two-week temperature/rain view (long-range),
 * "hazard" for the wind/gust/UV signals a warnings page is about (severe), "conditions" for a
 * compact daily strip (map, copilot).
 */
export async function ViewExampleForecast({
  variant,
  days = 10,
  lang: langProp,
}: {
  variant: "outlook" | "hazard" | "conditions";
  days?: number;
  /**
   * Sprache der Seite. OHNE sie war dieser Block durchgehend hartes Englisch — Spaltennamen,
   * Wochentage, Wetterlage und der Beispielsatz — und stand deshalb nur auf den `(en)`-Routen.
   * Gemessen am 02.10.2026 gegen die Produktion kostete das die lokalisierten Zwillinge genau
   * diesen Block: /de/long-range-forecast trug 304 von 474 Woertern (64 %), /de/weather-map 334
   * von 436 (77 %), /de/weather-copilot 251 von 321 (78 %), /de/severe-weather 520 von 648 (80 %).
   */
  lang?: string;
}) {
  const lang: PageLang = langProp && (SEO_LANGS as readonly string[]).includes(langProp) ? (langProp as PageLang) : "en";
  const tag = BCP47[lang];
  const a = DEFAULT_ANCHOR;
  let fc;
  try {
    // Resolve the zone first, then fetch — awaiting one call inside another's argument list
    // leaves the outer promise dangling if the inner one rejects.
    const tz = await timezoneForCoords(a.lat, a.lon);
    fc = await getForecastDirect(a.lat, a.lon, 1800, tz);
  } catch {
    return null; // upstream fully down — the view still renders its intro/FAQ
  }
  if (!fc || !hasForecastData(fc)) return null;

  const rows = fc.daily.slice(0, days);
  if (rows.length === 0) return null;

  // Wochentage in der Sprache der Seite. Hier stand fest "en", also las auch /ja und /ar
  // "Mon Tue Wed" — eine Tabelle, die in jeder Zelle uebersetzt ist, aber in der ersten Spalte
  // nicht, sieht kaputter aus als eine, die ganz englisch ist.
  //
  // Ueber `dtf`, nicht ueber `toLocaleDateString(tag, …)`: seit der Tag VARIABEL ist, umginge der
  // direkte Aufruf `stableCalendarTag` — und dann stuenden auf /ar arabisch-indische Ziffern
  // neben lateinischen und auf /fa der persische Kalender neben dem gregorianischen. Genau das
  // misst locale-digit-policy.guard. Nebeneffekt des Helfers: der Formatierer wird
  // zwischengespeichert und einmal statt je Zeile gebaut.
  const dowFmt = dtf(tag, { weekday: "short", timeZone: "UTC" });
  const dow = (iso: string) => dowFmt.format(new Date(`${iso}T00:00:00Z`));

  // ALLE Beschriftungen kommen aus Tabellen, die es in allen 34 Sprachen schon gibt — keine neue
  // abdeckungsgepruefte Zeichenkette. `cmp.condition` beschriftet dieselbe Spalte auf der
  // Vergleichsseite, `confidence.colDay` dieselbe erste Spalte auf /forecast-confidence.
  // Spaltenueberschriften in Satzanfangsschreibung. Die Tabellen fuehren einige dieser Woerter
  // klein, weil sie dort MITTEN in einem Satz stehen ("wind.gusts" ist englisch „gusts"), und
  // „Wind | gusts | Precipitation" nebeneinander liest sich wie ein Versehen. `toLocaleUpperCase`
  // und nicht `toUpperCase`: im Tuerkischen wird aus „i" ein „İ", nicht ein „I".
  const t = (k: string) => {
    const s = tstr(lang, k);
    return s ? s[0].toLocaleUpperCase(tag) + s.slice(1) : s;
  };
  const unit = speedUnit("metric", lang);
  const n0 = (v: number) => fmtNum(Math.round(v), tag);
  const cond = (d: (typeof rows)[number]) => conditionLabel(weatherInfo(d.weatherCode).kind, lang);
  const wind = (d: (typeof rows)[number]) => `${n0(d.windSpeedMax)} ${unit}`;
  const rain = (d: (typeof rows)[number]) => fmtPercent(Math.round(d.precipitationProbability), tag);

  const cols: { key: string; label: string; cell: (d: (typeof rows)[number]) => string }[] =
    variant === "hazard"
      ? [
          { key: "cond", label: t("cmp.condition"), cell: cond },
          { key: "wind", label: t("m.wind"), cell: wind },
          { key: "gust", label: t("wind.gusts"), cell: (d) => `${n0(d.windGustsMax)} ${unit}` },
          { key: "rain", label: t("chart.precip"), cell: rain },
          { key: "uv", label: t("m.uvIndex"), cell: (d) => n0(d.uvIndexMax) },
        ]
      : variant === "outlook"
        ? [
            { key: "cond", label: t("cmp.condition"), cell: cond },
            { key: "hi", label: t("chart.high"), cell: (d) => fmtTemp(d.tempMax, "metric", true, tag) },
            { key: "lo", label: t("chart.low"), cell: (d) => fmtTemp(d.tempMin, "metric", true, tag) },
            { key: "rain", label: t("chart.precip"), cell: rain },
          ]
        : [
            { key: "cond", label: t("cmp.condition"), cell: cond },
            { key: "hi", label: t("chart.high"), cell: (d) => fmtTemp(d.tempMax, "metric", true, tag) },
            { key: "lo", label: t("chart.low"), cell: (d) => fmtTemp(d.tempMin, "metric", true, tag) },
            // Die Niederschlagsspalte gehoert HIERHER, nicht nur in "outlook". Befund
            // 11.10.2026 am ausgelieferten HTML: `conditions` steht auf /rain-nowcast
            // ("Minute-by-minute precipitation"), auf /hourly-weather ("rain probability")
            // und auf /weather-map ("Live precipitation radar") — und trug Condition, High,
            // Low, Wind. Die Seite ueber minutengenauen Regen lieferte im HTML keinen
            // einzigen Regenwert, waehrend ihre Ueberschrift genau den ankuendigte. Das
            // Etikett `chart.precip` gibt es in allen 34 Sprachen (es beschriftet dieselbe
            // Spalte in der Variante "outlook"), kostet also keine Uebersetzung; fuenf
            // Spalten fuehrt die Variante "hazard" seit v1.35.x.
            { key: "rain", label: t("chart.precip"), cell: rain },
            { key: "wind", label: t("m.wind"), cell: wind },
          ];

  // Die Ueberschrift nennt den Ort und die Laenge — statt eines Satzes „Example for London,
  // United Kingdom — allow location above for your own place", fuer den es in keiner der drei
  // Tabellen eine Entsprechung gibt und der eine neue Zeichenkette in 34 Sprachen gekostet
  // haette. Der Hinweis ging dabei nicht verloren: der Block verschwindet ohnehin, sobald der
  // Standort feststeht (ExampleUntilLocated), und der Knopf „Mein Standort" steht darueber.
  const heading = `${localizedCity(a.name, lang, a.countryCode)}, ${localizedCountry(a.countryCode, lang, a.country)} · ${fmtNum(rows.length, tag)} ${tstr(lang, "clim.daysUnit")}`;

  return (
    <ExampleUntilLocated>
      <section className="my-4 overflow-hidden rounded-3xl glass p-5" aria-labelledby="view-example-forecast-heading">
        <h2 id="view-example-forecast-heading" className="mb-3 text-sm font-semibold text-ink">{heading}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-sm">
            <thead>
              <tr className="text-start text-xs font-medium text-ink-dim">
                <th className="py-1.5 pe-3 font-semibold">{ps(lang, "confidence.colDay")}</th>
                {cols.map((c) => (
                  <th key={c.key} className="py-1.5 pe-3 font-semibold">{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((d, i) => (
                <tr key={d.date} className={i > 0 ? "border-t border-white/[0.06]" : ""}>
                  <td className="py-1.5 pe-3 font-medium text-ink">{dow(d.date)}</td>
                  {cols.map((c) => (
                    <td key={c.key} className="py-1.5 pe-3 tnum text-ink-soft">{c.cell(d)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </ExampleUntilLocated>
  );
}
