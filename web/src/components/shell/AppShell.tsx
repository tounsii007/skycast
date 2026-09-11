"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, m as motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, X } from "lucide-react";
import WeatherBackground from "@/components/backgrounds/WeatherBackground";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { pagePlaceStore } from "@/lib/page-place";
import { isPollenCoverage } from "@/lib/pollen-region";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { weatherKind } from "@/lib/weather-codes";
import type { WeatherKind } from "@/lib/types";
import { BRAND, ACCENTS } from "@/lib/colors";
import { cn } from "@/lib/cn";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { CommandSearch } from "./CommandSearch";
import { PageTransition } from "./PageTransition";
import { ViewTracker } from "./ViewTracker";
import { PRIMARY_NAV, PRO_NAV, isActive, proGroupsFor } from "./nav-items";
import { NavPending } from "./NavPending";
import { NavProgress } from "./NavProgress";
import { useIntentPrefetch } from "@/lib/use-intent-prefetch";

/** Map a live weather condition to a foreground accent hex (mirrors colors.ts).
 *  Clear day → warm gold, rain/drizzle → brand cyan, snow → cold blue, thunder
 *  → violet; everything else stays on-brand. Used to set `--accent-now`. */
function ACCENT_FOR_KIND(kind: WeatherKind, isDay: boolean): string {
  switch (kind) {
    case "clear":
      return isDay ? ACCENTS.mod : ACCENTS.cold; // gold by day, cool by night
    case "rain":
    case "drizzle":
      return BRAND;
    case "snow":
      return ACCENTS.cold;
    case "thunder":
      return ACCENTS.extreme;
    case "fog":
      return ACCENTS.teal;
    default:
      return BRAND; // partly / cloudy
  }
}

