// Shared server-rendered body of a city climate-risk profile — localizable. Used by the
// per-city page (/climate-risk/[slug]) and its /<lang> twin. Renders fully in SSR HTML (no
// client JS) so the warming-stripes hero, every figure and the diverging risk bars are
// crawlable. Data: multi-model CMIP6 consensus (see climate-projection-server).
import Link from "next/link";
import type { City } from "@/lib/world-cities";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { withLangPrefix } from "@/lib/seo/view-path";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { topCitiesOf, topWorldCities } from "@/lib/db/seo";
import { inSuggestScope } from "@/lib/seo/suggest-scope";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { trendDirection, trendMagnitude, type RiskMetric } from "@/lib/climate-projection";
import type { ClimateRiskBrief } from "@/lib/climate-projection-server";
import { crt, fillCr, type CrStrings } from "@/lib/seo/climate-risk-i18n";
import { METRIC_GROUPS, fmtMetric, riskColor, senseBadgeClass, senseLabel, stripeColor } from "@/lib/seo/climate-risk-labels";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { fmtNum } from "@/lib/units";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { tstr } from "@/lib/i18n-server";
import { FaqList } from "@/components/seo/FaqList";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { ViewHero } from "@/components/seo/ViewHero";
import { ViewProse } from "@/components/seo/ViewProse";
import { capitalCityCopy } from "@/lib/seo/capital-city-copy";
import { naCityCopy } from "@/lib/seo/nafrica-en-city-copy";
import { auCityCopy } from "@/lib/seo/au-city-copy";
import { ScrubOverlay } from "@/components/ui/ScrubOverlay";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { nlCityCopy } from "@/lib/seo/nl-city-copy";
import { fiCityCopy } from "@/lib/seo/fi-city-copy";
import { plCityCopy } from "@/lib/seo/pl-city-copy";
import { daCityCopy } from "@/lib/seo/da-city-copy";
import { listJoin, paren, labelSep } from "@/lib/i18n-punctuation";
import { forecastConfidenceCopy } from "@/lib/weather/forecast-confidence-copy";
import { elCityCopy } from "@/lib/seo/el-city-copy";
import { trCityCopy } from "@/lib/seo/tr-city-copy";
import { ruCityCopy } from "@/lib/seo/ru-city-copy";
import { itCityCopy } from "@/lib/seo/it-city-copy";

