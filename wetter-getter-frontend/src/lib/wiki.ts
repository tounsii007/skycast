import "server-only";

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

// Wikidata QID → P18 image (Commons filename).
async function qidToP18(qid: string): Promise<string | null> {
  const d = await jget(`https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&origin=*&entity=${qid}&property=P18`);
  const f = d?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
  return typeof f === "string" && f ? f : null;
}

const cache = new Map<string, string | null>();

export async function wikiCityImage(name: string): Promise<string | null> {
  if (!name) return null;
  if (cache.has(name)) return cache.get(name)!;
  // German-first product → try dewiki, then enwiki, then frwiki.
  for (const lang of ["de", "en", "fr"]) {
    try {
      const qid = await titleToQid(name, lang);
      if (!qid) continue;
      const file = await qidToP18(qid);
      if (file) { const url = commonsImage(file); cache.set(name, url); return url; }
    } catch { /* try next site */ }
  }
  cache.set(name, null);
  return null;
}
