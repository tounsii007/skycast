// Welche Vertikalen-Hubs eine eigene Kennzahl fuehren — als EIGENE Datei, damit sowohl der
// server-only-Abruf (hub-metrics.ts) als auch die Beschriftung (hub-metric-label.ts) und die Route
// sie lesen koennen, ohne `server-only` ueber die Grenze zu ziehen.
//
// Die Schluessel sind die der Ansichten in lib/seo/internal-links (VIEW_BASE_PATH / viewCityTarget);
// nur diese sechs haben eine Unterseiten-Route der Form /<segment>/<land>/<ort> UND eine Kennzahl,
// die den Hub ausmacht. /aviation-weather (Flughaefen statt Staedte) und /severe-weather (Laender)
// sind anders gebaut und laufen ueber ihre eigenen Bloecke.
export const HUB_METRIC_VIEWS = ["heatstress", "uv", "solar", "fire", "farming", "surf"] as const;

export type HubMetricView = (typeof HUB_METRIC_VIEWS)[number];

export function hasHubMetric(view: string): view is HubMetricView {
  return (HUB_METRIC_VIEWS as readonly string[]).includes(view);
}
