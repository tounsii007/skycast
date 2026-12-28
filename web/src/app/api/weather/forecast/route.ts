import { withApiCounter } from "@/lib/api-stats";
import { safeTimeZone } from "@/lib/intl-cache";
import { isSameRequestOrigin } from "@/lib/request-origin";
import { fetchControlledWeather } from "@/lib/server/controlled-weather";

const responseHeaders = { "cache-control": "private, no-store" };
const trustProxy = process.env.WEATHERVIO_TRUSTED_PROXY === "true";

async function readLocation(req: Request): Promise<Record<string, unknown> | null> {
  if (req.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json" || !req.body) return null;
  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let content = "";
  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      bytes += chunk.value.byteLength;
      if (bytes > 1024) {
        await reader.cancel();
        return null;
      }
      content += decoder.decode(chunk.value, { stream: true });
    }
    const body: unknown = JSON.parse(content + decoder.decode());
    return typeof body === "object" && body !== null && !Array.isArray(body) ? body as Record<string, unknown> : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

async function forecast(req: Request): Promise<Response> {
  if (!isSameRequestOrigin(req, trustProxy)) {
    return Response.json({ error: "forbidden_origin" }, { status: 403, headers: responseHeaders });
  }
  const { lat, lon, country, timezone } = await readLocation(req) ?? {};
  if (typeof lat !== "number" || !Number.isFinite(lat) || Math.abs(lat) > 90
      || typeof lon !== "number" || !Number.isFinite(lon) || Math.abs(lon) > 180
      || (country !== undefined && (typeof country !== "string" || !/^[A-Za-z]{2}$/.test(country)))) {
    return Response.json({ error: "bad_coords" }, { status: 400, headers: responseHeaders });
  }
  const purpose = `${req.headers.get("purpose") ?? ""} ${req.headers.get("sec-purpose") ?? ""}`;
  const view = await fetchControlledWeather({
    lat, lon, country: country?.toUpperCase(), timezone: safeTimeZone(typeof timezone === "string" ? timezone : undefined),
    days: 5, current: true,
    cacheOnly: /\bprefetch\b/i.test(purpose),
  }, req.signal);
  return view
    ? Response.json(view.result, { headers: responseHeaders })
    : new Response(null, { status: 204, headers: responseHeaders });
}

export const POST = withApiCounter("controlled-weather", "POST", forecast);
