import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import type { Metadata } from "next";
import { lengthUnit, speedUnit } from "@/lib/units";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mountain, Snowflake, Thermometer, TrendingUp, Wind } from "lucide-react";
import { resolveSki, curatedSlug } from "@/lib/seo/curated";
import { getSnowCached } from "@/lib/seo/air-cached";
import { hasSnowData } from "@/lib/seo/data-quality";
import { conditionLabel, inlineCondition, weatherInfo } from "@/lib/weather-codes";
import { ACCENTS, tint } from "@/lib/colors";
import { hotStyle } from "@/lib/hot";
import { SITE_URL } from "@/lib/site";
import { localizedHreflang, OG_LOCALE, seoDict, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { skiStrings, hasSkiLocale } from "@/lib/seo/ski-i18n";
import { bestTimeStrings } from "@/lib/seo/best-time-i18n";
import { localizedBlurb } from "@/lib/seo/blurb-i18n";
import { skiDescOverride } from "@/lib/seo/ski-desc-overrides";
import { composeMetaDesc } from "@/lib/seo/meta-description";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { trailLd, faqLd, geoPlaceLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedSkiName } from "@/lib/seo/ski-names-l10n";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { elSkiCopy } from "@/lib/seo/el-ski-copy";
import { frSpotCopy } from "@/lib/seo/fr-city-copy";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { Breadcrumb } from "@/components/seo/Breadcrumb";
import { FaqList } from "@/components/seo/FaqList";
import { DestinationSuggestions } from "@/components/seo/DestinationSuggestions";
import { InfoTip } from "@/components/ui/InfoTip";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { snowBandOf, type SnowBandKey } from "@/lib/seo/snow-band";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { SkiScene } from "@/components/seo/SkiScene";
import { AltitudeProfile } from "@/components/seo/AltitudeProfile";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { AdInArticle, AdBanner, AdMobileBanner } from "@/components/ads";
import { countryLabel } from "@/lib/seo/ld-place-labels";
import { labelSep } from "@/lib/i18n-punctuation";

const round = (n: number) => Math.round(n);
const clamp = (n: number) => Math.max(0, Math.min(100, n));
const scoreColor = (s: number) => (s >= 80 ? ACCENTS.good : s >= 55 ? "var(--color-cold)" : s >= 35 ? ACCENTS.mod : "#7c89a6");
const AV_COLORS = ["#7c89a6", "#4ea24e", "#ffd24c", "#ff9f43", "#ff5d6c", "#c01018"];

/** Snow-season window from hemisphere: Northern resorts (lat >= 0) run Dec–Mar, Southern Jun–Sep.
 *  Months are 1-based; a wrap (Dec→Mar) is fine for display. Altitude/glacier nuance isn't in the
 *  dataset, so this stays a hemisphere-level heuristic. */
function skiSeasonWindow(lat: number): { from: number; to: number } {
  return lat >= 0 ? { from: 12, to: 3 } : { from: 6, to: 9 };
}

export async function skiMetadata(slug: string, lang: string): Promise<Metadata> {
  const t = skiStrings(lang);
  const r = resolveSki(slug);
  if (!r) return { title: hubStrings(lang)("ski.metaTitle") };
  // Thin-content data gate: a resort whose live snow data is unavailable renders only the
  // "unavailable" placeholder (below) — noindex,follow it so that thin body never enters the
  // index (self-heals on the next revalidation). Reuses the SAME getSnowCached the render
  // awaits (React-cache shared per request → no extra upstream fetch).
  const snowAvailable = hasSnowData(await getSnowCached(r.lat, r.lon));
  // The resort table wins over the city exonym; both fall back to the English name.
  const metaName = localizedSkiName(slug, localizedCity(r.name, lang, r.countryCode), lang as never);
  const title = t("metaTitle", { name: metaName });
  const lead = skiDescOverride(slug, lang, metaName) ?? (r.blurb ? localizedBlurb(r.blurb, lang) : undefined);
  // A language may ship a SHORTER tail for the lead case: composeMetaDesc guarantees the tail only
  // MIN_TAIL characters, and a CJK lead is long enough to clamp a full-length template into an
  // ellipsis (measured for zh: 78-97 of the 115 curated leads). "metaDescLead" is optional — where
  // no language defines it, skiStrings returns the key itself and the normal template is used.
  const leadKey = lead && t("metaDescLead") !== "metaDescLead" ? "metaDescLead" : "metaDesc";
  const baseDesc = t(leadKey, { name: metaName, country: localizedCountry(r.countryCode, lang, r.country) });
  // Prepend the curated per-resort characterisation so every resort's meta description carries a
  // unique lead fragment. Same precedence as the body lead (below): the hand-written sentence
  // wins over the two-word blurb, which is a language-neutral placeholder identical in all langs.
  // The snippet a searcher reads and the sentence under the H1 are then the same sentence.
  const description = composeMetaDesc(lead, baseDesc);
  const translated = lang !== "en" && hasSkiLocale(lang);
  const enPath = `/ski-weather/${curatedSlug(r.name)}`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const ogLocale = OG_LOCALE[(translated ? lang : "en") as PageLang];
  const images = ogCityImage(metaName, localizedCountry(r.countryCode, lang, r.country), lang, title, { kind: "ski", cc: r.countryCode });
  return {
    ...(snowAvailable ? {} : { robots: { index: false, follow: true } as const }),
    title,
    description,
    alternates: snowAvailable
      ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasSkiLocale) }
      : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: ogLocale, type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function SkiView({ slug, lang }: { slug: string; lang: string }) {
  const r = resolveSki(slug);
  if (!r) notFound();
  const t = skiStrings(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  // Localized display name/country (r stays English for slug + nearby-list matching).
  const name = localizedSkiName(slug, localizedCity(r.name, lang, r.countryCode), lang as never);
  const country = localizedCountry(r.countryCode, lang, r.country);

  const snow = await getSnowCached(r.lat, r.lon);

  if (!snow || !hasSnowData(snow)) {
    return (
      <div dir={dir} className="pb-6">
        <SetPagePlace name={name} countryCode={r.countryCode} />
        <ViewTitle view="ski" title={t("h1", { name })} summary={t("unavailableBody")} examplePlace={{ latitude: r.lat, longitude: r.lon }} />
      </div>
    );
  }

  const cond = conditionLabel(weatherInfo(snow.weatherCode).kind, lang);
  const fmtDay = (iso: string) => dtf(lang, { weekday: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const depth = snow.snowDepthCm ?? 0;
  const night = !snow.isDay;

  const depthScore = clamp((depth / 60) * 100);
  const freshScore = clamp((snow.freshSnow7dCm / 30) * 100);
  const coldScore = snow.tempMax <= -2 ? 100 : snow.tempMax <= 2 ? 75 : snow.tempMax <= 5 ? 45 : snow.tempMax <= 10 ? 20 : 5;
  const score = Math.round(depthScore * 0.45 + freshScore * 0.3 + coldScore * 0.25);
  const col = scoreColor(score);
  const offSeason = depth <= 0 && snow.freshSnow7dCm <= 0 && snow.tempMax > 5;

  const fresh3d = snow.days.slice(0, 3).reduce((s, d) => s + d.snowfallCm, 0);
  let avLevel = fresh3d >= 40 ? 4 : fresh3d >= 20 ? 3 : fresh3d >= 8 ? 2 : 1;
  if (snow.windGustMax >= 60 && fresh3d >= 5) avLevel = Math.min(5, avLevel + 1);
  if (snow.tempMax >= 3 && depth > 20) avLevel = Math.min(5, avLevel + 1);
  if (depth <= 0 && fresh3d < 3) avLevel = 0;
  const avColor = AV_COLORS[avLevel];
  const avLabel = t(`av.label.${avLevel}`);
  const avCause = t(`av.cause.${avLevel}`);

  // ── Die Neuschnee-Balken bekommen eine Bewertung ──────────────────────────────────────
  // Alle sieben standen in demselben Blau: laenger als der Nachbar war die ganze Aussage. Der
  // Unterschied zwischen 2 cm und 20 cm ist aber kein gradueller - 2 cm buegelt die erste
  // Gondel weg, 20 cm sind der Grund, sich freizunehmen. Die Seite stufte die WOCHENSUMME
  // genau so ein (powderAlert/Some/None) und wandte dasselbe Denken nie auf die Tage an, aus
  // denen die Reihe besteht. Die Schwellen sind absolut, nicht relativ zum Wochenmaximum:
  // 20 cm fahren sich in den Alpen wie in den Anden, und eine relative Skala haette in einer
  // trockenen Woche 3 cm zu "Powder" befoerdert - genau das Versprechen, das eine Skiseite
  // nicht geben darf.
  const SNOW_BAND_COLOR: Record<SnowBandKey, string> = {
    powder: ACCENTS.good,
    fresh: "var(--color-cold)",
    dusting: tint("var(--color-cold)", 45),
    none: "#7c89a6",
  };
  const snowBars = snow.days.map((d) => ({ label: fmtDay(d.date), value: d.snowfallCm, color: SNOW_BAND_COLOR[snowBandOf(d.snowfallCm)] }));
  // Vorgelesen wird die STUFE je Tag, nicht die Zentimeter: die stehen als sichtbarer Text im
  // Ausblicksraster direkt darunter. Was fehlte, war das Wort zur Farbe.
  //
  // DER TAG WIRD HIER AUSGESCHRIEBEN, nicht abgekuerzt wie in den Balken. `fmtDay` ist
  // `weekday: "short"`, weil eine Balkenspalte 52 px breit ist — aber dieser Satz ist
  // `sr-only` und hat keine Breite. Zwei Gegenleser haben unabhaengig voneinander gemeldet,
  // was die Abkuerzung dort anrichtet: ICU liefert fuer Japanisch 「木」 und fuer Koreanisch
  // 「목」, je ein einzelnes Zeichen, und eine Vorlesestimme liest das isolierte 木 als „ki"
  // — also „Baum: Pulverschnee". Estnisch bekommt den blanken Buchstaben „N", Litauisch
  // „kt", Finnisch „to". In einem Raster traegt die Reihe diese Formen; allein vor einem
  // Doppelpunkt tragen sie nichts.
  //
  // Die Regenleiter macht es seit immer richtig: `BestTimeView` baut ihren gesprochenen Satz
  // aus `MONTHS_LONG`, nicht aus `MONTHS_SHORT`. Die Schneeleiter war die Abweichung.
  const spokenDay = (iso: string) => dtf(lang, { weekday: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const snowBandText = snow.days.map((d) => `${spokenDay(d.date)}${labelSep(lang)}${t(`snowBand.${snowBandOf(d.snowfallCm)}`)}`).join(". ");
  const powder =
    snow.freshSnow7dCm >= 25 ? { text: t("powderAlert", { cm: snow.freshSnow7dCm }), color: ACCENTS.good }
    : snow.freshSnow7dCm >= 8 ? { text: t("powderSome", { cm: snow.freshSnow7dCm }), color: "var(--color-cold)" }
    : { text: t("powderNone"), color: "#7c89a6" };

  const stats: Array<{ label: string; value: string; icon: React.ReactNode; accent?: string; tip?: string }> = [
    { label: t("snowDepth"), value: snow.snowDepthCm != null ? `${snow.snowDepthCm} cm` : "—", icon: <Snowflake className="size-3.5" aria-hidden="true" />, accent: ACCENTS.good, tip: t("tipDepth") },
    { label: t("freshSnow7d"), value: `${snow.freshSnow7dCm} cm`, icon: <Snowflake className="size-3.5" aria-hidden="true" />, accent: "var(--color-cold)", tip: t("tipFresh") },
    { label: t("dayNightTemp"), value: `${round(snow.tempMax)}° / ${round(snow.tempMin)}°`, icon: <Thermometer className="size-3.5" aria-hidden="true" />, accent: ACCENTS.hot, tip: t("tipTemp") },
    { label: t("snowLine"), value: snow.freezingLevelM != null ? `${snow.freezingLevelM} ${lengthUnit(lang)}` : "—", icon: <Mountain className="size-3.5" aria-hidden="true" />, accent: ACCENTS.teal, tip: t("tipSnowLine") },
    { label: t("wind"), value: `${snow.windSpeed} ${speedUnit("metric", lang)}${snow.windGustMax ? ` · ${t("gustSuffix", { n: snow.windGustMax })}` : ""}`, icon: <Wind className="size-3.5" aria-hidden="true" />, accent: ACCENTS.info, tip: t("tipWind") },
    { label: t("conditions"), value: cond, icon: <TrendingUp className="size-3.5" aria-hidden="true" />, accent: ACCENTS.mod },
  ];

  const summary = t("summary", { name, country, base: depth, fresh: snow.freshSnow7dCm, cond: cond.toLowerCase(), tempmax: round(snow.tempMax) });
  // Hemisphere-derived "main ski season" line — localized month names via Intl (no manual month
  // translation); the surrounding template is the localized `season` key.
  const sw = skiSeasonWindow(r.lat);
  const monthName = (m: number) => dtf(lang, { month: "long" }).format(new Date(Date.UTC(2021, (m - 1 + 12) % 12, 1)));
  const seasonText = t("season", { name, from: monthName(sw.from), to: monthName(sw.to) });
  // Evergreen, per-resort context: midwinter daylight and sun angle — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("ski", lang as never, { name, lat: r.lat, countryCode: r.countryCode });
  // Και η ελληνική παράγραφος (lib/seo/el-ski-copy). Diese Ansicht trug bisher in KEINER
  // Sprachschicht einen eigenen Absatz, und sie hat — wie die Strandseite — keine
  // Einwohnerschwelle: sie gatet auf `snowAvailable`. Die sechs griechischen Zentren liegen
  // ueber Orten von wenigen tausend Einwohnern, deren Ortsseiten nur durch die
  // Verwaltungssitz-Ausnahme indexierbar sind.
  const elContext = elSkiCopy(slug, lang, r.countryCode, name);
  // Paragraphe français, uniquement pour les lieux français sur la version française
  // (lib/seo/fr-city-copy). Ces pages tirent d'un AUTRE bestand que les communes —
  // lib/travel-data, adressé par curatedSlug — et ne portaient jusqu'ici aucun texte de
  // pays. undefined partout ailleurs, et le rendu reste alors ce qu'il était.
  const frContext = frSpotCopy("ski", lang, { name, countryCode: r.countryCode });
  // FAQ — the snow-depth answer used to be the page summary verbatim; it now reads the depth
  // AND says what that depth means for the pistes, which is the part a visitor cannot get from
  // the number alone. Same for fresh snow and the snow line.
  const faqs = [
    { q: t("faqQ1", { name }), a: snow.snowDepthCm != null ? t("faqA1", { name, base: depth, cond: inlineCondition(snow.weatherCode, lang) }) : t("faqA1none", { name, cond: inlineCondition(snow.weatherCode, lang) }) },
    { q: t("faqQ2", { name }), a: t("faqA2", { fresh: snow.freshSnow7dCm, name, tempmax: round(snow.tempMax), tempmin: round(snow.tempMin) }) },
    { q: t("faqQ3", { name }), a: snow.freezingLevelM != null ? t("faqA3", { name, m: snow.freezingLevelM }) : t("faqA3none", { name }) },
    { q: t("faqQ4", { name }), a: t("faqA4", { name }) },
    { q: t("faqQ5", { name }), a: t("faqA5", { name, from: monthName(sw.from), to: monthName(sw.to) }) },
  ];
  const altLabels = { summit: t("altSummit"), mid: t("altMid"), base: t("altBase"), snow: t("altSnow"), bare: t("altBare"), snowLine: t("altSnowLine"), allSnow: t("altAllSnow"), noSnow: t("altNoSnow") };
  // Unique per-resort descriptions for the structured data (mirrors BeachView): the curated blurb
  // describes the PLACE, the meta description (blurb + template) describes the PAGE.
  const locBlurb = r.blurb ? localizedBlurb(r.blurb, lang) : "";
  // Flagship resorts carry a hand-written lead instead of the two-word "known for" template;
  // everything else keeps the template. See ski-desc-overrides.ts.
  const descOverride = skiDescOverride(slug, lang, name);
  const leadSentence = descOverride ?? (r.blurb ? t("blurbLead", { name, blurb: locBlurb }) : undefined);
  const placeDesc = leadSentence;
  const metaDescription = t("metaDesc", { name, country });
  const pageDesc = r.blurb ? `${locBlurb} — ${metaDescription}` : metaDescription;
  const ld = jsonLdScript([
    trailLd([{ name: t("crumbHome"), url: prefix || "/" }, { name: hubStrings(lang)("ski.crumb"), url: `${prefix}/ski-weather` }, { name: t("crumb", { name }), url: `${prefix}/ski-weather/${slug}` }]),
    geoPlaceLd({ type: ["SkiResort", "SportsActivityLocation", "TouristAttraction"], name, path: `/ski-weather/${slug}`, lat: r.lat, lon: r.lon, countryCode: r.countryCode, countryLabel: countryLabel(r.countryCode, lang), description: placeDesc, touristAttraction: true }),
    webPageLd({ path: `${prefix}/ski-weather/${slug}`, name: t("h1", { name }), description: pageDesc, dateModified: new Date().toISOString(), inLanguage: lang, speakable: ["[data-speakable]"], primaryImage: { url: ogCityImage(name, country, lang, undefined, { kind: "ski", cc: r.countryCode })[0].url, caption: t("h1", { name }), width: 1200, height: 630 } }),
    faqLd(faqs),
  ]);

  return (
    <div dir={dir} className="space-y-4 pb-6">
      <SetPagePlace name={name} countryCode={r.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <Breadcrumb ariaLabel={seoDict(lang as PageLang).breadcrumb} items={[
        { label: t("crumbHome"), href: `${prefix}/` },
        { label: hubStrings(lang)("ski.crumb"), href: `${prefix}/ski-weather` },
        { label: t("crumb", { name }) },
      ]} />

      <section className="animate-rise relative overflow-hidden rounded-3xl ring-1 ring-white/10" aria-label={t("h1", { name })}>
        <div className="relative h-56 sm:h-64">
          <SkiScene night={night} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/5" />
          <div className="absolute inset-0 flex flex-col justify-between p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">{country}</span>
              <span className="relative grid place-items-center drop-shadow">
                <RingGauge value={score} max={100} color={col} size={64} />
                <span className="absolute text-xl font-bold tnum" style={{ color: col }}>{score}</span>
              </span>
            </div>
            <div>
              <h1 data-speakable className="text-2xl font-bold tracking-tight text-white drop-shadow-md text-balance hyphens-auto break-words sm:text-3xl">{t("h1", { name })}</h1>
              <div data-speakable className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-white/95 drop-shadow tnum">
                <span className="inline-flex items-center gap-1"><Snowflake className="size-4" aria-hidden="true" />{snow.snowDepthCm != null ? t("heroBase", { cm: snow.snowDepthCm }) : t("heroNoBase")}</span>
                <span className="inline-flex items-center gap-1"><Snowflake className="size-4" aria-hidden="true" />{t("heroFresh", { cm: snow.freshSnow7dCm })}</span>
                <span className="inline-flex items-center gap-1"><Thermometer className="size-4" aria-hidden="true" />{round(snow.tempMax)} °C</span>
                <span className="text-white/80">· {cond}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {leadSentence && <p className="text-sm font-medium text-ink">{leadSentence}</p>}
      <p className="text-sm text-ink-soft">{summary}</p>
      <p className="text-sm text-ink-soft">{seasonText}</p>
      {/* Evergreen, per-resort daylight geometry — the only text on this page that is about THIS
          resort and does not change with the snow report. See city-vertical-context.ts. */}
      {sunContext && <p className="text-sm leading-relaxed text-ink-soft">{sunContext}</p>}
      {elContext && <p className="text-sm leading-relaxed text-ink-soft">{elContext}</p>}
      {frContext && <p className="text-sm leading-relaxed text-ink-soft">{frContext}</p>}

      {/* Single native in-article unit right after the hero + intro — the only ad on
          this SEO landing page (keeps the animated hero uncluttered). */}
      <AdInArticle />

      {offSeason && (
        <div className="flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm" style={{ background: tint(ACCENTS.mod, 8), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.mod, 20)}` }}>
          <Snowflake className="mt-0.5 size-4 shrink-0" style={{ color: ACCENTS.mod }} aria-hidden="true" />
          <p className="text-ink-soft">{t("offSeason", { name })}</p>
        </div>
      )}

      <section className="rounded-3xl glass p-5" aria-label={t("snowDepth")}>
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="inset-surface rounded-2xl px-3 py-3">
              {/* KEINE Versalien mehr, und der Name wird nicht mehr abgeschnitten.
                  Beides haengt zusammen: `uppercase tracking-wide` macht denselben Text rund ein
                  Achtel breiter, und `truncate` schnitt ihn dann ab — auf 390 px stand hier
                  „Neuschnee (7 T…", „Schneefallgrenz…" und „Tag/Nacht-Tem…" (gemessen
                  03.10.2026). Die Versalien sind ausserdem Bestand aus der Zeit vor v1.33.42,
                  die 182 solcher Etiketten app-weit auf normale Schreibung gebracht hat; die
                  Skiseite war eine der uebriggebliebenen.
                  `leading-tight` statt `truncate`: zwei kurze Zeilen sagen den ganzen Namen,
                  ein abgeschnittener sagt ihn nicht. */}
              <dt className="flex items-start gap-1.5 text-[10px] font-semibold" style={{ color: s.accent }}>{s.icon}<span className="hyphens-auto leading-tight text-ink-dim [overflow-wrap:break-word]">{s.label}</span>{s.tip && <InfoTip label={s.tip} place="bottom" className="ms-auto" />}</dt>
              <dd className="tnum mt-1 text-lg font-semibold text-ink">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-3xl glass p-5" aria-labelledby="ski-view-av-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ski-view-av-title" className="flex items-center gap-1.5 text-sm font-semibold text-ink">{t("avTitle")} <span className="font-normal text-ink-dim">· {t("avEstimated")}</span><InfoTip label={t("avTip")} /></h2>
          <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `${tint(avColor, 12)}`, color: avColor }}>
            {avLevel > 0 ? t("avScore", { n: avLevel, label: avLabel }) : avLabel}
          </span>
        </div>
        <div className="mt-4 flex items-end gap-1.5" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => {
            const active = n === avLevel;
            return <div key={n} className="flex-1 rounded-t-md transition" style={{ height: `${14 + n * 9}px`, background: active ? AV_COLORS[n] : `${AV_COLORS[n]}2e`, boxShadow: active ? `0 0 14px ${AV_COLORS[n]}80` : undefined, outline: active ? `1.5px solid ${AV_COLORS[n]}` : undefined }} />;
          })}
        </div>
        <div className="mt-1 flex justify-between text-[11px] font-medium text-ink-dim">
          <span>{t("av.label.1")}</span><span>{t("av.label.2")}</span><span>{t("av.label.3")}</span><span>{t("av.label.4")}</span><span>{t("av.label.5")}</span>
        </div>
        <p className="mt-3 text-sm text-ink-soft">{avCause}</p>
        <p className="mt-2 text-[11px] text-ink-dim">{t("avDisclaimerPre")}<strong className="text-ink-soft">{t("avNotOfficial")}</strong>{t("avDisclaimerPost")}</p>
      </section>

      {snow.elevationM != null && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{t("altTitle")}</h2>
          <p className="mt-1 text-[11px] text-ink-dim">{t("altSub")}</p>
          <div className="mt-3">
            <AltitudeProfile baseM={snow.elevationM} snowLineM={snow.freezingLevelM} baseTemp={snow.tempMax} labels={altLabels} lang={lang} />
          </div>
          <p className="mt-3 text-[11px] text-ink-dim">{t("altFootnote")}</p>
        </section>
      )}

      <section className="rounded-3xl glass p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">{t("freshTitle")}</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: `${tint(powder.color, 12)}`, color: powder.color }}>
            <Snowflake className="size-3.5" aria-hidden="true" />{t("freshTotal", { cm: snow.freshSnow7dCm })}
          </span>
        </div>
        <div className="mt-3"><AnimatedBars bars={snowBars} unit=" cm" /></div>
        {/* Nur die Stufe: die Zentimeter stehen als sichtbarer Text im Raster darunter. */}
        <p className="sr-only">{snowBandText}</p>
        <p className="mt-3 text-[11px]" style={{ color: powder.color }}>{powder.text}.</p>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{t("outlookTitle")}</h2>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {snow.days.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 rounded-2xl bg-veil py-3">
              <span className="text-[11px] font-medium text-ink-dim">{fmtDay(d.date)}</span>
              <AnimatedWeatherIcon code={d.weatherCode} isDay temp={d.tempMax} className="size-8" />
              <span className="text-sm font-semibold text-ink tnum" style={hotStyle(d.tempMax)}>{round(d.tempMax)}°</span>
              <span className="text-[10px] text-ink-dim tnum">{round(d.tempMin)}°</span>
              <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-semibold tnum" style={{ color: d.snowfallCm > 0 ? "var(--color-cold)" : "#7c89a6" }}>
                <Snowflake className="size-2.5" aria-hidden="true" />{d.snowfallCm > 0 ? `${round(d.snowfallCm)}cm` : "0"}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{t("scoreTitle", { score })}</h2>
        <div className="mt-3 space-y-2.5">
          {[{ label: t("bdBase"), v: Math.round(depthScore) }, { label: t("bdFresh"), v: Math.round(freshScore) }, { label: t("bdCold"), v: Math.round(coldScore) }].map((b) => (
            <div key={b.label} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-xs text-ink-soft">{b.label}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-veil-strong">
                <span className="block h-full rounded-full" style={{ width: `${b.v}%`, background: scoreColor(b.v) }} />
              </span>
              <span className="w-8 shrink-0 text-end text-xs font-semibold tnum text-ink">{b.v}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-ink-dim">{t("liftNote")}</p>
      </section>

      {/* Second unit after the score breakdown — the last data block, so the snow report is
          complete before an ad appears. Mirrors the beach page: inline banner on phones, a
          leaderboard from tablet up. */}
      <AdMobileBanner />
      <AdBanner />

      <DestinationSuggestions kind="ski" lat={r.lat} lon={r.lon} excludeName={r.name} heading={t("suggestionsHeading")} prefix={prefix} lang={lang} />
      <NearbyCityLink lat={r.lat} lon={r.lon} countryCode={r.countryCode} lang={lang} prefix={prefix} />

      {/* Cross-vertical link for the SAME destination — reciprocal with BestTimeView's ski chip.
          Reuses the localized best-time crumb label (no extra i18n). Strengthens internal linking. */}
      <div className="flex flex-wrap gap-2">
        <Link href={`${prefix}/best-time-to-visit/${slug}`} className="inset-surface rounded-full px-3.5 py-2 text-[13px] text-ink-soft transition hover:-translate-y-0.5 hover:text-ink hover:ring-1 hover:ring-brand/30">
          {bestTimeStrings(lang)("crumb", { name })}
        </Link>
      </div>
      <FaqList faqs={faqs} lang={lang} />
      <FreshnessNote lang={lang as PageLang} />
    </div>
  );
}
