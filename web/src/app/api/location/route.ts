import { withApiCounter } from "@/lib/api-stats";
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
  // IPv4-mapped IPv6 comes in two equivalent forms: dotted (::ffff:192.168.0.1)
  // AND hex (::ffff:c0a8:0001). De-map BOTH to the embedded v4 so private/
  // loopback/link-local mapped addresses (e.g. ::ffff:7f00:0001 = 127.0.0.1) are
  // re-checked by the v4 rules below and never leak to an external geo provider.
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) ip = mapped[1];
  const mappedHex = ip.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (mappedHex) {
    const hi = parseInt(mappedHex[1], 16);
    const lo = parseInt(mappedHex[2], 16);
    ip = `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
  }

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

/**
 * STRICT IPv4 / IPv6 literal check. The header value (X-Forwarded-For /
 * X-Real-IP) is fully attacker-controlled, so before it is ever interpolated
 * into a third-party provider URL we require it to be a bare IP literal —
 * nothing else. This rejects hostnames, URL-injection payloads
 * ("1.1.1.1#@evil.com"), path traversal ("../../foo"), and any other crafted
 * string; only a real IP can reach the providers. (isPrivateOrReserved below
 * still further excludes private/reserved literals.)
 */
function isIpLiteral(raw: string): boolean {
  // Strip a zone id (fe80::1%eth0) before validating the address itself.
  const ip = raw.split("%")[0];
  // IPv4: four 0–255 octets, no leading zeros beyond a single "0".
  const v4 = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) return v4.slice(1).every((o) => Number(o) <= 255 && String(Number(o)) === o);
  // IPv6: hex groups separated by ":", optional "::" compression and an
  // optional trailing IPv4-mapped tail (::ffff:1.2.3.4). Must contain a colon.
  if (!ip.includes(":")) return false;
  const v4tail = "(\\d{1,3}\\.){3}\\d{1,3}";
  const g = "[0-9a-fA-F]{1,4}";
  const re = new RegExp(
    `^(` +
      `(${g}:){7}${g}` + // full 8 groups
      `|(${g}:){1,7}:` + // leading groups then ::
      `|(${g}:){1,6}:${g}` +
      `|(${g}:){1,5}(:${g}){1,2}` +
      `|(${g}:){1,4}(:${g}){1,3}` +
      `|(${g}:){1,3}(:${g}){1,4}` +
      `|(${g}:){1,2}(:${g}){1,5}` +
      `|${g}:((:${g}){1,6})` +
      `|:((:${g}){1,7}|:)` + // ::, ::1, etc.
      `|(${g}:){1,6}${v4tail}` + // IPv4-mapped (a:b:...:1.2.3.4)
      `|::(ffff:)?${v4tail}` + // ::ffff:1.2.3.4 / ::1.2.3.4
    `)$`,
  );
  return re.test(ip);
}

/** The client's public IP, or undefined for localhost/private/reserved (so the
 * provider geolocates the server's own IP — correct for local dev on the user's
 * box). NOTE: X-Forwarded-For is only trustworthy for the first hop behind a
 * trusted proxy — a client can spoof it — so we still derive the IP from it
 * (platform-dependent) but never forward an obviously reserved/private address,
 * NOR any non-IP/crafted string, to the external providers. */
function clientIp(req: Request): string | undefined {
  const xff = req.headers.get("x-forwarded-for");
  const ip = (xff ? xff.split(",")[0].trim() : "") || req.headers.get("x-real-ip") || "";
  // Must be a strict IP literal AND not private/reserved; otherwise omit it.
  if (!ip || !isIpLiteral(ip) || isPrivateOrReserved(ip)) return undefined;
  return ip;
}

/**
 * May we ask a provider to geolocate OUR OWN outbound IP (the `ip`-less call)?
 * Only in local development, where the server IS the user's machine — that is the
 * one case where the server's IP genuinely is the visitor's location.
 *
 * In production it must NEVER happen. The providers answer such a call with the
 * DATACENTRE's location, and the app then presents it as the visitor's own city —
 * indistinguishable from a real fix once it has been reverse-geocoded. Measured on
 * weathervio.com: the VPS IP 87.106.30.105 resolves to `country: France` at
 * 48.8582/2.3387, which surfaced to every visitor as "Paris 01 Louvre" and was even
 * persisted over their saved place. Returning "unknown" is strictly better than
 * returning a confident wrong answer: the caller keeps the SSR anchor / the saved
 * place, and the visitor can still pick a city or use the precise "My location" button.
 */
const ALLOW_SELF_GEOLOCATION = process.env.NODE_ENV !== "production";

async function __GET(req: Request) {
  const ip = clientIp(req);
  // No usable client IP (missing/private/reserved/crafted header — e.g. a proxy hop that
  // dropped the real address). Do NOT fall back to geolocating ourselves in production.
  if (!ip && !ALLOW_SELF_GEOLOCATION) {
    return Response.json({ error: true, reason: "no-client-ip" }, { status: 502 });
  }
  const place = await resolveIpLocation(fetch, ip);
  // No provider could place this address → 204, not 502 (21.09.2026). 96 % of the 14,405 502s in
  // 43 h went to Alibaba/Tencent datacentre addresses with browser UAs — scraper fleets whose IPs
  // no geo database maps to a city. "We don't know where you are" is an answer, not a gateway
  // failure; as a 502 it drowned the real faults in the error log. The client already treats any
  // non-place answer as "no fix" and keeps the SSR anchor / saved place.
  return place ? Response.json(place) : new Response(null, { status: 204 });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("location", "GET", __GET);
