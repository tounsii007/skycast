"use client";

// Client view for /compare/<a>-vs-<b>. The server resolves the pair + briefs and emits
// English JSON-LD for SEO; this renders the side-by-side comparison in the APP language
// (useLocale) — labels, verdict, table and FAQ — with unit-aware values. SSR (default
// 'en') matches the JSON-LD for Googlebot; the user sees their language.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { m as motion, useReducedMotion } from "framer-motion";
import { ArrowLeftRight, Check, CloudSun, Crown, Droplets, Globe2, Share2, SunMedium, Thermometer, ThermometerSun, Umbrella, Wind } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { compareShareText } from "@/lib/share";
import { compareQA } from "@/lib/seo/compare-qa-i18n";
import { compareFaq } from "@/lib/seo/compare-faq-i18n";
import { compareMonth } from "@/lib/seo/compare-month-i18n";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { BCP47 } from "@/lib/seo/i18n-seo";
import { useLocation } from "@/lib/location-context";
import { fmtNum, fmtSpeed, fmtTemp } from "@/lib/units";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedCondition } from "@/lib/weather-codes";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import { ACCENTS, METRIC, tint } from "@/lib/colors";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { CityPicker } from "@/components/seo/CityPicker";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { Flag } from "@/components/ui/Flag";
import { HolidayCompareStrip } from "@/components/seo/HolidayCompareStrip";
import type { HolidayComparePair } from "@/lib/seo/compare-pairs";
import type { GeoPlace } from "@/lib/types";
import { FaqList } from "@/components/seo/FaqList";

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
  uv: number;
  score: number;
}

const round = (n: number) => Math.round(n);
const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
const scoreColorOf = (s: number) => (s >= 80 ? ACCENTS.good : s >= 65 ? ACCENTS.mod : s >= 50 ? ACCENTS.warn : ACCENTS.bad);

type Better = "a" | "b" | "none";

