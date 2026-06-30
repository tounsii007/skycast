// Same-origin proxy for the Langfristige Prognosen view's 35-day ENSEMBLE (the
// confidence cone). Hits ensemble-api.open-meteo.com (icon_seamless), which
// returns a control series + …_memberNN columns per variable — the member count
// is model-dependent and read dynamically by mapLongrange. NOTE: ensemble-api has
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
    `&models=icon_seamless` +
    lrEnsembleQuery() +
    `&timezone=auto&forecast_days=35`;
  return proxyJsonResilient(upstream, "public, max-age=3600, s-maxage=3600", req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("longrange-ensemble", "GET", __GET);
