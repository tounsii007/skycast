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
import { RouteDictCtx } from "@/components/i18n/RouteDictProvider";
import { shellString } from "./i18n-shell";
import { APP_VERSION } from "./version";
import { documentLocaleForPath } from "./seo-url";

// Runs BEFORE the browser paints on the client (so a locale flip is never visible),
// but degrades to useEffect on the server where useLayoutEffect would warn.
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
// NOTE: the full per-language STRINGS + EXTRA tables are deliberately NOT imported here — that
// static import is exactly the ~1.6 MB all-languages bundle this split removes from client JS.
// The client `t` resolves from the per-locale dict the server SERIALIZED into the page (seeded
// `en` + the route language) and lazily fetches any other language from /api/i18n/<locale>. The
// full tables stay server-side (i18n-server.ts / i18n-dict.ts) for SSR + metadata only.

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

type Dict = Record<string, string>;

// Read every <script data-wv-i18n> the server serialized into the page (the root layout
// emits `en`; the /<lang>/ layout adds the route language) into a { locale: dict } map.
// Client-only — the SSR render has no DOM to read and resolves via the static tables, so
// hydration starts from `en` (matching the server) before the mount effects re-localize.
function readSeededDicts(): Record<string, Dict> {
  const out: Record<string, Dict> = {};
  if (typeof document === "undefined") return out;
  try {
    document.querySelectorAll<HTMLScriptElement>("script[data-wv-i18n]").forEach((el) => {
      const loc = el.getAttribute("data-wv-i18n");
      if (loc && el.textContent) out[loc] = JSON.parse(el.textContent) as Dict;
    });
  } catch {
    /* malformed seed → t() falls back to the static tables, never blank */
  }
  return out;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // The ROUTE language must seed `code`, not a hard-coded "en". usePathname() resolves
  // identically on the server and in the first client render, so both emit the same markup;
  // starting at "en" instead made every /<lang>/ page hydrate English over server-rendered
  // German (etc.) — a guaranteed text hydration mismatch (React #418) on every page load.
  const routeSeg = (pathname ?? "").split("/")[1] ?? "";
  const [preferredCode, setCodeState] = useState(() => (SUPPORTED.has(routeSeg) ? routeSeg : "en"));
  const code = documentLocaleForPath(pathname ?? "/", preferredCode);

  // The ROUTE language's dictionary, handed down as hydration data by the root layout. It is
  // available during SSR *and* in the first client render, which is what makes it a better seed
  // than the DOM island it replaced: the island could only be read after mount, so the server
  // render resolved nothing and every lookup fell through to the shell table. Reading it here
  // requires RouteDictProvider to sit ABOVE this provider — see RootDocument, where it does.
  const routeDict = useContext(RouteDictCtx);

  // Serialized per-locale dictionaries (client). Seeded synchronously from the DOM so a page
  // hydrates from the EXACT strings the server rendered; extended on demand when the visitor
  // switches to a language that was not seeded (fetched once from /api/i18n/<code>).
  //
  // The ROUTE language is deliberately NOT copied in here. It arrives as context, which already
  // updates on navigation and is already correct during SSR — mirroring it into state would need
  // an effect to keep the two in sync, and reading it in the lookup below costs nothing. It used
  // to be a <script data-wv-i18n> island as well, which meant the same ~45 KB shipped three times
  // per language, per page (raw island + the island inside the RSC flight payload + the prop).
  const [dicts, setDicts] = useState<Record<string, Dict>>(() => readSeededDicts());

  // Lazy-load a locale's dict when it becomes active and was not seeded — a client-side
  // language switch, or an un-prefixed page whose visitor resolves to a non-English app
  // language. Until it arrives, t() falls back to en then the static table, so no key is
  // ever blank and no layout waits on it.
  useEffect(() => {
    const base = code.split("-")[0];
    if (dicts[code] || dicts[base]) return;
    let alive = true;
    // `?v=` = the app version. The route answers `immutable, max-age=86400` on a URL that did NOT
    // change between releases, so after a deploy a browser kept the previous dictionary for up to a
    // day — and a fetched dict outranks the route dict the server rendered with, so visitors saw
    // yesterday's copy (the event templates of 12.09.2026 stayed old in the browser while the SSR
    // HTML was already new). The version makes each release's dictionary its own URL.
    fetch(`/api/i18n/${encodeURIComponent(code)}?v=${APP_VERSION}`)
      .then((r) => (r.ok ? (r.json() as Promise<Dict>) : Promise.reject(r.status)))
      .then((d) => { if (alive) setDicts((prev) => ({ ...prev, [code]: d })); })
      .catch(() => { /* offline / 404 → static + en fallback in t() */ });
    return () => { alive = false; };
  }, [code, dicts]);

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
  useEffect(() => {
    if (typeof document === "undefined") return;
    const effective = documentLocaleForPath(pathname ?? "/", code);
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
    const base = code.split("-")[0];
    // Resolve from the serialized/loaded dict for the active locale, then its base subtag, then
    // the always-seeded `en` (universal fallback), then the raw key. mergedDict() carries EVERY
    // key STRINGS+EXTRA define for a locale and the i18n-coverage tests keep every locale complete,
    // so `en` guarantees no key ever renders blank even before a lazily-fetched language arrives.
    // During SSR `dicts` now holds the ROUTE language (from RouteDictCtx, which sits above this
    // provider); the ISLAND-read entries are still empty there, because they come out of a DOM
    // that does not exist yet. Two further fallbacks stay in place:
    //   • SHELL_DICT (here) covers the app shell — nav, footer, search, a11y labels — for the
    //     case where no route dictionary is in scope at all (the error / not-found shells).
    //   • the ROUTE dictionary is ALSO applied in useLocale(), which is the position where a
    //     nested provider's dictionary would win; keeping both costs nothing and means neither
    //     path can regress alone.
    // Without them, the server shipped raw keys ("nav.overview", "about.h1") as visible text.
    // The route dictionary is consulted at each step of the chain rather than merged into `dicts`,
    // so it participates in the same precedence order without needing to be state.
    const fromRoute = (loc: string, key: string) =>
      routeDict && routeDict.locale === loc ? routeDict.dict[key] : undefined;
    const t = (key: string) =>
      dicts[code]?.[key] ?? fromRoute(code, key) ??
      dicts[base]?.[key] ?? fromRoute(base, key) ??
      dicts.en?.[key] ?? fromRoute("en", key) ??
      shellString(code, key) ?? key;
    return { code, locale, setCode, t, tag: localeTag(code) };
  }, [code, dicts, routeDict]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// NOTE: translate()/tFor() are NOT re-exported here on purpose. They live in ./i18n-server, which
// statically imports the full per-language STRINGS+EXTRA tables — re-exporting them from THIS
// "use client" module dragged those ~1.6 MB tables into every client bundle that imports @/lib/i18n
// (i.e. every page, via useLocale). Callers that need the route-language, full-table lookup import
// `tFor`/`translate` directly from "@/lib/i18n-server" instead (server components, and the few
// client hub views that deliberately SSR in the route language and accept the page-scoped table).

/**
 * useLocale, but returns null instead of throwing when no LocaleProvider is above the caller.
 *
 * Exists for exactly one situation: the components Next renders when it is ALREADY handling a
 * failure. A `not-found` (and the error shells around it) can end up outside the provider tree,
 * and there a throwing hook turns a 404 into a blank error page — measured live on 2026-08-19,
 * where /weather/germany/nicht and every other un-prefixed 404 rendered "Something went wrong"
 * instead of the branded page, both in SSR and again on hydration.
 *
 * Do NOT reach for this in ordinary views. There, a missing provider is a wiring bug and the
 * throw is what surfaces it; swallowing it would ship English strings and a dead language picker.
 */
export function useLocaleOptional(): LocaleState | null {
  return useLocaleInner();
}

export function useLocale(): LocaleState {
  const value = useLocaleInner();
  if (!value) throw new Error("useLocale must be used within LocaleProvider");
  return value;
}

function useLocaleInner(): LocaleState | null {
  const ctx = useContext(Ctx);
  // The ROUTE language's dictionary, seeded as hydration data by the /<lang>/ layout. Read HERE
  // rather than in the provider: RouteDictProvider sits BELOW LocaleProvider in the tree
  // (root layout → Providers → AppShell → children → [lang]/layout), so the provider itself can
  // never see it. At a consumer's position inside the localized subtree it resolves normally.
  //
  // This is what stops the server rendering raw keys. During SSR the provider's own `dicts` are
  // empty (they are parsed out of the DOM, which does not exist yet), so without this every
  // translated string in every page shipped as its literal key — "nav.overview", "about.h1" —
  // which broke hydration (React #418) and showed crawlers placeholder text instead of copy.
  const routeDict = useContext(RouteDictCtx);
  const value = useMemo<LocaleState | null>(() => {
    if (!ctx) return null;
    if (!routeDict) return ctx;
    const inner = ctx.t;
    // Only consult the route dict where the primary lookup FAILED (returned the key itself),
    // so a loaded/serialized dictionary — and a live language switch — always takes precedence.
    return {
      ...ctx,
      t: (key: string) => {
        const v = inner(key);
        return v === key ? (routeDict.dict[key] ?? key) : v;
      },
    };
  }, [ctx, routeDict]);
  return value;
}

/** Convenience hook returning just the translate function. */
export function useT(): (key: string) => string {
  return useLocale().t;
}