// Suggested comparisons shown at the bottom — [English city name, ISO-2]. These resolve
// via the country-scoped compare token (<countrySlug>_<citySlug>), same as the picker.
const EURO_SUGGESTIONS: Array<[string, string]> = [
  ["Paris", "FR"], ["London", "GB"], ["Berlin", "DE"], ["Madrid", "ES"], ["Rome", "IT"],
  ["Amsterdam", "NL"], ["Vienna", "AT"], ["Lisbon", "PT"], ["Prague", "CZ"], ["Barcelona", "ES"],
  ["Copenhagen", "DK"], ["Athens", "GR"],
  // Broader European capitals (incl. small states + Eastern Europe) so the list
  // isn't only Western metros — canonical English names → resolvable compare tokens.
  ["Brussels", "BE"], ["Dublin", "IE"], ["Stockholm", "SE"], ["Oslo", "NO"], ["Helsinki", "FI"],
  ["Warsaw", "PL"], ["Budapest", "HU"], ["Bucharest", "RO"], ["Bern", "CH"], ["Luxembourg", "LU"],
  ["Valletta", "MT"], ["Nicosia", "CY"], ["Bratislava", "SK"], ["Ljubljana", "SI"], ["Zagreb", "HR"],
  ["Reykjavik", "IS"], ["Tallinn", "EE"], ["Riga", "LV"], ["Vilnius", "LT"], ["Moscow", "RU"], ["Kyiv", "UA"],
];
// Two section headers, localized via a local table (no app-i18n coverage gate), the same
// pattern as BestWeatherRanking TITLES. `country` carries a {country} placeholder. (The former
// World Cup 2026 host-city strip was removed post-tournament; holiday comparisons — a rotating,
// evergreen set — now live in a server-rendered "Urlaubsvergleiche" section in CompareDetailView.)
const SUGGEST_LABELS: Record<string, { country: string; euro: string; wc?: string }> = {
  en: { country: "More cities in {country}", euro: "More European comparisons", wc: "World Cup 2026 host cities" },
  de: { country: "Weitere Städte in {country}", euro: "Weitere Vergleiche in Europa", wc: "WM-Gastgeberstädte 2026" },
  fr: { country: "Plus de villes en {country}", euro: "Autres comparaisons en Europe", wc: "Villes hôtes de la Coupe du monde 2026" },
  es: { country: "Más ciudades en {country}", euro: "Más comparaciones en Europa", wc: "Sedes del Mundial 2026" },
  it: { country: "Altre città in {country}", euro: "Altri confronti in Europa", wc: "Città ospitanti dei Mondiali 2026" },
  pt: { country: "Mais cidades em {country}", euro: "Mais comparações na Europa", wc: "Cidades-sede do Mundial 2026" },
  nl: { country: "Meer steden in {country}", euro: "Meer vergelijkingen in Europa", wc: "WK 2026-speelsteden" },
  pl: { country: "Więcej miast — {country}", euro: "Więcej porównań w Europie", wc: "Miasta-gospodarze MŚ 2026" },
  ru: { country: "Другие города — {country}", euro: "Другие сравнения по Европе", wc: "Города ЧМ-2026" },
  uk: { country: "Інші міста — {country}", euro: "Інші порівняння в Європі", wc: "Міста-господарі ЧС-2026" },
  ro: { country: "Mai multe orașe în {country}", euro: "Mai multe comparații în Europa", wc: "Orașe-gazdă Cupa Mondială 2026" },
  el: { country: "Περισσότερες πόλεις — {country}", euro: "Περισσότερες συγκρίσεις στην Ευρώπη", wc: "Πόλεις Παγκοσμίου Κυπέλλου 2026" },
  cs: { country: "Další města — {country}", euro: "Další srovnání v Evropě", wc: "Hostitelská města MS 2026" },
  sk: { country: "Ďalšie mestá — {country}", euro: "Ďalšie porovnania v Európe", wc: "Hostiteľské mestá MS 2026" },
  hu: { country: "További városok — {country}", euro: "További európai összehasonlítások", wc: "2026-os vb-helyszínek" },
  sv: { country: "Fler städer i {country}", euro: "Fler jämförelser i Europa", wc: "VM 2026-värdstäder" },
  da: { country: "Flere byer i {country}", euro: "Flere sammenligninger i Europa", wc: "VM 2026-værtsbyer" },
  fi: { country: "Lisää kaupunkeja — {country}", euro: "Lisää vertailuja Euroopassa", wc: "MM 2026 -isäntäkaupungit" },
  nb: { country: "Flere byer i {country}", euro: "Flere sammenligninger i Europa", wc: "VM 2026-vertsbyer" },
  bg: { country: "Още градове — {country}", euro: "Още сравнения в Европа", wc: "Домакини на Световното 2026" },
  hr: { country: "Više gradova — {country}", euro: "Više usporedbi u Europi", wc: "Domaćini SP-a 2026." },
  sl: { country: "Več mest — {country}", euro: "Več primerjav v Evropi", wc: "Gostiteljska mesta SP 2026" },
  lt: { country: "Daugiau miestų — {country}", euro: "Daugiau palyginimų Europoje", wc: "2026 m. PČ miestai" },
  lv: { country: "Vairāk pilsētu — {country}", euro: "Vairāk salīdzinājumu Eiropā", wc: "2026. gada PK pilsētas" },
  et: { country: "Veel linnu — {country}", euro: "Veel võrdlusi Euroopas", wc: "2026. aasta MM-i linnad" },
  ca: { country: "Més ciutats a {country}", euro: "Més comparacions a Europa", wc: "Seus del Mundial 2026" },
  is: { country: "Fleiri borgir — {country}", euro: "Fleiri samanburðir í Evrópu", wc: "Gestgjafaborgir HM 2026" },
  tr: { country: "{country} şehirleri", euro: "Avrupa'da daha fazla karşılaştırma", wc: "2026 Dünya Kupası ev sahibi şehirleri" },
  ar: { country: "مزيد من المدن — {country}", euro: "مزيد من المقارنات في أوروبا", wc: "مدن كأس العالم 2026" },
  fa: { country: "شهرهای بیشتر — {country}", euro: "مقایسه‌های بیشتر در اروپا", wc: "شهرهای میزبان جام جهانی 2026" },
  ja: { country: "{country}の他の都市", euro: "ヨーロッパの他の比較", wc: "2026年ワールドカップ開催都市" },
  zh: { country: "{country}的更多城市", euro: "更多欧洲对比", wc: "2026 世界杯主办城市" },
  ko: { country: "{country}의 다른 도시", euro: "유럽의 다른 비교", wc: "2026 월드컵 개최 도시" },
  vi: { country: "Thêm thành phố ở {country}", euro: "Thêm so sánh ở châu Âu", wc: "Các thành phố đăng cai World Cup 2026" },
};

