import type { GeoPlace } from "./types";

interface IpResult {
  lat: number;
  lon: number;
  name: string;
  country: string;
  cc: string;
  admin1?: string;
  tz: string;
}

const num = (v: unknown): number => (typeof v === "number" ? v : Number(v));

function toPlace(r: IpResult): GeoPlace {
  return {
    id: Math.round(r.lat * 1000 + r.lon),
    name: r.name,
    latitude: r.lat,
    longitude: r.lon,
    country: r.country,
    countryCode: r.cc,
    admin1: r.admin1,
    timezone: r.tz,
  };
}

// Defense-in-depth: `ip` is ultimately derived from attacker-controlled request
// headers, so even though the route validates it as a strict IP literal we still
// percent-encode it before interpolation — a crafted/non-IP string can then
// never path- or query-inject into these third-party provider URLs.
const enc = (ip?: string): string => (ip ? encodeURIComponent(ip) : "");

async function fromIpwhois(f: typeof fetch, ip?: string): Promise<IpResult | null> {
  const res = await f(`https://ipwho.is/${enc(ip)}`);
  if (!res.ok) return null;
  const j = (await res.json()) as Record<string, unknown>;
  if (j.success === false) return null;
  const lat = num(j.latitude);
  const lon = num(j.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const tz = j.timezone as { id?: string } | string | undefined;
  return {
    lat,
    lon,
    name: (j.city || j.region || j.country || "Current location") as string,
    country: (j.country as string) || "",
    cc: (j.country_code as string) || "",
    admin1: (j.region as string) || undefined,
    tz: (typeof tz === "object" ? tz?.id : tz) || "auto",
  };
}

async function fromIpapi(f: typeof fetch, ip?: string): Promise<IpResult | null> {
  const res = await f(`https://ipapi.co/${ip ? `${enc(ip)}/` : ""}json/`);
  if (!res.ok) return null;
  const j = (await res.json()) as Record<string, unknown>;
  if (j.error) return null;
  const lat = num(j.latitude);
  const lon = num(j.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return {
    lat,
    lon,
    name: (j.city || j.region || j.country_name || "Current location") as string,
    country: (j.country_name as string) || "",
    cc: (j.country_code as string) || "",
    admin1: (j.region as string) || undefined,
    tz: (j.timezone as string) || "auto",
  };
}

async function fromGeojs(f: typeof fetch, ip?: string): Promise<IpResult | null> {
  const res = await f(`https://get.geojs.io/v1/ip/geo${ip ? `/${enc(ip)}` : ""}.json`);
  if (!res.ok) return null;
  const j = (await res.json()) as Record<string, unknown>;
  const lat = num(j.latitude);
  const lon = num(j.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return {
    lat,
    lon,
    name: (j.city || j.region || j.country || "Current location") as string,
    country: (j.country as string) || "",
    cc: (j.country_code as string) || "",
    admin1: (j.region as string) || undefined,
    tz: (j.timezone as string) || "auto",
  };
}

/**
 * SERVER-SIDE IP geolocation (keyless). Tries GeoJS, then ipapi.co, then
 * ipwho.is (GeoJS is the most reliable from a Node server). When `ip`
 * is omitted the provider geolocates the *caller's* IP — which, for a server
 * running on the user's own machine (local dev), is their location; in
 * production the route passes the client IP from X-Forwarded-For. Runs on the
 * server so there is no CORS / ad-blocker interference (those break direct
 * browser calls to IP APIs). `fetchImpl` is injectable for tests.
 */
export async function resolveIpLocation(
  fetchImpl: typeof fetch = fetch,
  ip?: string,
): Promise<GeoPlace | null> {
  for (const provider of [fromGeojs, fromIpapi, fromIpwhois]) {
    try {
      const r = await provider(fetchImpl, ip);
      if (r && !(r.lat === 0 && r.lon === 0)) return toPlace(r);
    } catch {
      /* try the next provider */
    }
  }
  return null;
}

/**
 * CLIENT-SIDE: ask our own same-origin `/api/location` route (which resolves
 * server-side). This avoids the CORS / ad-blocker failures of calling public IP
 * APIs directly from the browser. Returns a coarse `GeoPlace` or `null`.
 */
export async function detectIpLocation(
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): Promise<GeoPlace | null> {
  try {
    const res = await fetchImpl("/api/location", { signal });
    if (!res.ok) return null;
    const j = (await res.json()) as Partial<GeoPlace> & { error?: boolean };
    if (j.error || typeof j.latitude !== "number" || typeof j.longitude !== "number") {
      return null;
    }
    return j as GeoPlace;
  } catch {
    return null;
  }
}
