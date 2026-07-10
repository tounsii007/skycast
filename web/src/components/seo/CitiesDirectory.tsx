"use client";

// Client-localized CITY DIRECTORY (the bare /cities route — an APP_VIEW, so /<lang>/cities
// renders this same page prefix-stripped and localizes to the app language). SSR renders the
// deterministic English order (x-default, what crawlers index) with EVERY country + city link
// present as the crawl bridge; the client then localizes names, sorts A–Z by localized country
// name, and layers on three personal sections — Cities near you (from geolocation), Recently
// viewed (search history) and Popular cities. The JSON-LD is emitted server-side by the page.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Building2, Search, MapPin, Clock, Star, ArrowUpRight } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { inRegion, type TravelRegion } from "@/lib/travel";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { seoDict, SEO_LANGS } from "@/lib/seo/i18n-seo";
import { Breadcrumb } from "@/components/seo/Breadcrumb";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdMobileBanner } from "@/components/ads";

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
  cities: DirCity[];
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

function CityChip({ city, code }: { city: DirCity; code: string }) {
  return (
    <Link
      href={city.path}
      className="group inset-surface flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30"
    >
      {localizedCity(city.name, code)}
      <ArrowUpRight className="size-3 text-ink-dim opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
    </Link>
  );
}

