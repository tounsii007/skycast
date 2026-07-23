"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

// Runs BEFORE the browser paints on the client (so a locale flip is never visible),
// but degrades to useEffect on the server where useLayoutEffect would warn.
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
import { EXTRA } from "./i18n-extra";
import { STRINGS } from "./i18n-strings";

/** A supported UI language: BCP-47 code, native name, and ISO country for its flag. */
export interface Locale {
  code: string;
  name: string;
  country: string;
}

/** Supported UI languages. `country` drives the flag. en-US is a US-English app
 *  locale (US date/number formatting via its BCP-47 tag) that reuses the English
 *  strings; it is NOT a separate SEO route (the default English pages serve it). */
export const LOCALES: Locale[] = [
  { code: "en", name: "English", country: "GB" },
  { code: "en-US", name: "English (US)", country: "US" },
  { code: "de", name: "Deutsch", country: "DE" },
  { code: "fr", name: "Français", country: "FR" },
  { code: "es", name: "Español", country: "ES" },
  { code: "it", name: "Italiano", country: "IT" },
  { code: "pt", name: "Português", country: "PT" },
  { code: "nl", name: "Nederlands", country: "NL" },
  { code: "pl", name: "Polski", country: "PL" },
  { code: "ru", name: "Русский", country: "RU" },
  { code: "uk", name: "Українська", country: "UA" },
  { code: "ro", name: "Română", country: "RO" },
  { code: "el", name: "Ελληνικά", country: "GR" },
  { code: "cs", name: "Čeština", country: "CZ" },
  { code: "sk", name: "Slovenčina", country: "SK" },
  { code: "hu", name: "Magyar", country: "HU" },
  { code: "sv", name: "Svenska", country: "SE" },
  { code: "da", name: "Dansk", country: "DK" },
  { code: "fi", name: "Suomi", country: "FI" },
  { code: "nb", name: "Norsk", country: "NO" },
  { code: "bg", name: "Български", country: "BG" },
  { code: "hr", name: "Hrvatski", country: "HR" },
  { code: "sl", name: "Slovenščina", country: "SI" },
  { code: "lt", name: "Lietuvių", country: "LT" },
  { code: "lv", name: "Latviešu", country: "LV" },
  { code: "et", name: "Eesti", country: "EE" },
  { code: "ca", name: "Català", country: "ES" },
  { code: "is", name: "Íslenska", country: "IS" },
  { code: "tr", name: "Türkçe", country: "TR" },
  { code: "ar", name: "العربية", country: "SA" },
  { code: "fa", name: "فارسی", country: "IR" },
  { code: "ja", name: "日本語", country: "JP" },
  { code: "zh", name: "中文", country: "CN" },
  { code: "ko", name: "한국어", country: "KR" },
  { code: "vi", name: "Tiếng Việt", country: "VN" },
];

const SUPPORTED = new Set(LOCALES.map((l) => l.code));
const RTL = new Set(["ar", "fa"]);

/** Whether a locale is written right-to-left — drives <html dir> for the app shell.
 *  Pure so the direction contract is unit-tested. */
export function isRtlLang(code: string): boolean {
  return RTL.has(code);
}

// Primary supported app language per country (ISO-3166 alpha-2 → locale). Used only as a
// geo fallback when neither the URL, a saved choice, nor a supported browser language gives
// one — so a visitor in, say, France with an unsupported browser language still opens in
// French. Countries not listed fall through to English (the global default).
const COUNTRY_LOCALE: Record<string, string> = {
  // US is NOT mapped here (stays English-default for the geo fallback). A US browser
  // still opens in en-US via the exact-nav-tag match in resolveInitialLocale; the
  // un-prefixed English pages serve it (en-US is not a separate SEO route).
  DE: "de", AT: "de", CH: "de", LI: "de",
  FR: "fr", LU: "fr", MC: "fr",
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es", VE: "es", EC: "es", GT: "es",
  CU: "es", BO: "es", DO: "es", HN: "es", PY: "es", SV: "es", NI: "es", CR: "es", PA: "es", UY: "es",
  PT: "pt", BR: "pt", AO: "pt", MZ: "pt",
  IT: "it", SM: "it", VA: "it",
  NL: "nl", BE: "nl",
  PL: "pl",
  RU: "ru", BY: "ru",
  UA: "uk",
  RO: "ro", MD: "ro",
  GR: "el", CY: "el",
  CZ: "cs", SK: "sk", HU: "hu",
  SE: "sv", DK: "da", FI: "fi", NO: "nb",
  BG: "bg", HR: "hr", SI: "sl", LT: "lt", LV: "lv", EE: "et",
  AD: "ca", IS: "is", TR: "tr",
  SA: "ar", EG: "ar", AE: "ar", MA: "ar", DZ: "ar", TN: "ar", IQ: "ar", JO: "ar", KW: "ar",
  QA: "ar", OM: "ar", BH: "ar", LB: "ar", LY: "ar", SD: "ar", SY: "ar", YE: "ar", PS: "ar",
  IR: "fa", AF: "fa",
  JP: "ja",
  CN: "zh", SG: "zh",
  KR: "ko",
  VN: "vi",
};

