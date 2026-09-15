import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { curatedSlug, resolveBeach, resolveSki } from "@/lib/seo/curated";
import { localizedBeachName } from "@/lib/seo/beach-names-l10n";
import { localizedSkiName } from "@/lib/seo/ski-names-l10n";
import type { PageLang } from "@/lib/seo/i18n-seo";

// ── The display name of a curated holiday destination ────────────────────────────────────────
//
// localizedCity names SETTLEMENTS. A destination list also carries islands, resort regions and
// whole countries — Koh Samui, Punta Cana, Malta — and for those the city table was never the
// source: their names live in the per-vertical slug tables (beach-names-l10n, ski-names-l10n) and,
// for a destination the size of a country, in the country names. Lists that asked localizedCity
// alone printed them in Latin script inside Arabic and Persian pages (probe of 15.09.2026: the
// "popular destinations" strip on /ar/best-time-to-visit/bali, the holiday comparison strip, the
// best-time H1 of every curated beach), while the destination's own beach page named it natively.
//
// Same order the beach and ski pages use for themselves — slug table first, the city table as its
// fallback — so a place reads the same on every page that lists it. A slug table is consulted only
// when the curated entry under that slug lies in the SAME country: a slug is not a place, and the
// curated beach "samara" is Sámara in Costa Rica, not the Russian city.

/**
 * Localized name of a curated destination (island, resort, region or country-sized alias).
 * `slug` defaults to the curated slug of the English name; pass the page's own slug where the two
 * differ. Server-side: it reads the curated datasets, which must not ride into a client bundle.
 */
export function localizedDestinationName(name: string, cc: string, lang: string, slug = curatedSlug(name)): string {
  const city = localizedCity(name, lang, cc);
  // A destination that IS its country (Malta, Jamaica, Fiji) has no city row; its name is the country's.
  const base = city === name && countryName(cc) === name ? localizedCountry(cc, lang, name) : city;
  const beach = resolveBeach(slug);
  if (beach && beach.countryCode === cc) return localizedBeachName(slug, base, lang as PageLang);
  const ski = resolveSki(slug);
  if (ski && ski.countryCode === cc) return localizedSkiName(slug, base, lang as PageLang);
  return base;
}
