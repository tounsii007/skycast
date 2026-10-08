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
import { JA_SITZ_SLUGS } from "./ja-city-facts";

/** Ortsname + Landesname einer Stadt in der Seitensprache — fuer placeLd(). */
export function placeLabels(city: City, lang: string): PlaceLabels {
  // Seiten, deren Bestandsname den SITZ und nicht die Gemeinde benennt, duerfen ihn nicht als
  // `alternateName` ausliefern: 八代市 als „Honmachi“, 清水町 als „Fushimi“ — das benennt einen
  // anderen Ort, und `alternateName` ist das Feld, das Google zur Entitaetszusammenfuehrung
  // liest. Gilt unabhaengig von der Seitensprache: die Falschaussage steht im LD jeder Fassung,
  // nicht nur der japanischen. Siehe JA_SITZ_SLUGS in ja-city-facts.
  const sitzname =
    city.countryCode?.toUpperCase() === "JP" && !!city.slug && JA_SITZ_SLUGS.has(city.slug.toLowerCase());
  return {
    city: localizedCity(city.name, lang, city.countryCode),
    country: localizedCountry(city.countryCode, lang, countryName(city.countryCode)),
    ...(sitzname ? { alternateName: null as null } : {}),
  };
}

/** Landesname in der Seitensprache — fuer countryLd() und die containedInPlace-Knoten. */
export function countryLabel(countryCode: string, lang: string): string {
  return localizedCountry(countryCode, lang, countryName(countryCode));
}
