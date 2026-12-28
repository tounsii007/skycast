"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { MapPin, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { useLocation } from "@/lib/location-context";
import { pagePlaceStore } from "@/lib/page-place";
import { useForecastData } from "@/lib/forecast-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry, regionIfNotCity, canonicalCityName, shortCityName, placeContext } from "@/lib/place-i18n";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";

// Which modifier the ⌘K/Ctrl-K hint should name. Read through useSyncExternalStore rather than
// an effect: React uses the SERVER snapshot while hydrating and swaps to the client one right
// after, so there is no hydration mismatch and no setState-in-effect. The server can't know the
// platform, so it renders the Ctrl form and only an Apple device re-renders to ⌘.
const APPLE_PLATFORM = {
  subscribe: () => () => {},
  get: () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent),
  server: () => false,
};

import { Flag } from "@/components/ui/Flag";
import { BrandMark } from "@/components/shell/BrandMark";
import { localePath } from "@/lib/seo-url";
import { TopBarMenu } from "./TopBarMenu";

export function TopBar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { place, resolved } = useLocation();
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
  const info = forecast && !forecast.example ? weatherInfo(forecast.current.weatherCode) : null;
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
  // Voller Ortsname + Kontext als title: beide Spans sind `truncate`, und ohne title war
  // ein abgeschnittener Name ("Friedrichshafen…") nirgends vollstaendig zu sehen. Fuer
  // Screenreader steht der volle Text ohnehin im DOM (truncate ist rein visuell), ein
  // aria-label auf einem generischen Span waere dagegen verbotenes ARIA.
  const placeName = pageCity
    ? pageCity.isCountry
      ? localizedCountry(pageCity.countryCode, code, pageCity.name)
      : localizedCity(pageCity.name, code, pageCity.countryCode)
    : localizedCity(barCityName, code);
  const placeContextText = pageCity
    ? [placeContext(pageCity), regionIfNotCity(pageCity.admin1, localizedCity(pageCity.name, code, pageCity.countryCode), code), localizedCountry(pageCity.countryCode, code, "")].filter(Boolean).join(", ")
    : [placeContext(place), regionIfNotCity(place.admin1, localizedCity(barCityName, code), code), localizedCountry(place.countryCode, code, place.country)].filter(Boolean).join(", ");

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
        <span className="truncate font-semibold text-ink" title={placeName}>
          {placeName}
        </span>
      ) : !resolved ? (
        // Neutral placeholder while the place resolves — never the SF default.
        <span className="h-3.5 w-28 animate-pulse rounded bg-veil-strong" aria-hidden="true" />
      ) : (
        <span className="truncate font-semibold text-ink" title={placeName}>{placeName}</span>
      )}
      {(pageCity ? !pageCity.isCountry : resolved) && placeContextText && (
        <span className="truncate text-ink-dim" title={placeContextText}>
          {placeContextText}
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
    <header className="sticky top-0 z-30 flex flex-col gap-2 px-4 py-3.5 has-[[role=menu]]:z-50 sm:px-6 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-gradient-to-b before:from-bg/95 before:via-bg/80 before:to-transparent before:backdrop-blur-md">
      {/* EINE Zeile, kein Umbruch mehr.
          Vorher stand hier `flex-wrap`, weil Marke und fuenf einzelne Bedienelemente auf einem
          375-px-Geraet nicht nebeneinander passten (Marke 126 px + Bedienleiste 302 px auf
          343 px verfuegbarer Breite, gemessen 31.08.2026) — die Bedienelemente rutschten also
          in eine zweite Zeile und die klebende Kopfleiste war 192 px hoch, ein knappes Viertel
          des Displays, die ganze Sitzung lang. Seit alle Bedienelemente in EINEM Menue liegen
          (TopBarMenu) ist die Zeile schmal genug fuer jedes Geraet, und `flex-wrap` waere nur
          noch eine stille Falle fuer den naechsten Knopf, den jemand hier ablegt. */}
      <div className="flex min-w-0 items-center gap-x-3">
      {/* Symbol UND Name der App, immer und bei jeder Breite. Unter lg fuehrt die Seitenleiste
          die Marke nicht (sie ist ausgeblendet), also traegt sie die Kopfleiste. */}
      <Link href={localePath("/", code)} aria-label="Weathervio" className="flex min-w-0 items-center gap-2 lg:hidden">
        <BrandMark id="topbar-logo" className="size-8 rounded-xl shadow-md shadow-brand/25" />
        <span className="min-w-0 truncate text-base font-bold tracking-tight text-ink" title="Weathervio">Weathervio</span>
      </Link>
      {/* Desktop place label — lives in the top row; on mobile it moves to its own row below. */}
      <div className="hidden min-w-0 items-center gap-2 text-sm lg:flex">
        {renderPlace()}
      </div>

      <div className="ms-auto flex shrink-0 items-center gap-2">
        <button
          onClick={onOpenSearch}
          data-open-search=""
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

        {/* EIN Menuepunkt statt fuenf Knoepfen: Standort, Sprache, Einheiten,
            Erscheinungsbild und die rechtlichen Seiten liegen jetzt darin (TopBarMenu).
            Das ist der Grund, warum die Zeile oben nicht mehr umbricht. */}
        <TopBarMenu />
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
        data-open-search=""
        aria-label={t("act.search")}
        className="glass group flex h-[38px] w-full items-center gap-2 rounded-2xl px-3.5 text-sm text-ink-soft transition hover:text-ink active:scale-[0.99] lg:hidden pointer-coarse:h-11"
      >
        <Search className="size-4 shrink-0 text-ink-dim transition group-hover:text-brand" aria-hidden="true" />
        <span className="min-w-0 flex-1 text-start text-ink-dim group-hover:text-ink-soft">
          <span className="min-[375px]:hidden">{t("act.search")}</span>
          <span className="hidden truncate min-[375px]:block">{t("search.placeholder")}</span>
        </span>
      </button>
    </header>
  );
}
