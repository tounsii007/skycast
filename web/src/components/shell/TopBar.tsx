"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronDown, MapPin, Search } from "lucide-react";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { useLocation } from "@/lib/location-context";
import { pagePlaceStore } from "@/lib/page-place";
import { useForecastData } from "@/lib/forecast-context";
import { useLocale, LOCALES, REVIEWED_LOCALES } from "@/lib/i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { Flag } from "@/components/ui/Flag";
import { Tip } from "@/components/ui/chart-tooltip";

// The SEO page families that exist as BOTH an EN un-prefixed route (/weather/…) and a
// localized /<lang>/weather/… route (kept in sync with LocaleRedirect.LOCALIZABLE). On
// those routes the page BODY is server-rendered from the URL's lang segment, so switching
// language must NAVIGATE — flipping the client locale alone can't re-localize the server
// output (facts labels, level badges, condition text, best-weather, FAQ).
const SEO_FAMILIES = ["/weather/", "/country/", "/best-weather/", "/air-quality/", "/pollen/"];

/**
 * If `pathname` is a localizable SEO route, return the equivalent URL for `lang`
 * (EN ⇒ un-prefixed, an SEO lang ⇒ /<lang>-prefixed). Returns null when the route is
 * not an SEO family (the app shell) — the caller then just flips the client locale.
 */
function seoUrlForLang(pathname: string, lang: string): string | null {
  const seg = pathname.split("/")[1] ?? "";
  // Strip any existing lang prefix to get the canonical EN path (e.g. /de/weather/… → /weather/…).
  const bare = isSeoLang(seg) ? pathname.slice(seg.length + 1) || "/" : pathname;
  if (!SEO_FAMILIES.some((r) => bare.startsWith(r))) return null; // not an SEO page → no nav
  // EN has no prefix; an SEO lang gets /<lang> in front; a non-SEO app locale (no localized
  // route exists, e.g. ru) falls back to the EN route so the server still renders something.
  return isSeoLang(lang) ? `/${lang}${bare}` : bare;
}

function LanguagePicker() {
  const { code, locale, setCode, t } = useLocale();
  const pathname = usePathname();
  const router = useRouter();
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
    setCode(c); // always update the app-shell islands + the saved preference
    // On a localized SEO page the server-rendered body is keyed off the URL's lang
    // segment, so re-localizing it requires navigating to the equivalent /<lang>/… URL.
    const target = seoUrlForLang(pathname ?? "", c);
    if (target && target !== pathname) router.push(target);
    close();
  };

  // On open: reset the highlight to the current locale and move focus into the
  // listbox so the arrow-key contract works immediately.
  useEffect(() => {
    if (!open) return;
    const i = LOCALES.findIndex((l) => l.code === code);
    setActive(i >= 0 ? i : 0);
    const id = window.setTimeout(() => listRef.current?.focus(), 0);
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
        className="glass flex h-[38px] items-center gap-1.5 rounded-2xl px-3 text-sm font-semibold text-ink-soft transition hover:text-ink"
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
            className="absolute end-0 top-[46px] z-50 max-h-[min(60vh,26rem)] w-60 overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#0e1626]/97 p-1.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] backdrop-blur-2xl outline-none"
          >
            <li className="eyebrow sticky top-0 z-10 -mx-1.5 -mt-1.5 bg-[#0e1626]/97 px-4.5 pb-2 pt-3 text-[11px] font-semibold text-ink-dim backdrop-blur-2xl" aria-hidden="true">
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
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-start text-sm transition ${
                  i === active ? "bg-white/10 text-ink" : "hover:bg-white/5"
                }`}
              >
                <Flag code={l.country} className="text-base" />
                <span className="min-w-0 flex-1 truncate text-ink">{l.name}</span>
                {!REVIEWED_LOCALES.has(l.code) && (
                  <span className="shrink-0 rounded bg-white/8 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-ink-dim">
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

export function TopBar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { place, units, toggleUnits, resolved } = useLocation();
  const { forecast } = useForecastData();
  const { t, code } = useLocale();
  const info = forecast ? weatherInfo(forecast.current.weatherCode) : null;
  // The place this SEO page is about (set by SetPagePlace); overrides the saved
  // place in the header so deep-link arrivals show the city they landed on.
  const pageCity = useSyncExternalStore(pagePlaceStore.subscribe, pagePlaceStore.get, () => null);
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 px-4 py-3.5 sm:px-6 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-gradient-to-b before:from-bg/95 before:via-bg/80 before:to-transparent before:backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-2 text-sm">
        {/* On a city SEO page (deep link / Google) show ITS city + country flag;
            otherwise the visitor's saved place with a map-pin. */}
        {pageCity ? (
          <Flag code={pageCity.countryCode} className="shrink-0 text-base" />
        ) : !resolved ? (
          <span className="size-4 shrink-0 animate-pulse rounded-full bg-white/10" aria-hidden="true" />
        ) : place.countryCode ? (
          <Flag code={place.countryCode} className="shrink-0 text-base" />
        ) : (
          <MapPin className="size-4 shrink-0 text-brand" />
        )}
        {pageCity ? (
          <span className="truncate font-semibold text-ink">{pageCity.name}</span>
        ) : !resolved ? (
          // Neutral placeholder while the place resolves — never the SF default.
          <span className="h-3.5 w-28 animate-pulse rounded bg-white/10" aria-hidden="true" />
        ) : (
          <span className="truncate font-semibold text-ink">{localizedCity(place.name, code)}</span>
        )}
        {(pageCity || resolved) && (
          <span className="hidden truncate text-ink-dim sm:inline">
            {pageCity
              ? [pageCity.admin1, localizedCountry(pageCity.countryCode, code, "")].filter(Boolean).join(", ")
              : [place.admin1, localizedCountry(place.countryCode, code, place.country)].filter(Boolean).join(", ")}
          </span>
        )}
        {info && !pageCity && resolved && (
          <span className="ms-1 hidden rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-ink-soft md:inline">
            {conditionLabel(info.kind, code)}
          </span>
        )}
      </div>

      <div className="ms-auto flex shrink-0 items-center gap-2">
        {/* Responsive search: a compact icon button on mobile that grows into a
            full search field (placeholder + ⌘K hint) as the viewport widens. */}
        <button
          onClick={onOpenSearch}
          aria-label={t("act.search")}
          className="glass group flex h-[38px] items-center gap-2 rounded-2xl px-3 text-sm text-ink-soft transition hover:text-ink active:scale-[0.98] sm:w-52 sm:px-3.5 md:w-72 lg:w-80"
        >
          <Search className="size-4 shrink-0 text-ink-dim transition group-hover:text-brand" aria-hidden="true" />
          <span className="hidden flex-1 truncate text-start text-ink-dim group-hover:text-ink-soft sm:inline">{t("search.placeholder")}</span>
        </button>

        <LanguagePicker />

        <button
          onClick={toggleUnits}
          className="glass grid h-[38px] place-items-center rounded-2xl px-3 text-sm font-semibold text-ink-soft transition hover:text-ink active:scale-95"
          aria-label={units === "metric" ? t("aria.toFahrenheit") : t("aria.toCelsius")}
          aria-pressed={units === "imperial"}
        >
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className={units === "metric" ? "text-brand" : ""}>°C</span>
            <span className="text-ink-dim">/</span>
            <span className={units === "imperial" ? "text-brand" : ""}>°F</span>
          </span>
        </button>
      </div>
    </header>
  );
}
