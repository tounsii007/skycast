// Same-origin proxy for the RainViewer weather-maps metadata (the list of radar
// + satellite frame paths). /api/radar → the upstream JSON verbatim so
// getRainViewer's mapper is unchanged. Short cache (~60s): the frame list is
// refreshed every few minutes upstream, and a fresh list keeps the loop current.
import { RADAR, proxyJson } from "../_upstream";

export async function GET(req: Request): Promise<Response> {
  return proxyJson(RADAR, "public, max-age=60, s-maxage=60", req.signal);
}
