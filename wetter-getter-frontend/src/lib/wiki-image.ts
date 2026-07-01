import "server-only";
import { CITY_IMAGES, imgUrl, imageForPlace } from "./city-images";

// Per-city imagery for the long tail (every German town/village, not just the curated
// flagship set). Strategy: Wikipedia page → Wikidata entity → P18 "image" (a real
// representative PHOTO, unlike pageimages which returns the coat-of-arms for towns) →
// Wikimedia Commons FilePath (server-resized). Cached in-process + via the fetch cache.

const cache = new Map<string, string | null>();

async function jget(url: string): Promise<any> {
  const res = await fetch(url, {
    headers: { "user-agent": "WetterGetter.de/1.0 (weather app; city imagery)" },
    next: { revalidate: 604800 }, // 1 week — city photos are stable
  });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

// Resolve a place name to a Wikidata P18 photo URL, or null if none exists.
export async function wikiCityImage(name: string, lang = "de"): Promise<string | null> {
  const key = `${lang}:${name}`;
  if (cache.has(key)) return cache.get(key)!;
  try {
    // 1) Wikipedia title (redirects followed) → Wikidata QID.
    const wp = await jget(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=${encodeURIComponent(name)}`);
    const page: any = Object.values(wp?.query?.pages || {})[0];
    const qid = page?.pageprops?.wikibase_item;
    if (!qid) { cache.set(key, null); return null; }
    // 2) Wikidata P18 (representative photograph) → Commons filename.
    const wd = await jget(`https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&origin=*&entity=${qid}&property=P18`);
    const file = wd?.claims?.P18?.[0]?.mainsnak?.datavalue?.value as string | undefined;
    if (!file) { cache.set(key, null); return null; }
    // 3) Commons FilePath, server-resized to a hero-friendly width.
    const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1280`;
    cache.set(key, url);
    return url;
  } catch {
    return null; // transient (don't poison the cache) — retry next request
  }
}

// Best image for a place: curated flagship photo → Wikidata P18 → confirmed fallback pool.
// German places (cc=DE) always query de.wikipedia (most complete for towns/villages).
export async function resolveCityImage(slug: string, cc: string | undefined, name: string, locale = "de"): Promise<string> {
  if (slug && CITY_IMAGES[slug]) return imgUrl(CITY_IMAGES[slug]);
  const lang = cc?.toUpperCase() === "DE" ? "de" : (locale === "fr" ? "fr" : locale === "de" ? "de" : "en");
  const w = await wikiCityImage(name, lang);
  if (w) return w;
  // Try the local-language Wikipedia as a second chance for non-DE places.
  if (lang !== "en") {
    const w2 = await wikiCityImage(name, "en");
    if (w2) return w2;
  }
  return imageForPlace(slug || "", cc, name);
}
