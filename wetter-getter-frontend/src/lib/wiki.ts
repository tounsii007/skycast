import "server-only";
import { haversineKm, isCityPhotoUrl as isPhoto, namesLooselyMatch } from "./utils";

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
  // One retry with a short backoff on rate-limit / transient upstream errors (429, 5xx).
  // Wikimedia throttles bursts; a bare failure here would otherwise poison the negative
  // cache in wikiCityImage and drop a city's photo until the server restarts.
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(url, {
      next: { revalidate: 604800 },
      headers: { "User-Agent": "WetterGetter.de/1.0 (weather app)" },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return res.json();
    if (attempt === 0 && (res.status === 429 || res.status >= 500)) {
      await new Promise((r) => setTimeout(r, 600));
      continue;
    }
    throw new Error(String(res.status));
  }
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

// All language-article titles for a Wikidata QID, so the pageimage fallback fetches the
// EXACT title on each wiki (dewiki "Beja (Tunesien)" vs enwiki "Béja") instead of guessing
// the accented place name. Returns { de: "Beja (Tunesien)", en: "Béja", ar: "باجة", … }.
async function qidSitelinks(qid: string, langs: string[]): Promise<Record<string, string>> {
  const sites = langs.map((l) => `${l}wiki`).join("|");
  const d = await jget(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&ids=${qid}&props=sitelinks&sitefilter=${sites}`);
  const sl = d?.entities?.[qid]?.sitelinks ?? {};
  const out: Record<string, string> = {};
  for (const l of langs) {
    const t = sl[`${l}wiki`]?.title;
    if (typeof t === "string" && t) out[l] = t;
  }
  return out;
}

// Max distance (km) between the resolved place and the Wikidata article's coordinate for
// the article's photo to count as "this place". 75 km comfortably covers a large metro /
// imprecise centroid while rejecting a same-name place in another country (Monastir TN vs
// IT ≈ 600 km; California vs the German "Kalifornien" ≈ 9000 km).
const MAX_MATCH_KM = 75;
// Languages tried to resolve the Wikidata QID from the place name, and (broader) to pull a
// lead photo from — Arabic/Spanish/Italian/Portuguese/Dutch editions often carry a photo
// (and the right article) when de/en/fr don't.
const QID_LANGS = ["de", "en", "fr", "ar", "es", "it"];
const IMG_LANGS = ["de", "en", "fr", "ar", "es", "it", "pt", "nl"];

// Wikipedia GEOSEARCH: the article physically nearest to the place's coordinates whose
// title loosely matches the place name. This is how a place whose DB name differs from the
// article title in EVERY language still finds its article — "Rafrāf" (GeoNames) vs the
// de/en article "Raf Raf": no guessed title resolves, but the article sits 1 km from the
// place, and "rafraf" == "rafraf" once normalised. The coordinate constrains WHERE, the
// name match constrains WHAT — a neighbouring town's article can't slip through.
async function geoSearchTitle(name: string, lat: number, lon: number, site: string): Promise<string | null> {
  const d = await jget(
    `https://${site}.wikipedia.org/w/api.php?action=query&format=json&origin=*` +
    `&list=geosearch&gscoord=${lat}%7C${lon}&gsradius=5000&gslimit=10`
  );
  for (const h of d?.query?.geosearch ?? []) {
    if (typeof h?.title === "string" && namesLooselyMatch(name, h.title)) return h.title;
  }
  return null;
}
const GEO_LANGS = ["de", "en", "fr", "ar"];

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
  return (await wikiCityImageResult(name, lat, lon)).url;
}

/** Like wikiCityImage but also reports whether a null result is DEFINITIVE ("checked
 *  everything, no photo exists") or TRANSIENT (a 429 / timeout / network error aborted the
 *  lookup). A persistent cache (seo-city.ts) must only store a DEFINITIVE null as "no photo"
 *  — persisting a transient failure would hide a real photo for the whole negative-TTL. */
