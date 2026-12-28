import { formatPrecipitationProbability } from "@/lib/precipitation-probability";
import { getForecastDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { DEFAULT_ANCHOR } from "@/lib/weather/anchor-cities";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { ExampleUntilLocated } from "@/components/dashboard/ExampleUntilLocated";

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
  heading,
}: {
  variant: "outlook" | "hazard" | "conditions";
  days?: number;
  heading: string;
}) {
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

  const dow = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { weekday: "short", timeZone: "UTC" });

  const cols: { key: string; label: string; cell: (d: (typeof rows)[number]) => string }[] =
    variant === "hazard"
      ? [
          { key: "cond", label: "Conditions", cell: (d) => conditionLabel(weatherInfo(d.weatherCode).kind, "en") },
          { key: "wind", label: "Wind", cell: (d) => `${Math.round(d.windSpeedMax)} km/h` },
          { key: "gust", label: "Gusts", cell: (d) => `${Math.round(d.windGustsMax)} km/h` },
          { key: "rain", label: "Rain", cell: (d) => formatPrecipitationProbability(d.precipitationProbability, "en") },
          { key: "uv", label: "UV", cell: (d) => `${Math.round(d.uvIndexMax)}` },
        ]
      : variant === "outlook"
        ? [
            { key: "cond", label: "Conditions", cell: (d) => conditionLabel(weatherInfo(d.weatherCode).kind, "en") },
            { key: "hi", label: "High", cell: (d) => `${Math.round(d.tempMax)}°` },
            { key: "lo", label: "Low", cell: (d) => `${Math.round(d.tempMin)}°` },
            { key: "rain", label: "Rain", cell: (d) => formatPrecipitationProbability(d.precipitationProbability, "en") },
          ]
        : [
            { key: "cond", label: "Conditions", cell: (d) => conditionLabel(weatherInfo(d.weatherCode).kind, "en") },
            { key: "hi", label: "High", cell: (d) => `${Math.round(d.tempMax)}°` },
            { key: "lo", label: "Low", cell: (d) => `${Math.round(d.tempMin)}°` },
            { key: "wind", label: "Wind", cell: (d) => `${Math.round(d.windSpeedMax)} km/h` },
          ];

  return (
    <ExampleUntilLocated>
      <section className="my-4 overflow-hidden rounded-3xl glass p-5" aria-label={heading}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{heading}</h2>
        <p className="mb-3 text-xs text-ink-dim">
          Example for {a.name}, {a.country} — allow location above for your own place.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-sm">
            <thead>
              <tr className="text-start text-xs font-medium text-ink-dim">
                <th className="py-1.5 pe-3 font-semibold">Day</th>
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
