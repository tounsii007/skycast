// Same-origin proxy for Open-Meteo geocoding search. /api/geocode?q&lang →
// the upstream search; the JSON is returned verbatim so the client mapper is
// unchanged. Cached ~1h (place coordinates are effectively static).
import { withApiCounter } from "@/lib/api-stats";
import { OM, jsonError, proxyJson, safeLang } from "../_upstream";

const MAX_Q = 120; // cap the query length (CWE-1284) before any upstream work.

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return jsonError("query_too_short", 400);
  if (q.length > MAX_Q) return jsonError("query_too_long", 400);
  const lang = safeLang(url.searchParams.get("lang"));

  // Result count (default 10, clamped 1–100). The country-scoped city search asks for many
  // more, because it filters the results down to ONE country afterwards — with only 10 a
  // mid-sized town (Marburg, Gießen…) is often starved out by same-name places elsewhere.
  const countParam = url.searchParams.get("count");
  const countRaw = countParam != null ? Number(countParam) : NaN;
  const count = Number.isFinite(countRaw) && countRaw >= 1 ? Math.min(100, Math.round(countRaw)) : 10;

  const upstream =
    `${OM.geocode}?name=${encodeURIComponent(q)}&count=${count}` +
    `&language=${encodeURIComponent(lang)}&format=json`;
  return proxyJson(upstream, "public, max-age=3600, s-maxage=3600", req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("geocode", "GET", __GET);