// Local 30-locale labels for the share button + copied feedback (avoids a new
// app-i18n key for two short words; mirrors the BestWeatherRanking TITLES pattern).
const SHARE_I18N: Record<string, { share: string; copied: string }> = {
  en: { share: "Share", copied: "Copied!" }, de: { share: "Teilen", copied: "Kopiert!" },
  fr: { share: "Partager", copied: "Copié !" }, es: { share: "Compartir", copied: "¡Copiado!" },
  it: { share: "Condividi", copied: "Copiato!" }, pt: { share: "Partilhar", copied: "Copiado!" },
  nl: { share: "Delen", copied: "Gekopieerd!" }, pl: { share: "Udostępnij", copied: "Skopiowano!" },
  ru: { share: "Поделиться", copied: "Скопировано!" }, uk: { share: "Поділитися", copied: "Скопійовано!" },
  ro: { share: "Distribuie", copied: "Copiat!" }, el: { share: "Κοινοποίηση", copied: "Αντιγράφηκε!" },
  cs: { share: "Sdílet", copied: "Zkopírováno!" }, sk: { share: "Zdieľať", copied: "Skopírované!" },
  hu: { share: "Megosztás", copied: "Másolva!" }, sv: { share: "Dela", copied: "Kopierat!" },
  da: { share: "Del", copied: "Kopieret!" }, fi: { share: "Jaa", copied: "Kopioitu!" },
  nb: { share: "Del", copied: "Kopiert!" }, bg: { share: "Сподели", copied: "Копирано!" },
  hr: { share: "Podijeli", copied: "Kopirano!" }, sl: { share: "Deli", copied: "Kopirano!" },
  lt: { share: "Bendrinti", copied: "Nukopijuota!" }, lv: { share: "Kopīgot", copied: "Nokopēts!" },
  et: { share: "Jaga", copied: "Kopeeritud!" }, ca: { share: "Comparteix", copied: "Copiat!" },
  is: { share: "Deila", copied: "Afritað!" }, tr: { share: "Paylaş", copied: "Kopyalandı!" },
  ar: { share: "مشاركة", copied: "تم النسخ!" }, fa: { share: "اشتراک‌گذاری", copied: "کپی شد!" },
  ja: { share: "共有", copied: "コピーしました！" }, zh: { share: "分享", copied: "已复制！" },
  ko: { share: "공유", copied: "복사됨!" }, vi: { share: "Chia sẻ", copied: "Đã sao chép!" },
};

