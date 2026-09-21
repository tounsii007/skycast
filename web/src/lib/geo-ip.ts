import type { GeoPlace } from "./types";
import { extData } from "@/app/api/_upstream";

interface IpResult {
  lat: number;
  lon: number;
  name: string;
  country: string;
  cc: string;
  admin1?: string;
  tz: string;
  /**
   * True only when the provider actually named a CITY. `name` falls back to the region
   * and then the country, so a country-only hit still arrives with a non-empty name
   * ("France") that reads exactly like a real city fix — but its coordinates are the
   * provider's country/capital centroid, not the visitor. Those must never win over a
   * later provider that knows the actual city, so they are kept only as `coarse`.
   */
  precise: boolean;
}

// Generic name used only when NO provider resolves a real city/region — a bare coordinate
// fix. Callers treat a place with this name as "unnamed" (not a user choice), so it can be
// upgraded by a later precise fix or reverse-geocode without clobbering a real selection.
export const IP_FALLBACK_NAME = "Current location";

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

// Per-provider budget (21.09.2026). The three calls run one after another and had NO timeout, so a
// hanging provider held the /api/location request (and its socket to the Java proxy) open for as
// long as the HTTP stack allowed — on a route hit ~14,000 times a day, mostly by scraper fleets.
// Three seconds each bounds the worst case at ~9 s; a chain that slow simply ends as "no fix" (204).
const PROVIDER_TIMEOUT_MS = 3000;
const withTimeout = (): RequestInit => ({ signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS) });

async function fromIpwhois(f: typeof fetch, ip?: string): Promise<IpResult | null> {
  const res = await f(extData(`https://ipwho.is/${enc(ip)}`), withTimeout());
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
    name: (j.city || j.region || j.country || IP_FALLBACK_NAME) as string,
    country: (j.country as string) || "",
    cc: (j.country_code as string) || "",
    admin1: (j.region as string) || undefined,
    tz: (typeof tz === "object" ? tz?.id : tz) || "auto",
    precise: !!j.city,
  };
}

async function fromIpapi(f: typeof fetch, ip?: string): Promise<IpResult | null> {
  const res = await f(extData(`https://ipapi.co/${ip ? `${enc(ip)}/` : ""}json/`), withTimeout());
  if (!res.ok) return null;
  const j = (await res.json()) as Record<string, unknown>;
  if (j.error) return null;
  const lat = num(j.latitude);
  const lon = num(j.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return {
    lat,
    lon,
    name: (j.city || j.region || j.country_name || IP_FALLBACK_NAME) as string,
    country: (j.country_name as string) || "",
    cc: (j.country_code as string) || "",
    admin1: (j.region as string) || undefined,
    tz: (j.timezone as string) || "auto",
    precise: !!j.city,
  };
}

async function fromGeojs(f: typeof fetch, ip?: string): Promise<IpResult | null> {
  const res = await f(extData(`https://get.geojs.io/v1/ip/geo${ip ? `/${enc(ip)}` : ""}.json`), withTimeout());
  if (!res.ok) return null;
  const j = (await res.json()) as Record<string, unknown>;
  const lat = num(j.latitude);
  const lon = num(j.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return {
    lat,
    lon,
    name: (j.city || j.region || j.country || IP_FALLBACK_NAME) as string,
    country: (j.country as string) || "",
    cc: (j.country_code as string) || "",
    admin1: (j.region as string) || undefined,
    tz: (j.timezone as string) || "auto",
    precise: !!j.city,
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
  // Prefer a provider that actually resolved a CITY — GeoJS (tried first, most reliable
  // server-side) often returns valid coordinates but an EMPTY city, which would surface as
  // the bare "Current location" placeholder even though a later provider (ipapi /
  // ipwho.is) knows the city. Keep the first valid-coordinate result as a coarse fallback
  // and only return it if NONE of the providers resolve an actual city.
  //
  // The gate tests `r.precise`, NOT just a non-empty name: `name` falls back to region and
  // then country, so a country-only hit ("France", at the country centroid) used to short-
  // circuit the loop and be returned as if it were a real city — the other providers, which
  // may well know the city, were never even tried.
  let coarse: GeoPlace | null = null;
  for (const provider of [fromGeojs, fromIpapi, fromIpwhois]) {
    try {
      const r = await provider(fetchImpl, ip);
      if (!r || (r.lat === 0 && r.lon === 0)) continue;
      if (r.precise && r.name && r.name !== IP_FALLBACK_NAME) return toPlace(r);
      coarse ??= toPlace(r);
    } catch {
      /* try the next provider */
    }
  }
  return coarse;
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
    // 204 = the server could not place this address (no body to parse).
    if (!res.ok || res.status === 204) return null;
    const j = (await res.json()) as Partial<GeoPlace> & { error?: boolean };
    if (j.error || typeof j.latitude !== "number" || typeof j.longitude !== "number") {
      return null;
    }
    return j as GeoPlace;
  } catch {
    return null;
  }
}
