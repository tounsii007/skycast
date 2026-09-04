// SERVER-ONLY. Diese Datei importiert place-i18n und darf deshalb NIE aus einer
// `"use client"`-Komponente erreichbar sein — die Exonym-Tabellen dahinter sind 1,44 MB Quelltext.
//
// Sie existiert, weil jsonld.ts genau das nicht tun darf: fuenf Client-Hubs importieren jsonld,
// und ein place-i18n-Import dort landet in deren Browser-Buendel. Die LD-Bauer nehmen deshalb
// fertige Zeichenketten entgegen, und diese Datei ist die eine Stelle, die sie herstellt.
import type { City } from "@/lib/world-cities";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countryName } from "./place-format";
import type { PlaceLabels } from "./jsonld";

/** Ortsname + Landesname einer Stadt in der Seitensprache — fuer placeLd(). */
export function placeLabels(city: City, lang: string): PlaceLabels {
  return {
    city: localizedCity(city.name, lang, city.countryCode),
    country: localizedCountry(city.countryCode, lang, countryName(city.countryCode)),
  };
}

/** Landesname in der Seitensprache — fuer countryLd() und die containedInPlace-Knoten. */
export function countryLabel(countryCode: string, lang: string): string {
  return localizedCountry(countryCode, lang, countryName(countryCode));
}