export function AppShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const { forecast } = useForecastData();
  const { place } = useLocation();
  // Pollen data is Europe-only — drop the entry from the overflow sheet where there is no coverage.
  // Geographic (lat/lon) pollen coverage, not political: the Canary Islands are Spanish but south
  // of the CAMS domain, so a country check would wrongly surface an always-empty Pollen page.
  const proGroups = proGroupsFor(isPollenCoverage(place?.latitude, place?.longitude));
  // First running index of each group, so the rise-in stagger flows through all sections.
  const offsets = proGroups.map((_, gi) => proGroups.slice(0, gi).reduce((s, g) => s + g.items.length, 0));
  const [searchOpen, setSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const pathname = usePathname();
  const { t, code } = useLocale();
  const prefetchIntent = useIntentPrefetch();

  // Close the "Mehr" overflow sheet whenever the route changes (a tap navigated).
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMoreOpen(false));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  // Is the current route one of the Profi/Fach views? Then the "Mehr" tab is active.
  const proActive = PRO_NAV.some((it) => isActive(pathname, it.href));

  // Modal focus management for the "Mehr" sheet (mirrors CommandSearch): trap Tab,
  // focus into the sheet on open, restore focus on close, Escape closes, and lock
  // the background scroll — so it behaves as a proper dialog for keyboard/SR users.
  const moreDialogRef = useRef<HTMLDivElement>(null);
  const moreRestoreRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!moreOpen) return;
    moreRestoreRef.current = (document.activeElement as HTMLElement | null) ?? null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusId = window.setTimeout(() => {
      moreDialogRef.current?.querySelector<HTMLElement>("a[href],button")?.focus();
    }, 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        return;
      }
      if (e.key === "Tab" && moreDialogRef.current) {
        const f = moreDialogRef.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusId);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      moreRestoreRef.current?.focus?.();
    };
  }, [moreOpen]);

  // The animated background + the --accent-now menu tint follow the PAGE place's weather when
  // an SEO page has published it (SetPagePlace), otherwise the visitor's own forecast. So a
  // /weather/<city> page tints the whole shell to THAT city's conditions, and switching place
  // re-tints it. (getServerSnapshot is null → SSR uses the forecast/partly fallback, no mismatch.)
  const pagePlace = useSyncExternalStore(pagePlaceStore.subscribe, pagePlaceStore.get, () => null);
  const pageWx = pagePlace?.weatherCode != null ? pagePlace.weatherCode : null;
  const kind = pageWx != null ? weatherKind(pageWx) : forecast ? weatherKind(forecast.current.weatherCode) : "partly";
  const isDay = pagePlace?.weatherCode != null ? pagePlace.isDay ?? true : forecast ? forecast.current.isDay : true;

  // Weather-reactive accent: map the live condition to one of the canonical
  // accents and publish it as `--accent-now` on the shell. The glass sheen
  // (top-edge) and the hero icon glow read this var, so the foreground feels
  // themed by conditions — warm gold on a clear day, cool cyan in rain — rather
  // than always-cyan. Purely a CSS variable; no per-frame state.
  const accentNow = ACCENT_FOR_KIND(kind, isDay);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((s) => !s);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ViewTracker />
      {/* Fensterweite Rückmeldung „es lädt" — siehe NavProgress. */}
      <NavProgress />
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[100] focus-visible:rounded-xl focus-visible:glass-strong focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-ink"
      >
        {t("a11y.skip")}
      </a>
      <WeatherBackground kind={kind} isDay={isDay} />
      <div
        className="mx-auto flex min-h-screen w-full max-w-[1640px]"
        style={{ "--accent-now": accentNow } as CSSProperties}
      >
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0">
          <TopBar onOpenSearch={() => setSearchOpen(true)} />
          <main id="main-content" tabIndex={-1} className="flex-1 px-4 pb-8 outline-none sm:px-6">
            <PageTransition>{children}</PageTransition>
          </main>
          {footer}
        </div>
      </div>

      {/* Mobile bottom navigation: the 6 everyday views + a "Mehr" tab that opens
          the Profi/Fach overflow sheet (so the bar never crowds a ~360px phone as
          more pro views are added). Labels hide on the smallest screens (icon-only,
          name still announced via aria-label) and surface from `min-[480px]`. */}
      <nav
        aria-label={t("aria.navPrimaryMobile")}
        className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-3xl glass-strong px-1.5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
        style={{ "--accent-now": accentNow } as CSSProperties}
      >
        {PRIMARY_NAV.map(({ href, shortKey, icon: Icon, accent }) => {
          const active = isActive(pathname, href);
          const label = t(shortKey);
          return (
            <Link
              key={href}
              href={localePath(href, code)}
              // See Sidebar: the bottom nav is always on screen, so default prefetch
              // pulled every vertical's heavy route tree on load. Load on click instead —
              // aber bei ABSICHT vorab holen (Finger aufgesetzt / Zeiger darüber / Fokus):
              // das ist genau EINE Route statt sechs, und der Vorabruf läuft in der Zeit
              // zwischen Berührung und Loslassen.
              prefetch={false}
              onTouchStart={() => prefetchIntent(localePath(href, code))}
              onMouseEnter={() => prefetchIntent(localePath(href, code))}
              onFocus={() => prefetchIntent(localePath(href, code))}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative isolate flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-0.5 py-1.5 text-[10px] font-medium transition",
                active ? "text-brand" : "text-ink-dim hover:text-ink-soft",
              )}
            >
              {/* Floating active highlight — a single shared element (layoutId) that
                  glides + reshapes from the old tab to the new one on navigation,
                  instead of the highlight popping. Reduced motion: the global config
                  collapses the spring so it just appears under the active tab. */}
              {active && (
                <motion.span
                  layoutId="mobileNavActive"
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 rounded-2xl bg-brand/12 ring-1 ring-brand/20"
                  transition={{ type: "spring", stiffness: 480, damping: 34 }}
                />
              )}
              <Icon
                className={cn(
                  "size-5 shrink-0 transition-transform duration-200",
                  active ? "-translate-y-0.5 scale-110" : "group-hover:-translate-y-0.5 group-hover:scale-110",
                )}
                style={{ color: ACCENTS[accent], filter: active ? "drop-shadow(0 0 6px currentColor)" : undefined }}
                aria-hidden="true"
              />
              {/* tracking-tight: bei 375 px stehen der Beschriftung 52 px zur Verfuegung, das
                  deutsche "Vorhersage" braucht 54 px und wurde abgeschnitten (gemessen
                  31.08.2026). Enger gesetzt passt es -- ohne an einer Uebersetzung zu drehen,
                  die in 34 Sprachen gespiegelt ist, und es hilft jeder langen Beschriftung. */}
              <span className="w-full truncate text-center leading-none tracking-tight">{label}</span>
              {/* Wartezustand DIESES Punktes — auf dem Handy ist die untere Leiste der
                  einzige Ort, an dem eine Berührung überhaupt Rückmeldung geben kann. */}
              <NavPending />
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen((s) => !s)}
          aria-label={t("nav.more")}
          aria-expanded={moreOpen}
          aria-haspopup="dialog"
          aria-controls="more-sheet"
          aria-current={proActive ? "page" : undefined}
          className={cn(
            "group relative isolate flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-0.5 py-1.5 text-[10px] font-medium transition",
            proActive || moreOpen ? "text-brand" : "text-ink-dim hover:text-ink-soft",
          )}
        >
          {(proActive || moreOpen) && (
            <motion.span
              layoutId="mobileNavActive"
              aria-hidden="true"
              className="absolute inset-0 -z-10 rounded-2xl bg-brand/12 ring-1 ring-brand/20"
              transition={{ type: "spring", stiffness: 480, damping: 34 }}
            />
          )}
          <LayoutGrid
            className={cn(
              "size-5 shrink-0 transition-transform duration-200",
              proActive || moreOpen ? "-translate-y-0.5 scale-110" : "group-hover:-translate-y-0.5 group-hover:scale-110",
            )}
            aria-hidden="true"
          />
          <span className="w-full truncate text-center leading-none tracking-tight">{t("nav.more")}</span>
        </button>
      </nav>

      {/* "Mehr" overflow sheet — the Profi/Fach views as a tappable grid. */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <button
              aria-label={t("act.close")}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setMoreOpen(false)}
            />
            <motion.div
              ref={moreDialogRef}
              id="more-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={t("nav.more")}
              className="absolute inset-x-2 bottom-2 flex max-h-[calc(100%-1rem)] flex-col rounded-3xl glass-strong px-3 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
            >
              <div className="mb-3 flex shrink-0 items-center justify-between ps-1">
                {/* The sheet is what "Mehr" opened, so it is titled that — the old "Profi" title
                    no longer fit once pollen, beaches and events sat under their own headings. */}
                <span className="text-base font-semibold text-ink">{t("nav.more")}</span>
                <button
                  onClick={() => setMoreOpen(false)}
                  aria-label={t("act.close")}
                  className="grid size-8 place-items-center rounded-xl glass text-ink-soft transition hover:text-ink active:scale-95"
                >
                  <X className="size-4" />
                </button>
              </div>
              {/* Five named sections instead of one 3-column wall of tiles: each view is a compact
                  row (tinted icon chip + its full name, wrapping onto further lines rather than
                  being cut to "Stündliches …"), two per line. Same 19 links, ~40 % less height. */}
              <div className="-mx-1 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-1 pb-1">
                {proGroups.map((g, gi) => (
                  <section key={g.key} aria-labelledby={`more-${g.key}`}>
                    <h2 id={`more-${g.key}`} className="eyebrow mb-1.5 px-1 text-[10px] font-semibold text-ink-dim">
                      {t(g.key)}
                    </h2>
                    <div className="grid grid-cols-2 gap-1.5">
                      {g.items.map(({ href, key, icon: Icon, accent }, i) => {
                        const active = isActive(pathname, href);
                        return (
                          <Link
                            key={href}
                            href={localePath(href, code)}
                            prefetch={false}
                            onTouchStart={() => prefetchIntent(localePath(href, code))}
                            onMouseEnter={() => prefetchIntent(localePath(href, code))}
                            onFocus={() => prefetchIntent(localePath(href, code))}
                            aria-current={active ? "page" : undefined}
                            onClick={() => setMoreOpen(false)}
                            className={cn(
                              "group animate-rise flex min-h-12 min-w-0 items-center gap-2 rounded-2xl px-2 py-1.5 text-[12.5px] font-medium transition active:scale-[0.97]",
                              active ? "bg-brand/12 text-brand ring-1 ring-brand/20" : "glass text-ink-soft hover:text-ink",
                            )}
                            style={{ animationDelay: `${(offsets[gi] + i) * 0.025}s` }}
                          >
                            <span
                              className="grid size-7 shrink-0 place-items-center rounded-lg"
                              style={{ background: `color-mix(in srgb, ${ACCENTS[accent]} 14%, transparent)` }}
                            >
                              <Icon
                                className="size-4 transition-transform duration-200 group-hover:scale-110"
                                style={{ color: ACCENTS[accent], filter: active ? "drop-shadow(0 0 6px currentColor)" : undefined }}
                                aria-hidden="true"
                              />
                            </span>
                            <span className="line-clamp-3 min-w-0 break-words leading-tight hyphens-auto">{t(key)}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </MotionConfig>
  );
}
