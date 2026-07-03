import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Localized country name from an ISO-3166 code (DE → "Deutschland"/"Germany"/"Allemagne").
// Uses the platform Intl data — no lookup table to maintain. Falls back to the raw code.
export function regionName(cc: string, locale: string): string {
  if (!cc || cc.length !== 2) return cc;
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(cc.toUpperCase()) || cc;
  } catch {
    return cc;
  }
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Reject non-photograph "lead images" (SVG logos, coats-of-arms, flags, seals, locator
 *  maps) so the city hero only ever shows a real photo — Wikipedia's page image is often
 *  a logo when the article has no photo (e.g. "Logo_commune_Ksar_Hellal.svg"). Pure. */
export function isCityPhotoUrl(url: string): boolean {
  if (/\.svg/i.test(url)) return false; // vector logos/arms, even when rendered to .svg.png
  return !/(logo|coat[_ ]?of[_ ]?arms|wappen|blason|escudo|stemma|герб|flag|drapeau|bandera|seal|sceau|siegel|locator|location[_ ]?map|[_ /]map[_ .]|carte|mapa|karte|\bicon\b|orthographic)/i.test(url);
}

/** Loose place-name equality across spelling variants: accents, spacing, hyphens and a
 *  leading article are ignored — "Rafrāf" ↔ "Raf Raf", "Chebba" ↔ "La Chebba",
 *  "Ksar-Hellal" ↔ "Ksar Hellal". Used to accept a Wikipedia GEOSEARCH hit (article near
 *  the place's coordinates) as being ABOUT the place — the coordinate constrains WHERE,
 *  this constrains WHAT, so a neighbouring town's article is never mistaken for it. Pure. */
export function namesLooselyMatch(a: string, b: string): boolean {
  const norm = (s: string) =>
    s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
     .replace(/\((.*?)\)/g, " ") // "Beja (Tunesien)" → compare the bare title
     .replace(/^(la|le|el|al|the)\s+/, "")
     .replace(/[^a-z0-9؀-ۿ]+/g, "");
  const x = norm(a), y = norm(b);
  if (!x || !y || x.length < 3 || y.length < 3) return false;
  return x === y || x.includes(y) || y.includes(x);
}

/** Strip administrative boilerplate from an admin1 region name so place context reads like
 *  an address, not a bureaucracy: "Mahdia Governorate" → "Mahdia" ("Chebba, Mahdia,
 *  Tunesien"), "Gouvernorat de Monastir" → "Monastir". Deliberately NARROW — only the
 *  governorate word family is stripped (TN/EG/… convention); "Hessen", "Bavaria", "Île-de-
 *  France" etc. pass through untouched. Pure. */
export function cleanRegionName(name: string): string {
  const out = name
    .replace(/\s+governorate$/i, "")
    .replace(/^governorate\s+of\s+/i, "")
    .replace(/^gouvernorat\s+(?:de\s+|d'|du\s+)?/i, "")
    .replace(/^gouvernement\s+(?:de\s+|d'|du\s+)?/i, "")
    .trim();
  return out || name;
}

/** Build the SQL WHERE fragment + ordered params for the places autocomplete (searchPlaces
 *  in db.ts). Pure string/param assembly so it can be unit-tested without a DB.
 *
 *  - Tokenised & order-INDEPENDENT: the query is split on whitespace and EVERY token must
 *    appear somewhere in the name (AND of `%token%`). So "hammam sousse" and "sousse hammam"
 *    both require %hammam% AND %sousse% → both find "Hammam Sousse".
 *  - A ≥4-char token (or ANY token in a multi-word query) matches start / middle / end of the
 *    name (leading+trailing wildcard `%token%`), accent- and case-folded via f_unaccent(lower()),
 *    riding the GIN trigram indexes with NO population floor.
 *  - A LONE 2–3 char token is the autocomplete hot path and the one that used to be slow
 *    (0.8–1.2 s on 5M rows). The real culprit was the MISSING population floor: without it every
 *    long-tail hamlet containing the fragment was scored & sorted. Both lengths now add
 *    `population ≥ popFloor` + `ORDER BY population LIMIT 40`, which alone brings them to ~0.1 s.
 *    They differ only in wildcard shape:
 *      • 2 chars → ANCHORED PREFIX `so%`. A leading-wildcard `%so%` can use no index at all (the
 *        GIN trigram needs 3 chars), so it rides the btree text_pattern_ops prefix index instead.
 *      • 3 chars → SUBSTRING `%sou%`. Selective enough for the GIN trigram index, and substring
 *        (not prefix) so a mid-name hit still surfaces — "sou" → Sousse, "dia" → Indianapolis.
 *  Returns null for an empty query. `$` placeholders: tokens are $1..$N, then $prefix,
 *  $limit, $exact. */
export function buildPlaceSearchSql(
  query: string,
  limit: number,
  popFloor = 5000
): {
  where: string; isPrefix: string; isExact: string; innerTail: string;
  pIdx: number; lIdx: number; xIdx: number; params: (string | number)[];
} | null {
  const ql = query.trim().toLowerCase().slice(0, 100); // bound input length (DoS robustness)
  const tokens = ql.split(/\s+/).filter(Boolean).slice(0, 8); // bound the AND-chain length
  if (tokens.length === 0) return null;
  // popFloor is the ONLY value interpolated straight into the SQL text (everything else is a
  // $N placeholder). Force it to a bare non-negative integer so it can never carry anything
  // but digits — belt-and-suspenders even though callers only pass the numeric default.
  const floor = Number.isFinite(popFloor) ? Math.max(0, Math.floor(popFloor)) : 5000;
  const fold = (c: string) => `f_unaccent(lower(${c}))`;
  const matches = (i: number) =>
    `(${fold("ascii_name")} LIKE f_unaccent($${i}) OR ${fold("name")} LIKE f_unaccent($${i}))`;
  const pIdx = tokens.length + 1; // $prefix (first token, "ha%")
  const lIdx = tokens.length + 2; // $limit
  const xIdx = tokens.length + 3; // $exact (whole query)
  // Lone short token → population floor + LIMIT (the actual speed fix). 2 chars use an anchored
  // prefix (only fast option without a usable trigram); 3 chars keep %substring% so mid-name hits
  // survive ("sou"→Sousse). ≥4 chars / multi-word → trigram substring, no floor.
  const single = tokens.length === 1;
  const prefixScan = single && tokens[0].length < 3; // 2 chars → anchored prefix "so%"
  const shortSub = single && tokens[0].length === 3; // 3 chars → substring "%sou%", still floored
  const floored = prefixScan || shortSub;
  const where = floored
    ? `(population >= ${floor} AND ${matches(1)})`
    : tokens.map((_, i) => matches(i + 1)).join(" AND ");
  const isPrefix = matches(pIdx);
  const isExact = `(${fold("name")} = f_unaccent($${xIdx}) OR ${fold("ascii_name")} = f_unaccent($${xIdx}))`;
  const innerTail = floored ? "ORDER BY population DESC NULLS LAST LIMIT 40" : "OFFSET 0";
  const tokenPat = (t: string) => (prefixScan ? `${t}%` : `%${t}%`);
  const params: (string | number)[] = [...tokens.map(tokenPat), `${tokens[0]}%`, limit, ql];
  return { where, isPrefix, isExact, innerTail, pIdx, lIdx, xIdx, params };
}

/** Great-circle distance in km — the coordinate gate that keeps a same-name place in
 *  another country from inheriting the famous namesake's photo (see wiki.ts). Pure. */
export function haversineKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}
