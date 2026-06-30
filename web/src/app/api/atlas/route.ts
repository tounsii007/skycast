// Same-origin proxy for the world-atlas countries TopoJSON (jsDelivr CDN), used
// by the country-outlook map. /api/atlas → the upstream JSON verbatim so
// topojson.ts's decoder is unchanged. Cached HARD (1 day, immutable): the file
// is a versioned, static asset that never changes for a given URL.
import { withApiCounter } from "@/lib/api-stats";
import { ATLAS, proxyJson } from "../_upstream";

async function __GET(req: Request): Promise<Response> {
  return proxyJson(ATLAS, "public, max-age=86400, s-maxage=86400, immutable", req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("atlas", "GET", __GET);
