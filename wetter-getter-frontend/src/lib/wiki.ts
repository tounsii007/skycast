import "server-only";
import { haversineKm, isCityPhotoUrl as isPhoto } from "./utils";

// City-specific photos from Wikidata's P18 "image" property (the article's real
// photograph — skyline / monument / old town — NOT the coat of arms that Wikipedia's
// summary thumbnail often returns). Resolves a Commons filename to a 1280px thumb via
// Special:FilePath. Cached a week; falls back to null so callers use a curated/country
// image. This is what makes long-tail cities (Frankfurt→skyline, Monastir→Ribat,
// Bizerte→old port, Marburg an der Lahn→old town) show the correct picture.

// Commons filename → 1280px thumbnail (Special:FilePath resolves + resizes).
export const commonsImage = (name: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=1280`;

async function jget(url: string): Promise<any> {
  const res = await fetch(url, {
    next: { revalidate: 604800 },
    headers: { "User-Agent": "WetterGetter.de/1.0 (weather app)" },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

// Wikipedia title → Wikidata QID, FOLLOWING redirects (redirects=1) — essential because
// many official city names are redirects (e.g. "Marburg an der Lahn" → "Marburg").
async function titleToQid(name: string, lang: string): Promise<string | null> {
  const d = await jget(
    `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*` +
    `&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=${encodeURIComponent(name)}`
  );
  const page: any = Object.values(d?.query?.pages || {})[0];
  return page?.pageprops?.wikibase_item ?? null;
}

// Wikidata QID → P18 image (Commons filename) + P625 coordinate (to VERIFY the article
// is the right place). A bare title like "Monastir" or "Kalifornien" resolves to the
// GLOBALLY FAMOUS namesake (Monastir/Tunisia, California/USA) — so without a coordinate
// check a same-name place in another country gets the wrong photo. One call returns both.
async function qidToImageAndCoord(qid: string): Promise<{ file: string | null; lat: number | null; lon: number | null }> {
  const d = await jget(`https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&origin=*&entity=${qid}&property=P18|P625`);
  const f = d?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
  const c = d?.claims?.P625?.[0]?.mainsnak?.datavalue?.value;
  return {
    file: typeof f === "string" && f ? f : null,
    lat: typeof c?.latitude === "number" ? c.latitude : null,
    lon: typeof c?.longitude === "number" ? c.longitude : null,
  };
}

// Max distance (km) between the resolved place and the Wikidata article's coordinate for
// the article's photo to count as "this place". 75 km comfortably covers a large metro /
// imprecise centroid while rejecting a same-name place in another country (Monastir TN vs
// IT ≈ 600 km; California vs the German "Kalifornien" ≈ 9000 km).
const MAX_MATCH_KM = 75;

// Fallback when Wikidata has no P18: the Wikipedia article's own lead PHOTO (pageimage),
// resized to 1280px, plus the article's coordinate for verification. Many mid-size towns
// (Béja, Teboulba, …) have a lead photo even though their Wikidata entity has no image.
async function wikiPageImage(name: string, site: string): Promise<{ url: string; lat: number | null; lon: number | null } | null> {
  const d = await jget(
    `https://${site}.wikipedia.org/w/api.php?action=query&format=json&origin=*` +
    `&prop=pageimages|coordinates&piprop=thumbnail&pithumbsize=1280&redirects=1&titles=${encodeURIComponent(name)}`
  );
  const page: any = Object.values(d?.query?.pages || {})[0];
  const url = page?.thumbnail?.source;
  if (typeof url !== "string" || !url || !isPhoto(url)) return null;
  const co = page?.coordinates?.[0];
  return { url, lat: typeof co?.lat === "number" ? co.lat : null, lon: typeof co?.lon === "number" ? co.lon : null };
}

const cache = new Map<string, string | null>();

/** The article photo for a place BY NAME, verified against the place's coordinates when
 *  they are provided (so a same-name place in another country is rejected → null, and the
 *  hero shows a weather-mood gradient instead of a wrong photo). Without coordinates it
 *  behaves as before (best-effort, name only). Prefers Wikidata's curated P18 image, then
 *  falls back to the Wikipedia article's lead photo (filtered to exclude logos/arms/maps). */
export async function wikiCityImage(name: string, lat?: number, lon?: number): Promise<string | null> {
  if (!name) return null;
  const verify = typeof lat === "number" && typeof lon === "number";
  const ck = verify ? `${name}@${lat!.toFixed(2)},${lon!.toFixed(2)}` : name;
  if (cache.has(ck)) return cache.get(ck)!;
  const near = (a: number | null, b: number | null) =>
    !verify || (a != null && b != null && haversineKm(lat!, lon!, a, b) <= MAX_MATCH_KM);
  // German-first product → try dewiki, then enwiki, then frwiki.
  for (const site of ["de", "en", "fr"]) {
    try {
      const qid = await titleToQid(name, site);
      if (!qid) continue;
      const { file, lat: wLat, lon: wLon } = await qidToImageAndCoord(qid);
      // 1) Wikidata P18 (curated "image"), coordinate-gated (see MAX_MATCH_KM).
      if (file && near(wLat, wLon)) {
        const url = commonsImage(file);
        cache.set(ck, url);
        return url;
      }
      // 2) Fallback: the Wikipedia article's lead photo. Verify against the pageimage's own
      //    coordinate, else the Wikidata P625 — so a wrong-country namesake is still rejected.
      const pi = await wikiPageImage(name, site);
      if (pi && near(pi.lat ?? wLat, pi.lon ?? wLon)) {
        cache.set(ck, pi.url);
        return pi.url;
      }
    } catch { /* try next site */ }
  }
  cache.set(ck, null);
  return null;
}
