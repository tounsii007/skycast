"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Check, ChevronDown, Info, MapPin, Search } from "lucide-react";
import { localeUrlForLang } from "@/lib/seo-url";
import { LocateButton } from "./LocateButton";
import { legalT } from "@/lib/legal-i18n";
import { useLocation } from "@/lib/location-context";
import { pagePlaceStore } from "@/lib/page-place";
import { useForecastData } from "@/lib/forecast-context";
import { useLocale, LOCALES, REVIEWED_LOCALES } from "@/lib/i18n";
import { localizedCity, localizedCountry, regionIfNotCity, canonicalCityName, shortCityName, placeContext } from "@/lib/place-i18n";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { cn } from "@/lib/cn";
import { TOOLTIP_BOX } from "@/components/ui/chart-tooltip";

// Which modifier the ⌘K/Ctrl-K hint should name. Read through useSyncExternalStore rather than
// an effect: React uses the SERVER snapshot while hydrating and swaps to the client one right
// after, so there is no hydration mismatch and no setState-in-effect. The server can't know the
// platform, so it renders the Ctrl form and only an Apple device re-renders to ⌘.
const APPLE_PLATFORM = {
  subscribe: () => () => {},
  get: () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent),
  server: () => false,
};

// Explains the °C / °F toggle to the user (a hover/focus tooltip). Local 30-locale
// table — Celsius/Fahrenheit are proper nouns; only the system word + hint localize.
const UNIT_TIP: Record<string, { c: string; f: string; hint: string }> = {
  en: { c: "Celsius · metric", f: "Fahrenheit · imperial", hint: "Tap to switch units" },
  de: { c: "Celsius · metrisch", f: "Fahrenheit · imperial", hint: "Zum Umschalten tippen" },
  fr: { c: "Celsius · métrique", f: "Fahrenheit · impérial", hint: "Toucher pour changer" },
  es: { c: "Celsius · métrico", f: "Fahrenheit · imperial", hint: "Toca para cambiar" },
  it: { c: "Celsius · metrico", f: "Fahrenheit · imperiale", hint: "Tocca per cambiare" },
  pt: { c: "Celsius · métrico", f: "Fahrenheit · imperial", hint: "Toque para alternar" },
  nl: { c: "Celsius · metrisch", f: "Fahrenheit · imperiaal", hint: "Tik om te wisselen" },
  pl: { c: "Celsjusz · metryczny", f: "Fahrenheit · imperialny", hint: "Dotknij, aby zmienić" },
  ru: { c: "Цельсий · метрическая", f: "Фаренгейт · имперская", hint: "Нажмите для переключения" },
  uk: { c: "Цельсій · метрична", f: "Фаренгейт · імперська", hint: "Натисніть, щоб змінити" },
  ro: { c: "Celsius · metric", f: "Fahrenheit · imperial", hint: "Atinge pentru a comuta" },
  el: { c: "Κελσίου · μετρικό", f: "Φαρενάιτ · αυτοκρατορικό", hint: "Πατήστε για εναλλαγή" },
  cs: { c: "Celsia · metrická", f: "Fahrenheita · imperiální", hint: "Klepnutím přepnete" },
  sk: { c: "Celzia · metrická", f: "Fahrenheita · imperiálna", hint: "Ťuknutím prepnete" },
  hu: { c: "Celsius · metrikus", f: "Fahrenheit · birodalmi", hint: "Koppintson a váltáshoz" },
  sv: { c: "Celsius · metriskt", f: "Fahrenheit · imperialt", hint: "Tryck för att byta" },
  da: { c: "Celsius · metrisk", f: "Fahrenheit · imperialt", hint: "Tryk for at skifte" },
  fi: { c: "Celsius · metrinen", f: "Fahrenheit · brittiläinen", hint: "Vaihda napauttamalla" },
  nb: { c: "Celsius · metrisk", f: "Fahrenheit · imperialt", hint: "Trykk for å bytte" },
  bg: { c: "Целзий · метрична", f: "Фаренхайт · имперска", hint: "Докоснете за смяна" },
  hr: { c: "Celzij · metrički", f: "Fahrenheit · imperijalni", hint: "Dodirnite za promjenu" },
  sl: { c: "Celzij · metrični", f: "Fahrenheit · imperialni", hint: "Tapnite za preklop" },
  lt: { c: "Celsijus · metrinė", f: "Farenheitas · imperinė", hint: "Bakstelėkite, kad pakeistumėte" },
  lv: { c: "Celsijs · metriskā", f: "Fārenheits · impērijas", hint: "Pieskarieties, lai mainītu" },
  et: { c: "Celsius · meetriline", f: "Fahrenheit · impeeriumi", hint: "Vahetamiseks puudutage" },
  ca: { c: "Celsius · mètric", f: "Fahrenheit · imperial", hint: "Toca per canviar" },
  is: { c: "Celsíus · metrakerfi", f: "Fahrenheit · breskt kerfi", hint: "Ýttu til að skipta" },
  tr: { c: "Celsius · metrik", f: "Fahrenheit · imparatorluk", hint: "Değiştirmek için dokun" },
  ar: { c: "مئوية · متري", f: "فهرنهايت · إمبراطوري", hint: "اضغط للتبديل" },
  fa: { c: "سلسیوس · متریک", f: "فارنهایت · امپریال", hint: "برای تغییر بزنید" },
  ja: { c: "摂氏 · メートル法", f: "華氏 · ヤード・ポンド法", hint: "タップで切り替え" },
  zh: { c: "摄氏 · 公制", f: "华氏 · 英制", hint: "点按切换" },
  ko: { c: "섭씨 · 미터법", f: "화씨 · 야드파운드법", hint: "탭하여 전환" },
  vi: { c: "Độ C · hệ mét", f: "Độ F · hệ đo Anh", hint: "Chạm để chuyển đổi" },
};
import { Flag } from "@/components/ui/Flag";
import { Tip } from "@/components/ui/chart-tooltip";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { BrandMark } from "@/components/shell/BrandMark";
import { localePath } from "@/lib/seo-url";

