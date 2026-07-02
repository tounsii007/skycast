import { NextRequest, NextResponse } from "next/server";
import { searchPlaces, flagEmoji } from "@/lib/db";
import { searchAliases } from "@/lib/place-aliases";
import { CITIES } from "@/lib/cities";

// Autocomplete: query the Postgres places store (5M rows). Falls back to the curated
// flagship city list when the DB is unavailable so search always returns something.
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json({ results: [] });

  let places = await searchPlaces(q, 8);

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
  let results = [...aliasResults, ...dbResults.filter((r) => !seen.has(`${r.slug}|${r.countryCode}`))].slice(0, 8);

  if (results.length === 0) {
    const ql = q.toLowerCase();
    results = CITIES.filter((c) => c.name.toLowerCase().includes(ql) || c.country.toLowerCase().includes(ql))
      .slice(0, 8)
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

  return NextResponse.json({ results });
}
