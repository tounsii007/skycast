import { NextRequest, NextResponse } from "next/server";
import { searchPlaces, cityDistricts, flagEmoji } from "@/lib/db";
import { searchAliases } from "@/lib/place-aliases";
import { CITIES } from "@/lib/cities";

// Results depend ONLY on `q` and the place data is effectively static, so the response is
// safely shareable: a CDN/proxy caches each query for a day and keeps serving the stale copy
// for a week while it revalidates in the background — repeated prefixes ("ber", "lon", "so")
// never hit Postgres twice. The browser also honours this for its own back-and-forth typing.
const CACHE_HEADERS = { "Cache-Control": "public, max-age=60, s-maxage=86400, stale-while-revalidate=604800" };

// How many results the dropdown may show. The client list scrolls, so this isn't bound by
// visible rows — it's the ceiling on namesakes + districts a single query returns.
const MAX_RESULTS = 20;

// Autocomplete: query the Postgres places store (5M rows). Falls back to the curated
// flagship city list when the DB is unavailable so search always returns something.
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json({ results: [] }, { headers: CACHE_HEADERS });

  // Optional home-country bias (the visitor's detected country, e.g. "TN"): lifts local places
  // above bigger foreign namesakes. Part of the query string so the CDN caches per (q, cc).
  const cc = (req.nextUrl.searchParams.get("cc") ?? "").trim();

  let places = await searchPlaces(q, MAX_RESULTS, cc || null);

  const dbResults = places.map((p) => ({
    id: p.id,
    name: p.name,
    country: p.country,
    countryCode: p.countryCode,
    flag: flagEmoji(p.countryCode),
    lat: p.latitude,
    lon: p.longitude,
    slug: p.slug, // the DB slug (matches resolvePlaceBySlug); re-slugifying broke ö→oe cities
    population: p.population,
    parent: p.parent ?? null, // which city this district/village belongs to
  }));

  // Famous islands/regions (Djerba, Mallorca, Teneriffa …) aren't populated places in the
  // DB — inject curated aliases FIRST so they rank above unrelated same-named hamlets.
  const aliasResults = searchAliases(q).map((a, i) => ({
    id: -1 - i, name: a.name, country: a.country, countryCode: a.countryCode,
    flag: flagEmoji(a.countryCode), lat: a.lat, lon: a.lon, slug: a.slug, population: a.population,
    parent: null as string | null,
  }));
  const seen = new Set(aliasResults.map((a) => `${a.slug}|${a.countryCode}`));
  let results = [...aliasResults, ...dbResults.filter((r) => !seen.has(`${r.slug}|${r.countryCode}`))].slice(0, MAX_RESULTS);

  // Searching a CITY also surfaces its top districts ("gießen" → Gießen, Wieseck,
  // Kleinlinden …), each tagged with the city as parent.
  const top = results[0];
  if (top && (top.population ?? 0) >= 50000) {
    const districts = await cityDistricts(top.lat, top.lon, top.countryCode, 6, top.name);
    if (districts.length) {
      const have = new Set(results.map((r) => r.name.toLowerCase()));
      const extra = districts
        .filter((d) => !have.has(d.name.toLowerCase()))
        .map((d) => ({
          id: d.id, name: d.name, country: top.country, countryCode: d.countryCode,
          flag: flagEmoji(d.countryCode), lat: d.latitude, lon: d.longitude, slug: d.slug,
          population: d.population, parent: top.name as string | null,
        }));
      results = [...results.slice(0, MAX_RESULTS - extra.length), ...extra];
    }
  }

  if (results.length === 0) {
    const ql = q.toLowerCase();
    results = CITIES.filter((c) => c.name.toLowerCase().includes(ql) || c.country.toLowerCase().includes(ql))
      .slice(0, MAX_RESULTS)
      .map((c) => ({
        id: 0,
        name: c.name,
        country: c.country,
        countryCode: c.countryCode,
        flag: flagEmoji(c.countryCode),
        lat: c.lat,
        lon: c.lon,
        slug: c.slug,
        population: c.population ?? null,
        parent: null as string | null,
      }));
  }

  return NextResponse.json({ results }, { headers: CACHE_HEADERS });
}
