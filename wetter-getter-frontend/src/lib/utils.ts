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
