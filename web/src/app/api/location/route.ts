import { resolveIpLocation } from "@/lib/geo-ip";

// The result depends on the caller's IP, so never cache it.
export const dynamic = "force-dynamic";

/**
 * True for loopback / private / link-local / reserved addresses (IPv4 and IPv6,
 * including ::ffff: IPv4-mapped forms). We never forward these to the external
 * IP-geolocation providers — they identify nothing useful and could leak an
 * internal address. CIDR-aware so the full ranges (e.g. all of 172.16.0.0/12,
 * not just 172.16.x) are covered.
 */
function isPrivateOrReserved(raw: string): boolean {
  if (!raw) return true;
  // Strip a zone id (fe80::1%eth0) and an IPv4-mapped IPv6 prefix so the
  // embedded v4 address is checked against the v4 rules below.
  let ip = raw.split("%")[0].trim().toLowerCase();
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) ip = mapped[1];

  // IPv4
  const v4 = ip.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    if (a === 0 || a === 127) return true; // this-host / loopback
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local
    return false;
  }

  // IPv6
  if (ip === "::1" || ip === "::") return true; // loopback / unspecified
  if (ip.startsWith("fe80") || ip.startsWith("fe9") || ip.startsWith("fea") || ip.startsWith("feb"))
    return true; // fe80::/10 link-local
  if (ip.startsWith("fc") || ip.startsWith("fd")) return true; // fc00::/7 unique-local
  return false;
}

/** The client's public IP, or undefined for localhost/private/reserved (so the
 * provider geolocates the server's own IP — correct for local dev on the user's
 * box). NOTE: X-Forwarded-For is only trustworthy for the first hop behind a
 * trusted proxy — a client can spoof it — so we still derive the IP from it
 * (platform-dependent) but never forward an obviously reserved/private address
 * to the external providers. */
function clientIp(req: Request): string | undefined {
  const xff = req.headers.get("x-forwarded-for");
  const ip = (xff ? xff.split(",")[0].trim() : "") || req.headers.get("x-real-ip") || "";
  if (!ip || isPrivateOrReserved(ip)) return undefined;
  return ip;
}

export async function GET(req: Request) {
  const place = await resolveIpLocation(fetch, clientIp(req));
  return place
    ? Response.json(place)
    : Response.json({ error: true }, { status: 502 });
}
