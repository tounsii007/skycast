// Same-origin proxy for the world-atlas countries TopoJSON (jsDelivr CDN), used
// by the country-outlook map. /api/atlas → the upstream JSON verbatim so
// topojson.ts's decoder is unchanged. Cached HARD (1 day, immutable): the file
// is a versioned, static asset that never changes for a given URL.
import { ATLAS, proxyJson } from "../_upstream";

export async function GET(req: Request): Promise<Response> {
  return proxyJson(ATLAS, "public, max-age=86400, s-maxage=86400, immutable", req.signal);
}
