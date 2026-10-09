import "server-only";
import type { Metadata } from "next";
import type { City } from "@/lib/world-cities";
import { countryName } from "@/lib/seo/place-format";
import { viewPath, withLangPrefix } from "@/lib/seo/view-path";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { SITE_URL } from "@/lib/site";
import { localizedHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getClimateRiskOutcomeCached } from "@/lib/seo/climate-risk-cached";
import { hasRiskData } from "@/lib/climate-projection";
import { capitalViewTitle, capitalCityCopy } from "@/lib/seo/capital-city-copy";
import { naCityCopy } from "@/lib/seo/nafrica-en-city-copy";
import { auViewTitle, auCityCopy } from "@/lib/seo/au-city-copy";
import { gateHasData } from "@/lib/seo/data-probe";
import { crt, isCrTranslated, fillCr } from "@/lib/seo/climate-risk-i18n";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { clampTitle } from "./title-clamp";
import { clampMeta, composeMetaDesc } from "./meta-description";
import { elCityCopy } from "./el-city-copy";

/**
 * Robots for a place whose canonical URL we cannot name — see the twin note in
 * lib/seo/climate-change.ts. viewPath() answers null only when the resolved place carries no
 * publishable slug; naming no URL beats naming someone else's, and `follow` keeps the page a
 * normal crawlable page for the visitor already on it.
 */
const NO_URL_ROBOTS: Metadata["robots"] = { index: false, follow: true };

/**
 * Localized <head> for a per-city /climate-risk page (English route + every /<lang> twin).
 * A translated language self-canonicalises and carries a reciprocal hreflang cluster; an
 * untranslated one folds back to the English URL (so Google never indexes a partly-English
 * twin). The robots gate (population floor + data availability) is applied per city exactly
 * as the English page, so a thin/unavailable combination stays out of the index.
 */
