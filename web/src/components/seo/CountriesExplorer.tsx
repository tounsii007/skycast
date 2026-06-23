"use client";

// Interactive /countries explorer. The server page passes the full country list (with a
// representative coordinate + ISO-2 per country) AND a precomputed live min/max temp per
// country — fetched server-side in one chunked, met.no-backed batch so EVERY country has a
// temperature (the old client /api/briefs batch was capped and dropped the long tail). This
// client component localizes the names, shows a flag + temp, and adds search + a continent
// filter. SSR (default 'en') renders the English title for SEO; the user sees their language.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { inRegion, type TravelRegion } from "@/lib/travel";
import { fmtTemp } from "@/lib/units";
import { localizedCountry } from "@/lib/place-i18n";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { Flag } from "@/components/ui/Flag";

interface Country {
  slug: string;
  name: string;
  cc: string;
  lat: number;
  lon: number;
}

type Temp = { min: number; max: number };

// Reuse the existing travel.* region labels (already localized in all 30 app locales).
const REGIONS: Array<{ key: TravelRegion; labelKey: string }> = [
  { key: "worldwide", labelKey: "travel.worldwide" },
  { key: "europe", labelKey: "travel.europe" },
  { key: "americas", labelKey: "travel.americas" },
  { key: "asia", labelKey: "travel.asia" },
  { key: "arab", labelKey: "travel.arab" },
  { key: "africa", labelKey: "travel.africa" },
  { key: "oceania", labelKey: "travel.oceania" },
];

// Default ordering: the best-known countries first (the user expects USA / Germany / UK /
// France / Spain / Italy … up top, NOT an A–Z wall), then the rest alphabetically. The
// alphabetical order kicks in only while SEARCHING. Spread across continents so each
// continent filter still surfaces its familiar countries first.
const POPULAR_CC = [
  "US", "GB", "DE", "FR", "ES", "IT", "NL", "CH", "AT", "BE", "PT", "IE", "SE", "NO", "DK", "FI", "PL", "GR", "CZ",
  "CA", "MX", "BR", "AR",
  "JP", "CN", "IN", "KR", "TH", "SG", "ID", "AE", "SA", "TR", "QA", "IL", "EG", "MA", "TN", "DZ",
  "ZA", "NG", "KE", "AU", "NZ", "RU", "UA",
];
const POP_RANK = new Map(POPULAR_CC.map((cc, i) => [cc, i]));

export function CountriesExplorer({ countries, temps }: { countries: Country[]; temps?: Record<string, Temp> }) {
  const { t, code, tag } = useLocale();
  const { units } = useLocation();
  const [region, setRegion] = useState<TravelRegion>("worldwide");
  const [query, setQuery] = useState("");
  const seoPrefix = (SEO_LANGS as readonly string[]).includes(code) ? `/${code}` : "";

  // localizedCountry uses Intl.DisplayNames, whose ICU data differs between Node (SSR)
  // and the browser for some regions (e.g. "Falkland Islands" vs "Falkland Islands
  // (Islas Malvinas)") — which would hydration-mismatch. So render the deterministic
  // English name on SSR + the first client paint, then localize after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const localized = useMemo(
    () => countries.map((c) => ({ ...c, label: mounted ? localizedCountry(c.cc, code, c.name) : c.name })),
    [countries, code, mounted],
  );

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;
  const filtered = useMemo(() => {
    const base = localized.filter(
      (c) =>
        (region === "worldwide" || inRegion(c.cc, region)) &&
        (!searching || c.label.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)),
    );
    // While searching → A–Z. Otherwise → best-known first, then A–Z.
    if (searching) return base.sort((a, b) => a.label.localeCompare(b.label, tag));
    return base.sort((a, b) => {
      const ra = POP_RANK.get(a.cc) ?? 999;
      const rb = POP_RANK.get(b.cc) ?? 999;
      return ra !== rb ? ra - rb : a.label.localeCompare(b.label, tag);
    });
  }, [localized, region, q, searching, tag]);

  return (
    <div className="space-y-5 pb-6">
      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">{t("ev.home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{t("ctry.title")}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t("ctry.title")}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{t("ctry.intro")}</p>
      </header>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("ctry.search")}
          aria-label={t("ctry.search")}
          className="w-full rounded-full glass py-3 pl-11 pr-4 text-sm text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
        />
      </div>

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

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-dim">{t("ctry.none")}</p>
      ) : (
        // Plain (non-glass) cards: glass carries a backdrop-blur + a film-grain ::after that
        // is fine for a few panels but, multiplied across ~250 cards, turned the page grainy
        // and janky. inset-surface is a cheap recessed surface — crisp + fast at this scale.
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((c) => {
            const temp = temps?.[c.cc];
            return (
              <Link
                key={c.slug}
                href={`${seoPrefix}/country/${c.slug}`}
                className="group inset-surface flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:ring-1 hover:ring-brand/40"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Flag code={c.cc} className="shrink-0 text-base transition group-hover:scale-110" />
                  <span className="truncate text-sm text-ink-soft transition group-hover:text-ink">{c.label}</span>
                </span>
                {temp && (
                  <span className="tnum shrink-0 text-xs" aria-label={`${fmtTemp(temp.max, units, true, tag)} / ${fmtTemp(temp.min, units, true, tag)}`}>
                    <span className="text-hot">{fmtTemp(temp.max, units, false, tag)}°</span>
                    <span className="text-ink-dim">/</span>
                    <span className="text-cold">{fmtTemp(temp.min, units, false, tag)}°</span>
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
