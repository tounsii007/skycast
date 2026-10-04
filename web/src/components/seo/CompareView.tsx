"use client";

// Client view for /compare/<a>-vs-<b>. The server resolves the pair + briefs and emits
// English JSON-LD for SEO; this renders the side-by-side comparison in the APP language
// (useLocale) — labels, verdict, table and FAQ — with unit-aware values. SSR (default
// 'en') matches the JSON-LD for Googlebot; the user sees their language.
import { useHydrated } from "@/lib/use-hydrated";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { m as motion, useReducedMotion } from "framer-motion";
import { ArrowLeftRight, Check, Cloud, CloudSun, Crown, Droplets, Globe2, Share2, SunMedium, Thermometer, ThermometerSun, Umbrella, Wind } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { compareShareText } from "@/lib/share";
import { compareQA, compareQaItems } from "@/lib/seo/compare-qa-i18n";
import { compareBetterAnswer, compareFaq, compareHowAnswer, compareTempAnswer } from "@/lib/seo/compare-faq-i18n";
import { clockGap, formatHours } from "@/lib/seo/tz-offset";
import { compareMonth } from "@/lib/seo/compare-month-i18n";
import { monthName } from "@/lib/seo/month-name";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { BCP47 } from "@/lib/seo/i18n-seo";
import { useLocation } from "@/lib/location-context";
import { fmtNum, fmtPercent, fmtSpeed, fmtTemp, speedUnit } from "@/lib/units";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedCondition } from "@/lib/weather-codes";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import { ACCENT, ACCENTS, BRAND, METRIC, tint } from "@/lib/colors";
import { SCORE_PART_WEIGHTS, scoreMargin, scoreVerdict, weatherScoreParts, type ScorePartKey } from "@/lib/seo/weather-score";
import { COMPARE_METRIC_BANDS, metricBandColor, metricBetter, type CompareMetricKey } from "@/lib/seo/compare-metric-bands";
import { BandScale } from "@/components/seo/BandScale";
import { Sparkline } from "@/components/ui/Sparkline";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { CityPicker } from "@/components/seo/CityPicker";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { Flag } from "@/components/ui/Flag";
import { HolidayCompareStrip } from "@/components/seo/HolidayCompareStrip";
import { POPULAR_COUNT, pairSeed, popularPicks, suggestKey } from "@/lib/seo/compare-popular-suggest";
import type { HolidayComparePair } from "@/lib/seo/compare-pairs";
import type { GeoPlace } from "@/lib/types";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { Breadcrumb } from "@/components/seo/Breadcrumb";
import { ExploreMore, ExploreGroup } from "@/components/seo/ExploreMore";
import { frInterpolate } from "@/lib/seo/fr-liaison";

export interface CompareSide {
  name: string;
  /** Parent city / locality for a district (e.g. "Frankfurt am Main" for "Höchst"),
   *  so it's clear WHICH same-name place is meant. Empty for normal cities. */
  context?: string;
  countryCode: string;
  country: string;
  path: string;
  temp: number;
  apparent: number;
  tempMax: number;
  tempMin: number;
  code: number;
  precip: number;
  wind: number;
  humidity: number;
  /** Bewoelkung in Prozent. Der Hub verspricht seit jeher „Bewoelkung und Sonne"; die Zahl lag
   *  im Kurzbericht bereit und erschien auf der Vergleichsseite nirgends. Sie ist ausserdem die
   *  messbare Seite des Himmelsteils, den der Gesamtwert mit 20 % gewichtet — die Wetterlage
   *  nennt ihn nur als Wort. Optional, weil aeltere Aufrufer sie nicht mitgeben. */
  cloud?: number;
  uv: number;
  score: number;
  /** Current UTC offset of the place's zone, in hours. Computed on the SERVER (see seo/tz-offset)
   *  so a DST boundary cannot make the server and the client disagree. */
  utcOffsetHours?: number;
  /** The place store's own slug. Only used to BUILD LINKS when the name yields none: a name
   *  written entirely in a non-Latin script slugifies to the empty string (5,996 places do), and
   *  the suggestion links then pointed at "/weather-compare/-vs-…" — a 500 until the server-side
   *  guard landed, and a dead link either way. The store slugs those places by their numeric id. */
  slug?: string;
}

const round = (n: number) => Math.round(n);
const interp = (s: string, p: Record<string, string>, lang?: string) =>
  lang === "fr" ? frInterpolate(s, p, false) : s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
const scoreColorOf = (s: number) => (s >= 80 ? ACCENTS.good : s >= 65 ? ACCENTS.mod : s >= 50 ? ACCENTS.warn : ACCENTS.bad);
// Die Reihenfolge der Teile in der Schiene — schwerstes Gewicht zuerst, damit die Schiene von
// links nach rechts an Bedeutung verliert statt zu springen.
const SCORE_PART_ORDER: readonly ScorePartKey[] = ["temp", "dry", "sky"] as const;
// Die Kategoriefarben, die die Tabelle unten für dieselben drei Größen schon verwendet.
const PART_COLOR: Record<ScorePartKey, string> = { temp: METRIC.temp, dry: METRIC.precip, sky: ACCENTS.mod };
const PART_ICON: Record<ScorePartKey, LucideIcon> = { temp: Thermometer, dry: Umbrella, sky: CloudSun };
const verdictOf = (s: number) => scoreVerdict(s);
// Die beiden Hausfarben als IDENTITAET der zwei Staedte in den Jahresdiagrammen — nicht als
// Wertung. Dort ist keiner der beiden Orte der bessere; das entscheidet erst der gewaehlte Monat.
const SERIES_A = BRAND;
const SERIES_B = ACCENT;
const MONTHS = Array.from({ length: 12 }, (_, i) => i);
/** Die x-Stelle des i-ten von zwoelf Monatspunkten im Diagramm darunter.
 *
 *  Zwoelf Punkte liegen auf elf Abstaenden — der vierte also bei 27,3 % und nicht bei 25 %, wo
 *  ein `justify-between` ihn hingesetzt haette. Und die Sparkline haelt links wie rechts einen
 *  Rand von `strokeWidth + 2` px frei, damit der Strich nicht angeschnitten wird; die Punkte
 *  liegen also nicht auf 0 % und 100 %, sondern 4 px darin. Beides steckt in diesem calc. */
const CHART_PAD = 4; // = strokeWidth (2) + 2, die Vorgabe der Sparkline
const monthX = (i: number) => `calc(${CHART_PAD}px + ${(i / 11) * 100}% - ${((i / 11) * 2 * CHART_PAD).toFixed(2)}px)`;
// Die Wetterlage war die eine Zeile ohne Urteil: zwei Wörter und ein „vs" dazwischen, und ein
// Leser musste selbst wissen, dass „teils bewölkt" heller ist als „bewölkt". Die Rangfolge
// steht längst in der Rechnung, die den Gesamtwert bildet — dieselbe Himmelsleiter, hier nur
// einmal ausgelesen statt ein zweites Mal geschnitten.
const skyOf = (code: number) => weatherScoreParts({ tempMax: 24, precipProbMax: 0, weatherCode: code }).sky;
const skyBetter = (ca: number, cb: number): Better => {
  const [sa, sb] = [skyOf(ca), skyOf(cb)];
  return sa === sb ? "none" : sa > sb ? "a" : "b";
};

type Better = "a" | "b" | "none";