export async function climateRiskCityMetadata(city: City, lang: string): Promise<Metadata> {
  const translated = isCrTranslated(lang);
  const effLang = translated ? lang : "en";
  const t = crt(effLang);
  const enCountry = countryName(city.countryCode);
  const country = localizedCountry(city.countryCode, effLang, enCountry);
  // THE path, from the RESOLVED place through the one shared rule (lib/seo/view-path), which takes
  // the store's CANONICAL slug — the curated exonym the sitemap lists. This was
  // `/climate-risk/${slugify(city.name)}`, so München declared /climate-risk/munchen canonical
  // while sitemap-source advertises /climate-risk/munich, and the 35-entry hreflang cluster below
  // is built from the same path — the wrong URL went out 35 times as a CRAWL instruction and once
  // as the canonical. withLangPrefix keeps the old prefix rule, "en"/"en-US" included.
  const enPath = viewPath("climate-risk", city);
  const canonical = enPath ? `${SITE_URL}${withLangPrefix(enPath, effLang)}` : null;
  // The store's own name, not the reader's. `city.name` is the canonical/endonym form, so the
  // <title> said "Rischio climatico di München" while the <h1> right under it said "Monaco di
  // Baviera" — the two disagree in every language whose exonym differs from the endonym, and
  // agree in German only by coincidence. climate-change.ts has localized this all along; this
  // file was the one that did not. The country argument is what keeps Munich apart from a
  // same-named place elsewhere (see place-i18n's EXONYM_CC).
  const cityLabel = localizedCity(city.name, effLang, city.countryCode);
  // The English capitals and world cities get the query as the head instead of the page's own
  // name. Probed 07.10.2026: `<city> climate risk ` returned suggestions for 8 of 24 capitals
  // and then as "climate risk map / assessment / jobs" — in English this is a finance and
  // compliance phrase. `climate change in <city>` came back for 10 of 10 as the FIRST
  // suggestion, and "2050" rides in four of the five live formulas, so the "to 2050" half of
  // the shipped title was already right. The country was missing and is now in the head.
  // Undefined for every other place and language, so nothing else moves.
  const title = clampTitle(
    auViewTitle("climaterisk", cityLabel, effLang, city)
      ?? capitalViewTitle("climaterisk", cityLabel, effLang, city)
      ?? fillCr(t.metaTitle, { city: cityLabel, country }, effLang),
    undefined,
    cityLabel,
  );
  // 246 characters live before this — Google shows ~160 and cuts the rest mid-word.
  // And the description leads with the same paragraph the body now opens with, the way every
  // other secondary view does through cityVerticalDescription — this family was not wired into
  // that composer either, because `climate-risk` is not a ContextView. composeMetaDesc cuts the
  // lead at a clause boundary and keeps the intent template behind it.
  const capLead = capitalCityCopy("climaterisk", effLang, city);
  // And the North African lead on the same page, same rule and same gate. /climate-risk was
  // the one live per-city family with no evergreen paragraph from ANY layer; for these four
  // countries it still had none outside the capitals.
  const naLead = naCityCopy("climaterisk", effLang, city);
  // And the Australian lead, with the same rule and the same gate. It comes FIRST in the chain
  // below because it is the narrower door and because the capital layer now refuses Australia
  // outright — so the two can never both answer. Like the Greek and Spanish doors it is handed
  // effLang and NOT lang: where the view is not translated, effLang becomes "en" and the page
  // comes out English, which is exactly when this paragraph belongs.
  const auLead = auCityCopy("climaterisk", effLang, city);
  // Και η ελληνική παράγραφος με τον ίδιο κανόνα. Οι δύο πόρτες αποκλείονται εκ κατασκευής — η
  // πρώτη θέλει αγγλικά, η δεύτερη ελληνικά — άρα η σειρά του `??` δεν αλλάζει τίποτα. Η πόρτα
  // κρατά το effLang ΚΑΙ ΟΧΙ το lang: όπου η όψη δεν είναι μεταφρασμένη, το effLang γίνεται "en"
  // και η σελίδα βγαίνει αγγλική — μια ελληνική παράγραφος εκεί θα ήταν λάθος.
  const elLead = elCityCopy("climaterisk", effLang, city);
  // Y el español para municipios españoles, con la misma regla y la misma puerta. Las tres se
  // excluyen por construcción — capitales exige inglés, la griega griego, esta es+ES — así que
  // el orden del `??` no cambia nada. Y la puerta recibe effLang Y NO lang, por la razón que
  // explica el comentario griego de arriba: donde la vista no está traducida, effLang pasa a
  // ser "en" y la página sale en inglés, y un párrafo español ahí sería un error.
  const esLead = esCityCopy("climaterisk", effLang, city);
  const lead = auLead ?? capLead ?? naLead ?? elLead ?? esLead;
  const description = lead
    ? composeMetaDesc(lead, fillCr(t.metaDesc, { city: cityLabel, country }, effLang))
    : clampMeta(fillCr(t.metaDesc, { city: cityLabel, country }, effLang));

  const { brief, upstreamOk } = await getClimateRiskOutcomeCached(city.lat, city.lon);
  // Key the localized floor off the EFFECTIVE (rendered) language: a translated twin is a
  // distinct /<lang>/ page (localized 500k gate); an untranslated one renders English and
  // canonicalises back to the English URL, so it takes the English gate (no noindex+canonical
  // conflict — the canonical fold-back already keeps the partly-English twin out of the index).
  // gateHasData is the whole fix for the frozen noindex: the DATA half of the gate may only fire
  // when the upstream actually answered. The reasoning, and the fifteen million-cities it was
  // measured on, live in lib/seo/data-probe.
  const robots = enPath ? cityDataRobotsLang(city, gateHasData(hasRiskData(brief), { upstreamOk }), effLang) : NO_URL_ROBOTS;
  const images = ogCityImage(city.name, enCountry, undefined, undefined, { kind: "climateRisk", cc: city.countryCode });
  // Indexable (robots undefined) → self-canonical + reciprocal hreflang; gated → canonical only;
  // no publishable slug → neither. Built INSIDE the branch that emits it: the 35-entry cluster was
  // assembled and filtered on every request and then dropped again on every gated city, which is
  // every city under the 500k localized floor — the overwhelming majority of this route's traffic.
  const alternates = enPath && canonical
    ? robots
      ? { canonical }
      : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, isCrTranslated), city) }
    : undefined;

  return {
    title,
    description,
    robots,
    alternates,
    openGraph: { title, description, ...(canonical ? { url: canonical } : {}), siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
