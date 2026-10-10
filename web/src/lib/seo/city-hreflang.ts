import { citySecondaryIndexableLang } from "@/lib/seo/robots";

/**
 * Drop the `/<lang>/` alternates of a per-city hreflang cluster whose twins are noindex.
 *
 * The secondary per-city verticals index their ENGLISH page from 50k (SECONDARY_CITY_MIN_POP)
 * but their localized twins only from 500k (LOCALIZED_SECONDARY_MIN_POP — cityDataRobotsLang).
 * The clusters were built before that second floor existed, so every English page kept
 * advertising all 33 `/<lang>/` alternates regardless of population: measured live on
 * 19.08.2026, /air-quality/pakistan/bhawana emitted 35 alternates of which 33 answer with
 * `noindex, follow`.
 *
 * That is not a cosmetic mismatch. hreflang is a CRAWL instruction: Google fetches every
 * advertised alternate to verify the annotation is reciprocal, and only then learns the page
 * is noindex. With ~49k cities in the sitemap's secondary-vertical corpus and only the top
 * ~2% clearing the localized floor, the annotation was inviting millions of fetches that
 * cannot ever produce an indexed URL — on a property whose crawl rate Google had already cut
 * from 103k to 28k requests/day.
 *
 * Filtering per language (rather than returning the whole map or `selfHreflang`) keeps this
 * correct if the localized gate ever stops being uniform across languages — und genau das ist am
 * 02.10.2026 eingetreten: `cityDataRobotsLang` fragt seither, ob die Sprache die Sprache VOR ORT
 * ist (lang-country.ts), also haengt die Antwort jetzt an der Sprache UND am Land des Ortes.
 * Eine Stadt behaelt damit nicht mehr alle Alternates oder keine, sondern genau die ihres
 * Landes: `/rain-nowcast/germany/kassel` wirbt fuer `de`, nicht mehr fuer `ja`. Diese Funktion
 * musste dafuer nicht angefasst werden — sie war fuer diesen Fall geschrieben. Voraussetzung ist
 * allein, dass der Aufrufer die VOLLE Stadt durchreicht: ohne `countryCode` faellt die Antwort
 * auf die 500k-Schranke zurueck und die Alternates verschwinden wieder.
 *
 * `en` and `x-default` always survive — they point at the bare English path, which is the
 * page doing the advertising. A gated city therefore ends up with exactly the annotation
 * selfHreflang() emits for a genuinely single-language page.
 *
 * ── WIE MAN DAS LIVE NACHMISST (10.10.2026) ───────────────────────────────────────────────────
 *
 * Next.js 16.2.11 serialisiert das Attribut als `hrefLang` — in camelCase, so wie das
 * React-Prop heisst, NICHT so wie die eigene Doku es zeigt
 * (`node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-metadata.md`
 * druckt im `<head> output` ein kleingeschriebenes `hreflang`). Die Sitemap-Route baut ihr XML
 * selbst und schreibt dort `hreflang` klein. Wer also die Konvention der Sitemap kennt und sie
 * mit einem fallunterscheidenden grep auf den HTML-Kopf anwendet, zaehlt NULL und haelt einen
 * intakten Verbund fuer verloren — genau das ist am 10.10.2026 passiert, auf jeder gepruefter
 * Seite der Domain, inklusive Startseite. Live gegengemessen, `Cookie: wv_ok=1`, Antwort 200:
 * `/weather/russia/moscow` traegt 35 `<link rel="alternate" hrefLang=…>` im Kopf, und ein
 * echter HTML-Parser liest sie als `hreflang` (in text/html normalisiert der Parser
 * Attributnamen auf Kleinschreibung, im Browser geprueft: `attributes[1].name === "hreflang"`,
 * `document.querySelectorAll('link[rel="alternate"][hreflang]').length === 35`). Also gueltig,
 * also von Google gelesen — die Serialisierung ist eine Messfalle, kein Mangel.
 *
 *     curl -s -H 'Cookie: wv_ok=1' <url> | grep -oi hreflang | wc -l     # -i ist PFLICHT
 *
 * Und die Zahl aus dem Kopf verdoppelt sich, wenn man das ganze Dokument zaehlt: die Alternates
 * stehen ein zweites Mal im RSC-Flight-Payload (`{\"rel\":\"alternate\",\"hrefLang\":…}` in
 * einem Script-Tag). 70 Treffer heissen 35 Links. Wer die Links will, zaehlt
 * `<link rel="alternate" hrefLang="…"` statt des blossen Attributnamens.
 */
export function cityHreflang(
  languages: Record<string, string>,
  city: { pop: number; shadowed?: boolean; slug?: string; featureCode?: string; countryCode?: string },
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [lang, href] of Object.entries(languages)) {
    if (lang === "en" || lang === "x-default" || citySecondaryIndexableLang(city, lang)) out[lang] = href;
  }
  return out;
}