/** The supported app locale for a country code, or null (→ English) when unmapped. */
export function localeForCountry(cc?: string | null): string | null {
  if (!cc) return null;
  const loc = COUNTRY_LOCALE[cc.toUpperCase()];
  return loc && SUPPORTED.has(loc) ? loc : null;
}

/**
 * Resolve the app's initial language from the available signals, in priority order:
 *   1. a localized SEO route prefix (/de, /fr, …) — the page is server-rendered in
 *      that language, so the URL is the source of truth;
 *   2. an explicit saved choice (localStorage), when still supported;
 *   3. the browser's primary language subtag, when supported;
 *   4. the country of the saved location (geo fallback, "by location");
 *   5. English.
 * Pure (no DOM / storage access) so the open-language contract is unit-tested.
 */
export function resolveInitialLocale(opts: { seg?: string | null; saved?: string | null; nav?: string | null; countryCode?: string | null }): string {
  const { seg, saved, nav, countryCode } = opts;
  // The proxy now prefixes EVERY in-app view with the language (/de/climate,
  // /en/map), so any supported locale in the first path segment is the source of
  // truth — not just the SEO languages.
  if (seg && SUPPORTED.has(seg)) return seg;
  if (saved && SUPPORTED.has(saved)) return saved;
  if (nav) {
    // Prefer an exact region-qualified match first (e.g. "en-US" → en-US), then
    // fall back to the bare language subtag (e.g. "en-GB" → en).
    const exact = `${nav.split("-")[0].toLowerCase()}-${(nav.split("-")[1] ?? "").toUpperCase()}`;
    if (nav.includes("-") && SUPPORTED.has(exact)) return exact;
    const sys = nav.split("-")[0].toLowerCase();
    if (SUPPORTED.has(sys)) return sys;
  }
  const geo = localeForCountry(countryCode);
  if (geo) return geo;
  return "en";
}

/**
 * Languages whose translations are review-validated — the core set authored
 * natively, the rest validated from the shared mobile app and since refined by
 * native-quality review passes (incl. dedicated MSA/Farsi/Turkish/Greek/Czech
 * passes, and a dedicated CJK + Vietnamese pass over the ja/zh/ko/vi UI, legal,
 * weather and SEO strings). The picker flags a "beta" badge for any SUPPORTED
 * locale NOT in this set, so a newly-added, unreviewed language surfaces the
 * badge automatically; today every shipping language is listed here, so no badge
 * currently shows.
 */
export const REVIEWED_LOCALES = new Set(["en", "en-US", "de", "fr", "es", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "sk", "sv", "fi", "nb", "bg", "hr", "lv", "et", "ca", "is", "tr", "ar", "cs", "hu", "da", "sl", "lt", "fa", "ja", "zh", "ko", "vi"]);

// The per-language STRINGS dictionary lives in ./i18n-strings (kept out of this
// logic module); re-exported so existing `import { STRINGS } from "@/lib/i18n"` works.
export { STRINGS } from "./i18n-strings";

// Cache canonicalization so repeated lookups (every render reads `tag`) don't
// re-run Intl each time.
const TAG_CACHE = new Map<string, string>();

/**
 * Canonical BCP-47 tag for Intl date/number formatting in the active language.
 *
 * Our UI `code`s are bare language subtags (e.g. "de", "nb", "pt"). Most are
 * already valid for Intl, but a bare code is not guaranteed canonical, so we run
 * it through `Intl.getCanonicalLocales` (e.g. casing/legacy aliases get
 * normalized) and fall back to the raw code, then English, if a code is
 * unrecognized. The result is a proper tag every `Intl.*` constructor accepts —
 * no longer a bare-code no-op.
 */
export function localeTag(code: string): string {
  const cached = TAG_CACHE.get(code);
  if (cached) return cached;
  let tag = code;
  try {
    tag = Intl.getCanonicalLocales(code)[0] ?? code;
  } catch {
    // Canonicalization threw (e.g. an extension-subtag or option in `code` is
    // malformed). Don't nuke the whole tag to English — the raw code is often a
    // perfectly usable language subtag (e.g. "fa", "nb"). Prefer it, and only
    // fall back to English if it's not even a plausible BCP-47 language subtag.
    tag = /^[a-z]{2,8}(-[a-z0-9]{2,8})*$/i.test(code) ? code : "en";
  }
  TAG_CACHE.set(code, tag);
  return tag;
}

interface LocaleState {
  code: string;
  locale: Locale;
  setCode: (c: string) => void;
  /** Translate a key; falls back to English, then to the raw key. */
  t: (key: string) => string;
  /** Active BCP-47 tag for Intl formatters. */
  tag: string;
}

