"use client";

// Searchable surf-break list shared by the /surf-spots hub (grouped by country) and the regional
// sub-hubs (flat, optional country label). A client island so the list is filterable, but it still
// SSRs every break (crawlable) — search just narrows what's shown. Country names use Intl
// (Node↔browser ICU differs), so they render the static English name on SSR + first paint and
// localize after mount — no hydration mismatch (same guard as BeachRegionHub).
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Flag } from "@/components/ui/Flag";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { CardGrid } from "@/components/ui/CardGrid";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { STRINGS } from "@/lib/i18n-strings";
import { EXTRA } from "@/lib/i18n-extra";
import { localizedCountry } from "@/lib/place-i18n";
import { showLessLabel } from "@/lib/disclosure-labels";
import type { PageLang } from "@/lib/seo/i18n-seo";

export interface SurfSearchItem {
  name: string;
  slug: string;
  cc: string;
  /** Static English country name — safe to render on SSR without Intl. */
  country: string;
  /** Serverseitig gesetzter, fertig formatierter Live-Wert (Wassertemperatur am Break). */
  now?: string | null;
}

const HUB_PATH = "/surf-spots";

export function SurfSpotSearch({
  lang,
  spots,
  grouped = false,
  showCountry = false,
  liveLabel,
}: {
  lang: PageLang;
  spots: SurfSearchItem[];
  /** true → group chips under localized country headings (main hub); false → one flat list. */
  grouped?: boolean;
  /** flat mode only → append the country to each chip (continent sub-hubs span many countries). */
  showCountry?: boolean;
  /** Wofuer der Live-Wert im Chip steht, fertig uebersetzt — nur fuer Screenreader. */
  liveLabel?: string;
}) {
  const prefix = lang === "en" ? "" : `/${lang}`;
  // Country names are localized on the SERVER. They used to be gated on a mount effect, to hide
  // the handful of regions whose Intl.DisplayNames spelling differs between Node and the browser
  // — but that put the ENGLISH name in the served HTML, which is what crawlers index, what a
  // no-JS visitor keeps and what everyone sees until hydration lands. `lang` is the route
  // language, so the server already knows the right one; suppressHydrationWarning at the render
  // sites absorbs the rare ICU spelling difference instead.
  const [query, setQuery] = useState("");
  // `nav.more` / `act.close` stehen in EXTRA, nicht in STRINGS — derselbe Weg wie in CityWeather.
  const wort = (k: string) => STRINGS[lang]?.[k] ?? EXTRA[lang]?.[k] ?? STRINGS.en[k] ?? EXTRA.en[k] ?? k;
  const mehr = wort("nav.more");
  const weniger = showLessLabel(lang);
  const q = query.trim().toLowerCase();

  const rows = useMemo(
    () => spots.map((s) => ({ ...s, countryLabel: localizedCountry(s.cc, lang, s.country)})),
    [spots, lang],
  );
  type Row = (typeof rows)[number];
  const filtered = q ? rows.filter((r) => r.name.toLowerCase().includes(q) || r.countryLabel.toLowerCase().includes(q)) : rows;

  const groups = useMemo(() => {
    if (!grouped) return null;
    const by = new Map<string, { cc: string; country: string; items: Row[] }>();
    for (const r of filtered) {
      const g = by.get(r.cc) ?? { cc: r.cc, country: r.countryLabel, items: [] };
      g.items.push(r);
      by.set(r.cc, g);
    }
    return [...by.values()].sort((a, b) => b.items.length - a.items.length || a.country.localeCompare(b.country));
  }, [grouped, filtered]);

  const chip = (r: Row) => (
    <Link
      key={r.slug}
      href={`${prefix}${HUB_PATH}/${r.slug}`}
      className="group chip-lead"
    >
      <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10 transition group-hover:ring-brand/30">
        <Flag code={r.cc} />
      </span>
      <span className="font-medium">{r.name}</span>
      {showCountry && <span suppressHydrationWarning className="text-ink-dim">· {r.countryLabel}</span>}
      {r.now && (
        <span className="tnum text-ink-dim">
          · {r.now}
          {liveLabel && <span className="sr-only"> {liveLabel}</span>}
        </span>
      )}
    </Link>
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute start-4 top-1/2 z-10 size-5 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
        <input
          suppressHydrationWarning
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ps(lang, "surfspot.search")}
          aria-label={ps(lang, "surfspot.search")}
          // Suchfeld mit Suchtastatur, ohne Autokorrektur — siehe BeachHubView.
          type="search"
          enterKeyHint="search"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full rounded-2xl glass py-3.5 ps-12 pe-4 text-base text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
        />
      </div>

      {/* Hoefliche Meldung fuer Screenreader — siehe BeachHubView. */}
      {filtered.length === 0 ? (
        <p role="status" className="py-12 text-center text-sm text-ink-dim">{ps(lang, "surfspot.none")}</p>
      ) : grouped && groups ? (
        // Sechs Laenderbloecke offen, der Rest hinter dem Knopf — und in jedem Block drei bis
        // fuenf Spots statt aller 45. Die Suche darueber bleibt der schnelle Weg zu allem.
        <CardGrid className="space-y-3" labelMore={mehr} labelLess={weniger} tag={lang}>
          {groups.map((g) => (
            <section key={g.cc} className="rounded-3xl glass p-5 [content-visibility:auto] [contain-intrinsic-size:auto_320px]">
              <h2 className="text-sm font-semibold text-ink">{g.country}</h2>
              <SuggestRow className="mt-3 flex flex-wrap gap-2" labelMore={mehr} labelLess={weniger} tag={lang}>
                {g.items.map(chip)}
              </SuggestRow>
            </section>
          ))}
        </CardGrid>
      ) : (
        <section className="rounded-3xl glass p-5">
          <div className="flex flex-wrap gap-2">{filtered.map(chip)}</div>
        </section>
      )}
    </div>
  );
}
