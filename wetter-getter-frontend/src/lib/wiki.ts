import "server-only";

// City-specific photos from Wikidata's P18 "image" property (the article's real
// photograph — skyline / monument / old town — NOT the coat of arms that Wikipedia's
// summary thumbnail often returns). Resolves a Commons filename to a 1280px thumb via
// Special:FilePath. Cached a week; falls back to null so callers use a curated/country
// image. This is what makes long-tail cities (Frankfurt→skyline, Monastir→Ribat,
// Bizerte→old port) show the correct picture instead of a guessed stock photo.

// Commons filename → 1280px thumbnail (Special:FilePath resolves + resizes).
export const commonsImage = (name: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=1280`;
const filePath = commonsImage;

async function p18(title: string, site: string): Promise<string | null> {
  const url =
    `https://www.wikidata.org/w/api.php?action=wbgetentities&sites=${site}` +
    `&titles=${encodeURIComponent(title)}&props=claims&format=json`;
  const res = await fetch(url, {
    next: { revalidate: 604800 },
    headers: { "User-Agent": "WetterGetter.de/1.0 (weather app)" },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const ents = data?.entities ?? {};
  for (const id of Object.keys(ents)) {
    if (id.startsWith("-")) continue; // "-1" = title has no entity
    const claim = ents[id]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    if (typeof claim === "string" && claim) return filePath(claim);
  }
  return null;
}

const cache = new Map<string, string | null>();

export async function wikiCityImage(name: string): Promise<string | null> {
  if (!name) return null;
  if (cache.has(name)) return cache.get(name)!;
  // German-first product → try dewiki, then enwiki, then frwiki.
  for (const site of ["dewiki", "enwiki", "frwiki"]) {
    try {
      const img = await p18(name, site);
      if (img) { cache.set(name, img); return img; }
    } catch { /* try next site */ }
  }
  cache.set(name, null);
  return null;
}
