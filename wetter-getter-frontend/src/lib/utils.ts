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