export function CitiesDirectory({ groups, popular }: { groups: DirGroup[]; popular: DirCity[] }) {
  const { t, code, tag } = useLocale();
  const h = hubStrings(code); // dir.* + home copy (client-localized hub strings)
  const { place, resolved, recents, favorites } = useLocation();
  const seoPrefix = (SEO_LANGS as readonly string[]).includes(code) ? `/${code}` : "";

  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<TravelRegion>("worldwide");
  // Deterministic SSR + first paint (English names, no geo/localStorage); enhance after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;

  // Country label per group (English on SSR/first paint → localized after mount).
  const labelOf = (cc: string, fallback: string) => (mounted ? localizedCountry(cc, code, fallback) : fallback);

  // All directory cities flattened once (for search + nearby).
  const allCities = useMemo(() => groups.flatMap((g) => g.cities), [groups]);

  // Region-filtered, A–Z-by-localized-name country groups.
  const visibleGroups = useMemo(() => {
    const base = groups.filter((g) => region === "worldwide" || inRegion(g.cc, region));
    return base
      .map((g) => ({ ...g, label: labelOf(g.cc, ccNameFallback(g.cc)) }))
      .sort((a, b) => a.label.localeCompare(b.label, tag));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups, region, mounted, code, tag]);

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
      .filter(({ c }) => `${c.slug}|${c.cc}` !== mine && c.d > 0.5)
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
  const jumpTo = (letter: string) => {
    const g = visibleGroups.find((x) => initialOf(x.label) === letter);
    if (g) groupRefs.current[g.cc]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-5 pb-6">
      <Breadcrumb ariaLabel={seoDict(code).breadcrumb} items={[{ label: h("home"), href: "/" }, { label: h("dir.crumb") }]} />

      <header>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: "#4aa3ff1f", color: "#4aa3ff" }}>
            <Building2 className="size-6" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{h("dir.h1")}</h1>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-soft">{h("dir.intro")}</p>
      </header>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
        <input
          suppressHydrationWarning
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={h("dir.search")}
          aria-label={h("dir.search")}
          className="w-full rounded-full glass py-3 pl-11 pr-4 text-sm text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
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
                  className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-white/[0.05] ring-1 ring-white/10"><Flag code={c.cc} /></span>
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
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${sel ? "bg-brand/20 text-brand ring-1 ring-brand/40" : "bg-white/[0.04] text-ink-soft hover:bg-white/[0.08] hover:text-ink"}`}
                >
                  {t(r.labelKey)}
                </button>
              );
            })}
          </div>

          {/* Cities near you */}
          {nearby.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-label={h("dir.nearby")}>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><MapPin className="size-4" style={{ color: "#5ad1b3" }} aria-hidden="true" />{h("dir.nearby")}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {nearby.map((c) => <CityChip key={`nb-${c.cc}-${c.slug}`} city={c} code={code} />)}
              </div>
            </section>
          )}

          {/* Recently viewed + favorites */}
          {favLinks.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-label={t("nav.favorites")}>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><Star className="size-4" style={{ color: "#ffd24a" }} aria-hidden="true" />{t("nav.favorites")}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {favLinks.map((l) => (
                  <Link key={l.key} href={l.href} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">{l.label}</Link>
                ))}
              </div>
            </section>
          )}
          {recentLinks.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-label={h("dir.recent")}>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><Clock className="size-4" style={{ color: "#9a7bff" }} aria-hidden="true" />{h("dir.recent")}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {recentLinks.map((l) => (
                  <Link key={l.key} href={l.href} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">{l.label}</Link>
                ))}
              </div>
            </section>
          )}

          <AdBanner />
          <AdMobileBanner />

          {/* Popular cities */}
          <section className="rounded-3xl glass p-5" aria-label={h("dir.popular")}>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><Star className="size-4" style={{ color: "#ff8f6b" }} aria-hidden="true" />{h("dir.popular")}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {popular.map((c) => (
                <Link
                  key={`pop-${c.cc}-${c.slug}`}
                  href={c.path}
                  className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-white/[0.05] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                  {localizedCity(c.name, code)}
                </Link>
              ))}
            </div>
          </section>

          {/* Browse by country — the main crawl bridge */}
          <section aria-label={h("dir.byCountry")} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-ink">{h("dir.byCountry")}</h2>
              {/* A–Z rail */}
              {letters.length > 3 && (
                <div className="flex flex-wrap gap-0.5" role="group" aria-label="A–Z">
                  {letters.map((L) => (
                    <button key={L} type="button" onClick={() => jumpTo(L)} className="grid size-6 place-items-center rounded-md text-[11px] font-medium text-ink-dim transition hover:bg-brand/15 hover:text-brand">{L}</button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              {visibleGroups.map((g) => (
                <div
                  key={g.cc}
                  ref={(el) => { groupRefs.current[g.cc] = el; }}
                  className="scroll-mt-20 rounded-3xl glass p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-ink">
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/[0.05] text-base ring-1 ring-white/10"><Flag code={g.cc} /></span>
                      <span className="truncate">{g.label}</span>
                    </h3>
                    <Link href={`${seoPrefix}/country/${g.countrySlug}`} className="shrink-0 text-xs font-medium text-brand/80 transition hover:text-brand">{h("dir.viewAll")}</Link>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {g.cities.map((c) => <CityChip key={`${g.cc}-${c.slug}`} city={c} code={code} />)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="rounded-3xl glass p-5" aria-label={h("dir.faqTitle")}>
            <h2 className="text-sm font-semibold text-ink">{h("dir.faqTitle")}</h2>
            <div className="mt-2 divide-y divide-white/[0.06]">
              {[["dir.faqQ1", "dir.faqA1"], ["dir.faqQ2", "dir.faqA2"], ["dir.faqQ3", "dir.faqA3"]].map(([qk, ak]) => (
                <details key={qk} className="group py-3 first:pt-0 last:pb-0">
                  <summary className="cursor-pointer list-none text-sm font-medium text-ink marker:hidden">{h(qk)}</summary>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{h(ak)}</p>
                </details>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

// English country-name fallback for SSR + the first client paint (before localizedCountry
// takes over on mount). Uses Intl.DisplayNames in English — deterministic across Node/browser
// for these well-known countries, so no hydration mismatch for the directory's roster.
const enNames: Intl.DisplayNames | null = (() => {
  try { return new Intl.DisplayNames(["en"], { type: "region" }); } catch { return null; }
})();
function ccNameFallback(cc: string): string {
  return enNames?.of(cc.toUpperCase()) ?? cc;
}
