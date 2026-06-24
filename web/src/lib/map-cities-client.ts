// Client-safe map-data fetchers. The browser asks the SERVER to do the worldwide
// city/anchor selection (/api/map/*), so the heavy dataset never enters the
// client bundle. `City`/`CountryAnchor` are TYPE-only imports (erased at build),
// so importing this module ships no data — just two tiny fetch helpers.
import type { City } from "@/lib/world-cities";
import type { CountryAnchor } from "@/lib/map-cities";

export type { CountryAnchor };

export interface MapBounds {
  /** west / min longitude */ w: number;
  /** south / min latitude */ s: number;
  /** east / max longitude */ e: number;
  /** north / max latitude */ n: number;
}

/** Cities to render in the current map view. The server applies the population
 *  floor for the zoom, the (antimeridian-aware) bbox filter, the sort and the
 *  cap; `cap` is viewport-derived so the client supplies it. Throws on a non-OK
 *  response (the caller surfaces the retry toast); aborts propagate as usual. */
export async function fetchMapCities(
  b: MapBounds,
  zoom: number,
  cap: number,
  signal?: AbortSignal,
): Promise<City[]> {
  const qs = new URLSearchParams({
    w: String(b.w),
    s: String(b.s),
    e: String(b.e),
    n: String(b.n),
    z: String(zoom),
    cap: String(cap),
  });
  const res = await fetch(`/api/map/places?${qs.toString()}`, { signal });
  if (!res.ok) throw new Error(`map_places_${res.status}`);
  const data = (await res.json()) as { cities?: City[] };
  return data.cities ?? [];
}

/** The per-country label anchors (population-weighted centroids) — a small global
 *  summary fetched ONCE on map mount, then filtered to the view client-side. */
export async function fetchCountryAnchors(signal?: AbortSignal): Promise<CountryAnchor[]> {
  const res = await fetch("/api/map/anchors", { signal });
  if (!res.ok) throw new Error(`map_anchors_${res.status}`);
  const data = (await res.json()) as { anchors?: CountryAnchor[] };
  return data.anchors ?? [];
}
