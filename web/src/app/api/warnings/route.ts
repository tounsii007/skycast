// Official severe-weather warnings, resolved SERVER-SIDE (the upstream feeds have no
// CORS headers, so direct browser calls fail). Keyless, multi-source, routed by country:
//   US → NWS · EU → Meteoalarm · DE → DWD · CA → ECCC · NZ → MetService · JP → JMA ·
//   AU → BOM · everything else → WMO SWIC aggregator (≈147 countries).
// Per-source parsing/matching lives in @/lib/warnings/*; this route just bounds the
// upstream calls (timeout + client-disconnect), dispatches, and returns the list. It is
// SECURITY-relevant: it must degrade to an empty list, never throw, on any failure.
import { withApiCounter } from "@/lib/api-stats";
import { anySignal, UPSTREAM_TIMEOUT_MS, clampLat, clampLon } from "../_upstream";
import { resolveWarningsResult } from "@/lib/warnings/dispatch";
import { localizeWarning } from "@/lib/warn-i18n";

export const dynamic = "force-dynamic";

/** Bound a single dispatch: abort when the client disconnects (forwarded request signal)
 *  OR when our wall-clock budget elapses, whichever comes first. */
function upstreamSignal(signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  return signal ? anySignal([signal, timeout]) : timeout;
}

async function __GET(req: Request) {
  // Sample forecasts must never imply a live official warning check.
  if (process.env.LOCAL_PREVIEW === "1") return Response.json({ warnings: [], status: "unavailable", checkedAt: null });
  const url = new URL(req.url);
  // Validate coords like every other upstream route (finite + in range). Invalid coords
  // degrade to an empty list up front — no NaN into the matcher, no wasted upstream fan-out.
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat === null || lon === null) return Response.json({ warnings: [], status: "unavailable", checkedAt: null }, { status: 400 });
  const country = (url.searchParams.get("country") || "").toUpperCase();
  const name = url.searchParams.get("name") || "";
  const admin1 = url.searchParams.get("admin1") || "";
  // Optional: localize each warning's title/detail server-side (kind+severity →
  // "<kind> · <level>") so non-browser clients (the mobile app) get localized text
  // without re-implementing the warn-i18n table. Browser callers omit `lang` and
  // localize client-side as before, so this is purely additive.
  const lang = url.searchParams.get("lang") || "";
  // `derived=0`: der Aufrufer rechnet die abgeleiteten Meldungen selbst (deriveAlerts im
  // Browser) und braucht die des Backends nicht. Spart einen Weg zum Java-Backend je
  // Abfrage — und verhindert, dass dieselbe Lage zweimal beim Aufrufer ankommt.
  const withDerived = url.searchParams.get("derived") !== "0";
  try {
    const result = await resolveWarningsResult({
      lat,
      lon,
      country,
      name,
      admin1,
      signal: upstreamSignal(req.signal),
    }, withDerived);
    const out = lang ? result.warnings.map((w) => ({ ...w, ...localizeWarning(w, lang) })) : result.warnings;
    return Response.json({ ...result, warnings: out });
  } catch {
    return Response.json({ warnings: [], status: "unavailable", checkedAt: null });
  }
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("warnings", "GET", __GET);
