// SERVER-ONLY — die Eintraege, aus denen die Einstiegsseiten der vier Sammel-Vertikalen ihre
// Live-Zeile und ihren Absatz bauen (components/seo/CollectionHubLive).
//
// Warum hier und nicht in den vier Seiten: jede Vertikale hat ihre eigene Datenquelle UND ihre
// eigene Namenstabelle. Viermal dieselbe Verdrahtung in vier Routen waere viermal dieselbe
// Gelegenheit, eine davon zu vergessen — genau so ist die Live-Zeile der Laenderseiten beim
// Surf-Hub zuerst ausgefallen.
import { beachSeeds } from "@/lib/seo/beach-hub";
import { skiResortSeeds } from "@/lib/seo/ski-hub";
import { allMountains } from "@/lib/seo/mountains";
import { SURF_SPOTS } from "@/lib/seo/surf-spots";
import { curatedSlug } from "@/lib/seo/curated";
import { localizedCity } from "@/lib/place-i18n";
import { localizedBeachName } from "@/lib/seo/beach-names-l10n";
import { localizedSkiName } from "@/lib/seo/ski-names-l10n";
import { localizedMountainName } from "@/lib/seo/mountains-l10n";
import { localizedSurfSpotName } from "@/lib/seo/surf-names-l10n";
import type { HubEntry } from "@/components/seo/CollectionHubLive";
import type { PageLang } from "@/lib/seo/i18n-seo";

/** Die Eintraege einer Vertikale, Namen bereits in der Seitensprache. */
export function hubEntries(vertical: "beach" | "ski" | "mountain" | "surf", lang: PageLang): HubEntry[] {
  if (vertical === "beach") {
    return beachSeeds().map((b) => ({
      name: b.name,
      label: localizedBeachName(b.slug, localizedCity(b.name, lang, b.cc), lang),
      countryCode: b.cc,
      lat: b.lat,
      lon: b.lon,
      href: `/beach-weather/${b.slug}`,
    }));
  }
  if (vertical === "ski") {
    return skiResortSeeds().map((r) => ({
      name: r.name,
      label: localizedSkiName(r.slug, localizedCity(r.name, lang, r.cc), lang),
      countryCode: r.cc,
      lat: r.lat,
      lon: r.lon,
      href: `/ski-weather/${r.slug}`,
    }));
  }
  if (vertical === "mountain") {
    return allMountains().map((m) => ({
      name: m.name,
      label: localizedMountainName(m.slug, m.name, lang),
      countryCode: m.countryCode,
      lat: m.lat,
      lon: m.lon,
      // Die Hoehe fuettert den `highest`-Fakt — den kann nur diese Vertikale liefern.
      elevationM: m.summitM,
      href: `/mountains/${m.slug}`,
    }));
  }
  return SURF_SPOTS.map((s) => {
    const slug = curatedSlug(s.name);
    return {
      name: s.name,
      label: localizedSurfSpotName(slug, s.name, lang),
      countryCode: s.countryCode,
      lat: s.lat,
      lon: s.lon,
      href: `/surf-spots/${slug}`,
    };
  });
}
