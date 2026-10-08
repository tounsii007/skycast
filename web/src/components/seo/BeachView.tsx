import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Droplets, Sun, Sunrise, Sunset, Thermometer, Waves, Wind } from "lucide-react";
import { resolveBeach, curatedSlug } from "@/lib/seo/curated";
import { getMarineDirect, getMarineHourly } from "@/lib/forecast-server";
import { getForecastCached, timezoneForCoords } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { conditionLabel, inlineCondition, weatherInfo } from "@/lib/weather-codes";
import { UV_COLORS, compassRose, fmtNum, lengthUnit, speedUnit, uvBand } from "@/lib/units";
import { uvBandIndexOf } from "@/lib/weather/uv-scale";
import { ACCENTS, tint } from "@/lib/colors";
import { hotStyle } from "@/lib/hot";
import { SITE_URL } from "@/lib/site";
import { BCP47, localizedHreflang, OG_LOCALE, seoDict, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { beachStrings, hasBeachLocale } from "@/lib/seo/beach-i18n";
import { dropRepeatedCountry } from "@/lib/seo/repeated-country";
import { bestTimeStrings } from "@/lib/seo/best-time-i18n";
import { nearbyStrings } from "@/lib/seo/nearby-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { ExploreGroup, ExploreMore } from "@/components/seo/ExploreMore";
import { localizedBlurb } from "@/lib/seo/blurb-i18n";
import { beachDescOverride } from "@/lib/seo/beach-desc-overrides";
import { composeMetaDesc } from "@/lib/seo/meta-description";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { frSpotCopy } from "@/lib/seo/fr-city-copy";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { trailLd, faqLd, geoPlaceLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedBeachName } from "@/lib/seo/beach-names-l10n";
import { ogCityImage } from "@/lib/seo/og-url";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { Breadcrumb } from "@/components/seo/Breadcrumb";
import { FaqList } from "@/components/seo/FaqList";
import { holidayTopPool, sampleHolidayCompare, isrRotationSeed, localizeHolidayPairs } from "@/lib/seo/compare-pairs";
import { HolidayCompareStrip } from "@/components/seo/HolidayCompareStrip";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { DestinationSuggestions } from "@/components/seo/DestinationSuggestions";
import { InfoTip } from "@/components/ui/InfoTip";
import { BeachScene } from "@/components/seo/BeachScene";
import { SeaTideChart, type SeaTideHour } from "@/components/seo/SeaTideChart";
import { SEA_COMFORT_ORDER, SEA_COMFORT_RAMP, seaComfortOf } from "@/lib/seo/sea-comfort";
import { BandScale } from "@/components/seo/BandScale";
import { BEACH_PART_WEIGHTS, BEACH_VERDICT_HERO_COLOR, SEA_STATE_RAMP, WAVE_CUTS, WIND_CUTS, bandIndexOf, beachScoreParts, beachVerdict, comfortBand, showsLimiting } from "@/lib/seo/beach-score";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { AdInArticle, AdBanner, AdMobileBanner } from "@/components/ads";
import { countryLabel } from "@/lib/seo/ld-place-labels";
import { labelSep } from "@/lib/i18n-punctuation";
import { nlBeachCopy } from "@/lib/seo/nl-beach-copy";
import { elBeachCopy } from "@/lib/seo/el-beach-copy";
import { esBeachCopy } from "@/lib/seo/es-beach-copy";
import { ptBeachCopy } from "@/lib/seo/pt-beach-copy";
import { brBeachCopy } from "@/lib/seo/br-beach-copy";

const round = (n: number) => Math.round(n);
// Eight points here rather than the sixteen of lib/units — a beach card does not need the
// half-quarters. Every second point of the language's own sixteen-point rose: French reads
// O/SO/NO, Czech/Slovak/Slovene S/V/J/Z and Croatian S/I/J/Z (S is NORTH there).
const compass = (deg: number, lang?: string) =>
  compassRose(lang)[(Math.round(((((deg % 360) + 360) % 360) / 45)) % 8) * 2];
const hhmm = (iso?: string) => (iso && iso.length >= 16 ? iso.slice(11, 16) : "—");
const minsOfDay = (iso?: string) => { const t = hhmm(iso); if (t === "—") return null; const [h, m] = t.split(":").map(Number); return h * 60 + m; };
// Die Farbe eines 0-100-Werts kommt jetzt aus derselben Quelle wie sein WORT (lib/seo/beach-score).
// Vorher standen hier eigene Schnitte (80/60/40) neben den Schnitten des Hausvokabulars
// (80/65/50/35) — dieselbe Zahl bekam also je nach Stelle eine andere Farbe als Bedeutung.
const scoreColor = (s: number) => beachVerdict(s).color;

/**
 * Das Schutzfenster um den SONNENHOECHSTSTAND, nicht um 13:00 Uhr.
 *
 * Der Hinweis nannte in allen 34 Sprachen fest „zwischen etwa 11:00 und 15:00" — ein Fenster
 * um 13:00. Der Hoechststand liegt aber fast nirgends um 13:00, denn er haengt davon ab, wo ein
 * Ort INNERHALB seiner Zeitzone liegt. Aus den Sonnenzeiten, die diese Seite selbst anzeigt,
 * gemessen am 04.10.2026: Tulum 12:38, Dubrovnik 12:36, Sylt 13:15, Tavira 13:19, Scheveningen
 * 13:31. Am westlichen Rand einer breiten Zeitzone wird daraus mehr als eine Stunde — Spanien
 * liegt im Sommer auf UTC+2 (Meridian 30° O), A Coruña auf 8,4° W hat seinen Hoechststand
 * gegen 14:20. Der Satz empfahl dort Schatten ab 11:00, zwei Stunden zu frueh, und liess ihn
 * um 15:00 enden, 40 Minuten NACH dem Hoechststand.
 *
 * KEIN SATZ WIRD UMFORMULIERT. Die beiden Zeiten stehen in allen 34 Sprachen als „11:00" und
 * „15:00" — ASCII, 24 Stunden, mit Doppelpunkt, genau wie `hhmm` Sonnenauf- und -untergang
 * schreibt (geprueft in `beach-spf-window.test.ts`). Also wird eingesetzt, nicht uebersetzt.
 */
export function spfWindow(note: string, sunriseMin: number | null, sunsetMin: number | null): string {
  if (sunriseMin == null || sunsetMin == null || sunsetMin - sunriseMin < 120) return note;
  const noon = (sunriseMin + sunsetMin) / 2;
  const half = (m: number) => Math.round(m / 30) * 30;
  const from = Math.max(sunriseMin, half(noon - 120));
  const to = Math.min(sunsetMin, half(noon + 120));
  if (to - from < 120) return note;
  const fmt = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.round(m % 60)).padStart(2, "0")}`;
  return note.replace("11:00", fmt(from)).replace("15:00", fmt(to));
}

/** Rough warm-beach window from latitude: tropics (|lat|<23.5) are year-round; temperate zones
 *  peak in their hemisphere's summer; high latitudes (|lat|>55) get a short mid-summer window.
 *  Months are 1-based; a wrap (e.g. Dec→Mar for the south) is fine for display. */
function seasonWindow(lat: number): { year: boolean; from: number; to: number } {
  const abs = Math.abs(lat);
  if (abs < 23.5) return { year: true, from: 0, to: 0 };
  const north = lat >= 0;
  if (abs > 55) return north ? { year: false, from: 7, to: 8 } : { year: false, from: 1, to: 2 };
  return north ? { year: false, from: 6, to: 9 } : { year: false, from: 12, to: 3 };
}

export async function beachMetadata(slug: string, lang: string): Promise<Metadata> {
  const t = beachStrings(lang);
  const r = resolveBeach(slug);
  if (!r) return { title: hubStrings(lang)("beach.metaTitle") };
  // Thin-content data gate: a beach whose live forecast is unavailable renders only the
  // "unavailable" placeholder (below) — noindex,follow it so that thin body never enters the
  // index (self-heals on the next revalidation). Reuses the SAME getForecastCached the render
  // awaits (React-cache shared per request → no extra upstream fetch).
  const fcAvailable = hasForecastData(await getForecastCached(r.lat, r.lon, await timezoneForCoords(r.lat, r.lon)));
  // The beach table wins over the city exonym; both fall back to the English name.
  const metaName = localizedBeachName(slug, localizedCity(r.name, lang, r.countryCode), lang as never);
  const title = t("metaTitle", { name: metaName });
  const metaCountry = localizedCountry(r.countryCode, lang, r.country);
  const baseDesc = dropRepeatedCountry(t("metaDesc", { name: metaName, country: metaCountry }), metaName, metaCountry);
  // Prepend the curated per-beach characterisation so every beach's meta description carries a
  // unique lead fragment. Same precedence as the body lead (below): the hand-written sentence
  // wins over the two-word blurb, which is a language-neutral placeholder identical in all langs.
  // The snippet a searcher reads and the sentence under the H1 are then the same sentence.
  const description = composeMetaDesc(beachDescOverride(slug, lang, metaName) ?? (r.blurb ? localizedBlurb(r.blurb, lang) : undefined), baseDesc);
  const translated = lang !== "en" && hasBeachLocale(lang);
  const enPath = `/beach-weather/${curatedSlug(r.name)}`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const ogLocale = OG_LOCALE[(translated ? lang : "en") as PageLang];
  const images = ogCityImage(metaName, localizedCountry(r.countryCode, lang, r.country), lang, title, { kind: "beach", cc: r.countryCode });
  return {
    ...(fcAvailable ? {} : { robots: { index: false, follow: true } as const }),
    title,
    description,
    alternates: fcAvailable
      ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasBeachLocale) }
      : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: ogLocale, type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function BeachView({ slug, lang }: { slug: string; lang: string }) {
  const r = resolveBeach(slug);
  if (!r) notFound();
  // Nederlandse alinea voor Nederlandse stranden (lib/seo/nl-beach-copy). Deze weergave droeg
  // in GEEN taallaag iets over de plek zelf, terwijl juist hier de indexeerbare pagina van
  // Zandvoort, Texel en Domburg staat — hun PLAATSpagina's zijn noindex. Undefined overal
  // elders, en de aanroeper laat haar dan weg.
  const t = beachStrings(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  // "Urlaubsvergleiche" — hybrid holiday-comparison strip (flags per place). SSR seeded 20 for
  // crawlable links that rotate per ISR bucket (Google keeps discovering the ≤150 pool); the
  // client re-shuffles a fresh 20 on each visit from this high-intent destination surface.
  const holidayPool = localizeHolidayPairs(holidayTopPool(), lang);
  const holidayInitial = sampleHolidayCompare(holidayPool, 6, isrRotationSeed());
  // Localized display name/country (r stays English for slug + nearby-list matching).
  const name = localizedBeachName(slug, localizedCity(r.name, lang, r.countryCode), lang as never);
  const country = localizedCountry(r.countryCode, lang, r.country);

  const [fcRes, marRes, marHRes] = await Promise.allSettled([getForecastCached(r.lat, r.lon, await timezoneForCoords(r.lat, r.lon)), getMarineDirect(r.lat, r.lon), getMarineHourly(r.lat, r.lon)]);
  const fc = fcRes.status === "fulfilled" ? fcRes.value : null;
  const marine = marRes.status === "fulfilled" ? marRes.value : null;
  const marineHourly = marHRes.status === "fulfilled" ? marHRes.value : null;

  if (!fc || !hasForecastData(fc)) {
    // KEINE SACKGASSE. Der Ersatzstand war eine Ueberschrift, ein Satz und sonst nichts —
    // kein Brotkrumenpfad, kein Weg zum Hub, kein Nachbarstrand. Die Seite traegt in diesem
    // Zustand `noindex,follow` (siehe beachMetadata), ein Crawler folgt also ihren Links; es
    // gab nur keine ausser der Huelle. Und ein Leser, dem die Live-Daten gerade fehlen, will
    // genau eins: den naechsten Strand, an dem sie da sind.
    //
    // Alles hier steht ohnehin schon auf der Seite und braucht keine Vorhersage. Die
    // Nachbarkarten holen ihre Wassertemperatur gebuendelt; faellt sie mit aus, stehen sie
    // wie frueher mit Namen und Entfernung da.
    return (
      <div dir={dir} className="space-y-4 pb-6">
        <SetPagePlace name={name} countryCode={r.countryCode} />
        <Breadcrumb ariaLabel={seoDict(lang as PageLang).breadcrumb} items={[
          { label: t("crumbHome"), href: `${prefix}/` },
          { label: hubStrings(lang)("beach.crumb"), href: `${prefix}/beach-weather` },
          { label: t("crumb", { name }) },
        ]} />
        <ViewTitle view="beach" title={t("h1", { name })} summary={t("unavailableBody")} />
        <DestinationSuggestions kind="beach" lat={r.lat} lon={r.lon} excludeName={r.name} heading={t("suggestionsHeading")} prefix={prefix} lang={lang} />
        <Link href={`${prefix}/beach-weather`} className="inline-flex min-h-6 items-center px-1 text-[12px] text-ink-dim transition hover:text-ink-soft">← {hubStrings(lang)("beach.h1")}</Link>
      </div>
    );
  }

  const c = fc.current;
  const day0 = fc.daily[0];
  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, lang);
  const uvMax = day0?.uvIndexMax ?? c.uvIndex;
  const uv = uvBand(uvMax, lang);
  const water = marine?.waterTemp ?? null;
  const night = !c.isDay;

  // EINE Rechnung fuer den ganzen Seitenlauf — Kopf, Aufschluesselung, Ausblick und FAQ lesen
  // alle aus diesem Ergebnis. Vorher rechnete der Ausblick seinen heutigen Wert eigenstaendig
  // und schrieb am 03.10.2026 in Tulum 69 unter die 66 des Kopfes.
  const parts = beachScoreParts({ airC: c.temperature, waterC: water, cloudPct: c.cloudCover, waveM: marine?.waveHeight ?? null });
  const score = parts.score;
  const verdict = beachVerdict(score);
  const heroCol = BEACH_VERDICT_HERO_COLOR[verdict.key];
  const verdictWord = t(`verdict.${verdict.key}`);
  // DAS DEZIMALTRENNZEICHEN GEHOERT DER SPRACHE. `toFixed(1)` schreibt immer einen Punkt; auf
  // /de stand deshalb "1.2 m" in der Wellenkachel UND im FAQ-Satz — letzterer wandert als
  // FAQPage-Markup auch in die strukturierten Daten. Gemessen: 14 solche Zahlen je Seite in 28
  // Sprachen mit Dezimalkomma.
  const bcp = BCP47[(lang as PageLang)] ?? "en";
  const one = (v: number) => fmtNum(v, bcp, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  // Die Einstufung des Wassers in Worten — sie stand bisher als Chip in der Gezeitenkarte,
  // also drei Karten entfernt von der Zahl, auf die sie sich bezieht.
  const seaBandKey = seaComfortOf(water);

  // ── Die Kacheln ──────────────────────────────────────────────────────────────────────────
  // Vier der acht tragen jetzt eine Leiter unter dem Wert: Wasser, UV, Wellen und Wind haben
  // Stufen, in denen eine Zahl liegen kann. Luftfeuchte, Sonnenauf- und -untergang haben keine
  // — die bleiben bewusst ruhig. Genau DAS ist die Rangordnung, die der Karte vorher fehlte:
  // alle acht sahen gleich wichtig aus, obwohl „93 %" eine Randnotiz ist und „UV 8" ein Grund,
  // mittags in den Schatten zu gehen.
  type Stat = { label: string; value: string; icon: React.ReactNode; accent?: string; tip?: string; band?: string; scale?: { colors: readonly string[]; active: number | null } };
  const stats: Stat[] = [
    {
      label: t("seaTemperature"),
      value: water != null ? `${round(water)} °C` : "—",
      icon: <Waves className="size-3.5" aria-hidden="true" />,
      accent: "var(--color-cold)",
      tip: t("tipSea"),
      band: seaBandKey ? t(`sea.${seaBandKey}`) : undefined,
      scale: { colors: SEA_COMFORT_RAMP, active: seaBandKey ? SEA_COMFORT_ORDER.indexOf(seaBandKey) : null },
    },
    { label: t("feelsLike"), value: `${round(c.apparentTemperature)} °C`, icon: <Thermometer className="size-3.5" aria-hidden="true" />, accent: ACCENTS.hot, tip: t("tipFeels") },
    {
      label: t("uvIndex"),
      value: `${round(uvMax)}`,
      icon: <Sun className="size-3.5" aria-hidden="true" />,
      accent: uv.color,
      tip: t("tipUv"),
      band: uv.label,
      scale: { colors: UV_COLORS, active: uvBandIndexOf(uvMax, 0) },
    },
    {
      label: t("waves"),
      value: marine?.waveHeight != null ? `${one(marine.waveHeight)} ${lengthUnit(lang)}${marine.wavePeriod != null ? ` · ${round(marine.wavePeriod)}s` : ""}` : "—",
      icon: <Waves className="size-3.5" aria-hidden="true" />,
      accent: "var(--color-cold)",
      tip: t("tipWaves"),
      scale: { colors: SEA_STATE_RAMP, active: bandIndexOf(marine?.waveHeight ?? null, WAVE_CUTS) },
    },
    {
      label: t("wind"),
      value: `${round(c.windSpeed)} ${speedUnit("metric", lang)} ${compass(c.windDirection, lang)}`,
      icon: <Wind className="size-3.5" aria-hidden="true" />,
      accent: ACCENTS.teal,
      tip: t("tipWind"),
      scale: { colors: SEA_STATE_RAMP, active: bandIndexOf(c.windSpeed, WIND_CUTS) },
    },
    { label: t("humidity"), value: `${round(c.humidity)}%`, icon: <Droplets className="size-3.5" aria-hidden="true" />, accent: ACCENTS.info },
    { label: t("sunrise"), value: hhmm(day0?.sunrise), icon: <Sunrise className="size-3.5" aria-hidden="true" />, accent: ACCENTS.mod },
    { label: t("sunset"), value: hhmm(day0?.sunset), icon: <Sunset className="size-3.5" aria-hidden="true" />, accent: ACCENTS.warn },
  ];

  const sr = minsOfDay(day0?.sunrise);
  const ss = minsOfDay(day0?.sunset);
  const dayLen = sr != null && ss != null && ss > sr ? ss - sr : null;
  const noonPct = sr != null && ss != null ? ((sr + ss) / 2 / 1440) * 100 : 50;
  const srPct = sr != null ? (sr / 1440) * 100 : 25;
  const ssPct = ss != null ? (ss / 1440) * 100 : 80;

  let seaHours: SeaTideHour[] = [];
  let showTide = false;
  if (marineHourly) {
    const cur13 = c.time.slice(0, 13);
    let start = marineHourly.time.findIndex((tt) => tt.slice(0, 13) === cur13);
    if (start < 0) start = 0;
    const end = Math.min(marineHourly.time.length, start + 24);
    seaHours = marineHourly.time.slice(start, end).map((tt, k) => ({ label: tt.slice(11, 16), hour: parseInt(tt.slice(11, 13), 10) || 0, day: tt.slice(0, 10), seaTemp: marineHourly.seaTemp[start + k] ?? null, tide: marineHourly.tide[start + k] ?? null }));
    showTide = seaHours.filter((h) => h.tide != null).length >= 6;
  }
  const hasSeaSeries = seaHours.some((h) => h.seaTemp != null);
  // ── Was die Wassertemperatur bedeutet ─────────────────────────────────────────────────
  // (Die Einstufung des Wassers steht jetzt in der Kachel neben der Zahl, auf die sie sich
  // bezieht — siehe `seaBandKey` oben. Hier stand sie als Chip, drei Karten weiter unten.)
  // Die beiden Kurven vorgelesen. Bei der Wassertemperatur stand bisher nur die Spanne als Text
  // (tMin-tMax), der Verlauf gar nicht; die Gezeiten nennen ihre Hoch- und Tiefpunkte unter dem
  // Diagramm, aber nicht den Weg dazwischen. Gelesen wird jede dritte Stunde - bei 24 Stunden
  // ist alles andere eine Zahlenkette.
  const seaCurveText = hasSeaSeries
    // EINE NACHKOMMASTELLE, sonst liest der Vorlesetext an 13 von 16 gemessenen Straenden
    // achtmal dieselbe Zahl vor: das Meer bewegt sich ueber 24 Stunden meist um weniger als
    // ein ganzes Grad. Gerundet war die Reihe „30 °C, 30 °C, 30 °C, …" — eine Aufzaehlung
    // ohne Aussage. Die Kurve daneben zeigt genau diese Bewegung.
    ? seaHours.filter((h, i) => i % 3 === 0 && h.seaTemp != null).map((h) => `${h.label}${labelSep(lang)}${one(h.seaTemp as number)} °C`).join(", ")
    : null;
  const tideCurveText = showTide
    ? seaHours.filter((h, i) => i % 3 === 0 && h.tide != null).map((h) => `${h.label}${labelSep(lang)}${one(h.tide as number)} ${lengthUnit(lang)}`).join(", ")
    : null;
  const tideLabels = { seaTemp: t("seaTemperature"), tide: t("chartTide"), range: t("chartRange"), high: t("chartHigh"), low: t("chartLow"), rising: t("tideRising"), falling: t("tideFalling") };

  // Der Ausblick. Die erste Spalte IST heute und traegt deshalb den Wert von oben, nicht eine
  // zweite Rechnung aus Tageshoechstwert und Regenwahrscheinlichkeit: zwei Zahlen fuer einen Tag
  // auf einer Seite sind fuer den Leser ein Fehler, egal wie gut beide begruendet sind. Die
  // Folgetage haben kein Meeresmodell und keine Live-Bewoelkung, die bleiben bei ihrer Rechnung
  // — die Fussnote darunter sagt das.
  const outlook = fc.daily.slice(0, 5).map((d, i) => {
    const air = comfortBand(d.tempMax, 24, 33, 6);
    const dry = 100 - d.precipitationProbability;
    const s = i === 0 ? score : Math.round(Math.max(0, Math.min(100, air * 0.6 + dry * 0.4)));
    return { date: new Date(`${d.date}T00:00:00Z`), code: d.weatherCode, hi: round(d.tempMax), lo: round(d.tempMin), s, today: i === 0 };
  });
  // Der beste Tag der Woche — und nur dann hervorgehoben, wenn er nicht heute ist und sich
  // deutlich abhebt. „Der beste Tag ist heute" ist keine Nachricht, und ein Vorsprung von zwei
  // Punkten ist innerhalb der Modellunschaerfe kein Rat.
  const bestIdx = outlook.reduce((b, d, i) => (d.s > outlook[b].s ? i : b), 0);
  // Und er muss ueberhaupt ein guter Tag SEIN. Auf /de/beach-weather/reynisfjara lauten die
  // fuenf Werte 13, 8, 7, 26, 25 — der Dienstag war damit „der beste Tag der Woche" und bekam
  // eine Hervorhebung, obwohl 26 von 100 niemanden an den Strand holt. Eine Markierung ist
  // eine Empfehlung; unterhalb des Bandes „gut" gibt es nichts zu empfehlen.
  const bestDay = bestIdx > 0 && outlook[bestIdx].s >= 50 && outlook[bestIdx].s - outlook[0].s >= 8 ? bestIdx : -1;

  const breakdown = [
    { key: "air" as const, label: t("bdAir"), v: Math.round(parts.air) },
    { key: "water" as const, label: water != null ? t("bdWater") : t("bdWaterEst"), v: Math.round(parts.water) },
    { key: "sun" as const, label: t("bdSun"), v: Math.round(parts.sun) },
    { key: "waves" as const, label: t("bdWaves"), v: Math.round(parts.waves) },
  ];
  // Welcher Teil den Wert am staerksten drueckt — gewichtet, nicht roh. Der Satz steht nur da,
  // wenn er etwas sagt (siehe showsLimiting): an einem Tag mit 94 Punkten waere „was heute
  // bremst" ein erfundenes Problem.
  const limitingLabel = breakdown.find((b) => b.key === parts.limiting)?.label ?? "";
  const limitingText = showsLimiting(parts) ? t("limiting", { part: limitingLabel }) : null;

  // The nine beaches that ARE their country (Maldives, Mauritius, St. Barts …) would read
  // "Maldives, Maldives" here and "Maldives (Maldives)" in the lead — see lib/seo/repeated-country.
  const summary = dropRepeatedCountry(t("summary", { name, country, air: round(c.temperature), feels: round(c.apparentTemperature), uv: round(uvMax), uvlabel: uv.label.toLowerCase(), score, cond }), name, country);
  // Latitude-derived "best beach months" line — localized month names come from Intl (no manual
  // per-language month translation); the surrounding template is the localized season/seasonYear key.
  const sw = seasonWindow(r.lat);
  const monthName = (m: number) => dtf(lang, { month: "long" }).format(new Date(Date.UTC(2021, (m - 1 + 12) % 12, 1)));
  const seasonText = sw.year ? t("seasonYear", { name }) : t("season", { name, from: monthName(sw.from), to: monthName(sw.to) });
  // FAQ — the beach-day question leads, because it is the one a visitor actually types, and it
  // now has its own answer instead of repeating the page summary. The wave question only appears
  // where the marine model returned a height, so no answer is ever a sentence with a gap in it.
  const faqs = [
    { q: t("faqQ2", { name }), a: t("faqA2", { name, score, air: round(c.temperature), cond: inlineCondition(c.weatherCode, lang) }) },
    { q: t("faqQ1", { name }), a: water != null ? t("faqA1", { name, water: round(water), air: round(c.temperature) }) : t("faqA1none", { name, air: round(c.temperature) }) },
    { q: t("faqQ3", { name }), a: t("faqA3", { name, uv: round(uvMax), uvlabel: uv.label.toLowerCase() }) + (uvMax >= 6 ? ` ${t("spfAdvice")}` : "") },
    ...(marine?.waveHeight != null ? [{ q: t("faqQ5", { name }), a: t("faqA5", { name, wave: one(marine.waveHeight) }) }] : []),
    { q: t("faqQ4", { name }), a: t("faqA4", { name }) },
  ];
  // Unique per-beach descriptions for the structured data: the curated blurb sentence
  // describes the PLACE, and the meta-description (blurb + template) describes the PAGE.
  const locBlurb = r.blurb ? localizedBlurb(r.blurb, lang) : "";
  // A hand-written lead sentence (per beach, per language) reads more naturally than the generic
  // "{name} is known for {blurb}." template; fall back to that template when there's no override.
  // Evergreen, per-beach context: sun angle, daylight — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("beach", lang as never, { name, lat: r.lat, countryCode: r.countryCode });
  // Paragraphe français, uniquement pour les lieux français sur la version française
  // (lib/seo/fr-city-copy). Ces pages tirent d'un AUTRE bestand que les communes —
  // lib/travel-data, adressé par curatedSlug — et ne portaient jusqu'ici aucun texte de
  // pays. undefined partout ailleurs, et le rendu reste alors ce qu'il était.
  const frContext = frSpotCopy("beach", lang, { name, countryCode: r.countryCode });
  const nlContext = nlBeachCopy(slug, lang, r.countryCode, name);
  // Και η ελληνική παράγραφος, με την ίδια πόρτα (lib/seo/el-beach-copy). Η σελίδα αυτή δεν έχει
  // κατώφλι πληθυσμού — κλειδώνει στο `fcAvailable` — και γι' αυτό είναι για την Ελλάδα η πιο
  // αποδοτική: οι σελίδες ΟΙΚΙΣΜΟΥ του Ναυαγίου, του Μπάλου και του Ελαφονησίου δεν υπάρχουν
  // καθόλου, και εκείνες της Μυκόνου και της Σαντορίνης περνούν από το PRIMARY_CITY_MIN_POP.
  const elContext = elBeachCopy(slug, lang, r.countryCode, name);
  // Y el párrafo español, con la misma puerta de dos mitades (lib/seo/es-beach-copy): lengua es
  // Y país ES. Las tres capas no pueden solaparse —cada una exige un país distinto—, y las 65
  // playas españolas ya traían una frase guía de POSTAL en español (beach-desc-overrides) que no
  // decía nada del tiempo: el guardián mide la superposición con ella y la deja en cero.
  const esContext = esBeachCopy(slug, lang, r.countryCode, name);
  // E o parágrafo português, com a mesma porta de duas metades (lib/seo/pt-beach-copy): língua
  // pt E país PT. MEDIDO a 08.10.2026: Portugal pesquisa «ondas» (60,2), «marés» no plural
  // (37,1) e «temperatura do mar» (16,4), e a resposta portuguesa a esta última é um mecanismo
  // que mais nenhum mercado tem assim — o afloramento costeiro, que deixa a água de agosto dez
  // graus abaixo do ar. As 37 praias portuguesas já traziam uma frase-guia de POSTAL que não
  // dizia nada do tempo; o guardião mede a sobreposição com ela.
  const ptContext = ptBeachCopy(slug, lang, r.countryCode, name);
  // E o brasileiro, que é outra camada e não a portuguesa com outro sotaque. MEDIDO a
  // 08.10.2026: no Brasil é a MARÉ no singular que lidera (51,4) e «marés» no plural vale ZERO,
  // enquanto em Portugal as ONDAS lideram (60,2) e as marés ficam no plural. As perguntas que o
  // Google abre em «tempo na praia de copacabana» são sobre O MAR e a temperatura do mar.
  const brContext = brBeachCopy(slug, lang, r.countryCode, name);
  const descOverride = beachDescOverride(slug, lang, name);
  const leadSentence = descOverride ?? (r.blurb ? dropRepeatedCountry(t("blurbLead", { name, blurb: locBlurb, country }), name, country) : undefined);
  const placeDesc = leadSentence;
  const metaDescription = dropRepeatedCountry(t("metaDesc", { name, country }), name, country);
  const pageDesc = r.blurb ? `${locBlurb} — ${metaDescription}` : metaDescription;
  // Die Stadtkarte des Navigationsschwanzes vorab aufloesen — siehe unten, warum.
  const nearbyChips = await NearbyCityLink({ lat: r.lat, lon: r.lon, countryCode: r.countryCode, lang, prefix, bare: true });
  const ld = jsonLdScript([
    trailLd([{ name: t("crumbHome"), url: prefix || "/" }, { name: hubStrings(lang)("beach.crumb"), url: `${prefix}/beach-weather` }, { name: t("crumb", { name }), url: `${prefix}/beach-weather/${slug}` }]),
    geoPlaceLd({ type: ["Beach", "TouristAttraction"], name, path: `/beach-weather/${slug}`, lat: r.lat, lon: r.lon, countryCode: r.countryCode, countryLabel: countryLabel(r.countryCode, lang), description: placeDesc, touristAttraction: true }),
    webPageLd({ path: `${prefix}/beach-weather/${slug}`, name: t("h1", { name }), description: pageDesc, dateModified: new Date().toISOString(), inLanguage: lang, speakable: ["[data-speakable]"], primaryImage: { url: ogCityImage(name, country, lang, undefined, { kind: "beach", cc: r.countryCode })[0].url, caption: t("h1", { name }), width: 1200, height: 630 } }),
    faqLd(faqs),
  ]);

  return (
    <div dir={dir} className="space-y-4 pb-6">
      <SetPagePlace name={name} countryCode={r.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <Breadcrumb ariaLabel={seoDict(lang as PageLang).breadcrumb} items={[
        { label: t("crumbHome"), href: `${prefix}/` },
        { label: hubStrings(lang)("beach.crumb"), href: `${prefix}/beach-weather` },
        { label: t("crumb", { name }) },
      ]} />

      <section className="animate-rise relative overflow-hidden rounded-3xl ring-1 ring-white/10" aria-label={t("h1", { name })}>
        {/* MINDESTHOEHE, NICHT FESTE HOEHE.
            `h-56` plus `overflow-hidden` schnitt den Kopf an jedem Strand ab, dessen Name die
            H1 bei 390 px umbrechen laesst: auf /de/beach-weather/whitehaven-beach lag „Teils
            bewölkt" unterhalb der Kante und war schlicht weg (gemessen 1,12:1 — die Sonde las
            den SEITENhintergrund, weil dort kein Kopf mehr war). Betroffen ist jeder laengere
            Name: Playa del Carmen, Bloemendaal aan Zee, Whitehaven Beach.
            Der Schwester-Kopf `components/ui/SceneHero` macht es laengst richtig
            (`min-h-52 sm:min-h-56`) — dort liegt der Inhalt im Fluss und treibt die Hoehe. */}
        <div className="relative flex min-h-56 flex-col sm:min-h-64">
          <BeachScene night={night} />
          {/* Der Schleier. `via-black/10` war zu duenn genau dort, wo die H1 steht: gemessen
              3,19:1 bei 390 px gegen eine Schwelle von 3:1 — bestanden, aber mit zwei
              Hundertsteln Luft, und die H1 liegt quer ueber der Kante zwischen Meer und Sand
              (rgb(13,98,122) bis rgb(157,143,107)). Die Mitte traegt jetzt black/35; der obere
              Rand bleibt fast klar, damit die Illustration nicht zum Nebelfeld wird. */}
          {/* Der Schleier, nach der Stelle geformt, an der die Schrift steht.
              Vorher `from-black/70 via-black/10 to-black/5`: die H1 bekam 3,19:1 bei 390 px
              gegen eine Schwelle von 3:1 — bestanden, aber mit zwei Hundertsteln Luft, und sie
              liegt quer ueber der Kante zwischen Meer und Sand (gemessener Untergrund
              rgb(13,98,122) bis rgb(157,143,107)).
              Ein gleichmaessiges `via-black/35` haette es geloest und die ganze Illustration
              mattiert: `via` sitzt bei 50 %, die Schrift aber im unteren Drittel. Der Verlauf
              traegt deshalb eigene Haltepunkte — dunkel bis 35 % Hoehe, darueber fast klar. */}
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(to top, rgba(0,0,0,.72) 0%, rgba(0,0,0,.52) 35%, rgba(0,0,0,.10) 56%, rgba(0,0,0,.04) 100%)" }}
          />
          {/* `relative` statt `absolute`: nur was im Fluss liegt, kann die Mindesthoehe
              ueberhaupt ueberschreiten. */}
          <div className="relative flex flex-1 flex-col justify-between p-5">
            <div className="flex items-start justify-between gap-3">
              {/* Gemessen am 03.10.2026 gegen die Illustration (nicht gegen die Seitenfarbe, die hier
                  gar nicht liegt): 3,48:1 bei 390 px, 3,85:1 bei 1440 — unter den 4,5:1, die
                  SC 1.4.3 fuer 11-px-Schrift verlangt. Der Schleier liegt am OBEREN Rand des
                  Kopfes, wo der Verlauf nur black/5 bis black/10 traegt; der Chip muss seinen
                  Untergrund also selbst mitbringen. */}
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">{country}</span>
              {/* DIE ZAHL BEKOMMT IHR WORT. Hier stand eine 64-px-Scheibe mit „66" und sonst
                  nichts — wer nicht weiss, dass 80 die Schwelle fuer „ausgezeichnet" ist, liest
                  daraus gar nichts. Das Wort kommt aus dem Hausvokabular fuer 0-100-Werte
                  (score.excellent … score.poor), also sagt dieselbe Zahl hier dasselbe wie auf
                  der Reisewetter-Seite.
                  Zahl und Ring tragen die Bandfarbe, das Wort bleibt weiss: die Bandfarben sind
                  Design-Token und im HELLEN Thema abgedunkelt, damit sie auf weissem Glas halten
                  — hier liegen sie auf einem dunklen Schleier ueber einer festen Illustration.
                  Deshalb die eigene, themenunabhaengige Leiter aus beach-score. */}
              <span className="rounded-2xl bg-black/60 px-3 py-2 text-center backdrop-blur-sm">
                <span className="relative grid place-items-center">
                  <RingGauge value={score} max={100} color={heroCol} size={56} />
                  <span className="absolute text-lg font-bold tnum" style={{ color: heroCol }}>{score}</span>
                </span>
                <span className="mt-1 block text-[11px] font-semibold leading-tight text-white">{verdictWord}</span>
                <span className="sr-only">{t("scoreName")}</span>
              </span>
            </div>
            <div>
              <h1 data-speakable className="text-2xl font-bold tracking-tight text-white drop-shadow-md text-balance hyphens-auto break-words sm:text-3xl">{t("h1", { name })}</h1>
              <div data-speakable className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-white/95 drop-shadow tnum">
                {/* Die beiden reinen Messwerte mit `dir="ltr"` — Zahl und Einheit gehoeren
                    zusammen und stehen in jeder Sprache in dieser Reihenfolge. Die Wasserangabe
                    dazwischen NICHT: die ist ein uebersetzter Satzbaustein („{water} °C Wasser"),
                    und eine LTR-Grundrichtung wuerde ihr arabisches Wort verschieben. */}
                <span dir="ltr" className="inline-flex items-center gap-1"><Thermometer className="size-4" aria-hidden="true" />{round(c.temperature)} °C</span>
                {water != null && <span className="inline-flex items-center gap-1"><Waves className="size-4" aria-hidden="true" />{t("heroSea", { water: round(water) })}</span>}
                <span className="inline-flex items-center gap-1"><Sun className="size-4" aria-hidden="true" />UV {round(uvMax)}</span>
                {/* Ohne fuehrenden Trennpunkt. Die Zeile bricht bei 390 px um, und der Punkt
                    stand dann allein am Anfang der zweiten Zeile — er sah aus wie ein
                    Aufzaehlungszeichen. Die uebrigen Angaben trennt ohnehin nur der Abstand. */}
                <span className="text-white/95">{cond}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VIER SAETZE SIND EIN BLOCK, NICHT VIER KARTEN.
          Sie standen einzeln im `space-y-4` der Seite — also mit demselben Abstand wie zwei
          ganze Glaskarten zueinander. `probe-perception` nannte es beim Namen: „identical
          spacing throughout — no visual grouping is expressed". Acht Pixel innen, sechzehn zur
          naechsten Karte: der Abstand druckt aus, was ohnehin gilt. Kein Satz entfaellt — alle
          vier sind indexierter, pro Strand einzigartiger Text. */}
      <div className="space-y-2">
        {leadSentence && <p className="text-sm font-medium text-ink">{leadSentence}</p>}
        <p className="text-sm text-ink-soft">{summary}</p>
        <p className="text-sm text-ink-soft">{seasonText}</p>
        {/* Evergreen, per-beach sun geometry. The hand-written lead sentence above covers 1,213 of
            the 2,405 curated beaches; this covers ALL of them and never repeats the live numbers. */}
        {sunContext && <p className="text-sm leading-relaxed text-ink-soft">{sunContext}</p>}
        {frContext && <p className="text-sm leading-relaxed text-ink-soft">{frContext}</p>}
        {nlContext && <p className="text-sm leading-relaxed text-ink-soft">{nlContext}</p>}
        {elContext && <p className="text-sm leading-relaxed text-ink-soft">{elContext}</p>}
        {esContext && <p className="text-sm leading-relaxed text-ink-soft">{esContext}</p>}
        {ptContext && <p className="text-sm leading-relaxed text-ink-soft">{ptContext}</p>}
        {brContext && <p className="text-sm leading-relaxed text-ink-soft">{brContext}</p>}
      </div>

      {/* Single native in-article unit right after the hero + intro — the only ad on
          this SEO landing page (keeps the animated hero uncluttered). */}
      <AdInArticle />

      {/* OHNE eigenes Etikett. Diese Karte trug `aria-label={t("h1")}` — denselben Namen wie
          der Kopfbereich darueber, also hoerte ein Screenreader zweimal hintereinander
          „Strandwetter Tulum, Bereich". Zwei Landmarken mit identischem Namen sind nicht
          auseinanderzuhalten. Ohne Etikett ist das `<section>` gar keine Landmarke mehr, und
          die Werte darin lesen sich ueber ihre eigene Definitionsliste. */}
      <section className="rounded-3xl glass p-5">
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="inset-surface rounded-2xl px-3 py-3">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-ink-dim" style={{ color: s.accent }}>{s.icon}
                {/* KEIN DECKEL AUF DER BESCHRIFTUNG. Mit `truncate` stand bei 390 px
                    „Wassertempera…" da: der Kachel bleiben nach Polsterung, Symbol und
                    Infozeichen 160 px, und das deutsche Wort braucht mehr. Die Kacheln stehen
                    in einem Raster mit freier Zeilenhoehe — es wandert nichts, die Reihe wird
                    hoeher. Dieselbe Entscheidung wie bei den Laendernamen der Hubs. */}
                <span className="min-w-0 hyphens-auto break-words text-ink-dim">{s.label}</span>{s.tip && <InfoTip label={s.tip} place="bottom" className="ms-auto shrink-0" />}</dt>
              <dd className="mt-1">
                {/* `dir="ltr"` am Messwert — die Hausform, die auch der alte Wasser-Chip
                    benutzte. `.tnum` traegt zwar `unicode-bidi: isolate`, aber das schuetzt nur
                    die NACHBARN; innerhalb der Isolation gilt weiter die Grundrichtung der
                    Seite. Auf /ar las sich „11 km/h SE" deshalb als „11 SE km/h" und
                    „1.2 m · 6s" als „1.2 6s · m" — Einheit und Himmelsrichtung vertauscht.
                    Das Bandwort daneben bleibt ausserhalb, es ist ja uebersetzt. */}
                <span dir="ltr" className="tnum inline-block text-base font-semibold text-ink">{s.value}</span>
                {/* Das Bandwort steht NEBEN der Zahl, nicht drei Karten weiter unten. „30 °C"
                    ist die Tatsache, „Warm" die Auskunft — der Leser kommt wegen der zweiten. */}
                {s.band && <span className="ms-1.5 text-[11px] font-medium text-ink-soft">{s.band}</span>}
                <BandScale colors={s.scale?.colors ?? []} active={s.scale?.active ?? null} />
              </dd>
            </div>
          ))}
        </dl>
        {water == null && <p className="mt-3 text-[11px] text-ink-dim">{t("noMarineNote")}</p>}
      </section>

      {hasSeaSeries && (
        <section className="rounded-3xl glass p-5">
          {/* `justify-between` ohne Abstand und ohne Schrumpfsperre: bei 390 px bricht die
              deutsche Ueberschrift auf zwei Zeilen um, und das Infozeichen am Ende der zweiten
              stiess direkt an das „stuendlich" daneben — „ⓘstündlich", ohne Luecke. Der
              Abstand gehoert an den Behaelter, die Sperre an die Nebenangabe. */}
          <div className="flex items-start justify-between gap-3">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">{t("tideTitle")}<InfoTip label={t("tideTip")} /></h2>
            <span className="shrink-0 text-[11px] leading-5 text-ink-dim">{t("hourly")}</span>
          </div>
          {/* Der Einstufungs-Chip stand hier und wiederholte Wort und Zahl, die jetzt oben in
              der Wassertemperatur-Kachel zusammenstehen. Eine Aussage, zwei Orte — und der
              zweite drei Karten von der Zahl entfernt, auf die er sich bezog. */}
          <div className="mt-4">
            <SeaTideChart hours={seaHours} nowIndex={0} showTide={showTide} labels={tideLabels} lang={lang} />
          </div>
          {/* Beide Kurven als Satz - der Verlauf existierte nur als Zeichnung. */}
          {/* Die Kurven ALS TEXT. Die beiden SVGs sind `aria-hidden` (siehe SeaTideChart):
              ein `role="img"` mit dem blossen Wort „Wassertemperatur" wiederholt nur die
              sichtbare Beschriftung daneben und traegt keine Zahl. Diese zwei Absaetze tragen
              sie, jede dritte Stunde. */}
          {seaCurveText && <p className="sr-only">{`${t("seaTemperature")}${labelSep(lang)}${seaCurveText}`}</p>}
          {tideCurveText && <p className="sr-only">{`${t("chartTide")}${labelSep(lang)}${tideCurveText}`}</p>}
          <p className="mt-3 text-[11px] text-ink-dim">{showTide ? t("tideNoteHigh") : t("tideNoteNone")}</p>
        </section>
      )}

      <section className="rounded-3xl glass p-5">
        {/* Dieselbe Falle wie bei der Gezeitenkarte darueber: Abstand an den Behaelter,
            Schrumpfsperre an die Nebenangabe. */}
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink">{t("sunTitle")}</h2>
          {dayLen != null && <span className="shrink-0 text-[11px] leading-5 text-ink-dim tnum">{t("daylightLen", { h: Math.floor(dayLen / 60), m: dayLen % 60 })}</span>}
        </div>
        {/* DER BALKEN IST EIN GANZER TAG, nicht die Helligkeitsspanne.
            Die drei Angaben darunter stehen in einer `justify-between`-Zeile, also am linken
            Rand, in der Mitte und am rechten — der Leser ordnet „07:29" damit dem ANFANG des
            Balkens zu. Tatsaechlich liegt der Sonnenaufgang auf Island heute bei 31 % und der
            Untergang bei 78 % der Breite; der Balken beginnt um 00:00 und endet um 24:00.
            Die zwei Striche setzen die Zeiten an ihre Stelle, ohne die Zeile darunter
            umzubauen — drei frei positionierte Etiketten wuerden bei 390 px kollidieren
            (gerechnet: „07:29" spannt 69-129 px, „UV 0 · Niedrig" 117-227). */}
        <div className="relative mt-5 h-2 rounded-full bg-veil-strong">
          {/* TOKEN STATT HEXWERT. Der Verlauf stand fest auf #ffb24c/#ffd24c/#ff9f43 — das sind
              die DUNKELMODUS-Toene, und im hellen Thema lag dieses helle Amber auf einer hellen
              Schiene: an den gerenderten Pixeln gemessen 1,17:1, waehrend es im dunklen Thema
              9,41:1 hat. SC 1.4.11 verlangt 3:1 fuer ein bedeutungstragendes Grafikelement
              gegen seinen Nachbarn, und der Balken IST die Aussage dieser Karte.
              Die Token kippen mit dem Farbmodus; genau dafuer gibt es sie (lib/colors.ts). */}
          <div className="absolute inset-y-0 rounded-full" style={{ left: `${srPct}%`, width: `${Math.max(0, ssPct - srPct)}%`, background: `linear-gradient(90deg, ${ACCENTS.warn}, ${ACCENTS.mod} 50%, ${ACCENTS.warn})` }} />
          {/* Die Kerben in der KARTENfarbe, nicht in der Balkenfarbe: sie sollen den Balken
              einschneiden, nicht in ihm verschwinden. */}
          {[srPct, ssPct].map((at, i) => (
            <span key={i} aria-hidden="true" className="absolute -bottom-1 -top-1 w-0.5 -translate-x-1/2 rounded-full" style={{ left: `${at}%`, background: "var(--color-bg-soft)" }} />
          ))}
          <div className="absolute -top-1 size-4 -translate-x-1/2 rounded-full ring-2 ring-white/70" style={{ left: `${noonPct}%`, background: uv.color }} title={`UV ${round(uvMax)}`} />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-ink-dim tnum">
          <span className="inline-flex items-center gap-1"><Sunrise className="size-3.5" style={{ color: ACCENTS.mod }} aria-hidden="true" />{hhmm(day0?.sunrise)}</span>
          <span className="inline-flex items-center gap-1"><Sun className="size-3.5" style={{ color: uv.color }} aria-hidden="true" />UV {round(uvMax)} · {uv.label}</span>
          <span className="inline-flex items-center gap-1"><Sunset className="size-3.5" style={{ color: ACCENTS.warn }} aria-hidden="true" />{hhmm(day0?.sunset)}</span>
        </div>
        {uvMax >= 6 && <p className="mt-3 text-[11px] text-ink-dim">{spfWindow(t("spfNote", { uvlabel: uv.label.toLowerCase() }), sr, ss)}</p>}
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{t("outlookTitle")}</h2>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {outlook.map((d, i) => {
            const dc = scoreColor(d.s);
            // Heute und der beste Tag heben sich ab — der Rest bleibt ruhig. Eine Reihe, in der
            // jede Kachel gleich laut ist, laesst den Leser fuenf Zahlen vergleichen; eine, in
            // der zwei markiert sind, beantwortet „wann denn nun?".
            const marked = d.today || i === bestDay;
            return (
              <div key={i} className={`flex flex-col items-center gap-1.5 rounded-2xl py-3 ${marked ? "bg-veil-strong" : "bg-veil"}`} style={marked ? { boxShadow: `inset 0 0 0 1px ${tint(dc, 35)}` } : undefined}>
                <span className={`text-[11px] font-medium ${marked ? "text-ink" : "text-ink-dim"}`}>
                  {d.today ? t("todayLabel") : dtf(lang, { weekday: "short", timeZone: "UTC" }).format(d.date)}
                </span>
                <AnimatedWeatherIcon code={d.code} isDay temp={d.hi} className="size-8" />
                <span className="text-sm font-semibold text-ink tnum" style={hotStyle(d.hi)}>{d.hi}°</span>
                <span className="text-[10px] text-ink-dim tnum">{d.lo}°</span>
                <span className="mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold tnum" style={{ background: `${tint(dc, 12)}`, color: dc }}>{d.s}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] text-ink-dim">{t("outlookNote")} {t("outlookTodayNote")}</p>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{t("scoreTitle", { score })}</h2>
        {/* Der Satz, der die Karte erst zu einer Antwort macht: WELCHER Teil den Wert drueckt.
            Er steht nur da, wenn der Verlust mindestens sechs Punkte des Gesamtwerts ausmacht —
            sonst waere er ein erfundenes Problem (siehe showsLimiting). */}
        {limitingText && <p className="mt-2 text-sm text-ink-soft">{limitingText}</p>}

        {/* EINE SCHIENE, VIER ABSCHNITTE — und die Fuellung IST der Wert aus der Ueberschrift.
            Hier standen vier gleich lange Balken untereinander. Die zeigten vier Zahlen, die
            unterschiedlich viel zaehlen, als waeren sie gleichwertig: ein Sonnenwert von 18
            kostet den Tag 20 Punkte, eine ruhige See von 50 nur 7,5. Jetzt ist jeder Abschnitt
            so breit wie sein Gewicht (30/30/25/15) und so weit gefuellt wie sein Teilwert —
            die gefuellte Flaeche der ganzen Schiene ist damit genau der Gesamtwert.
            Die Zahlen stehen in der Legende darunter; die Schiene allein soll man lesen
            koennen, ohne eine einzige Zahl zu entziffern. */}
        <div className="mt-4 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label={`${t("scoreTitle", { score })} — ${breakdown.map((b) => `${b.label} ${b.v}`).join(", ")}`}>
          {breakdown.map((b) => (
            <span key={b.key} className="h-full overflow-hidden rounded-full bg-veil-strong" style={{ flexGrow: BEACH_PART_WEIGHTS[b.key] * 100, flexBasis: 0 }}>
              <span className="block h-full rounded-full" style={{ width: `${b.v}%`, background: scoreColor(b.v) }} />
            </span>
          ))}
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
          {breakdown.map((b) => {
            const limits = limitingText != null && b.key === parts.limiting;
            return (
              <div key={b.key} className="flex items-baseline gap-1.5">
                <span className="mt-0.5 size-2 shrink-0 self-center rounded-full" style={{ background: scoreColor(b.v) }} aria-hidden="true" />
                {/* Genau EINE der vier Beschriftungen traegt mehr Gewicht — die, die der Satz
                    darueber nennt. Dafuer ist Schriftgewicht da. */}
                {/* Etikett und Zahl bleiben BEIEINANDER. Mit `flex-1` am Etikett schob die Zahl
                    bei 1440 px an den rechten Rand ihrer Spalte — 400 px Luft zwischen
                    „Luftwärme" und „100", und die beiden lasen sich wie zwei Dinge. */}
                <dt className={`min-w-0 truncate text-xs ${limits ? "font-semibold text-ink" : "text-ink-soft"}`}>{b.label}</dt>
                <dd className="shrink-0 text-xs font-semibold tnum text-ink">{b.v}</dd>
              </div>
            );
          })}
        </dl>
      </section>

      {/* Second unit, placed AFTER the score breakdown — the page's last data block, so nothing is
          pushed down and the reader has already had the whole beach report. Phones get an inline
          banner and tablet/desktop a leaderboard, which makes this page carry 2 units on mobile
          against 2 on desktop: the traffic is ~72 % phones, and a beach page is a long scroll. */}
      <AdMobileBanner />
      <AdBanner />

      <DestinationSuggestions kind="beach" lat={r.lat} lon={r.lon} excludeName={r.name} heading={t("suggestionsHeading")} prefix={prefix} lang={lang} />

      {/* EINE KARTE FUER DEN NAVIGATIONSSCHWANZ statt einer Karte und eines nackten Chips.
          Hier standen die Stadtkarte (eigene Glaskarte, eigene h2, zwei Chips) und darunter ein
          einzelner Chip ganz ohne Rahmen — der sah aus, als haette er seinen Kasten verloren.
          Jetzt die Hausform der Nebenansichten (components/seo/ExploreMore): ein h2, darunter
          benannte h3-Zeilen. Dieselbe Umstellung wie auf den Regionsseiten (v1.36.28). */}
      <ExploreMore heading={ps(lang as PageLang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang as PageLang, "common.moreFor", { city: name })}>
          {/* Dieselbe Ansicht fuer DIESEN Ort — Gegenstueck zum Strand-Chip der Reisezeit-Seite.
              Nutzt die uebersetzte Brotkrumen-Beschriftung, also keine neue Zeichenkette. */}
          <Link href={`${prefix}/best-time-to-visit/${slug}`} className="chip">
            {bestTimeStrings(lang)("crumb", { name })}
          </Link>
        </ExploreGroup>
        {/* ERST AUFLOESEN, DANN BESCHRIFTEN. `NearbyCityLink` liest den Ortsspeicher und gibt
            `null` zurueck, wenn er keine Stadt findet — als Kind einer `ExploreGroup` haette die
            Gruppe dann ihre Ueberschrift ueber eine leere Zeile gestellt. Eine Server-Komponente
            ist eine async Funktion; sie laesst sich aufrufen und das Ergebnis pruefen. */}
        {nearbyChips && <ExploreGroup label={nearbyStrings(lang)("heading")}>{nearbyChips}</ExploreGroup>}
      </ExploreMore>
      {holidayPool.length > 0 && (
        <HolidayCompareStrip pool={holidayPool} initial={holidayInitial} lang={lang} />
      )}
      <FaqList faqs={faqs} lang={lang} />
      <FreshnessNote lang={lang as PageLang} />
    </div>
  );
}
