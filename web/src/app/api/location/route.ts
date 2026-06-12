import { resolveIpLocation } from "@/lib/geo-ip";

// The result depends on the caller's IP, so never cache it.
export const dynamic = "force-dynamic";

/** The client's public IP, or undefined for localhost/private (so the provider
 * geolocates the server's own IP — correct for local dev on the user's box). */
function clientIp(req: Request): string | undefined {
  const xff = req.headers.get("x-forwarded-for");
  const ip = (xff ? xff.split(",")[0].trim() : "") || req.headers.get("x-real-ip") || "";
  if (
    !ip ||
    ip === "::1" ||
    ip.startsWith("127.") ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    ip.startsWith("172.16.") ||
    ip.startsWith("::ffff:127.")
  ) {
    return undefined;
  }
  return ip;
}

export async function GET(req: Request) {
  const place = await resolveIpLocation(fetch, clientIp(req));
  return place
    ? Response.json(place)
    : Response.json({ error: true }, { status: 502 });
}