export async function wikiCityImageResult(
  name: string, lat?: number, lon?: number, deadlineMs = 0
): Promise<{ url: string | null; transient: boolean }> {
  if (!name) return { url: null, transient: false };
  const verify = typeof lat === "number" && typeof lon === "number";
  const ck = verify ? `${name}@${lat!.toFixed(2)},${lon!.toFixed(2)}` : name;
  if (cache.has(ck)) return { url: cache.get(ck)!, transient: false };
  const near = (a: number | null, b: number | null) =>
    !verify || (a != null && b != null && haversineKm(lat!, lon!, a, b) <= MAX_MATCH_KM);
  // Overall wall-clock budget: the caller resolves this INLINE (so the result reliably lands
  // in the persistent cache — Next aborts request-scoped fetches once the response is sent, so
  // a post-response finish can't complete). To bound first-visit latency we stop starting new
  // language lookups past the deadline and report `transient` (a partial timeout must NOT be
  // cached as "no photo"). 0 = no limit.
  const t0 = Date.now();
  const overtime = () => deadlineMs > 0 && Date.now() - t0 > deadlineMs;
  // Track whether ANY upstream call failed transiently (429 / timeout / network). If so we
  // must NOT cache a negative result — a single rate-limit blip would otherwise drop the
  // city's photo permanently (until restart). Only a clean "checked everything, no image
  // exists" caches null.
  let transient = false;
  try {
    // 1) Collect the CANDIDATE Wikidata QIDs across languages. A bare name resolves to
    //    DIFFERENT entities per wiki: "Rades" → a wrong same-name place on dewiki but the
    //    real Radès (via redirect) on enwiki; "Bouchoucha" → the film producer "Dora
    //    Bouchoucha" on dewiki but the Tunisian locality on frwiki. So we must NOT stop at
    //    the first hit — we gather all and let the coordinate gate pick the right one.
    // PARALLEL across languages — a sequential per-language chain is what made a cold render
    // take many seconds (6 QID + 8 pageimage round-trips one after another). One Promise.all
    // per stage collapses that to ~one round-trip of wall-clock, so the whole lookup finishes
    // well within the deadline and reliably lands in the cache.
    const qidArr = await Promise.all(QID_LANGS.map((site) =>
      titleToQid(name, site).then((q) => q, () => { transient = true; return null; })));
    const qids = [...new Set(qidArr.filter((q): q is string => !!q))];
    // 2) Evaluate a candidate QID: coordinate-verify it, then P18, then the lead photo
    //    from ANY language edition via the EXACT per-wiki sitelink titles (so dewiki
    //    "Beja (Tunesien)", enwiki "Béja", arwiki "باجة" are all tried). Filtered (no
    //    logos/arms/maps) + coordinate-verified. First real photo wins.
    // `locationVerified`: the QID was discovered by GEOSEARCH — i.e. an article that is
    // GEOREFERENCED within 5 km of the place and title-matches its name. The entity is
    // then already proven to be this place, so a photo without its own coordinate (Chebba:
    // no P625, no article coords, but a real "Sunset_chebba.jpg") is accepted. Name-derived
    // candidates keep the strict per-photo coordinate gate (namesake protection).
    const tryQid = async (qid: string, locationVerified = false): Promise<string | null> => {
      let file: string | null = null, wLat: number | null = null, wLon: number | null = null;
      try { ({ file, lat: wLat, lon: wLon } = await qidToImageAndCoord(qid)); }
      catch { transient = true; return null; }
      // Reject a candidate whose own coordinate is far away (wrong same-name place). An
      // entity without any coordinate (e.g. a person) is not rejected here, but its photo
      // still has to pass the coordinate gate below, so it yields nothing.
      if (verify && wLat != null && wLon != null && !near(wLat, wLon)) return null;
      const photoOk = (a: number | null, b: number | null) => near(a, b) || locationVerified;
      // 2a) Wikidata P18 (the curated "image"), coordinate-gated (see MAX_MATCH_KM).
      if (file && photoOk(wLat, wLon)) return commonsImage(file);
      // 2b) No usable P18 → the per-language lead photos, fetched in PARALLEL. `find` keeps
      //     IMG_LANGS priority (first language with a coordinate-verified photo wins).
      let titles: Record<string, string> = {};
      try { titles = await qidSitelinks(qid, IMG_LANGS); } catch { transient = true; }
      const urls = await Promise.all(IMG_LANGS.map((site) => {
        const t = titles[site];
        if (!t) return Promise.resolve<string | null>(null);
        return wikiPageImage(t, site).then(
          (pi) => (pi && photoOk(pi.lat ?? wLat, pi.lon ?? wLon)) ? pi.url : null,
          () => { transient = true; return null; }
        );
      }));
      return urls.find((u): u is string => !!u) ?? null;
    };
    for (const qid of qids) {
      if (overtime()) { transient = true; break; }
      const url = await tryQid(qid);
      if (url) { cache.set(ck, url); return { url, transient: false }; }
    }
    // 3) The strict name-based pass found no photo and we know WHERE the place is →
    //    GEOSEARCH: the nearest article whose title loosely matches the name ("Rafrāf" →
    //    "Raf Raf", "Chebba" → the georeferenced "Chebba" article), then the QID evaluation
    //    with the location already proven (see locationVerified above). A QID that the
    //    name pass already REJECTED is deliberately re-evaluated here — the rejection may
    //    have been nothing but missing coordinates on its photos.
    if (verify) {
      // Resolve the geosearch candidate QIDs across languages in PARALLEL, then evaluate.
      const geoQidArr = await Promise.all(GEO_LANGS.map((site) =>
        geoSearchTitle(name, lat!, lon!, site)
          .then((title) => (title ? titleToQid(title, site) : null))
          .then((q) => q, () => { transient = true; return null; })));
      const geoQids = [...new Set(geoQidArr.filter((q): q is string => !!q))];
      for (const q of geoQids) {
        if (overtime()) { transient = true; break; }
        const url = await tryQid(q, true);
        if (url) { cache.set(ck, url); return { url, transient: false }; }
      }
    }
  } catch { transient = true; }
  // Cache "no image" ONLY when every lookup actually completed. A transient failure returns
  // null for this render but leaves the cache empty so the next request retries.
  if (!transient) cache.set(ck, null);
  return { url: null, transient };
}