// seoUrlForLang (the "language change must navigate on server-rendered SEO routes"
// contract) lives in @/lib/seo-url so it is unit-tested independently of this component.

function LanguagePicker() {
  const { code, locale, setCode, t } = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Roving highlight (operable listbox): arrows move it, Enter/Space commits,
  // Home/End jump. The listbox owns focus and points at the active option via
  // aria-activedescendant — mirroring CountryPicker. Opens centred on the
  // current locale.
  const [active, setActive] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const listId = "language-picker-list";
  const optionId = (i: number) => `language-picker-opt-${i}`;

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };
  const commit = (c: string) => {
    setCode(c); // update the app-shell islands + persist the choice (localStorage + cookie)
    // The language is now part of the URL for EVERY view, so switching reloads onto the
    // equivalent /<lang>/… route (full reload, as requested) — this re-localizes the whole
    // page incl. any server-rendered SEO body. localeUrlForLang keeps SEO families on their
    // scheme (EN un-prefixed) and prefixes the in-app views (incl. /en).
    const here = (typeof window !== "undefined" ? window.location.pathname : pathname) ?? "/";
    const search = typeof window !== "undefined" ? window.location.search : "";
    const target = localeUrlForLang(here, c);
    if (typeof window !== "undefined" && target !== here) {
      window.location.assign(target + search);
      return; // navigating away — no need to close the menu
    }
    close();
  };

  // On open: reset the highlight to the current locale and move focus into the
  // listbox so the arrow-key contract works immediately.
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      const i = LOCALES.findIndex((l) => l.code === code);
      setActive(i >= 0 ? i : 0);
      listRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(id);
  }, [open, code]);

  // Keep the highlighted option scrolled into view.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`#${CSS.escape(optionId(active))}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const onTriggerKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen(true);
    }
  };
  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(LOCALES.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(LOCALES.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const l = LOCALES[active];
      if (l) commit(l.code);
    }
  };

  return (
    <div className="relative">
      <Tip label={t("lbl.language")}>
      <button
        ref={triggerRef}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onTriggerKey}
        className="glass flex h-[38px] items-center gap-1.5 rounded-2xl px-3 text-sm font-semibold text-ink-soft transition hover:text-ink pointer-coarse:h-11"
        aria-label={t("lbl.language")}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
      >
        <Flag code={locale.country} className="text-base" />
        <span className="hidden uppercase sm:inline">{code}</span>
        <ChevronDown className="size-3.5 text-ink-dim" aria-hidden="true" />
      </button>
      </Tip>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-label={t("lbl.language")}
            aria-activedescendant={LOCALES[active] ? optionId(active) : undefined}
            onKeyDown={onListKey}
            // Below md the language trigger sits several controls in from the right edge,
            // so a button-anchored `absolute end-0` panel of width up-to-34rem grows LEFT
            // past the viewport and gets clipped by body{overflow-x:hidden} (both LTR and,
            // mirrored, RTL) — half the languages become unreachable on phones. So on
            // small/medium viewports the panel is VIEWPORT-pinned (fixed, inset-inline-end)
            // where it always fits; from md up (≥768px, where the button-anchored panel
            // provably clears the left edge) it restores the original trigger-anchored
            // dropdown unchanged. top-[60px] on the fixed phase matches the desktop
            // top-[46px]-from-trigger vertical position (14px header pad + 46px).
            className="fixed end-3 top-[60px] z-50 grid max-h-[min(72vh,30rem)] w-[min(94vw,34rem)] grid-cols-2 gap-0.5 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-menu p-1.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] backdrop-blur-2xl outline-none sm:grid-cols-3 md:absolute md:end-0 md:top-[46px]"
          >
            <li className="eyebrow sticky top-0 z-10 col-span-2 -mx-1.5 -mt-1.5 bg-menu px-4.5 pb-2 pt-3 text-[11px] font-semibold text-ink-dim backdrop-blur-2xl sm:col-span-3" aria-hidden="true">
              {t("lbl.language")}
            </li>
            {LOCALES.map((l, i) => (
              <li
                key={l.code}
                id={optionId(i)}
                role="option"
                aria-selected={l.code === code}
                onClick={() => commit(l.code)}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-start text-sm transition ${
                  i === active ? "bg-veil-strong text-ink" : "hover:bg-veil"
                }`}
              >
                <Flag code={l.country} className="text-base" />
                <span className="min-w-0 flex-1 truncate text-ink">{l.name}</span>
                {!REVIEWED_LOCALES.has(l.code) && (
                  <span className="shrink-0 rounded bg-veil-strong px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-ink-dim">
                    beta
                  </span>
                )}
                {l.code === code && <Check className="size-4 shrink-0 text-brand" aria-hidden="true" />}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

// Top-right "info" menu — makes the About + legal pages (imprint / privacy /
// contact) reachable from the header, not only the footer. Labels: About uses the
// gated UI string; the legal labels come from legalT (English fallback). Closes on
// outside-click or Escape; links are real <Link>s so they're focusable + crawlable.
function InfoMenu() {
  const { code, t } = useLocale();
  const [open, setOpen] = useState(false);
  const menuLabel = legalT(code, "foot.legal");
  const items: Array<{ href: string; label: string }> = [
    { href: "/about", label: t("foot.about") },
    { href: "/imprint", label: legalT(code, "foot.imprint") },
    { href: "/privacy", label: legalT(code, "foot.privacy") },
    { href: "/contact", label: legalT(code, "foot.contact") },
  ];
  return (
    <div className="relative">
      <Tip label={menuLabel}>
        <button
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(true); } }}
          className="glass grid h-[38px] place-items-center rounded-2xl px-3 text-ink-soft transition hover:text-ink active:scale-95 pointer-coarse:h-11 pointer-coarse:min-w-11"
          aria-label={menuLabel}
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <Info className="size-4" aria-hidden="true" />
        </button>
      </Tip>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            role="menu"
            aria-label={menuLabel}
            onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); setOpen(false); } }}
            className="absolute end-0 top-[46px] z-50 w-52 rounded-2xl border border-border bg-menu p-1.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
          >
            <p className="eyebrow -mx-1.5 -mt-1.5 px-4.5 pb-2 pt-3 text-[11px] font-semibold text-ink-dim" aria-hidden="true">{menuLabel}</p>
            {items.map((it) => (
              <Link
                key={it.href}
                // Keep the visitor in their language: prefix the legal routes with the active
                // locale (/de/contact, …) instead of dropping them onto the English canonical.
                href={localePath(it.href, code)}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm text-ink-soft transition hover:bg-veil hover:text-ink"
              >
                {it.label}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function TopBar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { place, units, toggleUnits, resolved } = useLocation();
  // Below lg the header stacks three rows (brand + controls, place, full-width search) and is
  // sticky, so it held 180px — 22% of a 812px phone, and 28% of a 360x640 one — for the whole
  // session, on top of the 76px bottom bar. Once the visitor has scrolled into the page the
  // place row is the redundant one (the page itself names the place), so it collapses away and
  // comes back at the top. Search and the controls stay put; nothing becomes unreachable.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // Hysteresis: collapse at 96px, restore at 32px, so a header that is itself changing
        // height cannot oscillate around a single threshold.
        setScrolled((was) => (was ? window.scrollY > 32 : window.scrollY > 96));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  const { forecast } = useForecastData();
  const { t, code } = useLocale();
  const info = forecast ? weatherInfo(forecast.current.weatherCode) : null;
  // The place this SEO page is about (set by SetPagePlace); overrides the saved
  // place in the header so deep-link arrivals show the city they landed on.
  const pageCity = useSyncExternalStore(pagePlaceStore.subscribe, pagePlaceStore.get, () => null);
  const isApple = useSyncExternalStore(APPLE_PLATFORM.subscribe, APPLE_PLATFORM.get, APPLE_PLATFORM.server);
  // The TOP BAR stays compact: a German place shows its short form ("Marburg"), while the
  // hero keeps the full "Marburg an der Lahn". shortCityName is a no-op for other countries.
  const barCanonical = canonicalCityName(place.name, { admin1: place.admin1, countryCode: place.countryCode, lon: place.longitude });
  const barCityName = place.countryCode === "DE" ? shortCityName(barCanonical) : barCanonical;

  // The place label (flag + city + region/country context + condition). Rendered in the
  // desktop top row (lg+) AND — below lg, where the branded sidebar is hidden — on its own
  // full-width row so the city name never gets truncated to "Fra…" by the controls.
  const renderPlace = () => (
    <>
      {/* On a city SEO page (deep link / Google) show ITS city + country flag;
          otherwise the visitor's saved place with a map-pin. */}
      {pageCity ? (
        <Flag code={pageCity.countryCode} className="shrink-0 text-base" />
      ) : !resolved ? (
        <span className="size-4 shrink-0 animate-pulse rounded-full bg-veil-strong" aria-hidden="true" />
      ) : place.countryCode ? (
        <Flag code={place.countryCode} className="shrink-0 text-base" />
      ) : (
        <MapPin className="size-4 shrink-0 text-brand" />
      )}
      {pageCity ? (
        <span className="truncate font-semibold text-ink">{localizedCity(pageCity.name, code)}</span>
      ) : !resolved ? (
        // Neutral placeholder while the place resolves — never the SF default.
        <span className="h-3.5 w-28 animate-pulse rounded bg-veil-strong" aria-hidden="true" />
      ) : (
        <span className="truncate font-semibold text-ink">{localizedCity(barCityName, code)}</span>
      )}
      {(pageCity || resolved) && (
        <span className="truncate text-ink-dim">
          {pageCity
            ? [placeContext(pageCity), regionIfNotCity(pageCity.admin1, localizedCity(pageCity.name, code), code), localizedCountry(pageCity.countryCode, code, "")].filter(Boolean).join(", ")
            : [placeContext(place), regionIfNotCity(place.admin1, localizedCity(barCityName, code), code), localizedCountry(place.countryCode, code, place.country)].filter(Boolean).join(", ")}
        </span>
      )}
      {info && !pageCity && resolved && (
        <span className="ms-1 hidden shrink-0 rounded-full bg-veil px-2.5 py-0.5 text-xs text-ink-soft md:inline">
          {conditionLabel(info.kind, code)}
        </span>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-30 flex flex-col gap-2 px-4 py-3.5 sm:px-6 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-gradient-to-b before:from-bg/95 before:via-bg/80 before:to-transparent before:backdrop-blur-md">
      {/* flex-wrap: on the narrowest phones the brand + control cluster can't share one line, so
          the cluster wraps to its own full-width row (justify-end below) instead of the trailing
          Info/legal menu being clipped off the right edge by body{overflow-x:hidden}. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      {/* Below lg the sidebar (which carries the wordmark) is hidden, so show the app
          icon + name here. On lg+ the sidebar owns the brand and this is hidden. */}
      <Link href={localePath("/", code)} aria-label="Weathervio" className="flex shrink-0 items-center gap-2 lg:hidden">
        <BrandMark id="topbar-logo" className="size-8 rounded-xl shadow-md shadow-brand/25" />
        {/* The wordmark stays next to the icon at EVERY width (per request). It no longer forces
            the trailing Info/legal menu off-screen: the control row is flex-wrap (below), so when
            the brand + controls don't fit one line the controls wrap to their own right-aligned
            row instead of being clipped. */}
        <span className="text-base font-bold tracking-tight text-ink">Weathervio</span>
      </Link>
      {/* Desktop place label — lives in the top row; on mobile it moves to its own row below. */}
      <div className="hidden min-w-0 items-center gap-2 text-sm lg:flex">
        {renderPlace()}
      </div>

      <div className="ms-auto flex flex-wrap items-center justify-end gap-2">
        {/* Inline search — only on wide (lg+) viewports. Below lg it drops to the
            full-width row beneath the bar (see end of header) so it never squeezes
            the place name out of the top bar. */}
        <button
          onClick={onOpenSearch}
          aria-label={t("act.search")}
          className="glass group hidden h-[38px] items-center gap-2 rounded-2xl px-3.5 text-sm text-ink-soft transition hover:text-ink active:scale-[0.98] lg:flex lg:w-80"
        >
          <Search className="size-4 shrink-0 text-ink-dim transition group-hover:text-brand" aria-hidden="true" />
          <span className="flex-1 truncate text-start text-ink-dim group-hover:text-ink-soft">{t("search.placeholder")}</span>
          {/* The ⌘K / Ctrl-K shortcut exists (AppShell binds it) but nothing said so, which made
              it findable only by accident. Decorative: aria-hidden, because the button already
              has its own label and a screen-reader user reaches search by other means. */}
          <kbd className="hidden shrink-0 rounded-md border border-border px-1.5 py-0.5 font-sans text-[10px] font-medium leading-none text-ink-dim xl:block" aria-hidden="true">
            {isApple ? "⌘" : "Ctrl"} K
          </kbd>
        </button>

        <LocateButton />

        <LanguagePicker />

        <button
          onClick={toggleUnits}
          className="group relative glass grid h-[38px] place-items-center rounded-2xl px-3 text-sm font-semibold text-ink-soft transition hover:text-ink active:scale-95 pointer-coarse:h-11 pointer-coarse:min-w-11"
          aria-label={units === "metric" ? t("aria.toFahrenheit") : t("aria.toCelsius")}
          aria-pressed={units === "imperial"}
        >
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className={units === "metric" ? "text-brand" : ""}>°C</span>
            <span className="text-ink-dim">/</span>
            <span className={units === "imperial" ? "text-brand" : ""}>°F</span>
          </span>
          {/* Explains both units on hover / keyboard focus. Anchored to the right so it
              can't spill off the viewport edge; pure CSS, no runtime cost.
              Hidden outright on coarse pointers: on Android a tap both applies
              :hover until the next tap elsewhere and satisfies :focus-within, which
              left this 167x72 box pinned over the page after every unit switch.
              The button's aria-label carries the same meaning and the tip is
              aria-hidden, so dropping it on touch loses nothing. Note that
              `[@media(hover:hover)]:group-hover:` does NOT work here — Tailwind
              emits no rule for that combination, silently killing the tooltip
              everywhere; `pointer-coarse` is a built-in v4 variant and does. */}
          {(() => {
            const tip = UNIT_TIP[code] ?? UNIT_TIP.en;
            return (
              <span
                role="tooltip"
                aria-hidden="true"
                className={cn(
                  TOOLTIP_BOX,
                  "end-0 top-full mt-2 flex w-max max-w-[75vw] flex-col gap-1 text-start text-xs leading-snug opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:hidden",
                )}
              >
                <span className="text-ink"><span className="font-semibold text-brand">°C</span> — {tip.c}</span>
                <span className="text-ink"><span className="font-semibold text-brand">°F</span> — {tip.f}</span>
                <span className="mt-0.5 text-[11px] text-ink-dim">{tip.hint}</span>
              </span>
            );
          })()}
        </button>

        <ThemeToggle />

        {/* The Info menu carries the legal pages (imprint / privacy / contact / about) — those
            must be reachable at EVERY width. It used to be hidden below 360px to give the city
            name room, but below lg the city name is on its own full-width row (see below), so it
            never competed with this control row. With the wordmark now md-gated, all five controls
            fit down to the narrowest phones, so the legal menu is always shown. */}
        <InfoMenu />
      </div>
      </div>

      {/* Place label on its own full-width row below lg — the city name gets the whole
          width (the brand + controls sit on the row above), so it is never truncated. */}
      <div
        className={cn(
          "grid min-w-0 text-sm transition-[grid-template-rows,opacity] duration-200 lg:hidden",
          scrolled ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100",
        )}
        aria-hidden={scrolled}
      >
        <div className="flex min-w-0 items-center gap-2 overflow-hidden">{renderPlace()}</div>
      </div>

      {/* Full-width search on small/medium viewports (below lg) — a comfortable tap
          target on its own row instead of crowding the header and truncating the city. */}
      <button
        onClick={onOpenSearch}
        aria-label={t("act.search")}
        className="glass group flex h-[38px] w-full items-center gap-2 rounded-2xl px-3.5 text-sm text-ink-soft transition hover:text-ink active:scale-[0.99] lg:hidden pointer-coarse:h-11"
      >
        <Search className="size-4 shrink-0 text-ink-dim transition group-hover:text-brand" aria-hidden="true" />
        <span className="flex-1 truncate text-start text-ink-dim group-hover:text-ink-soft">{t("search.placeholder")}</span>
      </button>
    </header>
  );
}
