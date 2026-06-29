// ECCC (Environment and Climate Change Canada) — official Canadian alerts. The MSC
// GeoMet WMS `Current-Alerts` layer answers "which alerts are active at this lat/lon?"
// in one keyless GetFeatureInfo call returning JSON — it runs the point→polygon match
// server-side, so no CAP crawling or geometry maths here.
// Attribution: "Data Source: Environment and Climate Change Canada".
import { cachedText } from "../http";
import {
  classifyWarnKind,
  finalize,
  iconFor,
  sevFromColor,
  type Severity,
  type Warn,
  type WarnCtx,
} from "../types";

const GEOMET = "https://geo.weather.gc.ca/geomet";

interface AlertProps {
  id?: string;
  alert_type?: string; // warning | watch | advisory | statement
  alert_name_en?: string; // e.g. "heat warning"
  risk_colour_en?: string; // red | orange | yellow
  expiration_datetime?: string;
  feature_name_en?: string;
  province?: string;
}

/** alert_type word → tier; the colour (red/orange/yellow) refines it when present. */
function severityOf(p: AlertProps): Severity {
  const byColour = sevFromColor(p.risk_colour_en ?? "");
  if (byColour) return byColour;
  const t = (p.alert_type ?? "").toLowerCase();
  if (t.includes("warning")) return "warning";
  if (t.includes("watch")) return "watch";
  return "advisory"; // advisory | statement
}

export async function eccc(ctx: WarnCtx): Promise<Warn[]> {
  if (!Number.isFinite(ctx.lat) || !Number.isFinite(ctx.lon)) return [];
  const d = 0.05;
  // WMS 1.3.0 + EPSG:4326 → bbox is minLat,minLon,maxLat,maxLon (lat first); the query
  // point sits at the centre pixel (i=50,j=50) of a 100×100 grid spanning that bbox.
  const bbox = [ctx.lat - d, ctx.lon - d, ctx.lat + d, ctx.lon + d].map((n) => n.toFixed(4)).join(",");
  const url =
    `${GEOMET}?lang=en&service=WMS&version=1.3.0&request=GetFeatureInfo` +
    `&layers=Current-Alerts&query_layers=Current-Alerts&crs=EPSG:4326` +
    `&bbox=${bbox}&width=100&height=100&i=50&j=50&feature_count=10&info_format=application/json`;

  const json = JSON.parse(await cachedText(url, { signal: ctx.signal })) as {
    features?: { properties?: AlertProps }[];
  };
  const now = Date.now();
  const seen = new Set<string>();
  const out: Warn[] = [];
  for (const f of json.features ?? []) {
    const p = f.properties ?? {};
    const expires = Date.parse(p.expiration_datetime ?? "");
    if (Number.isFinite(expires) && expires < now) continue;
    const name = p.alert_name_en || "Weather alert";
    const id = p.id || `${name}-${p.feature_name_en ?? ""}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      severity: severityOf(p),
      icon: iconFor(name),
      title: name,
      detail: p.feature_name_en || p.province || "",
      source: "ECCC",
      kind: classifyWarnKind(name),
      area: p.feature_name_en || p.province || "",
    });
  }
  return finalize(out);
}
