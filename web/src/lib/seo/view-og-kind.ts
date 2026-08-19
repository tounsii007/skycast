import type { OgKind } from "@/lib/seo/og-kind";

// ── App-VIEW → social-card kind ──────────────────────────────────────────────────────────────
// The 44 localizedViewMetadata() call sites already identify themselves with a `view` key
// ("nowcast", "pro", "outlook", …). Mapping that key to a card kind here means every app view
// gets its own accent + pictogram without touching a single call site — and a view that is not
// listed falls back to the brand card, exactly what it rendered before.
//
// Views whose subject matches a per-city vertical deliberately reuse that vertical's kind: the
// /pollen hub and a /pollen/<city> page are the same subject at different scope, and a reader
// scanning a feed should see one visual family, not two.
const VIEW_OG_KIND: Record<string, OgKind> = {
  "air-quality": "aqi",
  aviation: "airport",
  climate: "climate",
  "climate-risk": "climateRisk",
  confidence: "confidence",
  copilot: "brand",
  farming: "farming",
  fire: "fire",
  "flood-risk": "flood",
  heatstress: "heatstress",
  history: "history",
  hourly: "weather",
  longrange: "longrange",
  map: "map",
  mountain: "mountain",
  nowcast: "nowcast",
  outlook: "map",
  pollen: "pollen",
  pro: "brand",
  "river-weather": "river",
  severe: "severe",
  soaring: "soaring",
  solar: "solar",
  travel: "travel",
  uv: "uv",
  "weather-compare": "compare",
  "weather-history": "history",
  windenergy: "windenergy",
};

/** Card kind for an app view: the caller's explicit override, else the view's mapping, else the
 *  brand card. */
export function viewOgKind(view: string, override?: OgKind): OgKind {
  return override ?? VIEW_OG_KIND[view] ?? "brand";
}
