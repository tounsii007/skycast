// Same-origin proxy for the Langfristige Prognosen view's 35-day ENSEMBLE (the
// confidence cone). Hits ensemble-api.open-meteo.com (gfs_seamless = GEFS), which
// returns a control series + …_memberNN columns per variable — the member count
// is model-dependent and read dynamically by mapLongrange. GEFS because it is the
// one ensemble that actually reaches the 35 days this view promises: measured
// 14.09.2026 for Berlin, gfs_seamless reported 31 members to day 34, ecmwf_ifs025
// 51 members to day 14, and icon_seamless (used until v1.26.55) only to day 7 —
// the other 28 days came back empty and drew a flat 0 °C cone. NOTE: ensemble-api has
// no customer-* host, so applyOpenMeteoKey leaves it on the free tier; this is the
// heaviest /longrange pull, so it is cached longer (~1 h) and resiliently.
import { withApiCounter } from "@/lib/api-stats";
import { OM, clampLat, clampLon, jsonError, proxyJsonResilient } from "../_upstream";
import { lrEnsembleQuery } from "@/lib/longrange-fields";

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream =
    `${OM.ensemble}?latitude=${lat}&longitude=${lon}` +
    `&models=gfs_seamless` +
    lrEnsembleQuery() +
    `&timezone=auto&forecast_days=35`;
  return proxyJsonResilient(upstream, "public, max-age=3600, s-maxage=3600", req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("longrange-ensemble", "GET", __GET);