// Die beiden 34-Sprachen-Tabellen, die hier standen, sind am 03.10.2026 ins App-Woerterbuch
// umgezogen (`cmp.moreCities`, `cmp.share`, `cmp.copied`). Sie waren der Rest derselben Sache,
// die compare-client-bundle.test.ts seit v1.22 verhindert: eine Ansicht mit "use client" nimmt
// jede Tabelle, die sie zur LAUFZEIT nach Sprache indiziert (`L[lang]`), vollstaendig ins
// Browser-Buendel mit — 34 Sprachen ausgeliefert, damit eine davon erscheint. Der Waechter
// davor lief die IMPORTE der Ansicht ab und sah die Tabellen in der Ansicht selbst nie; er
// liest sie jetzt mit.
//
// Die Zeichenketten sind unveraendert umgezogen, keine davon ist neu uebersetzt.

export type CompareMonthly = { aTemp: (number | null)[]; aPrecip: (number | null)[]; bTemp: (number | null)[]; bPrecip: (number | null)[] };
export function CompareView({ a, b, countryCities = [], suggestTargets = {}, lang, holidayPool = [], holidayInitial = [], popularLabels = {}, sectionLabels = {}, monthly = null, prose = [] }: { a: CompareSide; b: CompareSide; countryCities?: Array<[string, string]>; suggestTargets?: Record<string, string>; lang?: string; holidayPool?: HolidayComparePair[]; holidayInitial?: HolidayComparePair[]; popularLabels?: Record<string, string>; sectionLabels?: Record<string, { weather: string; holiday: string; crumb: string }>; monthly?: CompareMonthly | null; prose?: Array<string | null> }) {
  // On the /<lang>/ SEO twin a `lang` is forced so the comparison SSRs in that language
  // (labels, verdict, table, FAQ) — matching the localized metadata + JSON-LD — instead of
  // the client-locale default. `tstr(lang, …)` is the one language-explicit lookup that
  // survives SSR (useLocale would render English until hydration). On the app route no
  // `lang` is passed, so it behaves exactly as before (follows the user's locale).
  const loc = useLocale();
  const tRoute = useRouteDict();
  const code = lang ?? loc.code;
  const tag = lang ? (BCP47[lang as keyof typeof BCP47] ?? lang) : loc.tag;
  const t = lang ? tRoute : loc.t;
  const [copied, setCopied] = useState(false);
  const onShare = async () => {
    const { title, text } = compareShareText(a.name, b.name);
    const url = typeof window !== "undefined" ? window.location.href : "";
    // Native share sheet where available (mobile); cancel/error is swallowed (no copy
    // fallback on an intentional cancel). Otherwise copy the link with brief feedback.
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        /* user dismissed the sheet, or share unsupported mid-flight */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked (insecure context / permissions) — no-op */
    }
  };
  // Die Ueberschriften der Vorschlagskarte. Wie `popularLabels` vom Server gereicht: die
  // Tabelle dahinter fuehrt 34 Sprachen und darf deshalb nicht in das Browser-Buendel wandern.
  const sectionLabel = (k: "weather" | "holiday" | "crumb") => sectionLabels[code]?.[k] ?? sectionLabels.en?.[k] ?? { weather: "Weather comparisons", holiday: "Holiday comparisons", crumb: "Compare" }[k];
  const { units } = useLocation();
  const reduce = useReducedMotion() ?? false;
  const router = useRouter();
  // Rebuild the canonical /compare/<a>-vs-<b> route from two city names (English
  // names → slug tokens, the same tokens resolveCityLoose() parses server-side), so
  // swapping a city or the two sides updates the URL + re-renders the comparison.
  // Country-scoped token (<countrySlug>_<citySlug>) so same-name cities resolve to
  // the right one (Marburg DE vs Marburg AU); falls back to the bare city slug.
  // `fallbackSlug` is the place's OWN slug from the store, and it is what keeps a city whose name
  // carries no Latin letters linkable. slugify() strips every non-ASCII glyph, so 桂城街道, יפו and
  // الجزائر الوسطى all slugified to the EMPTY string — 5,996 places in the store — and the token
  // silently became "". Every suggestion on such a page then linked to "/weather-compare/-vs-…",
  // which the server answered with a 500 (GSC, 27.08.2026: that shape was the freshest sample of
  // 363 server errors; one page emits 44 of these links, in 34 languages). The store slugs those
  // places by their numeric id, so `china_369490429` resolves and compares exactly like any other
  // token. An empty result is still possible for a pool entry that carries no slug — callers must
  // not build a URL from it.
  const tok = (name: string, cc: string, fallbackSlug?: string) => {
    const city = slugify(name) || slugify(fallbackSlug ?? "");
    const cs = countrySlugFromCode(cc);
    return cs && city ? `${cs}_${city}` : city;
  };
  const go = (an: string, acc: string, bn: string, bcc: string) => {
    const [at, bt] = [tok(an, acc), tok(bn, bcc)];
    if (!at || !bt) return; // never navigate to a half-empty pair — that URL is a 404 by design
    router.push(localePath(`/weather-compare/${at}-vs-${bt}`, code));
  };
  const spd = speedUnit(units, lang);
  const aName = localizedCity(a.name, code, a.countryCode);
  const bName = localizedCity(b.name, code, b.countryCode);
  // Card label disambiguates a district with its parent city ("Höchst, Frankfurt am
  // Main"); the short name stays for titles/breadcrumb/FAQ. The CityPicker wraps it
  // to a second line when long, so it never overflows.
  const aLabel = a.context ? `${aName}, ${localizedCity(a.context, code, a.countryCode)}` : aName;
  const bLabel = b.context ? `${bName}, ${localizedCity(b.context, code, b.countryCode)}` : bName;

  const tmp = (n: number) => fmtTemp(n, units, true, tag);
  // `va/vb` (raw) + `lo/hi` (a sensible fixed scale per metric) drive a head-to-head
  // bar; `color` is the metric's category accent. Rows without va/vb (condition)
  // render no bar.
  // `va/vb` (raw) + `lo/hi` (a sensible fixed scale per metric) drive a head-to-head
  // bar; `band` names the metric's own ladder, from which the bar takes its COLOUR and the
  // scale under the row its active step. Rows without va/vb (condition) render no bar.
  type Row = { icon: LucideIcon; label: string; a: string; b: string; better: Better; aHot?: boolean; bHot?: boolean; va?: number; vb?: number; lo?: number; hi?: number; band?: CompareMetricKey; range?: { aLo: number; aHi: number; bLo: number; bHi: number } };
  // Die Schwellen für einen Gleichstand, je in der EINHEIT der Größe: ein halbes Grad, ein
  // Prozentpunkt Regenrisiko, ein km/h, ein Prozentpunkt Feuchte, ein halber UV-Index. Darunter
  // beschreibt der Unterschied die Rundung der Vorhersage, nicht das Wetter.
  const bt = (k: CompareMetricKey, x: number, y: number, eps: number): Better => metricBetter(k, x, y, eps);
  const rows: Row[] = [
    { icon: Thermometer, label: t("cmp.temperature"), a: tmp(a.temp), b: tmp(b.temp), better: bt("temp", a.temp, b.temp, 0.5), aHot: a.temp >= 33, bHot: b.temp >= 33, va: a.temp, vb: b.temp, lo: -15, hi: 45, band: "temp" },
    { icon: ThermometerSun, label: t("cmp.feelsLike"), a: tmp(a.apparent), b: tmp(b.apparent), better: bt("temp", a.apparent, b.apparent, 0.5), aHot: a.apparent >= 33, bHot: b.apparent >= 33, va: a.apparent, vb: b.apparent, lo: -15, hi: 45, band: "temp" },
    { icon: Thermometer, label: t("cmp.highLow"), a: `${tmp(a.tempMax)} / ${tmp(a.tempMin)}`, b: `${tmp(b.tempMax)} / ${tmp(b.tempMin)}`, better: bt("temp", a.tempMax, b.tempMax, 0.5), aHot: a.tempMax >= 33, bHot: b.tempMax >= 33, va: a.tempMax, vb: b.tempMax, lo: -15, hi: 45, band: "temp", range: { aLo: a.tempMin, aHi: a.tempMax, bLo: b.tempMin, bHi: b.tempMax } },
    { icon: CloudSun, label: t("cmp.condition"), a: localizedCondition(a.code, code), b: localizedCondition(b.code, code), better: skyBetter(a.code, b.code) },
    ...(a.cloud != null && b.cloud != null
      ? [{ icon: Cloud, label: t("m.cloud"), a: fmtPercent(round(a.cloud), tag), b: fmtPercent(round(b.cloud), tag), better: bt("cloud", a.cloud, b.cloud, 2), va: a.cloud, vb: b.cloud, lo: 0, hi: 100, band: "cloud" as const }]
      : []),
    { icon: Umbrella, label: t("cmp.rain"), a: fmtPercent(round(a.precip), tag), b: fmtPercent(round(b.precip), tag), better: bt("rain", a.precip, b.precip, 1), va: a.precip, vb: b.precip, lo: 0, hi: 100, band: "rain" },
    { icon: Wind, label: t("m.wind"), a: `${fmtSpeed(a.wind, units, tag)} ${spd}`, b: `${fmtSpeed(b.wind, units, tag)} ${spd}`, better: bt("wind", a.wind, b.wind, 1), va: a.wind, vb: b.wind, lo: 0, hi: 50, band: "wind" },
    { icon: Droplets, label: t("m.humidity"), a: fmtPercent(round(a.humidity), tag), b: fmtPercent(round(b.humidity), tag), better: bt("humidity", a.humidity, b.humidity, 1), va: a.humidity, vb: b.humidity, lo: 0, hi: 100, band: "humidity" },
    { icon: SunMedium, label: t("m.uvIndex"), a: fmtNum(round(a.uv), tag), b: fmtNum(round(b.uv), tag), better: bt("uv", a.uv, b.uv, 0.5), va: a.uv, vb: b.uv, lo: 0, hi: 11, band: "uv" },
  ];

  // Die Gleichstandsschwelle steht in seo/weather-score und nur dort — sie entscheidet, ob die
  // Seite einen Sieger nennt UND ob der FAQPage-Knoten der Route denselben nennt. Bis dahin stand
  // die 4 an beiden Stellen, in der Route mit dem Kommentar „has to stay in step with it" daneben.
  const margin = scoreMargin(a.score, b.score);
  const tie = margin.key === "tie";
  const winner = tie ? null : a.score > b.score ? a : b;
  const verdict = winner
    ? interp(t("cmp.verdict"), { winner: localizedCity(winner.name, code, winner.countryCode), sw: fmtNum(Math.max(a.score, b.score), tag), sl: fmtNum(Math.min(a.score, b.score), tag) }, code)
    : interp(t("cmp.tie"), { a: aName, b: bName, sa: fmtNum(a.score, tag), sb: fmtNum(b.score, tag) }, code);
  const summary = `${interp(t("cmp.summary"), { a: aName, b: bName }, code)} ${verdict}`;

  // FAQ — four questions from the compare-detail table (compare-faq-i18n). It deliberately
  // steers clear of the "key questions" block below (warmer / drier / calmer / lower UV /
  // nicer overall) so the page does not answer the same intent twice. The server emits the
  // SAME four as FAQPage JSON-LD in CompareDetailView; keep the two in step.
  const fq = compareFaq(t);
  // Same instant, different time of day. The offsets come from the server (CompareSide), so this
  // is pure arithmetic here and cannot drift between the server render and hydration.
  const gapRaw = clockGap(aName, a.utcOffsetHours, bName, b.utcOffsetHours);
  const howClock = gapRaw ? { ...gapRaw, hours: formatHours(gapRaw.hours, tag) } : null;
  const faqs = [
    {
      q: interp(fq.qBetter, { a: aName, b: bName }, code),
      // Shared builder: the answer closes with what the sky is doing on both sides, which is the
      // most varied fact the live data carries and was nowhere in the prose. See compare-faq-i18n.
      a: compareBetterAnswer(
        t,
        { label: aName, score: fmtNum(a.score, tag), condition: localizedCondition(a.code, code) },
        { label: bName, score: fmtNum(b.score, tag), condition: localizedCondition(b.code, code) },
        winner ? winner === a : null,
      ),
    },
    {
      q: interp(fq.qTemp, { a: aName, b: bName }, code),
      a: compareTempAnswer(
        t,
        { label: aName, temp: a.temp, apparent: a.apparent },
        { label: bName, temp: b.temp, apparent: b.apparent },
        tmp,
      ),
    },
    {
      q: interp(fq.qHow, { a: aName, b: bName }, code),
      // The methodology is the same for every pair — the two closing sentences are not. See
      // compareHowAnswer: which measure the two actually differ on, and whether "the same
      // moment" is the same time of day in both.
      a: compareHowAnswer(
        t,
        { label: aName, temp: a.temp, precip: a.precip, wind: a.wind, humidity: a.humidity, uv: a.uv },
        { label: bName, temp: b.temp, precip: b.precip, wind: b.wind, humidity: b.humidity, uv: b.uv },
        { temp: t("cmp.temperature"), rain: t("cmp.rain"), wind: t("m.wind"), humidity: t("m.humidity"), uv: t("m.uvIndex") },
        { temp: tmp, pct: (v) => fmtPercent(round(v), tag), wind: (v) => `${fmtSpeed(v, units, tag)} ${spd}`, num: (v) => fmtNum(round(v), tag) },
        howClock,
      ),
    },
    { q: interp(fq.qWhen, { a: aName, b: bName }, code), a: interp(fq.aWhen, { a: aName, b: bName }, code) },
  ];

  // "Key questions" enrichment — ONE page answers several related intents (warmer? less rain?
  // calmer? lower UV? nicer climate?) with data-backed one-liners + an overall recommendation, so
  // a single strong page covers the long-tail instead of many thin per-question pages.
  const qaT = compareQA(t);
  const nm = (x: CompareSide) => localizedCity(x.name, code, x.countryCode);
  // Built by the shared builder so the FAQPage node the route emits lists exactly these answers.
  const qaSide = (x: CompareSide, label: string) => ({ label, temp: x.temp, precip: x.precip, wind: x.wind, uv: x.uv, humidity: x.humidity, score: x.score });
  const { items: qaRaw, aWins, bWins } = compareQaItems(t, tag, units, qaSide(a, nm(a)), qaSide(b, nm(b)));
  // Der Sieger je Frage als Zeichen in der zugeklappten Zeile. Die Liste stand bis dahin ohne
  // eine einzige Auskunft da — fuenf Fragen, fuenf Klicks; der ganze Satz steht weiterhin
  // darunter und unveraendert im FAQPage-Markup.
  const qa = qaRaw.map((it) => ({
    ...it,
    badge:
      it.winner === "none" ? null : (
        <span className="inline-flex items-center gap-1 rounded-full bg-veil px-2 py-0.5 text-[11px] font-medium text-ink-soft">
          <Flag code={it.winner === "a" ? a.countryCode : b.countryCode} className="text-[10px]" />
          <span className="max-w-24 truncate">{it.winner === "a" ? aName : bName}</span>
        </span>
      ),
  }));
  // The recommendation says how the five measures SPLIT rather than repeating the comfort score
  // the verdict above and the first FAQ answer both already give. See compare-qa-i18n's header.
  const qaRecommend = tie
    ? interp(qaT.recommendTie, { a: aName, b: bName, na: fmtNum(aWins, tag), nb: fmtNum(bWins, tag) }, code)
    : interp(qaT.recommend, {
        w: localizedCity(winner!.name, code, winner!.countryCode),
        l: localizedCity((winner === a ? b : a).name, code, (winner === a ? b : a).countryCode),
        nw: fmtNum(winner === a ? aWins : bWins, tag),
        nl: fmtNum(winner === a ? bWins : aWins, tag),
      }, code);

  // "When to go?" — month-by-month climate comparison. SSR renders a stable month (January) to
  // avoid a hydration mismatch; the client selects the current month on mount.
  const monthT = compareMonth(t);
  // `null` = the visitor has not picked a month yet, so show January while hydrating (matching the
  // server HTML) and the current month once past it. A click pins a real month and stops the swap.
  const [pickedMonth, setSelMonth] = useState<number | null>(null);
  const hydrated = useHydrated();
  const selMonth = pickedMonth ?? (hydrated ? new Date().getMonth() : 0);
  // Shared with the server-rendered climate paragraph: the Gregorian calendar is pinned (bare
  // "fa" makes ICU answer in the Persian solar calendar, so January read "دی") and Greek gets its
  // nominative rather than the genitive ICU picks for a date context. See seo/month-name.
  const monthLabel = (m: number, style: "short" | "long") => monthName(tag, m, style);
  const monthScore = (t: number, p: number) => t - p / 15; // warm + dry = better beach month

  // Die drei Teile des Werts — Beschriftung aus dem vorhandenen Vokabular der Seite, keine neue
  // Zeichenkette: die Tabelle darunter nennt dieselben drei Größen genauso.
  const PART_LABEL: Record<ScorePartKey, string> = { temp: t("cmp.temperature"), dry: t("cmp.rain"), sky: t("cmp.condition") };
  const briefOf = (s: CompareSide) => ({ tempMax: s.tempMax, precipProbMax: s.precip, weatherCode: s.code });
  // Vorlesetext der Schiene: die drei Teilwerte als Zahlen. Die Schiene selbst ist eine Grafik,
  // ihre Felder einzeln vorzulesen sagte nichts.
  // Die Leiter steht UNTER ihrer eigenen Zahl, nicht als eigene Zeile: als dritte Zeile las sie
  // sich wie ein zweiter Balken und verdoppelte die Höhe der Tabelle.
  const ladder = (r: { band?: CompareMetricKey; range?: unknown }, v?: number) =>
    // Die Spannenzeile bekommt keine: ihr Verlauf trägt die Bänder beider Endpunkte schon, eine
    // Leiter darunter zeigte nur das des Höchstwerts und ließe den Tiefstwert ein zweites Mal weg.
    r.band && v != null && !r.range ? (
      <BandScale className="!mt-1 w-full" colors={COMPARE_METRIC_BANDS[r.band].ramp} active={COMPARE_METRIC_BANDS[r.band].indexOf(v)} />
    ) : null;
  const partsAria = (s: CompareSide) => {
    const p = weatherScoreParts(briefOf(s));
    return SCORE_PART_ORDER.map((k) => `${PART_LABEL[k]} ${fmtNum(Math.round(p[k]), tag)}`).join(" · ");
  };

  const head = (side: CompareSide, label: string, isWinner: boolean, onPick: (p: GeoPlace) => void) => {
    const col = scoreColorOf(side.score);
    // Wie laut der Sieg gefeiert wird, haengt am ABSTAND.
    //
    // Vorher war das ein Schalter: ab vier Punkten Vorsprung dieselbe goldene Krone, derselbe
    // Schein, dieselbe Tönung — ob der Vorsprung nun vier Punkte betrug oder vierzig. Vier Punkte
    // sind gut zweieinhalb Grad Temperaturunterschied und damit kaum mehr als die Rundung der
    // Vorhersage; vierzig sind zwei Bänder. Die Seite behauptete beide Male dasselbe.
    //
    // Jetzt drei Stufen (seo/weather-score scoreMargin): ein knapper Vorsprung bekommt die
    // Tönung und den Haarstrich, aber keine Krone — die ist für einen Sieg reserviert, den man
    // auch an den Zahlen sieht; ein deutlicher bekommt sie, ein überragender zusätzlich ihren
    // Schein und die doppelte Tönung.
    const loud = isWinner && margin.key !== "slight";
    const tintPct = !isWinner ? 0 : margin.key === "slight" ? 5 : margin.key === "clear" ? 9 : 14;
    return (
      <div
        className={`relative min-w-0 flex-1 rounded-2xl p-2 text-center transition sm:p-4 ${isWinner ? "ring-1 ring-white/20" : ""}`}
        style={{ background: isWinner ? tint(col, tintPct) : undefined }}
      >
        {/* Winner gets a soft accent hairline across the top; a clear win also gets the crown. */}
        {isWinner && (
          <>
            <span className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${col}, transparent)` }} aria-hidden="true" />
            {loud && (
              <span
                className="absolute -top-2.5 left-1/2 grid size-5 -translate-x-1/2 place-items-center rounded-full"
                style={{ background: "var(--color-medal-gold)", boxShadow: margin.key === "decisive" ? "0 0 12px color-mix(in srgb, var(--color-medal-gold) 60%, transparent)" : "none" }}
                aria-hidden="true"
              >
                <Crown className="size-3 text-on-gold" />
              </span>
            )}
          </>
        )}
        {/* City name (with flag) is an inline picker — tap to search + swap in any city worldwide.
            Reserve two text lines so a long name (wrapping to 2 lines) and a short one (Rom, 1 line)
            keep their score rings vertically aligned across both cards. */}
        <div className="flex min-h-[2.9rem] w-full items-center">
          <CityPicker label={label} flagCode={side.countryCode} onSelect={onPick} />
        </div>
        {/* `min-h-6`: 16,5 px hoch gemessen, also unter der Mindestgroesse einer Trefferflaeche
            (WCAG 2.5.8). Dieselbe Form, die der Fussbereich fuer seine Verweise schon benutzt —
            eine Mindesthoehe mit mittig gesetztem Text, kein zusaetzliches Polster. */}
        <Link href={side.path} className="mx-auto mt-0.5 flex min-h-6 max-w-full items-center justify-center truncate text-[11px] text-ink-dim transition hover:text-ink-soft">{localizedCountry(side.countryCode, code, side.country)}</Link>
        {/* Comfort score as a radial gauge — the same ring language as the overview,
            Travel and air-quality pages. Two heads = a head-to-head of rings. */}
        <div className="mt-2 grid place-items-center">
          <span className="relative grid place-items-center">
            <RingGauge value={side.score} max={100} color={col} size={72} />
            <span className="absolute text-xl font-bold tnum" style={{ color: col }}>{fmtNum(side.score, tag)}</span>
          </span>
          {/* Das Urteilswort statt „/100". Die blanke Ziffer war keine Auskunft: wer nicht weiß,
              dass 80 die Schwelle für „ausgezeichnet" ist, liest aus 58 nichts heraus. Das
              Vokabular ist das der ganzen App (score.excellent … score.poor), die Bänder sind
              Zahl für Zahl dieselben wie auf der Reisewetter-Seite — siehe seo/weather-score. */}
          <span className="mt-1 text-[11px] font-semibold leading-tight" style={{ color: col }}>{t(verdictOf(side.score).labelKey)}</span>
          <span className="text-[10px] text-ink-dim">/100</span>
        </div>
        {/* Woraus die Zahl besteht. Drei Abschnitte, jeder so BREIT wie sein Gewicht (45/35/20)
            und so weit gefüllt wie sein Teilwert — die gefüllte Fläche ist damit unmittelbar der
            Beitrag zur Zahl darüber. Drei gleich lange Balken hätten drei Größen, die
            unterschiedlich viel zählen, als gleichwertig gezeigt. */}
        <div className="mt-2.5 flex h-1.5 w-full gap-0.5" aria-label={partsAria(side)} role="img">
          {SCORE_PART_ORDER.map((k) => (
            <span key={k} className="relative h-full overflow-hidden rounded-full" style={{ flexGrow: SCORE_PART_WEIGHTS[k], background: tint(PART_COLOR[k], 14) }}>
              <span className="absolute inset-y-0 start-0 rounded-full" style={{ width: `${weatherScoreParts(briefOf(side))[k]}%`, background: PART_COLOR[k] }} />
            </span>
          ))}
        </div>
        {/* Symbole statt Wörter unter der Schiene. Die Namen standen hier als Text und waren auf
            375 px abgeschnitten — „Rain cha…", „Con…" sagen nichts. Dieselben drei Symbole
            beschriften zwei Karten weiter unten dieselben drei Größen, mit ausgeschriebenem
            Namen daneben; die Zuordnung wird also auf derselben Seite gelehrt. */}
        <div className="mt-1 flex w-full gap-0.5" aria-hidden="true">
          {SCORE_PART_ORDER.map((k) => {
            const Icon = PART_ICON[k];
            return (
              <span key={k} className="grid min-w-0 place-items-center" style={{ flexGrow: SCORE_PART_WEIGHTS[k], flexBasis: 0 }} title={PART_LABEL[k]}>
                <Icon className="size-3 text-ink-dim" />
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Zwei Dinge auf einmal.
          ERSTENS die SPROSSE ZUM EIGENEN HUB. Der Pfad lautete „Start / London vs Paris" — über
          zehntausend Vergleichsseiten, und keine davon verwies auf /weather-compare, von dem sie
          alle handeln. Der Hub hing allein an Fuss- und Menüzeile. Jetzt steht er zwischen beiden,
          sichtbar wie im BreadcrumbList-Knoten der Route.
          ZWEITENS die FORM: hier stand ein eigener <nav> aus <Link> und <span> mit einem Schrägstrich
          dazwischen — ohne Listensemantik und ohne aria-current. Der gemeinsame Baustein, den die
          Hub-Ansicht und die übrigen Nebenansichten längst benutzen, bringt beides mit. */}
      <Breadcrumb
        ariaLabel={t("lbl.breadcrumb")}
        items={[
          { label: t("ev.home"), href: "/" },
          { label: sectionLabel("crumb"), href: localePath("/weather-compare", code) },
          { label: `${aName} vs ${bName}` },
        ]}
      />

      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{interp(t("cmp.title"), { a: aName, b: bName }, code)}</h1>
          <p className="mt-2 text-sm text-ink-soft">{summary}</p>
        </div>
        <button
          type="button"
          onClick={onShare}
          aria-label={t("cmp.share")}
          title={t("cmp.share")}
          className="group inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-veil px-3 py-1.5 text-xs font-medium text-ink-soft outline-none transition hover:bg-veil-strong hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/60 active:scale-95"
        >
          {copied ? <Check className="size-3.5 text-good" aria-hidden="true" /> : <Share2 className="size-3.5" aria-hidden="true" />}
          <span className="hidden sm:inline">{copied ? t("cmp.copied") : t("cmp.share")}</span>
        </button>
      </header>

      {/* `relative z-20` IS THE FIX FOR A CUT-OFF SEARCH LIST, not decoration. The CityPicker popover
          below is `absolute z-40`, but that z-index only counts INSIDE this card's stacking context,
          and the next card (the metric table) is painted after it — so everything the popover drew
          past this card's bottom edge was covered: one and a half results visible, reported
          13.09.2026. Lifting the whole hero above its later siblings puts the popover on top again.
          Not overflow-hidden either (see CityPicker) — both would clip the list. */}
      <div className="relative z-20 flex items-stretch gap-1 rounded-3xl glass p-2 sm:gap-3 sm:p-3">
        {head(a, aLabel, winner === a, (p) => go(p.name, p.countryCode, b.name, b.countryCode))}
        {/* Swap the two sides — keeps both cities, flips which is left/right. */}
        <button
          type="button"
          onClick={() => go(b.name, b.countryCode, a.name, a.countryCode)}
          aria-label={`${aName} ⇄ ${bName}`}
          className="group grid size-8 shrink-0 cursor-pointer select-none place-items-center self-center rounded-full bg-veil text-ink-dim outline-none transition hover:bg-veil-strong hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/60 active:scale-90 sm:size-9"
        >
          <ArrowLeftRight className="size-4 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
        </button>
        {head(b, bLabel, winner === b, (p) => go(a.name, a.countryCode, p.name, p.countryCode))}
      </div>

      <section className="rounded-3xl glass p-5" aria-label={interp(t("cmp.title"), { a: aName, b: bName }, code)}>
        {/* Column orientation: which flag is the left value vs the right value. */}
        <div className="mb-2 flex items-center gap-2.5 px-1 text-xs font-semibold text-ink-soft">
          <span className="flex-1">{t("cmp.metric")}</span>
          <span className="inline-flex items-center gap-1.5"><Flag code={a.countryCode} className="text-sm" /><span className="hidden text-ink-soft sm:inline">{aName}</span></span>
          <span className="opacity-40">·</span>
          <span className="inline-flex items-center gap-1.5"><Flag code={b.countryCode} className="text-sm" /><span className="hidden text-ink-soft sm:inline">{bName}</span></span>
        </div>
        <div className="divide-y divide-veil-strong">
          {rows.map((r, i) => {
            const span = r.hi != null && r.lo != null ? r.hi - r.lo : 1;
            const frac = (v: number) => Math.max(0.03, Math.min(1, (v - (r.lo ?? 0)) / (span || 1)));
            const hasBar = r.va != null && r.vb != null;
            // Die Farbe kommt jetzt aus dem Band des jeweiligen WERTS, nicht aus einer festen
            // Kategoriefarbe der Zeile: 14 °C und 31 °C sind nicht dieselbe Auskunft und waren
            // bis dahin derselbe Orangeton. Fällt der Wert aus jeder Leiter (keine Messung),
            // bleibt die neutrale Tönung.
            const colA = r.band && r.va != null ? metricBandColor(r.band, r.va) ?? METRIC.dew : METRIC.dew;
            const colB = r.band && r.vb != null ? metricBandColor(r.band, r.vb) ?? METRIC.dew : METRIC.dew;
            // Und die BETONUNG folgt der Gunst, nicht der Größe. Vorher trug der höhere Wert die
            // volle Farbe samt Schein — bei „Regenrisiko 55 % gegen 10 %" also die nasse Seite,
            // während die Zahl daneben die trockene grün markierte. Zwei Signale, die in
            // entgegengesetzte Richtungen zeigten.
            const emph = (side: "a" | "b") => (r.better === "none" ? 0.85 : r.better === side ? 1 : 0.32);
            const valCls = (hot?: boolean, win?: boolean) => `${hasBar ? "w-[4.25rem] shrink-0" : "flex-1 min-w-0 truncate"} text-sm tnum ${hot ? "weathervio-alarm font-semibold" : win ? "font-semibold" : "text-ink-soft"}`;
            const valColor = (hot?: boolean, win?: boolean) => (hot ? ACCENTS.bad : win ? ACCENTS.good : undefined);
            // Ein Zeichen fuer „guenstiger", das NICHT an der Farbe des Werts haengt.
            //
            // Gruen zu faerben reichte, solange die Farbe frei war. Seit die Baender die Farbe
            // bestimmen, ist sie das nicht mehr: an einem Hitzetag stehen beide Temperaturen in
            // Rot (ab 33 Grad), der guenstigere Wert verlor sein Gruen, und am Balken blieb als
            // einziger Hinweis die Deckkraft — wo dann ausgerechnet das KRAEFTIGERE Rot die
            // bessere Seite meint. Der Unterstrich sagt es unabhaengig davon, in jeder Zeile
            // gleich, und macht den Satz unter der Tabelle („Gruen markiert den guenstigeren
            // Wert") auch an so einem Tag wahr.
            const winMark = (win?: boolean) =>
              win ? <span className="mt-0.5 block h-0.5 w-5 rounded-full" style={{ background: ACCENTS.good }} aria-hidden="true" /> : null;
            return (
              <motion.div
                key={r.label}
                className="py-2.5"
                initial={reduce ? false : { opacity: 0, y: 4 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ delay: reduce ? 0 : Math.min(i * 0.04, 0.32), duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <div className="mb-1.5 flex items-center gap-2 px-1 text-[11px] uppercase tracking-wide text-ink-dim">
                  <r.icon className="size-3.5 shrink-0 text-ink-dim" aria-hidden="true" />
                  {r.label}
                </div>
                <div className="flex items-center gap-2.5">
                  <span className={`${valCls(r.aHot, r.better === "a")} flex flex-col items-end`}>
                    <span style={valColor(r.aHot, r.better === "a") ? { color: valColor(r.aHot, r.better === "a") } : undefined}>{r.a}</span>
                    {winMark(r.better === "a")}
                    {ladder(r, r.va)}
                  </span>
                  {r.range ? (
                    /* Die Tagesspanne ist die EINE Zeile mit zwei Zahlen je Seite — und der Balken
                       zeigte bis dahin nur den Höchstwert. Der Tiefstwert fiel still weg, obwohl
                       er direkt daneben in der Zeile stand.

                       Die Geometrie bleibt die der übrigen Zeilen: vom Mittelstrich nach außen,
                       links die eine Stadt, rechts die andere — nur ist es hier eine STRECKE vom
                       Tiefst- zum Höchstwert statt eines Balkens ab null. Der Abstand vom
                       Mittelstrich ist wie überall der Wert, die Länge der Strecke die Spanne des
                       Tages. Eine gemeinsame Achse wäre die genauere Grafik gewesen und hätte die
                       Zuordnung gekostet: auf ihr sagt die Lage nicht mehr, welche Spur zu welcher
                       Stadt gehört, und die Zeile hätte als einzige der Tabelle eine Legende
                       gebraucht. Der Verlauf läuft vom Band des Tiefst- zum Band des Höchstwerts,
                       ein Tag von 9 auf 16 Grad also von kühl nach mild. */
                    <span className="relative h-2 flex-1 rounded-full bg-veil" aria-hidden="true">
                      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/15" />
                      {([["a", r.range.aLo, r.range.aHi], ["b", r.range.bLo, r.range.bHi]] as const).map(([side, vlo, vhi]) => {
                        const near = Math.min(frac(vlo), frac(vhi)) * 50;
                        const len = Math.max(1.5, Math.abs(frac(vhi) - frac(vlo)) * 50);
                        const col = metricBandColor("temp", vhi) ?? METRIC.dew;
                        // Der Verlauf zeigt bei der linken Stadt nach außen, bei der rechten nach
                        // innen — beide Male also vom kühlen zum warmen Ende.
                        const ramp = `linear-gradient(${side === "a" ? 270 : 90}deg, ${metricBandColor("temp", vlo) ?? METRIC.dew}, ${col})`;
                        return (
                          <motion.span
                            key={side}
                            className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full"
                            style={{
                              [side === "a" ? "insetInlineEnd" : "insetInlineStart"]: `calc(50% + ${near}%)`,
                              background: ramp,
                              opacity: emph(side),
                              boxShadow: r.better === side ? `0 0 8px ${tint(col, 67)}` : "none",
                            }}
                            initial={reduce ? false : { width: 0 }}
                            whileInView={{ width: `${len}%` }}
                            viewport={{ once: true, margin: "-20px" }}
                            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1], delay: reduce ? 0 : 0.1 }}
                          />
                        );
                      })}
                    </span>
                  ) : hasBar ? (
                    <span className="relative h-2 flex-1 rounded-full bg-veil" aria-hidden="true">
                      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/15" />
                      {/* Bars grow out from the centre when the row scrolls into view, each in the
                          colour of ITS OWN band; the more favourable side is the solid one. */}
                      <motion.span
                        className="absolute end-1/2 top-1/2 h-1.5 -translate-y-1/2 rounded-s-full"
                        style={{ background: colA, opacity: emph("a"), boxShadow: r.better === "a" ? `0 0 8px ${tint(colA, 67)}` : "none" }}
                        initial={reduce ? false : { width: 0 }}
                        whileInView={{ width: `${frac(r.va!) * 50}%` }}
                        viewport={{ once: true, margin: "-20px" }}
                        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1], delay: reduce ? 0 : 0.1 }}
                      />
                      <motion.span
                        className="absolute start-1/2 top-1/2 h-1.5 -translate-y-1/2 rounded-e-full"
                        style={{ background: colB, opacity: emph("b"), boxShadow: r.better === "b" ? `0 0 8px ${tint(colB, 67)}` : "none" }}
                        initial={reduce ? false : { width: 0 }}
                        whileInView={{ width: `${frac(r.vb!) * 50}%` }}
                        viewport={{ once: true, margin: "-20px" }}
                        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1], delay: reduce ? 0 : 0.1 }}
                      />
                    </span>
                  ) : (
                    <span className="shrink-0 px-2 text-[11px] font-medium text-ink-dim">vs</span>
                  )}
                  <span className={`${valCls(r.bHot, r.better === "b")} flex flex-col items-start`}>
                    <span style={valColor(r.bHot, r.better === "b") ? { color: valColor(r.bHot, r.better === "b") } : undefined}>{r.b}</span>
                    {winMark(r.better === "b")}
                    {ladder(r, r.vb)}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
      <p className="text-[11px] text-ink-dim">{t("cmp.scoreNote")}</p>

      {/* "Key questions" — one page, many intents (warmer / less rain / calmer / lower UV / nicer
          climate) each answered from the live data, capped with an overall recommendation. */}
      <div className="space-y-2">
        <FaqList faqs={qa} lang={code} heading={qaT.heading} />
        {/* Der Satz sagt, wie die fuenf Messwerte AUSGEHEN („gewinnt 4 der fuenf, London 1").
            Die Schiene darueber zeigt es: ein Feld je Frage, in der Farbe der Seite, die es
            gewonnen hat, und in der Reihenfolge der Fragen darueber — wer die Liste ueberflogen
            hat, sieht hier dasselbe Ergebnis noch einmal als Bild. Neutral grau bleibt, was
            unentschieden ausging; die Summe der farbigen Felder IST die Zahl im Satz. */}
        <div className="rounded-2xl bg-veil px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="flex h-1.5 flex-1 gap-0.5" role="img" aria-label={qaRecommend}>
              {qa.map((it, i) => (
                <span
                  key={i}
                  className="h-full flex-1 rounded-full"
                  style={{ background: it.winner === "none" ? tint(METRIC.dew, 25) : it.winner === "a" ? SERIES_A : SERIES_B }}
                />
              ))}
            </span>
            {/* Farbpunkt UND Flagge: der Punkt bindet die Felder der Schiene an eine Stadt, die
                Flagge sagt an welche. Ohne den Punkt waeren die Farben unerklaert, ohne die
                Flagge die Farben unbenannt. */}
            <span className="flex shrink-0 items-center gap-2 text-[11px] font-medium text-ink-soft" aria-hidden="true">
              <span className="inline-flex items-center gap-1">
                <span className="size-1.5 rounded-full" style={{ background: SERIES_A }} />
                <Flag code={a.countryCode} className="text-[11px]" />
                <span className="tnum">{fmtNum(aWins, tag)}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="size-1.5 rounded-full" style={{ background: SERIES_B }} />
                <Flag code={b.countryCode} className="text-[11px]" />
                <span className="tnum">{fmtNum(bWins, tag)}</span>
              </span>
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium text-ink">{qaRecommend}</p>
        </div>
      </div>

      {/* "When to go?" — Destination × Destination × travel-month. Long-term climate normals per
          month + a recommendation, the weather-native long-tail ("warmer in November: A or B?"). */}
      {monthly && (() => {
        const m = selMonth;
        const ta = monthly.aTemp[m], tb = monthly.bTemp[m], pa = monthly.aPrecip[m], pb = monthly.bPrecip[m];
        if (ta == null || tb == null || pa == null || pb == null) return null;
        const warmA = ta >= tb, dryA = pa <= pb;
        const monthTie = Math.abs(monthScore(ta, pa) - monthScore(tb, pb)) < 1.5;
        const pick = monthTie
          ? interp(monthT.pickTie, { a: aName, b: bName, month: monthLabel(m, "long") }, code)
          : interp(monthT.pick, { w: monthScore(ta, pa) >= monthScore(tb, pb) ? aName : bName, month: monthLabel(m, "long") }, code);
        const rows = [
          { label: monthT.avgTemp, av: tmp(ta), bv: tmp(tb), aw: warmA, bw: !warmA },
          { label: monthT.rainfall, av: `${fmtNum(round(pa), tag)} mm`, bv: `${fmtNum(round(pb), tag)} mm`, aw: dryA, bw: !dryA },
        ];
        // Das ganze Jahr, zwei Diagramme. Die Karte trug zwoelf Monatsmittel je Stadt und zeigte
        // davon ZWEI Zahlen — die des gewaehlten Monats. Wo dieser Monat im Jahr der beiden Orte
        // liegt (Sommerspitze? Regenzeit? ueberhaupt ein Jahresgang?), stand nirgends, obwohl die
        // Reihen dafuer schon da waren.
        //
        // ZWEI Diagramme, nicht eines mit zwei Achsen: Grad und Millimeter sind nicht dieselbe
        // Groesse, und zwei y-Skalen uebereinander behaupten einen Zusammenhang, der allein aus
        // der Achsenwahl kommt. Innerhalb eines Diagramms teilen sich die beiden STAEDTE eine
        // Skala (`sharedScale`) — dort ist die Einheit dieselbe, und genau das ist der Vergleich.
        //
        // Die Farben sind die beiden Hausfarben und stehen hier fuer die STAEDTE, nicht fuer gut
        // und schlecht: im Jahresmittel ist keiner der beiden Orte der bessere, das entscheidet
        // erst der Monat, den jemand waehlt.
        // Das ganze Jahr, zwei Diagramme. Die Karte trug zwoelf Monatsmittel je Stadt und zeigte
        // davon ZWEI Zahlen — die des gewaehlten Monats. Wo dieser Monat im Jahr der beiden Orte
        // liegt (Sommerspitze? Regenzeit? ueberhaupt ein Jahresgang?), stand nirgends, obwohl die
        // Reihen dafuer schon da waren.
        //
        // ZWEI Diagramme, nicht eines mit zwei Achsen: Grad und Millimeter sind nicht dieselbe
        // Groesse, und zwei y-Skalen uebereinander behaupten einen Zusammenhang, der allein aus
        // der Achsenwahl kommt. Innerhalb eines Diagramms teilen sich die beiden STAEDTE eine
        // Skala (`sharedScale`) — dort ist die Einheit dieselbe, und genau das ist der Vergleich.
        const yearChart = (av: (number | null)[], bv: (number | null)[], fmt: (n: number) => string, zero: boolean, label: string) => {
          // Eine Luecke im Klimamittel wird mit dem naechsten vorhandenen Wert gefuellt, damit die
          // Kurve nicht auf null faellt und einen Monat ohne Niederschlag behauptet.
          const fill = (xs: (number | null)[]) => xs.map((v, i) => v ?? xs.find((x, j) => x != null && j >= i) ?? 0) as number[];
          return (
            <div className="relative mt-2">
              <Sparkline
                values={fill(av)}
                overlaySeries={{ values: fill(bv), color: SERIES_B, sharedScale: true }}
                color={SERIES_A}
                height={76}
                fill={false}
                dot={false}
                live={false}
                interactive
                times={MONTHS.map((i) => monthLabel(i, "short"))}
                formatValue={fmt}
                zeroBaseline={zero}
                /* Der waermste und der kuehlste Monat je Stadt, mit ihrem Wert daneben — und im
                   zweiten Diagramm der nasseste und der trockenste. Der Hub verspricht auf jeder
                   Sprache, „jeder Vergleich hebt die waermsten, trockensten und angenehmsten
                   Monate hervor"; bis zu diesen Kurven hob er gar keinen hervor, und der Satz
                   steht als FAQPage-Markup in den strukturierten Daten. Die Marken kosten nichts
                   extra: die Reihe liegt ohnehin da, die Sparkline schreibt sie seit v1.26.5
                   ueberall dort, wo sie ihre Werte formatieren kann. */
/* KEINE Hoch-/Tief-Marken, und das ist eine Entscheidung gegen den ersten Entwurf.
                   Er hatte sie an beiden Reihen, weil der Hub verspricht, jeder Vergleich hebe
                   „die waermsten, trockensten und angenehmsten Monate hervor". Gemessen auf
                   375 px sah man, warum das hier nicht geht: auf einer GEMEINSAMEN Skala liegt
                   die schwaechere Reihe nahe am Rand, und ihre beiden Marken landen genau dort,
                   wo die staerkere verlaeuft — „25 mm · Feb" stand durchgestrichen auf der
                   anderen Kurve. Vier Beschriftungen auf zwei Zentimetern, und die
                   Kollisionslogik der Sparkline kennt nur Marke-gegen-Marke, nicht
                   Marke-gegen-Kurve. Der Jahresverlauf zeigt Hoch und Tief ohnehin als FORM; wer
                   die Zahl will, faehrt die Kurve ab. */
                extremes={false}
                ariaLabel={`${label} — ${aName}, ${bName}`}
                className="w-full"
              />
              {/* Der gewaehlte Monat als Strich IM Diagramm. Ohne ihn standen Schalter und Kurve
                  nebeneinander, ohne dass ein Klick in der Kurve etwas bewegt haette — und die
                  Zahlen darueber gehoeren zu genau dieser Stelle im Jahr. */}
              <span
                className="pointer-events-none absolute inset-y-0 w-px bg-brand/50"
                style={{ insetInlineStart: monthX(m) }}
                aria-hidden="true"
              />
              {/* Vier Marken statt zwoelf — zwoelf Monatskuerzel stehen auf 358 px ineinander —
                  und jede an IHRER Stelle auf der Achse, nicht gleichmaessig verteilt: der dritte
                  von zwoelf Punkten liegt bei 27,3 %, `justify-between` haette ihn auf 25 %
                  gesetzt und die Beschriftung um gut zwanzig Pixel neben ihren Punkt. */}
              <div className="relative mt-1 h-3 text-[10px] text-ink-dim">
                {[0, 3, 6, 9, 11].map((i) => (
                  <span
                    key={i}
                    className="absolute capitalize"
                    style={i === 0 ? { insetInlineStart: 0 } : i === 11 ? { insetInlineEnd: 0 } : { insetInlineStart: monthX(i), transform: "translateX(-50%)" }}
                  >
                    {monthLabel(i, "short")}
                  </span>
                ))}
              </div>
            </div>
          );
        };
        return (
          <section className="rounded-3xl glass p-5" aria-labelledby="compare-view-heading">
            <h2 id="compare-view-heading" className="text-sm font-semibold text-ink">{monthT.heading}</h2>
            <p className="mt-1 text-xs text-ink-dim">{monthT.subtitle}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {MONTHS.map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelMonth(i)}
                  aria-pressed={i === m}
                  className={`rounded-full px-2.5 py-1 text-xs capitalize transition ${i === m ? "bg-brand font-medium text-on-brand" : "inset-surface text-ink-soft hover:text-ink"}`}
                >
                  {monthLabel(i, "short")}
                </button>
              ))}
            </div>
            {/* Flagge UND Farbpunkt in einer Zeile: die Flagge ordnet die Zahl links bzw. rechts
                zu, der Punkt dieselbe Stadt in den beiden Kurven darunter. Die Farben sind die
                beiden Hausfarben und stehen hier fuer die STAEDTE, nicht fuer gut und schlecht —
                im Jahresmittel ist keiner der beiden Orte der bessere, das entscheidet erst der
                Monat, den jemand waehlt. */}
            <div className="mt-4 flex items-center gap-2 px-1 text-xs font-semibold text-ink-soft">
              <span className="inline-flex w-20 items-center justify-end gap-1.5">
                <Flag code={a.countryCode} className="text-sm" />
                <span className="size-1.5 rounded-full" style={{ background: SERIES_A }} aria-hidden="true" />
              </span>
              <span className="flex-1" />
              <span className="inline-flex w-20 items-center gap-1.5">
                <span className="size-1.5 rounded-full" style={{ background: SERIES_B }} aria-hidden="true" />
                <Flag code={b.countryCode} className="text-sm" />
              </span>
            </div>
            {/* Je Messgroesse die Zahlen des gewaehlten Monats und UNMITTELBAR darunter ihr
                Jahresverlauf. Die Diagramme standen erst unter beiden Zeilen und trugen dafuer je
                eine eigene Ueberschrift — dieselben zwei Woerter zweimal auf engem Raum. */}
            <div className="mt-1 space-y-4">
              {rows.map((r, j) => (
                <div key={r.label}>
                  <div className="flex items-center gap-2 text-sm">
                    <span className={`w-20 text-end tnum ${r.aw ? "font-semibold text-good" : "text-ink-soft"}`}>{r.av}</span>
                    <span className="flex-1 text-center text-[11px] font-medium text-ink-dim">{r.label}</span>
                    <span className={`w-20 tnum ${r.bw ? "font-semibold text-good" : "text-ink-soft"}`}>{r.bv}</span>
                  </div>
                  {j === 0
                    ? yearChart(monthly.aTemp, monthly.bTemp, (n) => tmp(n), false, r.label)
                    : yearChart(monthly.aPrecip, monthly.bPrecip, (n) => `${fmtNum(round(n), tag)} mm`, true, r.label)}
                </div>
              ))}
            </div>
            <p className="mt-3 rounded-2xl bg-veil px-3 py-2 text-sm font-medium text-ink">{pick}</p>
          </section>
        );
      })()}

      {/* Ad — after the side-by-side comparison block, before the suggestions. */}
      <AdBanner />

      {/* Suggested comparisons: the primary city's own country (major cities, population-ranked)
          FIRST, then ONE "Top comparisons" block of popular destinations — Western Europe, North
          America, Turkey, Japan, Dubai (operator decision 14.09.2026; it used to be one block per
          continent the pair touches, with up to 30 links). Each links to the country-scoped compare
          route; the current two cities are always skipped, and a city shown in the country list is
          NOT repeated below. Both rows render at most six and `.suggest-row-6` shows 3 / 4 / 5 / 6 by
          width. Which picks appear rotates with the pair hash, so pages do not share one link set. */}
      {(() => {
        const aTok = tok(a.name, a.countryCode, a.slug);
        const bTok = tok(b.name, b.countryCode, b.slug);
        // Tokens already shown in the country list — deduped out of the Europe / WC lists.
        const countrySet = new Set(countryCities.map(([n, c]) => tok(n, c)));
        const pill = (name: string, cc: string, skipCountryDupes = false) => {
          const tk = tok(name, cc);
          // BOTH sides have to exist: `tk` was already checked, `aTok` was not, and an empty left
          // side is exactly what produced the "/weather-compare/-vs-…" 500s.
          if (!tk || !aTok || tk === aTok || tk === bTok) return null;
          if (skipCountryDupes && countrySet.has(tk)) return null;
          // Only a pair with an INDEXED page gets a pill, and it links that page's own slug. The
          // country-scoped `${aTok}-vs-${tk}` form it used to build is noindex by construction, so
          // every pill on every comparison page fed Googlebot a noindex URL (GSC, 16.09.2026).
          const target = suggestTargets[suggestKey(name, cc)];
          if (!target) return null;
          return (
            <Link
              key={`${name}-${cc}`}
              href={localePath(`/weather-compare/${target}`, code)}
              className="chip-icon"
            >
              <Flag code={cc} className="text-sm" />
              {localizedCity(name, code, cc)}
            </Link>
          );
        };
        const countryPills = countryCities.map(([n, c]) => pill(n, c)).filter(Boolean).slice(0, POPULAR_COUNT);
        const countryLabel = interp(t("cmp.moreCities"), { country: localizedCountry(a.countryCode, code, a.country) }, code);
        const seed = pairSeed(aTok, bTok);
        const popularLabel = popularLabels[code] ?? popularLabels.en ?? "Popular comparisons";
        // `keep` is the pill test itself (skips the pair and the country block's cities), so a
        // skipped pick is replaced from the same region and the mix survives.
        const popularPills = popularPicks(seed, ([n, c]) => pill(n, c, true) != null)
          .map(([n, c]) => pill(n, c, true))
          .filter(Boolean);
        if (countryPills.length === 0 && popularPills.length === 0 && holidayPool.length === 0) return null;
        return (
          /* EINE Karte statt drei. Am Fuss der Seite standen drei eigenstaendige Glaskarten
             hintereinander — Staedte des Landes, Top-Vergleiche, Urlaubsvergleiche —, jede mit
             einer h2 derselben Rangstufe, jede mit einer einzigen Chipzeile darin. Drei Rahmen,
             drei Ueberschriften, EIN Gedanke: welchen Vergleich als Naechstes. Die Hub-Ansicht
             hat denselben Schwanz am 22.09.2026 schon zu einer Karte mit benannten Zeilen
             zusammengefasst; hier blieb er stehen. Aus drei gleichrangigen h2 wird dabei eine h2
             mit h3-Zeilen, was auch die Gliederung richtigstellt. */
          <ExploreMore heading={sectionLabel("weather")}>
            {countryPills.length > 0 && (
              <ExploreGroup label={<span className="inline-flex items-center gap-1.5"><Flag code={a.countryCode} className="text-sm" />{countryLabel}</span>} raw>
                <div className="flex flex-wrap gap-2 suggest-row-6">{countryPills}</div>
              </ExploreGroup>
            )}
            {popularPills.length > 0 && (
              <ExploreGroup label={<span className="inline-flex items-center gap-1.5"><Globe2 className="size-3.5 shrink-0 text-brand" aria-hidden="true" />{popularLabel}</span>} raw>
                <div className="flex flex-wrap gap-2 suggest-row-6">{popularPills}</div>
              </ExploreGroup>
            )}
            {/* Rotating holiday-destination comparisons. Hybrid: SSR seeded-sample (crawlable,
                rotates per ISR bucket) + client re-shuffle per visit, each place flagged. */}
            {holidayPool.length > 0 && (
              <ExploreGroup label={sectionLabel("holiday")} raw>
                <HolidayCompareStrip pool={holidayPool} initial={holidayInitial} lang={lang} label={sectionLabel("holiday")} bare />
              </ExploreGroup>
            )}
          </ExploreMore>
        );
      })()}

      {/* Two mobile ads on this content-heavy page: the native in-article unit
          before the FAQ + a mobile banner right after it. */}
      <AdInArticle />
      <AdMobileBanner />

      {/* The pair's geometry + climate prose, from the server — moved from above the breadcrumb
          to here, next to the questions, like the other secondary views (v1.26.17). */}
      <ViewProse paragraphs={prose} />

      <FaqList faqs={faqs} lang={code} />
    </div>
  );
}
