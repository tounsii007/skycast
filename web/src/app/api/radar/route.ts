// Same-origin radar FRAME LIST for one licence-safe provider (lib/radar/providers.ts):
//   /api/radar?provider=dwd → { provider, frames: [{ time, token }] }  (observed frames, last ~2 h)
// The tiles themselves stream through /api/tiles/radar/<provider>/<token>/<z>/<x>/<y>.png.
// Short cache (60 s): the services publish a new frame every 2–6 minutes.
import { withApiCounter } from "@/lib/api-stats";
import { isRadarProviderId } from "@/lib/radar/providers";
import { getRadarFrames } from "@/lib/radar/frames-server";

async function __GET(req: Request): Promise<Response> {
  const provider = new URL(req.url).searchParams.get("provider");
  if (!isRadarProviderId(provider)) {
    return Response.json({ error: "unknown_provider" }, { status: 400, headers: { "cache-control": "no-store" } });
  }
  try {
    const payload = await getRadarFrames(provider);
    return Response.json(payload, { headers: { "cache-control": "public, max-age=60, s-maxage=60" } });
  } catch {
    return Response.json({ error: "upstream_unavailable" }, { status: 502, headers: { "cache-control": "no-store" } });
  }
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("radar", "GET", __GET);
