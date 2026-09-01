"use client";

// Client-localized CITY DIRECTORY (the bare /cities route — an APP_VIEW, so /<lang>/cities
// renders this same page prefix-stripped and localizes to the app language). SSR renders the
// deterministic English order (x-default, what crawlers index) with EVERY country + city link
// present as the crawl bridge; the client then localizes names, sorts A–Z by localized country
// name, and layers on three personal sections — Cities near you (from geolocation), Recently
// viewed (search history) and Popular cities. The JSON-LD is emitted server-side by the page.
import { useEffect, useMemo, useRef, useState } from "react";
import { tint } from "@/lib/colors";
import { fmtNum } from "@/lib/units";
import Link from "next/link";
import { Building2, Search, MapPin, Clock, Star, ArrowRight } from "lucide-react";
import { HoverArrow } from "@/components/ui/HoverArrow";
import { useLocale, localeTag } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { useLocation } from "@/lib/location-context";
import { inRegion, type TravelRegion } from "@/lib/travel";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { pinnedEnglishRegionName } from "@/lib/region-names";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { seoDict, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { Breadcrumb } from "@/components/seo/Breadcrumb";
import { Flag } from "@/components/ui/Flag";
import { countryName } from "@/lib/seo/place-format";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { useLocationGate } from "@/lib/location-gate";
import { FaqList } from "@/components/seo/FaqList";

export interface DirCity {
  name: string;
  cc: string;
  slug: string;
  /** Canonical weather path, e.g. "/weather/germany/berlin" (built server-side). */
  path: string;
  lat: number;
  lon: number;
}
export interface DirGroup {
  cc: string;
  countrySlug: string;
  /** Total distinct weather pages (places) in this country — shown as a coverage badge. */
  count: number;
  cities: DirCity[];
}

// A dezent per-continent accent so the country cards feel alive and differ at a glance
// (instead of 50 identical panels). Ordered so overlapping regions resolve to one hue.
function accentFor(cc: string): string {
  if (inRegion(cc, "europe")) return "var(--color-azure)";
  if (inRegion(cc, "americas")) return "var(--color-teal)";
  if (inRegion(cc, "oceania")) return "var(--color-cold)";
  if (inRegion(cc, "arab")) return "var(--color-mod)";
  if (inRegion(cc, "asia")) return "var(--color-accent)";
  if (inRegion(cc, "africa")) return "var(--color-hot)";
  return "var(--color-azure)";
}

const REGIONS: Array<{ key: TravelRegion; labelKey: string }> = [
  { key: "worldwide", labelKey: "travel.worldwide" },
  { key: "europe", labelKey: "travel.europe" },
  { key: "americas", labelKey: "travel.americas" },
  { key: "asia", labelKey: "travel.asia" },
  { key: "arab", labelKey: "travel.arab" },
  { key: "africa", labelKey: "travel.africa" },
  { key: "oceania", labelKey: "travel.oceania" },
];

// Great-circle distance (km) — good enough to rank nearby cities.
function haversine(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

// First display letter for the A–Z rail (uppercased, non-letters bucketed under "#").
function initialOf(s: string): string {
  const c = (s.trim()[0] ?? "").toUpperCase();
  return /[A-Z]/.test(c) ? c : "#";
}

// `prefix` is the route's language prefix ("/de", or "" on the English route). city.path is the
// CANONICAL, un-prefixed /weather/<country>/<city> built server-side, so rendering it as-is sent
// every one of the ~660 chips on /<lang>/weather-cities to the ENGLISH city page — a localized,
// index,follow directory linking its whole inventory out of its own language cluster (the country
// links right beside them were prefixed correctly, which is what made it easy to miss).
function CityChip({ city, code, prefix }: { city: DirCity; code: string; prefix: string }) {
  return (
    <Link
      href={`${prefix}${city.path}`}
      className="group inset-surface flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30"
    >
      {localizedCity(city.name, code)}
      <HoverArrow className="size-3 text-ink-dim opacity-0 transition group-hover:opacity-100" />
    </Link>
  );
}

// `lang` (optional): passed by the localized /<lang>/weather-cities route so the SSR H1, intro,
// coverage section and FAQ render in the route language — useLocale() returns "en" during SSR, so
// without it a crawler saw an English directory under a localized hreflang. The un-prefixed route
// omits it and keeps the client-localized behaviour. The personalized sections (nearby, recents)
// stay mount-gated either way, so SSR stays deterministic.
export function CitiesDirectory({ groups, popular, lang }: { groups: DirGroup[]; popular: DirCity[]; lang?: string }) {
  const loc = useLocale();
  const tRoute = useRouteDict();
  const code = lang ?? loc.code;
  const tag = lang ? localeTag(lang) : loc.tag;
  const t = lang ? tRoute : loc.t;
  const h = hubStrings(code); // dir.* + home copy (client-localized hub strings)
  const { place, resolved, recents, favorites } = useLocation();
  const seoPrefix = (SEO_LANGS as readonly string[]).includes(code) ? `/${code}` : "";

  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<TravelRegion>("worldwide");
  // Deterministic SSR + first paint (English names, no geo/localStorage); enhance after mount.
  const [mounted, setMounted] = useState(false);
  // Never fetch for the San-Francisco placeholder — wait for the real place.
  const deferred = useLocationGate(place.latitude, place.longitude);

  useEffect(() => {
    if (deferred) return;
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;

  // Country label per group. This used to hold back the localized name until after mount (to
  // hide the Node-vs-browser ICU spelling difference), which shipped "Germany" and "The
  // Netherlands" in the served HTML of /de/weather-cities. `code` is the ROUTE language here,
  // so the server already resolves it correctly; suppressHydrationWarning on the heading
  // absorbs the rare spelling difference. It also fixes the A-Z order, which was sorted on the
  // ENGLISH names server-side and then silently re-sorted on the client.
  const labelOf = (cc: string, fallback: string) => localizedCountry(cc, code, fallback);

  // All directory cities flattened once (for search + nearby).
  const allCities = useMemo(() => groups.flatMap((g) => g.cities), [groups]);

  // Region-filtered, A–Z-by-localized-name country groups.
  const visibleGroups = useMemo(() => {
    const base = groups.filter((g) => region === "worldwide" || inRegion(g.cc, region));
    return base
      .map((g) => ({ ...g, label: labelOf(g.cc, ccNameFallback(g.cc)) }))
      .sort((a, b) => a.label.localeCompare(b.label, tag));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups, region, code, tag]);

  // Search results — flat, across every directory city, matched on localized + English name.
  const results = useMemo(() => {
    if (!searching) return [];
    return allCities
      .filter((c) => c.name.toLowerCase().includes(q) || localizedCity(c.name, code).toLowerCase().includes(q))
      .sort((a, b) => localizedCity(a.name, code).localeCompare(localizedCity(b.name, code), tag))
      .slice(0, 60);
  }, [searching, allCities, q, code, tag]);

  // Cities near the visitor — nearest directory cities to the resolved location.
  const nearby = useMemo(() => {
    if (!mounted || !resolved) return [];
    const mine = `${slugify(place.name)}|${place.countryCode}`;
    return allCities
      .map((c) => ({ c, d: haversine(place.latitude, place.longitude, c.lat, c.lon) }))
      .filter(({ c, d }) => `${c.slug}|${c.cc}` !== mine && d > 0.5)
      .sort((a, b) => a.d - b.d)
      .slice(0, 12)
      .map(({ c }) => c);
  }, [mounted, resolved, place.latitude, place.longitude, place.name, place.countryCode, allCities]);

  // Recently viewed + favorites → weather links (built client-side from the visitor's history).
  const personalLinks = (places: typeof recents) =>
    places
      .filter((p) => p.name && p.countryCode)
      .slice(0, 12)
      .map((p) => ({
        key: `${p.id}-${p.name}`,
        label: localizedCity(p.name, code),
        href: `${seoPrefix}/weather/${countrySlugFromCode(p.countryCode)}/${slugify(p.name)}`,
      }));
  const recentLinks = mounted ? personalLinks(recents) : [];
  const favLinks = mounted ? personalLinks(favorites) : [];

  // A–Z rail letters present among the visible country groups.
  const letters = useMemo(() => {
    const set = new Set(visibleGroups.map((g) => initialOf(g.label)));
    return Array.from(set).sort();
  }, [visibleGroups]);
  const groupRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const jumpTo = (letter: string) => {
    setActiveLetter(letter);
    const g = visibleGroups.find((x) => initialOf(x.label) === letter);
    if (g) groupRefs.current[g.cc]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-5 pb-6">
      <Breadcrumb ariaLabel={seoDict(code as PageLang).breadcrumb} items={[{ label: h("home"), href: "/" }, { label: h("dir.crumb") }]} />

      <header>
        {/* Heading FIRST in the DOM, decorative icon after it — order-* keeps the row looking
            identical. Why it matters: seo/heading-icon-order.guard.test.ts. */}
        <div className="flex items-center gap-3">
          <h1 className="order-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{h("dir.h1")}</h1>
          <span className="order-1 grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--color-azure) 12%, transparent)", color: "var(--color-azure)" }}>
            <Building2 className="size-6" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-sm text-ink-soft">{h("dir.intro")}</p>
      </header>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
        <input
          suppressHydrationWarning
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={h("dir.search")}
          aria-label={h("dir.search")}
          className="w-full rounded-2xl glass py-4 pl-12 pr-4 text-base text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
        />
      </div>

      {searching ? (
        <section aria-label={h("dir.h1")}>
          {results.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-dim">{h("dir.none")}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {results.map((c) => (
                <Link
                  key={`${c.cc}-${c.slug}`}
                  href={c.path}
                  className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-veil ring-1 ring-white/10"><Flag code={c.cc} label={localizedCountry(c.cc, code, countryName(c.cc))} /></span>
                  {localizedCity(c.name, code)}
                </Link>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Region filter */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("travel.region")}>
            {REGIONS.map((r) => {
              const sel = region === r.key;
              return (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => setRegion(r.key)}
                  aria-pressed={sel}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${sel ? "bg-brand/20 text-brand ring-1 ring-brand/40" : "bg-veil text-ink-soft hover:bg-veil hover:text-ink"}`}
                >
                  {t(r.labelKey)}
                </button>
              );
            })}
          </div>

          {/* Cities near you */}
          {nearby.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-label={h("dir.nearby")}>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><MapPin className="size-4" style={{ color: "var(--color-teal)" }} aria-hidden="true" />{h("dir.nearby")}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {nearby.map((c) => <CityChip key={`nb-${c.cc}-${c.slug}`} city={c} code={code} prefix={seoPrefix} />)}
              </div>
            </section>
          )}

          {/* Recently viewed + favorites */}
          {favLinks.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-label={t("nav.favorites")}>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><Star className="size-4" style={{ color: "var(--color-mod)" }} aria-hidden="true" />{t("nav.favorites")}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {favLinks.map((l) => (
                  <Link key={l.key} href={l.href} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">{l.label}</Link>
                ))}
              </div>
            </section>
          )}
          {recentLinks.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-label={h("dir.recent")}>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><Clock className="size-4" style={{ color: "var(--color-accent)" }} aria-hidden="true" />{h("dir.recent")}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {recentLinks.map((l) => (
                  <Link key={l.key} href={l.href} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">{l.label}</Link>
                ))}
              </div>
            </section>
          )}

          <AdBanner />
          <AdMobileBanner />

          {/* Popular cities */}
          <section className="rounded-3xl glass p-5" aria-label={h("dir.popular")}>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><Star className="size-4" style={{ color: "var(--color-hot)" }} aria-hidden="true" />{h("dir.popular")}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {popular.map((c) => (
                <Link
                  key={`pop-${c.cc}-${c.slug}`}
                  href={c.path}
                  className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-veil ring-1 ring-white/10"><Flag code={c.cc} label={localizedCountry(c.cc, code, countryName(c.cc))} /></span>
                  {localizedCity(c.name, code)}
                </Link>
              ))}
            </div>
          </section>

          {/* Ad zone 2 — tablet/desktop rectangle between the popular cities and the A–Z list. */}
          <AdRectangle />

      {/* Second mobile unit — the tablet/desktop rectangle above is invisible on phones, so
          without this the page dropped from 3 units on desktop to 1 on mobile, where almost
          three quarters of the visits are. Placed between the listing and the FAQ, so it
          separates two sections instead of interrupting either. */}
      <AdMobileBanner />

          {/* Browse by country — the main crawl bridge */}
          <section aria-label={h("dir.byCountry")} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-ink">{h("dir.byCountry")}</h2>
              {/* A–Z rail */}
              {letters.length > 3 && (
                <div className="flex flex-wrap gap-1" role="group" aria-label="A–Z">
                  {letters.map((L) => {
                    const on = activeLetter === L;
                    return (
                      <button
                        key={L}
                        type="button"
                        onClick={() => jumpTo(L)}
                        aria-pressed={on}
                        className={`grid size-7 place-items-center rounded-lg text-xs font-semibold transition ${on ? "bg-brand text-white shadow-sm" : "text-ink-dim hover:bg-brand/15 hover:text-brand"}`}
                      >
                        {L}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              {visibleGroups.map((g) => {
                const accent = accentFor(g.cc);
                return (
                  <div
                    key={g.cc}
                    ref={(el) => { groupRefs.current[g.cc] = el; }}
                    className="group/card relative scroll-mt-20 overflow-hidden rounded-3xl glass p-5"
                  >
                    {/* Dezenter Kontinent-Farbverlauf am oberen Kartenrand */}
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-20 rounded-t-3xl" style={{ background: `linear-gradient(to bottom, ${tint(accent, 12)}, transparent)` }} aria-hidden="true" />

                    {/* Kopf: große Flagge + großer, fetter Ländername + Abdeckungs-Badge */}
                    <div className="relative flex items-center justify-between gap-3">
                      <h3 className="flex min-w-0 items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-veil text-xl ring-1 ring-white/10" style={{ boxShadow: `inset 0 0 0 1px ${tint(accent, 20)}` }}>
                          <Flag code={g.cc} />
                        </span>
                        <span suppressHydrationWarning className="truncate text-base font-semibold tracking-tight text-ink sm:text-lg">{g.label}</span>
                      </h3>
                      {g.count > 0 && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums" style={{ background: `${tint(accent, 10)}`, color: accent }}>
                          <Building2 className="size-3" aria-hidden="true" />
                          {g.count.toLocaleString(mounted ? tag : "en-US")}
                        </span>
                      )}
                    </div>

                    {/* Trennlinie */}
                    <div className="relative my-4 h-px w-full" style={{ background: `linear-gradient(to right, ${tint(accent, 33)}, transparent)` }} />

                    {/* Städte-Chips */}
                    <div className="relative flex flex-wrap gap-2">
                      {g.cities.map((c) => <CityChip key={`${g.cc}-${c.slug}`} city={c} code={code} prefix={seoPrefix} />)}
                    </div>

                    {/* Prominente „Alle Städte"-CTA */}
                    <div className="relative mt-4 flex justify-end">
                      <Link
                        href={`${seoPrefix}/country/${g.countrySlug}`}
                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:brightness-110"
                        style={{ background: `${tint(accent, 12)}`, color: accent }}
                      >
                        {h("dir.viewAll")}
                        <ArrowRight className="size-3.5 transition group-hover/card:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* What this directory covers — the page was a link grid with a one-line intro, which
              left the obvious question ("why isn't my town here?") unanswered and gave the URL
              nothing of its own to rank for. The counts are derived from the groups already
              rendered, so this costs no extra query. */}
          <section className="rounded-3xl glass p-5" aria-labelledby="dir-about">
            <h2 id="dir-about" className="text-base font-semibold text-ink">{h("dir.aboutTitle")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{h("dir.about")}</p>
            <dl className="mt-4 grid grid-cols-3 gap-2">
              {[
                [h("dir.statCountries"), fmtNum(groups.length, tag)],
                [h("dir.statCities"), fmtNum(groups.reduce((n, g) => n + g.cities.length, 0), tag)],
                [h("dir.statSearch"), fmtNum(groups.reduce((n, g) => n + g.count, 0), tag)],
              ].map(([label, value]) => (
                <div key={label} className="inset-surface rounded-2xl px-3.5 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</dt>
                  <dd className="mt-0.5 text-lg font-semibold tabular-nums text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {[["dir.pick1L", "dir.pick1"], ["dir.pick2L", "dir.pick2"], ["dir.pick3L", "dir.pick3"]].map(([l, x]) => (
                <li key={l} className="inset-surface rounded-2xl px-3.5 py-3">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-accent">{h(l)}</span>
                  <span className="mt-1 block text-[13px] leading-snug text-ink-soft">{h(x)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* FAQ */}
          <FaqList heading={h("dir.faqTitle")} faqs={[1, 2, 3, 4, 5].map((n) => ({ q: h(`dir.faqQ${n}`), a: h(`dir.faqA${n}`) }))} />

          {/* Ad zone 3 — desktop-only before-footer leaderboard (the 3rd unit on large screens). */}
          <AdBanner visibilityClassName="hidden lg:block" />
        </>
      )}
    </div>
  );
}

// English country-name fallback for SSR + the first client paint (before localizedCountry
// takes over on mount). Intl.DisplayNames is NOT runtime-independent — this comment used to
// claim it was — so the four codes Node and the browser spell differently come from the pin
// table first (lib/region-names.ts) and only the rest from ICU.
const enNames: Intl.DisplayNames | null = (() => {
  try { return new Intl.DisplayNames(["en"], { type: "region" }); } catch { return null; }
})();
function ccNameFallback(cc: string): string {
  return pinnedEnglishRegionName(cc) ?? enNames?.of(cc.toUpperCase()) ?? cc;
}
