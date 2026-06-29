// Official severe-weather warnings, resolved SERVER-SIDE (the upstream feeds have no
// CORS headers, so direct browser calls fail). Keyless, multi-source, routed by country:
//   US → NWS · EU → Meteoalarm · DE → DWD · CA → ECCC · NZ → MetService · JP → JMA ·
//   AU → BOM · everything else → WMO SWIC aggregator (≈147 countries).
// Per-source parsing/matching lives in @/lib/warnings/*; this route just bounds the
// upstream calls (timeout + client-disconnect), dispatches, and returns the list. It is
// SECURITY-relevant: it must degrade to an empty list, never throw, on any failure.
import { anySignal, UPSTREAM_TIMEOUT_MS } from "../_upstream";
import { resolveWarnings } from "@/lib/warnings/dispatch";

export const dynamic = "force-dynamic";

/** Bound a single dispatch: abort when the client disconnects (forwarded request signal)
 *  OR when our wall-clock budget elapses, whichever comes first. */
function upstreamSignal(signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  return signal ? anySignal([signal, timeout]) : timeout;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));
  const country = (url.searchParams.get("country") || "").toUpperCase();
  const name = url.searchParams.get("name") || "";
  const admin1 = url.searchParams.get("admin1") || "";
  try {
    const warnings = await resolveWarnings({
      lat,
      lon,
      country,
      name,
      admin1,
      signal: upstreamSignal(req.signal),
    });
    return Response.json({ warnings });
  } catch {
    return Response.json({ warnings: [] });
  }
}