const Ctx = createContext<LocaleState | null>(null);
const LOCALE_KEY = "weathervio.locale";

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [code, setCodeState] = useState("en");

  // Resolve the initial language once on mount. useLayoutEffect (not useEffect) so the
  // EN→DE flip on a /de deep link happens BEFORE the browser paints — no visible flash
  // of English on a slow first load. A saved choice / URL prefix / cookie wins.
  useIsomorphicLayoutEffect(() => {
    let next = "en";
    try {
      // On a localized route (/de/…, /fr/…) the URL's language is the SOURCE OF TRUTH.
      // The routing middleware also drops a `weathervio.locale` cookie on every prefixed
      // visit, so even if the browser URL is momentarily read as "/" the cookie recovers
      // the language. Logic lives in the pure resolveInitialLocale (unit-tested).
      const seg = (typeof window !== "undefined" ? window.location.pathname : "").split("/")[1] ?? "";
      const cookieLocale =
        typeof document !== "undefined"
          ? (document.cookie.match(/(?:^|;\s*)weathervio\.locale=([^;]+)/)?.[1] ?? null)
          : null;
      // Geo fallback "by location": the saved place's country (no new fetch) — only used
      // when neither URL, saved locale nor a supported browser language applies.
      let countryCode: string | null = null;
      try {
        const raw = typeof localStorage !== "undefined" ? localStorage.getItem("weathervio.place") : null;
        if (raw) countryCode = (JSON.parse(raw) as { countryCode?: string }).countryCode ?? null;
      } catch {
        /* corrupt place storage → no geo signal */
      }
      const savedLocale = (typeof localStorage !== "undefined" ? localStorage.getItem(LOCALE_KEY) : null) ?? cookieLocale;
      next = resolveInitialLocale({
        seg,
        saved: savedLocale,
        nav: typeof navigator !== "undefined" ? navigator.language : null,
        countryCode,
      });
      // Persist when the URL carries a supported locale prefix (every prefixed
      // route is now the source of truth, app views included).
      if (SUPPORTED.has(seg)) localStorage.setItem(LOCALE_KEY, next);
    } catch {
      /* ignore */
    }
    setCodeState(next);
  }, []);

  // Keep <html lang/dir> in sync so the document and RTL languages render right.
  // On a localized SEO route (/de/…, /es/…) the PAGE language wins — those pages are
  // server-rendered in the route language, so <html lang> must match the rendered
  // content, not the visitor's app-locale preference. Elsewhere the app locale drives
  // it. (Reading the pathname here keeps this the SINGLE owner of <html lang>, so it is
  // not clobbered by — nor clobbers — any per-route effect.)
  const pathname = usePathname();
  useEffect(() => {
    if (typeof document === "undefined") return;
    const seg = (pathname ?? "").split("/")[1] ?? "";
    const effective = SUPPORTED.has(seg) ? seg : code;
    document.documentElement.lang = effective;
    document.documentElement.dir = isRtlLang(effective) ? "rtl" : "ltr";
  }, [code, pathname]);

  const setCode = (c: string) => {
    const next = SUPPORTED.has(c) ? c : "en";
    setCodeState(next);
    try {
      localStorage.setItem(LOCALE_KEY, next);
      // Mirror the choice into a cookie so the routing proxy (which can't read
      // localStorage) sends un-prefixed visits to the right /<lang>/ route.
      document.cookie = `${LOCALE_KEY}=${next}; path=/; max-age=31536000; samesite=lax`;
    } catch {
      /* ignore */
    }
  };

  const value = useMemo<LocaleState>(() => {
    const locale = LOCALES.find((l) => l.code === code) ?? LOCALES[0];
    const t = (key: string) =>
      STRINGS[code]?.[key] ?? EXTRA[code]?.[key] ?? STRINGS.en[key] ?? EXTRA.en[key] ?? key;
    return { code, locale, setCode, t, tag: localeTag(code) };
  }, [code]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/**
 * Translate for an EXPLICIT language, outside React state.
 *
 * The provider resolves the visitor's language in a layout effect, so `useLocale()` returns "en"
 * during SSR — which is invisible in the app (the client re-renders before paint) but decisive for
 * SEO: a crawler only ever sees that first, English render. A localized /<lang>/ route knows its
 * language from the URL and can hand it down, so the SSR HTML is already in the right language.
 *
 * Same resolution order as the provider's `t`: exact code, then the extra table, then English,
 * then the raw key. A base subtag is tried too, so "de-AT" still finds the German strings.
 */
export function translate(code: string, key: string): string {
  const base = code.split("-")[0];
  return (
    STRINGS[code]?.[key] ??
    EXTRA[code]?.[key] ??
    STRINGS[base]?.[key] ??
    EXTRA[base]?.[key] ??
    STRINGS.en[key] ??
    EXTRA.en[key] ??
    key
  );
}

/** Curried `translate` — drop-in for the `t` a component gets from `useLocale()`. */
export function tFor(code: string): (key: string) => string {
  return (key) => translate(code, key);
}

export function useLocale(): LocaleState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}

/** Convenience hook returning just the translate function. */
export function useT(): (key: string) => string {
  return useLocale().t;
}