export type CompareMonthly = { aTemp: (number | null)[]; aPrecip: (number | null)[]; bTemp: (number | null)[]; bPrecip: (number | null)[] };
export function CompareView({ a, b, countryCities = [], lang, holidayPool = [], holidayInitial = [], monthly = null }: { a: CompareSide; b: CompareSide; countryCities?: Array<[string, string]>; lang?: string; holidayPool?: HolidayComparePair[]; holidayInitial?: HolidayComparePair[]; monthly?: CompareMonthly | null }) {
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
  const share = SHARE_I18N[code] ?? SHARE_I18N.en;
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
  const { units } = useLocation();
  const reduce = useReducedMotion() ?? false;
  const router = useRouter();
  // Rebuild the canonical /compare/<a>-vs-<b> route from two city names (English
  // names → slug tokens, the same tokens resolveCityLoose() parses server-side), so
  // swapping a city or the two sides updates the URL + re-renders the comparison.
  // Country-scoped token (<countrySlug>_<citySlug>) so same-name cities resolve to
  // the right one (Marburg DE vs Marburg AU); falls back to the bare city slug.
  const tok = (name: string, cc: string) => {
    const city = slugify(name);
    const cs = countrySlugFromCode(cc);
    return cs && city ? `${cs}_${city}` : city;
  };
  const go = (an: string, acc: string, bn: string, bcc: string) =>
    router.push(localePath(`/weather-compare/${tok(an, acc)}-vs-${tok(bn, bcc)}`, code));
  const spd = units === "imperial" ? "mph" : "km/h";
  const aName = localizedCity(a.name, code);
  const bName = localizedCity(b.name, code);
  // Card label disambiguates a district with its parent city ("Höchst, Frankfurt am
  // Main"); the short name stays for titles/breadcrumb/FAQ. The CityPicker wraps it
  // to a second line when long, so it never overflows.
  const aLabel = a.context ? `${aName}, ${localizedCity(a.context, code)}` : aName;
  const bLabel = b.context ? `${bName}, ${localizedCity(b.context, code)}` : bName;

  const cmp = (x: number, y: number): Better => (Math.abs(x - y) < 0.5 ? "none" : x < y ? "a" : "b"); // lower is better (rain/wind)
  const tmp = (n: number) => fmtTemp(n, units, true, tag);
  // `va/vb` (raw) + `lo/hi` (a sensible fixed scale per metric) drive a head-to-head
  // bar; `color` is the metric's category accent. Rows without va/vb (condition)
  // render no bar.
  type Row = { icon: LucideIcon; label: string; a: string; b: string; better: Better; aHot?: boolean; bHot?: boolean; va?: number; vb?: number; lo?: number; hi?: number; color?: string };
  const rows: Row[] = [
    { icon: Thermometer, label: t("cmp.temperature"), a: tmp(a.temp), b: tmp(b.temp), better: "none", aHot: a.temp >= 33, bHot: b.temp >= 33, va: a.temp, vb: b.temp, lo: -15, hi: 45, color: METRIC.temp },
    { icon: ThermometerSun, label: t("cmp.feelsLike"), a: tmp(a.apparent), b: tmp(b.apparent), better: "none", aHot: a.apparent >= 33, bHot: b.apparent >= 33, va: a.apparent, vb: b.apparent, lo: -15, hi: 45, color: METRIC.temp },
    { icon: Thermometer, label: t("cmp.highLow"), a: `${tmp(a.tempMax)} / ${tmp(a.tempMin)}`, b: `${tmp(b.tempMax)} / ${tmp(b.tempMin)}`, better: "none", aHot: a.tempMax >= 33, bHot: b.tempMax >= 33, va: a.tempMax, vb: b.tempMax, lo: -15, hi: 45, color: METRIC.temp },
    { icon: CloudSun, label: t("cmp.condition"), a: localizedCondition(a.code, code), b: localizedCondition(b.code, code), better: "none" },
    { icon: Umbrella, label: t("cmp.rain"), a: `${fmtNum(round(a.precip), tag)}%`, b: `${fmtNum(round(b.precip), tag)}%`, better: cmp(a.precip, b.precip), va: a.precip, vb: b.precip, lo: 0, hi: 100, color: METRIC.precip },
    { icon: Wind, label: t("m.wind"), a: `${fmtSpeed(a.wind, units, tag)} ${spd}`, b: `${fmtSpeed(b.wind, units, tag)} ${spd}`, better: cmp(a.wind, b.wind), va: a.wind, vb: b.wind, lo: 0, hi: 50, color: METRIC.wind },
    { icon: Droplets, label: t("m.humidity"), a: `${fmtNum(round(a.humidity), tag)}%`, b: `${fmtNum(round(b.humidity), tag)}%`, better: "none", va: a.humidity, vb: b.humidity, lo: 0, hi: 100, color: METRIC.humidity },
    { icon: SunMedium, label: t("m.uvIndex"), a: fmtNum(round(a.uv), tag), b: fmtNum(round(b.uv), tag), better: "none", va: a.uv, vb: b.uv, lo: 0, hi: 11, color: METRIC.uv },
  ];

  const tie = Math.abs(a.score - b.score) < 4;
  const winner = tie ? null : a.score > b.score ? a : b;
  const verdict = winner
    ? interp(t("cmp.verdict"), { winner: localizedCity(winner.name, code), sw: fmtNum(Math.max(a.score, b.score), tag), sl: fmtNum(Math.min(a.score, b.score), tag) })
    : interp(t("cmp.tie"), { a: aName, b: bName, sa: fmtNum(a.score, tag), sb: fmtNum(b.score, tag) });
  const summary = `${interp(t("cmp.summary"), { a: aName, b: bName })} ${verdict}`;

  // FAQ — four questions from the compare-detail table (compare-faq-i18n). It deliberately
  // steers clear of the "key questions" block below (warmer / drier / calmer / lower UV /
  // nicer overall) so the page does not answer the same intent twice. The server emits the
  // SAME four as FAQPage JSON-LD in CompareDetailView; keep the two in step.
  const fq = compareFaq(code);
  const faqs = [
    {
      q: interp(fq.qBetter, { a: aName, b: bName }),
      a: winner
        ? interp(fq.aBetterWin, { w: localizedCity(winner.name, code), l: localizedCity((winner === a ? b : a).name, code), sw: fmtNum(Math.max(a.score, b.score), tag), sl: fmtNum(Math.min(a.score, b.score), tag) })
        : interp(fq.aBetterTie, { a: aName, b: bName, sa: fmtNum(a.score, tag), sb: fmtNum(b.score, tag) }),
    },
    {
      q: interp(fq.qTemp, { a: aName, b: bName }),
      a: interp(Math.abs(a.temp - b.temp) < 0.5 ? fq.aTempSame : fq.aTempDiff, {
        a: aName, b: bName, ta: tmp(a.temp), tb: tmp(b.temp),
        fa: tmp(a.apparent), fb: tmp(b.apparent), diff: tmp(Math.abs(a.temp - b.temp)),
      }),
    },
    { q: interp(fq.qHow, { a: aName, b: bName }), a: fq.aHow },
    { q: interp(fq.qWhen, { a: aName, b: bName }), a: interp(fq.aWhen, { a: aName, b: bName }) },
  ];

  // "Key questions" enrichment — ONE page answers several related intents (warmer? less rain?
  // calmer? lower UV? nicer climate?) with data-backed one-liners + an overall recommendation, so
  // a single strong page covers the long-tail instead of many thin per-question pages.
  const qaT = compareQA(code);
  const near = (x: number, y: number, eps: number) => Math.abs(x - y) < eps;
  const pick = (av: number, bv: number, higherWins: boolean): CompareSide => (higherWins ? (av >= bv ? a : b) : (av <= bv ? a : b));
  const nm = (s: CompareSide) => localizedCity(s.name, code);
  const qa: Array<{ q: string; a: string }> = [
    { q: qaT.qWarm, a: near(a.temp, b.temp, 0.5) ? qaT.aTie : interp(qaT.aWarm, { w: nm(pick(a.temp, b.temp, true)), vw: tmp(Math.max(a.temp, b.temp)), vl: tmp(Math.min(a.temp, b.temp)) }) },
    { q: qaT.qDry, a: near(a.precip, b.precip, 1) ? qaT.aTie : interp(qaT.aDry, { w: nm(pick(a.precip, b.precip, false)), vw: `${fmtNum(round(Math.min(a.precip, b.precip)), tag)}%`, vl: `${fmtNum(round(Math.max(a.precip, b.precip)), tag)}%` }) },
    { q: qaT.qWind, a: near(a.wind, b.wind, 1) ? qaT.aTie : interp(qaT.aWind, { w: nm(pick(a.wind, b.wind, false)), vw: `${fmtSpeed(Math.min(a.wind, b.wind), units, tag)} ${spd}`, vl: `${fmtSpeed(Math.max(a.wind, b.wind), units, tag)} ${spd}` }) },
    { q: qaT.qUv, a: near(a.uv, b.uv, 0.5) ? qaT.aTie : interp(qaT.aUv, { w: nm(pick(a.uv, b.uv, false)), vw: fmtNum(round(Math.min(a.uv, b.uv)), tag), vl: fmtNum(round(Math.max(a.uv, b.uv)), tag) }) },
    { q: qaT.qComfort, a: near(a.score, b.score, 4) ? qaT.aTie : interp(qaT.aComfort, { w: nm(pick(a.score, b.score, true)), vw: fmtNum(Math.max(a.score, b.score), tag), vl: fmtNum(Math.min(a.score, b.score), tag) }) },
  ];
  const qaRecommend = tie
    ? interp(qaT.recommendTie, { sa: fmtNum(a.score, tag), sb: fmtNum(b.score, tag) })
    : interp(qaT.recommend, { w: localizedCity(winner!.name, code), sw: fmtNum(Math.max(a.score, b.score), tag), sl: fmtNum(Math.min(a.score, b.score), tag) });

  // "When to go?" — month-by-month climate comparison. SSR renders a stable month (January) to
  // avoid a hydration mismatch; the client selects the current month on mount.
  const monthT = compareMonth(code);
  const [selMonth, setSelMonth] = useState(0);
  useEffect(() => { setSelMonth(new Date().getMonth()); }, []);
  const monthName = (m: number, style: "short" | "long") =>
    new Intl.DateTimeFormat(tag, { month: style, timeZone: "UTC" }).format(new Date(Date.UTC(2024, m, 1)));
  const monthScore = (t: number, p: number) => t - p / 15; // warm + dry = better beach month

  const head = (side: CompareSide, label: string, isWinner: boolean, onPick: (p: GeoPlace) => void) => {
    const col = scoreColorOf(side.score);
    return (
      <div
        className={`relative min-w-0 flex-1 rounded-2xl p-2 text-center transition sm:p-4 ${isWinner ? "ring-1 ring-white/20" : ""}`}
        style={{ background: isWinner ? `${tint(col, 8)}` : undefined }}
      >
        {/* Winner gets a soft accent hairline across the top + a gold crown badge. */}
        {isWinner && (
          <>
            <span className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${col}, transparent)` }} aria-hidden="true" />
            <span className="absolute -top-2.5 left-1/2 grid size-5 -translate-x-1/2 place-items-center rounded-full bg-[#f5c451] shadow-[0_0_12px_#f5c45199]" aria-hidden="true">
              <Crown className="size-3 text-[#3a2a05]" />
            </span>
          </>
        )}
        {/* City name (with flag) is an inline picker — tap to search + swap in any city worldwide.
            Reserve two text lines so a long name (wrapping to 2 lines) and a short one (Rom, 1 line)
            keep their score rings vertically aligned across both cards. */}
        <div className="flex min-h-[2.9rem] w-full items-center">
          <CityPicker label={label} flagCode={side.countryCode} onSelect={onPick} />
        </div>
        <Link href={side.path} className="mx-auto mt-0.5 block max-w-full truncate text-[11px] text-ink-dim transition hover:text-ink-soft">{localizedCountry(side.countryCode, code, side.country)}</Link>
        {/* Comfort score as a radial gauge — the same ring language as the overview,
            Travel and air-quality pages. Two heads = a head-to-head of rings. */}
        <div className="mt-2 grid place-items-center">
          <span className="relative grid place-items-center">
            <RingGauge value={side.score} max={100} color={col} size={72} />
            <span className="absolute text-xl font-bold tnum" style={{ color: col }}>{fmtNum(side.score, tag)}</span>
          </span>
          <span className="mt-1 text-[10px] text-ink-dim">/100</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 pb-6">
      <nav className="text-xs text-ink-dim" aria-label={t("lbl.breadcrumb")}>
        <Link href="/" className="transition hover:text-ink">{t("ev.home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{aName} vs {bName}</span>
      </nav>

      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{interp(t("cmp.title"), { a: aName, b: bName })}</h1>
          <p className="mt-2 text-sm text-ink-soft">{summary}</p>
        </div>
        <button
          type="button"
          onClick={onShare}
          aria-label={share.share}
          title={share.share}
          className="group inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-veil px-3 py-1.5 text-xs font-medium text-ink-soft outline-none transition hover:bg-veil-strong hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/60 active:scale-95"
        >
          {copied ? <Check className="size-3.5 text-good" aria-hidden="true" /> : <Share2 className="size-3.5" aria-hidden="true" />}
          <span className="hidden sm:inline">{copied ? share.copied : share.share}</span>
        </button>
      </header>

      <div className="flex items-stretch gap-1 rounded-3xl glass p-2 sm:gap-3 sm:p-3">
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

      <section className="rounded-3xl glass p-4 sm:p-5" aria-label={interp(t("cmp.title"), { a: aName, b: bName })}>
        {/* Column orientation: which flag is the left value vs the right value. */}
        <div className="mb-2 flex items-center gap-2.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">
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
            const valCls = (hot?: boolean, win?: boolean) => `${hasBar ? "w-[4.25rem] shrink-0" : "flex-1 min-w-0 truncate"} text-sm tnum ${hot ? "weathervio-alarm font-semibold" : win ? "font-semibold" : "text-ink-soft"}`;
            const valColor = (hot?: boolean, win?: boolean) => (hot ? ACCENTS.bad : win ? ACCENTS.good : undefined);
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
                  <r.icon className="size-3.5 shrink-0 text-ink-dim/80" aria-hidden="true" />
                  {r.label}
                </div>
                <div className="flex items-center gap-2.5">
                  <span className={`${valCls(r.aHot, r.better === "a")} text-right`} style={valColor(r.aHot, r.better === "a") ? { color: valColor(r.aHot, r.better === "a") } : undefined}>{r.a}</span>
                  {hasBar ? (
                    <span className="relative h-2 flex-1 rounded-full bg-veil" aria-hidden="true">
                      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/15" />
                      {/* Bars grow out from the centre when the row scrolls into view. The
                          side with the HIGHER value gets the full, glowing colour; the
                          lower side is muted — so the difference reads at a glance. */}
                      <motion.span
                        className="absolute right-1/2 top-1/2 h-1.5 -translate-y-1/2 rounded-l-full"
                        style={{ background: r.color, opacity: r.va! >= r.vb! ? 1 : 0.3, boxShadow: r.va! > r.vb! ? `0 0 8px ${tint(r.color ?? "transparent", 67)}` : "none" }}
                        initial={reduce ? false : { width: 0 }}
                        whileInView={{ width: `${frac(r.va!) * 50}%` }}
                        viewport={{ once: true, margin: "-20px" }}
                        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1], delay: reduce ? 0 : 0.1 }}
                      />
                      <motion.span
                        className="absolute left-1/2 top-1/2 h-1.5 -translate-y-1/2 rounded-r-full"
                        style={{ background: r.color, opacity: r.vb! >= r.va! ? 1 : 0.3, boxShadow: r.vb! > r.va! ? `0 0 8px ${tint(r.color ?? "transparent", 67)}` : "none" }}
                        initial={reduce ? false : { width: 0 }}
                        whileInView={{ width: `${frac(r.vb!) * 50}%` }}
                        viewport={{ once: true, margin: "-20px" }}
                        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1], delay: reduce ? 0 : 0.1 }}
                      />
                    </span>
                  ) : (
                    <span className="shrink-0 px-2 text-[10px] uppercase tracking-wide text-ink-dim/60">vs</span>
                  )}
                  <span className={valCls(r.bHot, r.better === "b")} style={valColor(r.bHot, r.better === "b") ? { color: valColor(r.bHot, r.better === "b") } : undefined}>{r.b}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
      <p className="text-[11px] text-ink-dim">{t("cmp.scoreNote")}</p>

      {/* "Key questions" — one page, many intents (warmer / less rain / calmer / lower UV / nicer
          climate) each answered from the live data, capped with an overall recommendation. */}
      <section className="rounded-3xl glass p-4 sm:p-5" aria-label={qaT.heading}>
        <h2 className="text-sm font-semibold text-ink">{qaT.heading}</h2>
        <dl className="mt-3 divide-y divide-veil-strong">
          {qa.map((it, i) => (
            <div key={i} className="py-2.5 first:pt-0">
              <dt className="text-sm font-medium text-ink">{it.q}</dt>
              <dd className="mt-0.5 text-sm leading-relaxed text-ink-soft">{it.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 rounded-2xl bg-veil px-3 py-2 text-sm font-medium text-ink">{qaRecommend}</p>
      </section>

      {/* "When to go?" — Destination × Destination × travel-month. Long-term climate normals per
          month + a recommendation, the weather-native long-tail ("warmer in November: A or B?"). */}
      {monthly && (() => {
        const m = selMonth;
        const ta = monthly.aTemp[m], tb = monthly.bTemp[m], pa = monthly.aPrecip[m], pb = monthly.bPrecip[m];
        if (ta == null || tb == null || pa == null || pb == null) return null;
        const warmA = ta >= tb, dryA = pa <= pb;
        const monthTie = Math.abs(monthScore(ta, pa) - monthScore(tb, pb)) < 1.5;
        const pick = monthTie
          ? interp(monthT.pickTie, { a: aName, b: bName, month: monthName(m, "long") })
          : interp(monthT.pick, { w: monthScore(ta, pa) >= monthScore(tb, pb) ? aName : bName, month: monthName(m, "long") });
        const rows = [
          { label: monthT.avgTemp, av: tmp(ta), bv: tmp(tb), aw: warmA, bw: !warmA },
          { label: monthT.rainfall, av: `${fmtNum(round(pa), tag)} mm`, bv: `${fmtNum(round(pb), tag)} mm`, aw: dryA, bw: !dryA },
        ];
        return (
          <section className="rounded-3xl glass p-4 sm:p-5" aria-label={monthT.heading}>
            <h2 className="text-sm font-semibold text-ink">{monthT.heading}</h2>
            <p className="mt-1 text-xs text-ink-dim">{monthT.subtitle}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Array.from({ length: 12 }, (_, i) => i).map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelMonth(i)}
                  aria-pressed={i === m}
                  className={`rounded-full px-2.5 py-1 text-xs capitalize transition ${i === m ? "bg-brand font-medium text-white" : "inset-surface text-ink-soft hover:text-ink"}`}
                >
                  {monthName(i, "short")}
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">
              <span className="w-20 text-right"><Flag code={a.countryCode} className="text-sm" /></span>
              <span className="flex-1" />
              <span className="w-20"><Flag code={b.countryCode} className="text-sm" /></span>
            </div>
            <div className="mt-1 space-y-2">
              {rows.map((r) => (
                <div key={r.label} className="flex items-center gap-2 text-sm">
                  <span className={`w-20 text-right tnum ${r.aw ? "font-semibold text-good" : "text-ink-soft"}`}>{r.av}</span>
                  <span className="flex-1 text-center text-[10px] uppercase tracking-wide text-ink-dim/80">{r.label}</span>
                  <span className={`w-20 tnum ${r.bw ? "font-semibold text-good" : "text-ink-soft"}`}>{r.bv}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 rounded-2xl bg-veil px-3 py-2 text-sm font-medium text-ink">{pick}</p>
          </section>
        );
      })()}

      {/* Ad — after the side-by-side comparison block, before the suggestions. */}
      <AdBanner />

      {/* Suggested comparisons: the primary city's own country (major cities, population-
          ranked) FIRST, then other European cities + the 2026 World Cup host cities. Each
          links to the country-scoped compare route. The current two cities are always
          skipped, and a city shown in the country list is NOT repeated in the Europe / WC
          lists (so e.g. Berlin appears once, under Germany). */}
      {(() => {
        const labels = SUGGEST_LABELS[code] ?? SUGGEST_LABELS.en;
        const aTok = tok(a.name, a.countryCode);
        const bTok = tok(b.name, b.countryCode);
        // Tokens already shown in the country list — deduped out of the Europe / WC lists.
        const countrySet = new Set(countryCities.map(([n, c]) => tok(n, c)));
        const pill = (name: string, cc: string, skipCountryDupes = false) => {
          const tk = tok(name, cc);
          if (!tk || tk === aTok || tk === bTok) return null;
          if (skipCountryDupes && countrySet.has(tk)) return null;
          return (
            <Link
              key={`${name}-${cc}`}
              href={localePath(`/weather-compare/${aTok}-vs-${tk}`, code)}
              className="inset-surface inline-flex items-center gap-1.5 rounded-full pointer-coarse:min-h-11 px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink"
            >
              <Flag code={cc} className="text-sm" />
              {localizedCity(name, code)}
            </Link>
          );
        };
        const countryPills = countryCities.map(([n, c]) => pill(n, c)).filter(Boolean);
        const countryLabel = interp(labels.country, { country: localizedCountry(a.countryCode, code, a.country) });
        return (
          <>
            {countryPills.length > 0 && (
              <section className="rounded-3xl glass p-5" aria-label={countryLabel}>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Flag code={a.countryCode} className="text-base shrink-0" />
                  {countryLabel}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">{countryPills}</div>
              </section>
            )}
            <section className="rounded-3xl glass p-5" aria-label={labels.euro}>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Globe2 className="size-4 shrink-0 text-brand" aria-hidden="true" />
                {labels.euro}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">{EURO_SUGGESTIONS.map(([n, c]) => pill(n, c, true))}</div>
            </section>
          </>
        );
      })()}

      {/* Rotating holiday-destination comparisons — BEFORE the FAQ. Hybrid: SSR seeded-sample
          (crawlable, rotates per ISR bucket) + client re-shuffle per visit, each place flagged. */}
      {holidayPool.length > 0 && (
        <HolidayCompareStrip pool={holidayPool} initial={holidayInitial} lang={lang} />
      )}

      {/* Two mobile ads on this content-heavy page: the native in-article unit
          before the FAQ + a mobile banner right after it. */}
      <AdInArticle />
      <AdMobileBanner />

      <FaqList faqs={faqs} lang={code} />
    </div>
  );
}
