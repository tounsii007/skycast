"use client";

import { useState, useSyncExternalStore } from "react";
import { pagePlaceStore } from "@/lib/page-place";
import { m as motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useDestinationBriefs } from "@/lib/hooks";
import { useForecastData } from "@/lib/forecast-context";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { fmtTemp } from "@/lib/units";
import { cn } from "@/lib/cn";
import { Flag } from "@/components/ui/Flag";
import { FavoriteStar } from "@/components/ui/FavoriteStar";
import type { GeoPlace } from "@/lib/types";
import type { Destination } from "@/lib/travel-data";
import { ChevronDown, LayoutGrid } from "lucide-react";
import { FEATURED_PRO, PRIMARY_NAV, isActive, proGroupsFor, withoutFeatured, type NavItem, type NavTone } from "./nav-items";
import { NavIcon } from "./NavIcon";
import { BrandMark } from "./BrandMark";
import { NavPending } from "./NavPending";
import { useIntentPrefetch } from "@/lib/use-intent-prefetch";
import { localePath, localizedNavHref } from "@/lib/seo-url";
import { localViewPath } from "@/lib/local-view-path";
import { isPollenCoverage } from "@/lib/pollen-region";
import { APP_VERSION_LABEL } from "@/lib/version";

const DESKTOP_QUERY = "(min-width: 64rem)";
function subscribeToDesktopViewport(listener: () => void) {
  const media = window.matchMedia?.(DESKTOP_QUERY);
  if (!media) return () => {};
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
function isDesktopViewport() {
  return window.matchMedia?.(DESKTOP_QUERY).matches ?? false;
}

export function Sidebar() {
  const pathname = usePathname();
  const { place, recents, favorites, setPlace, toggleFavorite, isFavorite, units } = useLocation();
  const { t, code, tag } = useLocale();
  const viewedPlace = useSyncExternalStore(pagePlaceStore.subscribe, pagePlaceStore.get, () => null);
  const desktop = useSyncExternalStore(subscribeToDesktopViewport, isDesktopViewport, () => false);
  const navPlace = viewedPlace?.navigationPlace ?? place;
  const prefetchIntent = useIntentPrefetch();
  // The sidebar's "Mehr" disclosure (the less-used Profi views). Starts closed on every page load.
  const [moreOpen, setMoreOpen] = useState(false);

  // Live current temperature beside each Favoriten / Verlauf row. The starred and
  // recent places are fetched in ONE batched /api/briefs round-trip (cached and
  // reused across pages, keyed by coordinate), so the sidebar costs a single
  // upstream call no matter how many places are pinned. Empty list → no request
  // (getBriefsForCoords short-circuits).
  const coordKey = (lat: number, lon: number) => `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const tempDests: Destination[] = [];
  const seenTemp = new Set<string>();
  for (const c of desktop ? [...favorites, ...recents] : []) {
    const k = coordKey(c.latitude, c.longitude);
    if (seenTemp.has(k)) continue;
    seenTemp.add(k);
    tempDests.push({ name: c.name, country: c.country, countryCode: c.countryCode, lat: c.latitude, lon: c.longitude });
  }
  const { data: briefData } = useDestinationBriefs(tempDests);
  const tempByKey = new Map<string, number>();
  for (const d of briefData) tempByKey.set(coordKey(d.dest.lat, d.dest.lon), d.brief.temperature);

  // Keep the ACTIVE place's row in lock-step with the hero. The rows read a
  // separately-cached /api/briefs batch while the hero reads /api/forecast, so on
  // a refresh the two fetches can land a degree apart (e.g. hero 28°, row 29°).
  // Override the active place's row with the SAME forecast object CurrentHero
  // shows, so the selected city never disagrees with the big number above it.
  const { forecast: heroForecast } = useForecastData();
  if (heroForecast && !heroForecast.example) {
    tempByKey.set(coordKey(place.latitude, place.longitude), heroForecast.current.temperature);
  }

  // A single clickable place row: flag + localized name/country + live temp, plus
  // a star on the right that toggles favorite WITHOUT navigating (stopPropagation).
  // Shared by both the Favoriten and the Verlauf (history) lists.
  // A render HELPER (not an inner component): called directly so it doesn't
  // create a fresh component type each parent render — which would unmount/remount
  // every row (DOM churn, lost animation/layout state). The returned element keeps
  // its own `key` for list reconciliation.
  const renderPlaceRow = (c: GeoPlace, keyHint: string) => {
    const fav = isFavorite(c.id);
    const temp = tempByKey.get(coordKey(c.latitude, c.longitude));
    return (
      <div
        key={keyHint}
        className={cn(
          "group flex items-center gap-2 rounded-2xl pe-1.5 transition hover:bg-veil",
          c.id === place.id && "bg-veil",
        )}
      >
        <button
          onClick={() => setPlace(c)}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-3 py-2 text-start"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-veil text-base">
            <Flag code={c.countryCode} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-ink">{localizedCity(c.name, code, c.countryCode)}</span>
            <span className="block truncate text-xs text-ink-dim on-glass">{localizedCountry(c.countryCode, code, c.country)}</span>
          </span>
          {temp != null && (
            <span className="tnum shrink-0 text-sm font-semibold text-ink-soft">
              {fmtTemp(temp, units, true, tag)}
            </span>
          )}
        </button>
        <FavoriteStar
          active={fav}
          label={fav ? t("act.removeFavorite") : t("act.addFavorite")}
          onToggle={(e) => {
            // Don't let the star click bubble to the row → no navigation.
            e.stopPropagation();
            toggleFavorite(c);
          }}
        />
      </div>
    );
  };

  return (
    <aside
      // §22: "etwas kompakter, subtiler, weniger visuelles Gewicht, Hero muss Hauptfokus
      // sein." 224 statt 248 Pixel und p-4 statt p-5 geben dem Inhalt 32 Pixel zurueck — auf
      // einem 1440er Schirm ist das genau die Breite, um die der Hero waechst. Die Leiste
      // verliert dabei nichts: die laengste Beschriftung brauchte schon vorher einen Umbruch,
      // und die Zeilen selbst sind unveraendert hoch.
      className="hidden w-[224px] shrink-0 flex-col gap-5 p-4 lg:flex"
    >
      <Link href={localePath("/", code)} className="flex items-center gap-2.5 px-2 pt-1">
        <BrandMark id="sidebar-logo" className="size-9 rounded-2xl shadow-lg shadow-brand/30" />
        <span className="text-lg font-semibold tracking-tight text-ink">
          Weather<span className="text-brand">vio</span>
        </span>
      </Link>

      {/* Logo and version stay pinned; everything between them (the nav + the favourites/
          history lists) scrolls as ONE region, so a long nav never clips the lower rows or
          the version footer on a short viewport. */}
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto no-scrollbar">

      {(() => {
        // One sidebar row, shared by the everyday + Profi groups. The active-rail
        // layoutId is shared so it springs between any two routes.
        const renderNavRow = (item: NavItem, i: number, tone: NavTone) => {
          const { href, key, icon } = item;
          const active = isActive(pathname, href);
          const navHref = localizedNavHref(localViewPath(href, navPlace), code);
          return (
            <Link
              key={href}
              href={navHref}
              // Don't auto-prefetch the vertical routes: the rail is always in the
              // viewport, so the default prefetch pulled EVERY vertical's route tree
              // on page load — e.g. /travel-weather's ~2.9 MB (all-locale i18n +
              // travel-data) landed as "unused JS" on the homepage. Each route now
              // loads on click (fast: static + ISR + edge-cached) instead.
              prefetch={false}
              // …aber bei ABSICHT sehr wohl: Zeiger darüber / Finger aufgesetzt / Fokus holt
              // GENAU diese eine Route vor. Zwischen „Maus über dem Eintrag" und Klick liegen
              // typisch 200–400 ms — genau die Zeit, in der der Bildschirm sonst leer blieb.
              onMouseEnter={() => prefetchIntent(navHref)}
              onTouchStart={() => prefetchIntent(navHref)}
              onFocus={() => prefetchIntent(navHref)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group animate-rise relative flex items-center gap-3 rounded-2xl px-2.5 py-1.5 text-sm font-medium transition",
                // Die aktive Zeile trug eine volle GLASKARTE — Verlauf, Rand, Innenkante und
                // ein 50-px-Schatten, also dasselbe Material wie der Hero daneben. Auf einer
                // Navigationsleiste ist das zu viel Gewicht fuer die Aussage "du bist hier",
                // und §22 will genau dieses Gewicht weg. Ein Schleier plus die Akzentschiene
                // links sagen dasselbe leiser; `aria-current` sagt es ohnehin unabhaengig von
                // der Farbe.
                active ? "bg-veil-strong text-ink" : "text-ink-soft hover:bg-veil hover:text-ink",
              )}
              style={{ animationDelay: `${i * 0.03}s` }}
            >
              {active && (
                <motion.span
                  layoutId="nav-rail"
                  className="absolute start-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full"
                  style={{ background: "var(--accent-now)" }}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                />
              )}
              {/* The shared menu tile (NavIcon): tinted in the section's hue, filled when active. */}
              <NavIcon icon={icon} tone={tone} active={active} size="sm" />
              {t(key)}
              {/* Wartezustand DIESER Zeile. Muss ein Nachfahre des <Link> sein — siehe
                  NavPending; die Zeile hat `relative`, der Ring legt sich darüber. */}
              <NavPending />
            </Link>
          );
        };
        // Only the important views are listed outright (v1.25.96): the five everyday ones and the
        // four featured tools. The other Profi views sit, still grouped under their headings,
        // behind a "Mehr" disclosure — a wide screen used to show 24 rows at once.
        const groups = withoutFeatured(proGroupsFor(isPollenCoverage(place?.latitude, place?.longitude)));
        const hiddenActive = groups.some((g) => g.items.some((it) => isActive(pathname, it.href)));
        // The route you are on is never hidden: on one of the tucked-away views the list opens.
        const open = moreOpen || hiddenActive;
        const base = PRIMARY_NAV.length + FEATURED_PRO.length;
        const offsets = groups.map((_, gi) => groups.slice(0, gi).reduce((s, g) => s + g.items.length, 0));
        return (
          <nav aria-label={t("aria.navPrimary")} className="flex flex-col gap-0.5">
            {PRIMARY_NAV.map((item, i) => renderNavRow(item, i, "brand"))}
            <div className="mx-3 my-2 h-px bg-border/60" aria-hidden="true" />
            {FEATURED_PRO.map(({ item, tone }, i) => renderNavRow(item, PRIMARY_NAV.length + i, tone))}

            <button
              type="button"
              onClick={() => setMoreOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="sb-more"
              disabled={hiddenActive}
              className="group mt-0.5 flex items-center gap-3 rounded-2xl px-2.5 py-1.5 text-sm font-medium text-ink-soft transition hover:bg-veil hover:text-ink disabled:cursor-default disabled:hover:bg-transparent"
            >
              <NavIcon icon={LayoutGrid} tone="neutral" size="sm" />
              <span className="flex-1 text-start">{t("nav.more")}</span>
              <ChevronDown className={cn("size-4 text-ink-dim transition-transform duration-200", open && "rotate-180")} aria-hidden="true" />
            </button>

            {/* The links stay in the served HTML while collapsed (crawlers and the reachability
                guard still see every view); `inert` keeps them out of the tab order and away
                from screen readers until the list is opened. Each heading labels its group. */}
            <div
              id="sb-more"
              inert={!open}
              className={cn("grid transition-[grid-template-rows,opacity] duration-300", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
            >
              <div className="min-h-0 overflow-hidden">
                {groups.map((g, gi) => (
                  <div key={g.key} role="group" aria-labelledby={`sb-${g.key}`} className="mt-3 flex flex-col gap-0.5">
                    <div id={`sb-${g.key}`} className="eyebrow on-glass px-3 pb-1 text-[10px] font-semibold text-ink-dim">
                      {t(g.key)}
                    </div>
                    {g.items.map((item, i) => renderNavRow(item, base + offsets[gi] + i, g.tone))}
                  </div>
                ))}
              </div>
            </div>
          </nav>
        );
      })()}

      <div>
        {/* Favoriten — the user's starred places. The header always shows so a
            new user gets a localized hint instead of an empty gap; the star on
            each row un-favorites it. */}
        <section aria-label={t("nav.favorites")}>
          <div className="eyebrow on-glass px-2 pb-2 text-[11px] font-semibold text-ink-dim">
            {t("nav.favorites")}
          </div>
          {favorites.length > 0 ? (
            <div className="flex flex-col gap-1">
              {favorites.map((c, i) => renderPlaceRow(c, `fav-${c.id}-${i}`))}
            </div>
          ) : (
            <p className="px-2 pb-1 text-xs text-ink-dim">{t("sidebar.favEmpty")}</p>
          )}
        </section>

        {/* Verlauf — the search history (recently selected places). Each row
            carries a star so a history entry can be promoted to a favorite; an
            empty history shows a one-line hint rather than nothing. */}
        <section aria-label={t("nav.history")} className="mt-5">
          <div className="eyebrow on-glass px-2 pb-2 text-[11px] font-semibold text-ink-dim">
            {t("nav.history")}
          </div>
          {recents.length > 0 ? (
            <div className="flex flex-col gap-1">
              {recents.map((c, i) => renderPlaceRow(c, `hist-${c.id}-${i}`))}
            </div>
          ) : (
            <p className="px-2 pb-1 text-xs text-ink-dim">{t("sidebar.recentEmpty")}</p>
          )}
        </section>
      </div>
      </div>

      {/* App version (single source of truth: lib/version.ts).
          KEIN zusätzliches /70 auf ink-dim: `ink-dim` ist die dim-Stufe, die gerade eben AA
          hält — ein weiterer Dimmer darauf ergab am 31.08.2026 gemessene 3,4:1 bei 10 px.
          Größe auf 11 px, volle Deckkraft. */}
      <div className="mt-2 text-center text-[11px] font-medium tabular-nums text-ink-dim">
        Weathervio {APP_VERSION_LABEL}
      </div>
    </aside>
  );
}
