// Same-origin proxy for Open-Meteo geocoding search. /api/geocode?q&lang →
// the upstream search; the JSON is returned verbatim so the client mapper is
// unchanged. Cached ~1h (place coordinates are effectively static).
import { OM, jsonError, proxyJson, safeLang } from "../_upstream";

const MAX_Q = 120; // cap the query length (CWE-1284) before any upstream work.

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return jsonError("query_too_short", 400);
  if (q.length > MAX_Q) return jsonError("query_too_long", 400);
  const lang = safeLang(url.searchParams.get("lang"));

  const upstream =
    `${OM.geocode}?name=${encodeURIComponent(q)}&count=10` +
    `&language=${encodeURIComponent(lang)}&format=json`;
  return proxyJson(upstream, "public, max-age=3600, s-maxage=3600", req.signal);
}
