// Reverse place lookup against the Postgres place store: /api/place?lat&lon → the
// NEAREST curated place with its FULL name (e.g. "Marburg an der Lahn", not the geocoder's
// bare "Marburg") and its admin1 region name. The client uses this to enrich a detected /
// clicked place so the hero shows the full name + region for every place, not just the ones
// whose source happened to carry admin1. Runs on the DB-connected tier; degrades to 503.
import { withApiCounter } from "@/lib/api-stats";
import { nearestNamedPlace, regionDisplayName } from "@/lib/db/seo";
import { cityPath } from "@/lib/seo/place-format";
import { jsonError } from "../_upstream";

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return jsonError("bad_coords", 400);
  }
  try {
    const city = await nearestNamedPlace(lat, lon);
    if (!city) return Response.json({ place: null }, { headers: { "cache-control": "public, max-age=3600" } });
    const admin1 = city.region ? await regionDisplayName(city.countryCode, city.region) : null;
    return Response.json(
      {
        place: {
          name: city.name,
          admin1,
          countryCode: city.countryCode,
          lat: city.lat,
          lon: city.lon,
          // The place's CANONICAL /weather path (region-qualified for a shadowed same-name twin,
          // DB exonym slug where there is one). The client turns it into any vertical's per-city
          // URL with a single "/weather/" → "/<vertical>/" swap, which is how the specialist
          // hubs ("Heat stress worldwide", "Fire weather", …) can offer a link straight to the
          // visitor's OWN city. Building that path client-side would mean shipping the slug
          // rules + exonym table to the browser, so it is derived here where they already live.
          path: cityPath(city),
          // The DB's IANA zone — the client feeds it back into getForecast() so the local clock
          // survives a MET Norway fallback (which otherwise gets a longitude-guessed fixed
          // offset: no half-hour zones, no DST). Omitted when the row has none.
          ...(city.timezone ? { timezone: city.timezone } : {}),
        },
      },
      { headers: { "cache-control": "public, max-age=3600, s-maxage=86400" } },
    );
  } catch (err) {
    console.error("[/api/place] db error:", (err as Error).message);
    return jsonError("db_unavailable", 503);
  }
}

export const GET = withApiCounter("place", "GET", __GET);
