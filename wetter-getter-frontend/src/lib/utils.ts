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

/** Build the SQL WHERE fragment + ordered params for the places autocomplete (searchPlaces
 *  in db.ts). Pure string/param assembly so it can be unit-tested without a DB.
 *
 *  - Tokenised & order-INDEPENDENT: the query is split on whitespace and EVERY token must
 *    appear somewhere in the name (AND of `%token%`). So "hammam sousse" and "sousse hammam"
 *    both require %hammam% AND %sousse% → both find "Hammam Sousse".
 *  - Each token matches start / middle / end of the name (leading+trailing wildcard),
 *    accent- and case-folded via f_unaccent(lower()).
 *  - A lone 1–2 char token ("ha") has no trigram index to ride, so it's capped to notable
 *    places (population ≥ popFloor) and ordered by population — fast (~0.4 s) and relevant.
 *    From the 3rd char (or with a second word) the trigram path takes over with no floor.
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
  const ql = query.trim().toLowerCase();
  const tokens = ql.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;
  const fold = (c: string) => `f_unaccent(lower(${c}))`;
  const matches = (i: number) =>
    `(${fold("ascii_name")} LIKE f_unaccent($${i}) OR ${fold("name")} LIKE f_unaccent($${i}))`;
  const pIdx = tokens.length + 1; // $prefix (first token, "ha%")
  const lIdx = tokens.length + 2; // $limit
  const xIdx = tokens.length + 3; // $exact (whole query)
  const shortScan = tokens.length === 1 && tokens[0].length < 3;
  const where = shortScan
    ? `(population >= ${popFloor} AND ${matches(1)})`
    : tokens.map((_, i) => matches(i + 1)).join(" AND ");
  const isPrefix = matches(pIdx);
  const isExact = `(${fold("name")} = f_unaccent($${xIdx}) OR ${fold("ascii_name")} = f_unaccent($${xIdx}))`;
  const innerTail = shortScan ? "ORDER BY population DESC NULLS LAST LIMIT 40" : "OFFSET 0";
  const params: (string | number)[] = [...tokens.map((t) => `%${t}%`), `${tokens[0]}%`, limit, ql];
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
