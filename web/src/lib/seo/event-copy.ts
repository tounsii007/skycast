// Per-event display copy — the two UNIQUE-per-event prose fields shown in the event body:
//   • blurb   — the short descriptive line (English base lives on SkyEvent.blurb)
//   • context — a venue · character · history sentence (English base on SkyEvent.context)
//
// The event pages render in the APP locale (EventView is client-side, useLocale), so these
// per-event strings need native translations too — but they are UNIQUE per event, not shared
// UI keys, so they live here rather than in i18n-extra. The map is SPARSE: it holds only the
// native translations that have been authored (filled country by country, by native speakers,
// never machine-translated). Any locale without an override falls back to the English base, so
// the page is always complete and Googlebot (default 'en') always sees the English canonical.
//
// Shape: EVENT_COPY[slug] = { blurb?: { <lang>: "…" }, context?: { <lang>: "…" } }
// English is the base and normally NOT stored here (it comes from SkyEvent); store 'en' only to
// override the base. Keep entries alphabetical-ish by slug for easy diffing.
//
// When this map grows large, shard it by language (dynamic import per active locale) to keep the
// event-page client bundle lean; today it is small enough to inline.

export interface EventCopy {
  blurb?: Record<string, string>;
  context?: Record<string, string>;
}

export const EVENT_COPY: Record<string, EventCopy> = {
  // Filled in per-country iterations, e.g.:
  // "montreux-jazz-festival": {
  //   context: {
  //     en: "Founded in 1967 on the shore of Lake Geneva, it fills the Montreux Convention Centre for two weeks each July.",
  //     de: "1967 am Ufer des Genfersees gegründet, füllt es jeden Juli zwei Wochen lang das Kongresszentrum von Montreux.",
  //   },
  // },
};

/**
 * Resolve the localized blurb + context for an event in the active locale, falling back to the
 * English base (SkyEvent.blurb / SkyEvent.context) whenever a native translation isn't authored
 * yet. `lang` is the app locale code (e.g. "de", "pt-BR"); we also try the base language ("pt").
 */
export function eventCopy(
  slug: string,
  lang: string,
  baseBlurb: string,
  baseContext?: string | null,
): { blurb: string; context: string | null } {
  const c = EVENT_COPY[slug];
  const pick = (o?: Record<string, string>): string | undefined =>
    o ? (o[lang] ?? o[lang.split("-")[0]]) : undefined;
  return {
    blurb: pick(c?.blurb) ?? baseBlurb,
    context: pick(c?.context) ?? baseContext ?? null,
  };
}
