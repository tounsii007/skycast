// Shared client helper: get the browser's current position, reverse-geocode it to the
// nearest real town (/api/revgeo), and hand back a normalized place. Used by both the
// on-open auto-detect (GeolocateOnLoad) and the manual "locate me" button (LocateButton).

export interface DetectedPlace {
  name: string; lat: number; lon: number; countryCode: string; slug: string; countrySlug: string;
  /** City this district belongs to (e.g. Wehrda → Marburg an der Lahn). */
  parent?: string | null;
  /** Exact street at the user's GPS point (e.g. "Neue Kasseler Straße"), when resolvable. */
  address?: string | null;
}

export function getPosition(opts?: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("geolocation-unavailable"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true, timeout: 10000, maximumAge: 0, ...opts,
    });
  });
}

export async function reverseGeocodeCoords(lat: number, lon: number): Promise<DetectedPlace | null> {
  const res = await fetch(`/api/revgeo?lat=${lat}&lon=${lon}`);
  const data = await res.json();
  const p = data?.place;
  if (!p) return null;
  // Keep the user's EXACT GPS coords (not the district-node coords the DB returns) so the
  // map/weather center on the real spot; the DB place only supplies the name/slug/parent.
  return { name: p.name, lat, lon, countryCode: p.countryCode, slug: p.slug, countrySlug: p.countrySlug, parent: p.parent ?? null, address: p.address ?? null };
}

// Build the dashboard URL that makes the SSR hero/cards follow a detected place.
export function placeToDashboardUrl(locale: string, p: DetectedPlace): string {
  const qs = new URLSearchParams({ lat: String(p.lat), lon: String(p.lon), name: p.name, cc: p.countryCode });
  if (p.parent) qs.set("parent", p.parent);
  // The street address is NOT put in the URL — the overview re-resolves it from lat/lon
  // server-side (revgeo_cache), so a hand-edited ?addr=… can never spoof what's displayed.
  return `/${locale}?${qs.toString()}`;
}