// DAS DEZIMALTRENNZEICHEN GEHOERT DER SPRACHE. Beide Helfer schrieben bis v1.36.60 immer
// einen Punkt — "+1.8 °C" im Aufmacher, "10.4 °C" im Streifen-Tooltip und in der
// sr-only-Tabelle, und ueber `climateRiskFaqs` auch im FAQPage-Markup. Das Vorzeichen bleibt
// handgesetzt (typografisches Minus U+2212, das Intl nicht ueberall so liefert); lokalisiert
// wird nur der ABSOLUTE Wert. `lang` steht vorn und ist Pflicht, damit der Compiler jede
// Aufrufstelle anmahnt statt eine still auf Englisch zu lassen.
const oneDp = (lang: string, v: number) =>
  fmtNum(v, inLang(lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const signed = (lang: string, n: number, digits = 0) =>
  `${n >= 0 ? "+" : "−"}${fmtNum(Math.abs(n), inLang(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
const inLang = (lang: string) => (BCP47 as Record<string, string>)[lang] ?? lang ?? "en";

/** "Hot days sharply up" — label and trend word, glued the way the page language glues them. */
const moverPhrase = (label: string, word: string, lang: string) =>
  lang === "ja" ? `${label}が${word}` : `${label} ${word}`;

/**
 * The publishable chips of a place list: each place with THE one URL of it in this view,
 * de-duplicated ON that URL.
 *
 * One pass, one viewPagePath() per place. The world pool previously slugged every place TWICE —
 * once as the de-dup key, once again in the JSX for the href — and de-duplicated on
 * slugify(name) while linking a different spelling. /climate-risk/<slug> is a single-segment
 * view, so two places sharing a slug are ONE page; the URL is the only honest identity to
 * de-dup on. A place with no publishable slug gets no chip at all (see viewPagePath's null note).
 */
function riskChips(list: readonly City[], prefix: string): Array<{ c: City; href: string }> {
  const byHref = new Map<string, { c: City; href: string }>();
  for (const c of list) {
    const href = viewPagePath("climate-risk", c, prefix);
    if (href !== null && !byHref.has(href)) byHref.set(href, { c, href });
  }
  return Array.from(byHref.values());
}

/** Localized "the X model" / "an N-model consensus" phrase, shared by prose + FAQ. */
function modelPhrase(t: CrStrings, brief: ClimateRiskBrief): string {
  return brief.models.length > 1 ? fillCr(t.modelMulti, { n: brief.models.length }) : fillCr(t.modelSingle, { model: brief.model });
}

/** Build the FAQ shown on the page — kept in sync with the FAQ JSON-LD (same array). */
export function climateRiskFaqs(city: City, brief: ClimateRiskBrief, lang: string) {
  const t = crt(lang);
  const byKey = new Map(brief.metrics.map((m) => [m.key, m]));
  const heat = byKey.get("heat");
  const trop = byKey.get("tropicalNights");
  const cooling = byKey.get("cooling");
  const model = modelPhrase(t, brief);
  const base = { city: localizedCity(city.name, lang, city.countryCode), warming: signed(lang, brief.warming, 1), b1: brief.baselinePeriod.start, b2: brief.baselinePeriod.end, f1: brief.futurePeriod.start, f2: brief.futurePeriod.end, model };
  return [
    { q: fillCr(t.faqWarmQ, base), a: fillCr(t.faqWarmA, base) },
    ...(heat ? [{ q: fillCr(t.faqHeatQ, base), a: fillCr(t.faqHeatA, { ...base, base: fmtMetric("heat", heat.baseline, lang), fut: fmtMetric("heat", heat.future, lang), word: t.trend[heat.trend].word }) }] : []),
    ...(trop ? [{ q: fillCr(t.faqTropQ, base), a: fillCr(t.faqTropA, { ...base, base: fmtMetric("tropicalNights", trop.baseline, lang), fut: fmtMetric("tropicalNights", trop.future, lang), word: t.trend[trop.trend].word }) }] : []),
    ...(cooling ? [{ q: fillCr(t.faqCoolQ, base), a: fillCr(t.faqCoolA, { ...base, base: fmtMetric("cooling", cooling.baseline, lang), fut: fmtMetric("cooling", cooling.future, lang), word: t.trend[cooling.trend].word }) }] : []),
    { q: t.faqSrcQ, a: fillCr(t.faqSrcA, base) },
  ];
}

export async function ClimateRiskProfile({ city, brief, lang = "en" }: { city: City; /** No longer read: every URL below comes from the RESOLVED `city`, never from the request. */ slug: string; brief: ClimateRiskBrief; lang?: string }) {
  // Η ελληνική παράγραφος για ελληνικούς τόπους. Αυτή η όψη δεν είχε ΚΑΜΙΑ γλωσσική στρώση
  // ως τις 07.10.2026 — ούτε τη γερμανική, ούτε τη γαλλική, ούτε την πορτογαλική. undefined σε
  // κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("climaterisk", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und der Aufrufer verwirft das.
  const ruContext = ruCityCopy("climaterisk", lang, city);
  const t = crt(lang);
  // One prefix rule for the file. The local copy of it (`lang !== "en" && lang !== "en-US"`) was a
  // second spelling of withLangPrefix's, and two spellings of one rule is how a canonical and the
  // links beside it drift apart. An empty path yields the bare prefix — "" for en/en-US.
  const prefix = withLangPrefix("", lang);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  // This view addressed the reader in their language and then named the city in the raw store
  // spelling throughout — heading, lead, FAQ, breadcrumb rung and JSON-LD alike ("首页 > Beijing
  // > 气候风险"). One localized name, used everywhere the city is DISPLAYED. The `others` filter
  // below still compares store names, and the Dataset node still describes itself in English.
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  // EVERY URL of this document, computed ONCE and spent everywhere it is named. cityPath() calls
  // countrySlugFromCode(), which builds a fresh Intl.DisplayNames for any code outside the four
  // pinned ones — it sat at three call sites here (breadcrumb rung 2, the visible breadcrumb, the
  // forecast chip) and three more in the fallback, i.e. up to six ICU objects per render for one
  // answer. The self path had three call sites of its own (breadcrumb leaf, WebPage, Dataset).
  const cityHref = `${prefix}${cityPath(city)}`;
  const selfHref = viewPagePath("climate-risk", city, prefix);
  // /climate and /best-time-to-visit now come from the shared cluster, which builds them through
  // this same viewPath rule — so a place without a publishable slug drops the chip there too.
  // Onward internal-linking pools — single-slug /climate-risk/<slug>, the form the route
  // (`[slug]`) and the hub resolve, NOT the multi-segment cityPath used by catch-all views.
  const others = riskChips((await topCitiesOf(city.countryCode, 16)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).slice(0, 12), prefix);
  // Weltreihe unter dem Betreiberzuschnitt (26.09.2026, lib/seo/suggest-scope.ts): Westeuropa,
  // GB, USA, Kanada, Japan, keine chinesischen Vorschlaege. Die Rangfolge wird dafuer 800 statt
  // 48 Staedte tief gezogen — unter den 48 bevoelkerungsreichsten Orten der WELT liegt kaum
  // einer im Zuschnitt, die Reihe waere auf zwei, drei Chips zusammengefallen. Dieselbe Zahl und
  // damit derselbe Cache-Eintrag wie in ViewExplore.
  const worldPool = (await topWorldCities(800)).filter(
    (c) => c.countryCode !== city.countryCode && inSuggestScope(c.countryCode),
  );
  const world = riskChips(
    Array.from({ length: Math.min(12, worldPool.length) }, (_, i) => worldPool[Math.floor((i * worldPool.length) / 12)]).filter((c): c is City => !!c),
    prefix,
  );
  const byKey = new Map(brief.metrics.map((m) => [m.key, m]));
  const warming = brief.warming;
  const nModels = brief.models.length;
  const grid = brief.metrics.filter((m) => m.key !== "meanTemp");

  const nAdverse = grid.filter((m) => m.sense === "adverse").length;
  const nBenign = grid.filter((m) => m.sense === "benign").length;

  const movers = grid
    .filter((m) => trendMagnitude(m.trend) >= 2)
    .sort((a, b) => trendMagnitude(b.trend) - trendMagnitude(a.trend))
    .slice(0, 3)
    // Keep the indicator label verbatim (no lower-casing): German and many other languages
    // capitalise common nouns, so an English-style lower-case transform would be ungrammatical.
    //
    // The glue between label and trend word is a half-width space everywhere except Japanese.
    // There the trend word is a PREDICATE (大幅に増加, ほぼ横ばい), so a bare space reads as a
    // newspaper headline and is wrong inside a sentence that ends in 。 — it wants the subject
    // particle. Both native reviewers arrived at が independently, each having checked it
    // against all fifteen metric labels and all nine trend words.
    .map((m) => moverPhrase(t.metrics[m.key].label, t.trend[m.trend].word, lang));
  const summary =
    fillCr(t.summaryLead, { city: cityLoc, country, warming: signed(lang, warming, 1), b1: brief.baselinePeriod.start, b2: brief.baselinePeriod.end, f1: brief.futurePeriod.start, f2: brief.futurePeriod.end, model: modelPhrase(t, brief) }) +
    (movers.length ? fillCr(t.summaryShifts, { movers: listJoin(movers, lang) }) : "");

  // Dynamic assessment: a data-driven synthesis that names the sharpest RISING hazards and any
  // EASING indicators, composed entirely from already-localized labels + trend words. Rendered
  // only when there is at least one notable adverse mover, so it never states the obvious-empty.
  const namedMover = (m: RiskMetric) => `${t.metrics[m.key].label}${paren(t.trend[m.trend].word, lang)}`;
  const adverseMovers = grid
    .filter((m) => m.sense === "adverse" && trendMagnitude(m.trend) >= 2)
    .sort((a, b) => trendMagnitude(b.trend) - trendMagnitude(a.trend))
    .slice(0, 3)
    .map(namedMover);
  const benignMovers = grid
    .filter((m) => m.sense === "benign" && trendMagnitude(m.trend) >= 2)
    .sort((a, b) => trendMagnitude(b.trend) - trendMagnitude(a.trend))
    .slice(0, 2)
    .map(namedMover);
  const assessment = adverseMovers.length
    ? fillCr(t.assessBody, {
        city: cityLoc,
        hazards: listJoin(adverseMovers, lang),
        easing: benignMovers.length ? fillCr(t.assessEasing, { easing: listJoin(benignMovers, lang) }) : "",
      })
    : null;

  const home = tstr(lang, "nav.home");
  const faqs = climateRiskFaqs(city, brief, lang);
  // One stamp for the whole document — webPageLd and datasetLd each minted their own, so the two
  // nodes of a single page could disagree by a millisecond.
  const dateModified = new Date().toISOString();
  // Breadcrumb leaf, WebPage @id/url and Dataset url are the page's IDENTITY, and
  // climate-risk-meta builds the canonical tag from the same viewPath() call — so all four name
  // ONE URL now. With no publishable slug they would each have to name the /climate-risk HUB, so
  // they are dropped together instead (the same choice projectionLd makes for /climate/<city>);
  // Place and FAQ carry no path, so those two still go out and the page is never SEO-empty.
  const ld = jsonLdScript(
    selfHref === null
      ? [placeLd(city, prefix, placeLabels(city, lang)), faqLd(faqs)]
      : [
          trailLd([{ name: home, url: `${prefix}/` }, { name: cityLoc, url: cityHref }, { name: t.crumb, url: selfHref }]),
          placeLd(city, prefix, placeLabels(city, lang)),
          webPageLd({ path: selfHref, name: fillCr(t.h1, { city: cityLoc, country }), description: fillCr(t.metaDesc, { city: cityLoc, country }), dateModified, inLanguage: inLang(lang) }),
          datasetLd({
            name: fillCr(t.metaTitle, { city: cityLoc }),
            description: fillCr(t.metaDesc, { city: cityLoc, country }),
            path: selfHref,
            temporalCoverage: `${brief.baselinePeriod.start}/${brief.futurePeriod.end}`,
            spatialPlace: `${cityLoc}, ${country}`,
            variables: dsVars(lang, ["Hot days (≥30 °C)", "Extreme-heat days (≥35 °C)", "Tropical nights (≥20 °C)", "Heat-stress days (≥30 °C, ≥60% RH)", "Frost days", "Precipitation (mm)", "Consecutive dry days", "Water balance (P−ET0)", "Fire-weather days", "Heavy-rain days (≥20mm)", "Cooling degree-days", "Heating degree-days", "Growing-season length", "Annual snowfall", "Topsoil moisture"]),
            dateModified,
            inLanguage: inLang(lang),
          }),
          faqLd(faqs),
        ],
  );

  const capContext = capitalCityCopy("climaterisk", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("climaterisk", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("climaterisk", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("climaterisk", lang, city);

  return (
    <AdsAllowedProvider value={citySecondaryIndexableLang(city, lang)}>
    <div className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={tstr(lang, "lbl.breadcrumb")}>
        <Link href={`${prefix}/`} className="crumb-link">{home}</Link>
        <span className="mx-1.5">/</span>
        <Link href={cityHref} className="crumb-link">{cityLoc}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{t.crumb}</span>
      </nav>

      <ViewHero view="climate-risk" title={fillCr(t.h1, { city: cityLoc, country })} summary={summary} />

      <WarmingHero brief={brief} t={t} lang={lang} nAdverse={nAdverse} nBenign={nBenign} cityName={cityLoc} />

      {assessment && (
        <section className="rounded-3xl glass p-5" aria-labelledby="climate-risk-assessment">
          <h2 id="climate-risk-assessment" className="text-sm font-semibold text-ink">{fillCr(t.assessTitle, { city: cityLoc })}</h2>
          <p className="mt-1 text-sm text-ink-soft">{assessment}</p>
        </section>
      )}

      {METRIC_GROUPS.map((group) => {
        const items = group.keys.map((k) => byKey.get(k)).filter((m): m is RiskMetric => !!m);
        if (items.length === 0) return null;
        return (
          <section key={group.titleKey} className="rounded-3xl glass p-5" aria-labelledby={`climate-risk-${group.titleKey}`}>
            <h2 id={`climate-risk-${group.titleKey}`} className="text-sm font-semibold text-ink">{t[group.titleKey]}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {items.map((m) => (
                <MetricCard key={m.key} m={m} t={t} lang={lang} nModels={nModels} />
              ))}
            </div>
          </section>
        );
      })}

      <section className="rounded-3xl glass p-5" aria-labelledby="climate-risk-profile-how-title">
        <h2 id="climate-risk-profile-how-title" className="text-sm font-semibold text-ink">{t.howTitle}</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {fillCr(t.howBody, {
            city: cityLoc,
            models: listJoin(brief.models, lang),
            b1: brief.baselinePeriod.start,
            b2: brief.baselinePeriod.end,
            f1: brief.futurePeriod.start,
            f2: brief.futurePeriod.end,
            consensus: nModels > 1 ? t.howConsensus : "",
          })}
        </p>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{fillCr(t.moreTitle, { city: cityLoc })}</h2>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {/* The shared cluster (see city-vertical-links): every entry carries its own target's
              gate and its own viewPath, so a place without a publishable slug drops out instead
              of landing on an alias this page's canonical is busy pointing away from. `lang` is
              widened here because this view still carries "en-US"; both label tables fall back to
              English for it, and withLangPrefix inside the builder maps it to the bare prefix. */}
          {cityMoreForLinks(city, lang as PageLang, "climate-risk").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </div>
      </section>

      {others.length > 0 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{t.crumb} · {country}</h2>
          <div className="mt-3 flex flex-wrap gap-2 suggest-row">
            {others.map(({ c, href }) => (
              <Link key={href} href={href} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </div>
        </section>
      )}

      {world.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="climate-risk-profile-common-worldwide">
          <h2 id="climate-risk-profile-common-worldwide" className="text-sm font-semibold text-ink">{ps(lang as PageLang, "common.worldwide")}</h2>
          <div className="mt-3 flex flex-wrap gap-2 suggest-row">
            {world.map(({ c, href }) => (
              <Link key={href} href={href} className="chip-icon">
                <Flag code={c.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* THE FIRST evergreen place paragraph this family has ever carried. /climate-risk was the
          one live, sitemap-advertised per-city view with none at all — not even the latitude
          paragraph from city-vertical-context that every other secondary view has. English
          capitals and world cities only for now (lib/seo/capital-city-copy); undefined
          everywhere else, and ViewProse drops that, so no other page changes.
          Seit v1.38.76 steht die griechische Schicht daneben: dieselbe Zusage, nur fuer
          griechische Orte auf der griechischen Fassung. Die zwei Tore schliessen sich
          gegenseitig aus (Englisch gegen Griechisch), also bleibt es EIN Absatz. */}
      {/* L'italiano entra qui E nel ramo senza dati piu sotto. I due rami non sono simmetrici:
          lo spagnolo sta solo in quello senza dati, il greco solo in questo. Misurato
          l'08.10.2026 — il paragrafo spagnolo non compare quindi su nessuna pagina che abbia
          davvero le proiezioni. Annotato e non corretto, perche l'incarico in corso e
          l'italiano; per l'italiano le due righe sono identiche di proposito. */}
      <ViewProse paragraphs={[capContext, naContext, auContext, elContext, ruContext, nlCityCopy("climaterisk", lang, city), fiCityCopy("climaterisk", lang, city), itCityCopy("climaterisk", lang, city), trContext, daCityCopy("climaterisk", lang, city)]} />
      <AdInArticle />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{t.footer}</Link>
    </div>
    </AdsAllowedProvider>
  );
}

/** Localized data-less fallback (climate API briefly unreachable) — structural LD + onward links,
 *  never a 404 (a transient upstream failure must not 404 an otherwise-valid city). */
export function ClimateRiskFallback({ city, lang = "en" }: { city: City; /** No longer read — see ClimateRiskProfile. */ slug: string; lang?: string }) {
  const t = crt(lang);
  const prefix = withLangPrefix("", lang);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const home = tstr(lang, "nav.home");
  // Same three paths, same one computation each as the full profile above: the fallback is a
  // real 200 with its own canonical (climate-risk-meta runs either way), so it has to state the
  // same identity — and it was stating the alias one just as loudly.
  const cityHref = `${prefix}${cityPath(city)}`;
  const selfHref = viewPagePath("climate-risk", city, prefix);
  const climateHref = viewPagePath("climate", city, prefix);
  const fbLd = jsonLdScript(
    selfHref === null
      ? [placeLd(city, prefix, placeLabels(city, lang))]
      : [
          trailLd([{ name: home, url: `${prefix}/` }, { name: cityLoc, url: cityHref }, { name: t.crumb, url: selfHref }]),
          placeLd(city, prefix, placeLabels(city, lang)),
          webPageLd({ path: selfHref, name: fillCr(t.h1, { city: cityLoc, country }), description: fillCr(t.metaDesc, { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: inLang(lang) }),
        ],
  );
  return (
    <div className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
      <nav className="text-xs text-ink-dim" aria-label={tstr(lang, "lbl.breadcrumb")}>
        <Link href={`${prefix}/`} className="crumb-link">{home}</Link>
        <span className="mx-1.5">/</span>
        <Link href={cityHref} className="crumb-link">{cityLoc}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{t.crumb}</span>
      </nav>
      <ViewHero view="climate-risk" title={fillCr(t.h1, { city: cityLoc, country })} summary={fillCr(t.fallbackLead, { city: cityLoc })} />
      {/* The data-less 200 is where a paragraph of real place-specific text is worth MOST, not
          least — the same lesson the best-time view's degraded branch taught. */}
      <ViewProse paragraphs={[capitalCityCopy("climaterisk", lang, city), auCityCopy("climaterisk", lang, city), esCityCopy("climaterisk", lang, city), nlCityCopy("climaterisk", lang, city), plCityCopy("climaterisk", lang, city), fiCityCopy("climaterisk", lang, city), itCityCopy("climaterisk", lang, city), trCityCopy("climaterisk", lang, city), daCityCopy("climaterisk", lang, city)]} />
      <div className="flex flex-wrap gap-2">
        <Link href={cityHref} className="chip">{t.linkForecast}</Link>
        {climateHref && <Link href={climateHref} className="chip">{t.linkClimate}</Link>}
      </div>
    </div>
  );
}

/** Hero: the warming-stripes band (Ed-Hawkins style) + headline warming + risk-summary chips. */
function WarmingHero({ brief, t, lang, nAdverse, nBenign, cityName }: { brief: ClimateRiskBrief; t: CrStrings; lang: string; nAdverse: number; nBenign: number; cityName: string }) {
  const stripes = brief.stripes;
  const baselineStripes = stripes.filter((s) => s.year <= brief.baselinePeriod.end);
  const baseMean = baselineStripes.length ? baselineStripes.reduce((a, s) => a + s.temp, 0) / baselineStripes.length : 0;
  const meanTemp = brief.metrics.find((m) => m.key === "meanTemp");

  return (
    <section className="overflow-hidden rounded-3xl glass" aria-label={t.stripesCaption}>
      {stripes.length > 4 && (
        <div>
          <ScrubOverlay
            ariaLabel={fillCr(t.stripesAria, { city: cityName, y1: stripes[0].year, y2: stripes.at(-1)!.year })}
            cols={stripes.map((s, i) => {
              const anomaly = s.temp - baseMean;
              const c = stripeColor(anomaly);
              return {
                xPct: ((i + 0.5) / stripes.length) * 100,
                accent: c,
                content: {
                  label: String(s.year),
                  value: `${oneDp(lang, s.temp)} °C`,
                  delta: `${signed(lang, anomaly, 1)} °C`,
                  deltaColor: c,
                  accent: c,
                },
              };
            })}
          >
            <div className="flex h-24 w-full">
              {stripes.map((s) => (
                <div key={s.year} className="h-full flex-1" style={{ backgroundColor: stripeColor(s.temp - baseMean) }} />
              ))}
            </div>
          </ScrubOverlay>
          <div className="flex justify-between px-4 pt-1.5 text-[10px] text-ink-dim">
            <span>{stripes[0].year}</span>
            <span>{t.stripesCaption}</span>
            <span>{stripes.at(-1)!.year}</span>
          </div>
          {/* Die Streifen sind der reinste Fall der ganzen Pruefung: ueber hundert Balken, die
              AUSSCHLIESSLICH ueber Farbe sprechen - kein Text, keine Achse, keine Zahl. Was die
              Farbe traegt, ist die ABWEICHUNG vom Basiszeitraum, nicht die Temperatur; beide
              stehen deshalb in der Tabelle, sonst fehlte genau das, was das Bild zeigt.

              Eine Tabelle und kein Satz: bei 120 Jahren waere ein Satz eine Zahlenkette, die man
              von vorn bis hinten anhoeren muesste. Eine Tabelle laesst sich zeilenweise
              durchgehen und anspringen. Dasselbe Muster wie in WarmingStripes.tsx. */}
          <table className="sr-only">
            <caption>{fillCr(t.stripesAria, { city: cityName, y1: stripes[0].year, y2: stripes.at(-1)!.year })}</caption>
            <tbody>
              {stripes.map((s) => (
                <tr key={s.year}>
                  <th scope="row">{s.year}</th>
                  <td>{oneDp(lang, s.temp)} °C</td>
                  <td>{signed(lang, s.temp - baseMean, 1)} °C</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4 p-5">
        <div>
          <div className="text-xs font-semibold text-ink-soft">{fillCr(t.heroEyebrow, { year: brief.futurePeriod.end + 1 })}</div>
          <div className="tnum mt-1 text-4xl font-bold tracking-tight" style={{ color: meanTemp ? riskColor(meanTemp) : "#e2593d" }}>
            {signed(lang, brief.warming, 1)} °C
          </div>
          <div className="mt-1 text-xs text-ink-soft">
            {fillCr(t.heroSub, { b1: brief.baselinePeriod.start, b2: brief.baselinePeriod.end, f1: brief.futurePeriod.start, f2: brief.futurePeriod.end })}
            {brief.models.length > 1 && <span className="ms-1 text-ink-dim">· {fillCr(t.consensusInline, { n: brief.models.length })}</span>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {nAdverse > 0 && (
            <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/25">{nAdverse} {t.hazardsChip}</span>
          )}
          {nBenign > 0 && (
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/25">{nBenign} {t.easingChip}</span>
          )}
        </div>
      </div>
    </section>
  );
}

/** One risk indicator: baseline → future values, a diverging strength bar, sense badge and
 *  (for the ensemble) a model-agreement confidence dot row. */
function MetricCard({ m, t, lang, nModels }: { m: RiskMetric; t: CrStrings; lang: string; nModels: number }) {
  // `agreeLabel` lautete "{n} of {m} models agree on the direction" — und ist bei n = 1 in
  // jeder Sprache mit Numerus-Kongruenz falsch: englisch "agrees", deutsch "stimmt" statt
  // "stimmen", griechisch "συμφωνεί". n = 1 IST erreichbar: `agreement` ist der Anteil der
  // Modelle mit dem Vorzeichen des MITTELWERTS (climate-change-projection.ts:327) — ein
  // Ausreisser kippt das Mittel, dann teilt nur noch eines das Vorzeichen.
  //
  // Ein bulgarischer und ein griechischer Muttersprachler haben das unabhaengig voneinander
  // gefunden und BEIDE dieselbe Loesung vorgeschlagen: die Etikettform kennt keinen Numerus.
  // Das Substantiv dafuer steht schon uebersetzt bereit — forecast-confidence-copy fuehrt
  // `agreement` in allen 34 Sprachen ("Modelluebereinstimmung", "Accord des modeles") —,
  // es braucht also KEINE neue Uebersetzung.
  const color = riskColor(m);
  const dir = trendDirection(m.trend);
  const mag = trendMagnitude(m.trend);
  const pct = (mag / 4) * 50;
  const agreeN = m.agreement != null ? Math.round(m.agreement * nModels) : null;
  const agreeNoun = (forecastConfidenceCopy(lang) ?? forecastConfidenceCopy("en"))?.agreement;
  const agreeText = agreeNoun ? `${agreeNoun}${labelSep(lang)}${agreeN}/${nModels}` : `${agreeN}/${nModels}`;
  const phrase = t.trend[m.trend].phrase;

  return (
    <div className="inset-surface rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-ink">{t.metrics[m.key].label}</div>
          <div className="text-[11px] text-ink-dim">{t.metrics[m.key].sub}</div>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${senseBadgeClass(m.sense)}`}>{senseLabel(m.sense, t)}</span>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="tnum text-lg font-bold text-ink" style={{ color }}>{fmtMetric(m.key, m.future, lang)}</span>
        <span className="text-[11px] text-ink-dim">{fillCr(t.fromLabel, { v: fmtMetric(m.key, m.baseline, lang) })}</span>
        {m.deltaPct != null && Math.abs(m.deltaPct) >= 1 && (
          <span className="tnum ms-auto text-[11px] font-medium" style={{ color }}>{signed(lang, m.deltaPct, 0)}%</span>
        )}
      </div>

      <HoverTip
        className="mt-2.5 block"
        ariaLabel={`${t.metrics[m.key].label}${labelSep(lang)}${phrase}`}
        tip={{
          label: t.metrics[m.key].label,
          value: `${fmtMetric(m.key, m.baseline, lang)} → ${fmtMetric(m.key, m.future, lang)}`,
          sub: phrase,
          delta: m.deltaPct != null && Math.abs(m.deltaPct) >= 1 ? `${signed(lang, m.deltaPct, 0)}%` : undefined,
          deltaColor: color,
          accent: color,
        }}
      >
        <div className="relative h-2 rounded-full bg-white/5">
          <div className="absolute inset-y-0 left-1/2 w-px bg-white/25" />
          <div className="absolute inset-y-0 rounded-full" style={{ backgroundColor: color, width: `${pct}%`, left: dir >= 0 ? "50%" : undefined, right: dir < 0 ? "50%" : undefined }} />
        </div>
      </HoverTip>

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="text-[11px] text-ink-soft">{phrase}</span>
        {agreeN != null && nModels > 1 && (
          <HoverTip
            className="flex items-center gap-1 text-[10px] text-ink-dim"
            ariaLabel={agreeText}
            tip={{ value: `${agreeN}/${nModels}`, sub: agreeText, accent: color }}
          >
            <span className="flex gap-0.5" aria-hidden>
              {Array.from({ length: nModels }).map((_, i) => (
                <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < agreeN ? "bg-ink-soft" : "bg-white/15"}`} />
              ))}
            </span>
            {agreeN}/{nModels}
          </HoverTip>
        )}
      </div>
    </div>
  );
}
