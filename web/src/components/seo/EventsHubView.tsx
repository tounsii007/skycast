"use client";

// Client index for /event-weather. The server computes each event's CURRENT edition (exact
// dates, lifecycle phase, countdown) and emits English JSON-LD; this view renders the cards
// in the app locale. Events are pre-sorted by the server (soonest first), so the hub always
// leads with what's happening now or next.
import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { m as motion, useReducedMotion, type Variants } from "framer-motion";
import { SpriteIcon, CALENDAR_DAYS_ID, MAP_PIN_ID, MUSIC_ID } from "@/components/ui/SpriteIcon";
import { CalendarDays, PartyPopper, Music, TreePine, Sparkles, Snowflake, Flag, Bike, Footprints, Trophy, Waves, Flame, Flower2, Drama, Goal, Search } from "lucide-react";
import { ViewHero } from "@/components/seo/ViewHero";
import { useLocale, localeTag } from "@/lib/i18n";
import { DisclosureButton } from "@/components/ui/DisclosureButton";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { dtf } from "@/lib/intl-cache";
import { fmtNum } from "@/lib/units";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { Flag as CountryFlag } from "@/components/ui/Flag";
import type { EventPhase } from "@/lib/seo/event-schedule";
import type { EventTheme } from "@/lib/seo/event-theme";
import { AdInArticle, AdMobileBanner } from "@/components/ads";
import { FaqList } from "@/components/seo/FaqList";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { showLessLabel } from "@/lib/disclosure-labels";
import { regionHubLd } from "@/lib/seo/jsonld";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { frInterpolate } from "@/lib/seo/fr-liaison";
import { wideRange } from "@/lib/i18n-punctuation";

// Theme → a representative icon + accent colour, so every hub card carries a small visual cue
// matching its event page's hero scene. Purely presentational (no i18n).
const THEME_UI: Record<EventTheme, { Icon: typeof Music; accent: string }> = {
  festival: { Icon: PartyPopper, accent: "#ff7ea8" },
  carnival: { Icon: Drama, accent: "#fbbf24" },
  music: { Icon: Music, accent: "#f472b6" },
  christmas: { Icon: TreePine, accent: "#e11d48" },
  newyear: { Icon: Sparkles, accent: "#ffd24a" },
  winter: { Icon: Snowflake, accent: "#38bdf8" },
  motorsport: { Icon: Flag, accent: "#ef4444" },
  cycling: { Icon: Bike, accent: "#facc15" },
  running: { Icon: Footprints, accent: "#f97316" },
  racket: { Icon: Trophy, accent: "#84cc16" },
  water: { Icon: Waves, accent: "#22b8cf" },
  balloon: { Icon: Sparkles, accent: "#ef4444" },
  lantern: { Icon: Flame, accent: "#ffb54a" },
  flower: { Icon: Flower2, accent: "#fb7185" },
  fire: { Icon: Flame, accent: "#fb923c" },
  stadium: { Icon: Goal, accent: "#22c55e" },
  default: { Icon: CalendarDays, accent: "#9fb2d6" },
};

export interface HubCard {
  slug: string;
  name: string;
  city: string;
  countryCode: string;
  country: string;
  /** Region key (europe/africa/northAmerica/…) for grouping + the evh.reg.<key> label. */
  region: string;
  /** Hero theme (drives the card's icon + accent, matching the event page's scene). */
  theme: EventTheme;
  /** Coarse category for the filter chips (sports / music / festivals). */
  category: "sports" | "music" | "festivals";
  start: string; // ISO
  end: string; // ISO
  year: number;
  phase: EventPhase;
  daysUntil: number;
}

/** A country event-hub cross-link; the view localizes `name` after mount (like the card countries). */
export interface RelatedCountryLink {
  cc: string;
  slug: string;
  name: string;
  count: number;
}
/** A continent event-hub cross-link; the label comes from the evh.reg.<key> string. */
export interface RelatedContinentLink {
  key: string;
  slug: string;
  count: number;
}
/** Three cross-link lists shown at the foot of a region sub-hub (internal linking / SEO). */
export interface RelatedEventHubs {
  neighbors: RelatedCountryLink[];
  european: RelatedCountryLink[];
  continents: RelatedContinentLink[];
}

// Fixed continent order for the grouped sections + jump-nav.
const REGION_ORDER = ["europe", "africa", "northAmerica", "southAmerica", "asia", "oceania", "other"] as const;

const interp = (s: string, p: Record<string, string>, lang?: string) =>
  lang === "fr" ? frInterpolate(s, p, false) : s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
const atUTC = (iso: string) => new Date(`${iso}T00:00:00Z`);

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };

// Region key → URL slug for the "explore by region" sub-hub links (must match lib/seo/event-region).
const REGION_KEY_TO_SLUG: Record<string, string> = { europe: "europe", africa: "africa", northAmerica: "north-america", southAmerica: "south-america", asia: "asia", oceania: "oceania" };
const EVENT_REGION_MIN = 4;
const EVENT_COUNTRY_MIN = 8;

/**
 * Ein Regionsblock: sechs Karten, dann ein Knopf.
 *
 * Eigene Komponente, weil der Zustand zur REGION gehoert — /de/event-weather fuehrt fuenf
 * Bloecke, und wer Europa aufklappt, will nicht auch Asien aufgeklappt haben. Die Liste
 * behaelt ihre Listensemantik und ihre gestaffelte Einblendung; gedeckelt wird ueber
 * `hub-grid` in globals.css, also per CSS und damit schon vor der Hydration.
 */
function RegionBlock({
  region,
  heading,
  items,
  renderCard,
  itemVariants,
  mehr,
  weniger,
  tag,
}: {
  region: string;
  heading: string;
  items: HubCard[];
  renderCard: (c: HubCard) => React.ReactNode;
  itemVariants: Variants;
  mehr: string;
  weniger: string;
  tag: string;
}) {
  const [offen, setOffen] = useState(false);
  const versteckt = Math.max(0, items.length - 6);
  return (
    <motion.section id={`reg-${region}`} variants={itemVariants} className="scroll-mt-20" aria-label={heading}>
      <h2 className="mb-2.5 text-sm font-semibold text-ink">{heading}</h2>
      {/* grid-cols-1 (= minmax(0,1fr)), not the implicit `auto` track: an auto column sizes to
          its widest card's max-content, so one long event name made every card 439 px wide on a
          390 px phone and the whole page scrolled sideways (measured v1.26.1: 624 px). */}
      <motion.ul variants={container} className={`grid grid-cols-1 gap-2.5 sm:grid-cols-2 hub-grid${offen ? " hub-grid-open" : ""}`}>
        {items.map(renderCard)}
      </motion.ul>
      {versteckt > 0 && (
        <DisclosureButton
          open={offen}
          onToggle={() => setOffen((o) => !o)}
          labelMore={mehr}
          labelLess={weniger}
          count={offen ? undefined : fmtNum(versteckt, tag)}
          className="mt-3"
        />
      )}
    </motion.section>
  );
}

// `lang` (optional): passed by the localized /<lang>/event-weather route. The provider resolves
// the visitor's language in a layout effect, so useLocale() returns "en" during SSR — which a
// visitor never sees but a crawler only ever sees. With an explicit lang the ~12,000 words of
// SSR HTML are already in the route's language. The un-prefixed /event-weather omits it and keeps
// the client-localized behaviour unchanged.
export function EventsHubView({ cards, children, lang, regionName, related, intro, faq, faqHeading }: { cards: HubCard[]; children?: React.ReactNode; lang?: string; regionName?: string; related?: RelatedEventHubs; intro?: string[]; faq?: { q: string; a: string }[]; faqHeading?: string }) {
  const loc = useLocale();
  const tRoute = useRouteDict();
  const code = lang ?? loc.code;
  const t = lang ? tRoute : loc.t;
  const tag = lang ? localeTag(lang) : loc.tag;
  const reduce = useReducedMotion() ?? false;
  // localizedCity/localizedCountry use Intl.DisplayNames, whose ICU data differs between Node
  // (SSR) and the browser for some places (e.g. "Hong Kong SAR China" vs "Hong Kong"). That was
  // handled by rendering the server-provided ENGLISH seed names until after mount, to keep a
  // mismatch from making React regenerate the tree and replay the entrance animation. But it
  // also put those English names in the served HTML: /de/event-weather listed "Germany" and
  // "Turkey" under German copy, which is what crawlers index and what a no-JS visitor keeps.
  // `code` is the ROUTE language on a /<lang>/ page, so the server already knows the right one;
  // suppressHydrationWarning on the affected text nodes stops the regeneration instead — it
  // tells React to leave that text as served rather than patch it.
  const item = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.35, ease: [0.2, 0.8, 0.2, 1] as const } },
  };

  const dayMonth = { day: "numeric", month: "short", timeZone: "UTC" } as const;
  const dateLabel = (c: HubCard) => {
    const s = dtf(tag, dayMonth).format(atUTC(c.start));
    const e = dtf(tag, { ...dayMonth, year: "numeric" }).format(atUTC(c.end));
    return c.start === c.end ? e : wideRange(s, e, tag);
  };
  const badge = (c: HubCard) =>
    c.phase === "running"
      ? t("ev.runningNow")
      : c.daysUntil <= 0
        ? t("ev.startsToday")
        : c.daysUntil === 1
          ? t("ev.startsTomorrow")
          : interp(t("ev.countdown"), { days: fmtNum(c.daysUntil, tag) }, code);

  // Category filter (client-side): All / Sport / Music / Festivals. Only categories that
  // actually have events get a chip.
  const [filter, setFilter] = useState<"all" | "sports" | "music" | "festivals">("all");
  const FILTERS = [
    { key: "all", label: t("evh.filterAll") },
    { key: "sports", label: t("evh.filterSports") },
    { key: "music", label: t("evh.filterMusic") },
    { key: "festivals", label: t("evh.filterFestivals") },
  ] as const;
  const filterCount = (k: (typeof FILTERS)[number]["key"]) => (k === "all" ? cards.length : cards.filter((c) => c.category === k).length);

  // Search (client): matches the event name, its city or its country — localized or English.
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = useMemo(() => {
    const cat = filter === "all" ? cards : cards.filter((c) => c.category === filter);
    if (!q) return cat;
    return cat.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        localizedCity(c.city, code).toLowerCase().includes(q) ||
        localizedCountry(c.countryCode, code, c.country).toLowerCase().includes(q),
    );
  }, [cards, filter, q, code]);

  // Group (filtered) cards by region (cards arrive already sorted soonest-first, so each group
  // stays sorted). Only regions that actually have events get a section + a jump-nav chip.
  const groups = REGION_ORDER.map((r) => ({ region: r, items: visible.filter((c) => c.region === r) })).filter((g) => g.items.length > 0);

  // Send visitors to the detail page in THEIR language. Every event now has a /<lang>/ twin, and
  // the un-prefixed URL is the English x-default — so without a prefix a German visitor would
  // land on the English page. `code` is a locale from LOCALES, and en/en-US are the two that
  // have no prefixed route.
  const langPrefix = code === "en" || code === "en-US" ? "" : `/${code}`;

  // The region sub-hubs answered nothing: the FAQ below was gated on `!regionName`, and the four
  // region routes pass regionName, so ~1,300 indexable URLs shipped a list and no prose. They get
  // the same three region-named questions as the beach/ski/surf/mountain/best-time region hubs,
  // through the same ps() keys and the same regionHubLd, so the event vertical stops being the
  // odd one out. The main hub keeps its route-supplied copy and its route-emitted JSON-LD.
  const psLang: PageLang = isSeoLang(code.split("-")[0]) ? (code.split("-")[0] as PageLang) : "en";
  const regionFaqs = regionName
    ? ([1, 2, 3] as const).map((i) => ({
        q: ps(psLang, `rhub.event.faqQ${i}`, { region: regionName }),
        a: ps(psLang, `rhub.event.faqA${i}`, { region: regionName }),
      }))
    : undefined;
  const faqItems = faq ?? regionFaqs;
  const regionLd = regionName
    ? regionHubLd({
        homeLabel: ps(psLang, "common.weatherForecast"),
        homeUrl: langPrefix || "/",
        hubLabel: t("evh.heading"),
        hubUrl: `${langPrefix}/event-weather`,
        regionName,
        listName: interp(t("evh.regionH1"), { region: regionName }, code),
        items: cards.map((c) => ({ name: c.name, url: `${langPrefix}/event-weather/${c.slug}` })),
        faqs: regionFaqs,
      })
    : null;

  // Region sub-hub cross-links (top events by continent / by top country), from the cards. Only
  // shown on the main hub (not the region sub-hubs, which pass regionName).
  const regionCounts = new Map<string, number>();
  const ccCounts = new Map<string, number>();
  const ccCountry = new Map<string, string>();
  for (const c of cards) {
    regionCounts.set(c.region, (regionCounts.get(c.region) ?? 0) + 1);
    ccCounts.set(c.countryCode, (ccCounts.get(c.countryCode) ?? 0) + 1);
    ccCountry.set(c.countryCode, c.country);
  }
  const continentLinks = Object.entries(REGION_KEY_TO_SLUG)
    .map(([key, slug]) => ({ slug, label: t(`evh.reg.${key}`), count: regionCounts.get(key) ?? 0 }))
    .filter((c) => c.count >= EVENT_REGION_MIN)
    .sort((a, b) => b.count - a.count);
  const countryLinks = [...ccCounts.entries()]
    .filter(([, n]) => n >= EVENT_COUNTRY_MIN)
    .sort((a, b) => b[1] - a[1])
    .map(([cc, n]) => ({ cc, slug: countrySlugFromCode(cc), label: localizedCountry(cc, code, ccCountry.get(cc) ?? cc), count: n }));

  const renderCard = (c: HubCard) => {
    const ui = THEME_UI[c.theme] ?? THEME_UI.default;
    return (
      <motion.li key={c.slug} variants={item}>
        <Link
          href={`${langPrefix}/event-weather/${c.slug}`}
          // Short utility classes and sprite icons: this card repeats 722 times, and its long class
          // strings plus two inline lucide SVGs were a third of the page (see globals.css / SpriteIcon).
          className="group event-card"
          // The theme colour once, as a custom property: event-stripe / event-tile read it.
          style={{ ["--a" as string]: ui.accent }}
        >
          {/* Accent bar + themed icon chip (the icon inherits the tile's colour) */}
          <span className="event-stripe" aria-hidden="true" />
          <span className="event-tile" aria-hidden="true">
            {c.theme === "music" ? <SpriteIcon id={MUSIC_ID} className="size-5" /> : <ui.Icon className="size-5" />}
          </span>
          <div className="min-w-0 flex-1">
            {/* DAS ABZEICHEN RUTSCHT UNTER DEN NAMEN, WENN DIE ZEILE ENG WIRD. Es stand rechts
                in der Kartenzeile und war dort nicht verhandelbar (`shrink-0`): gemessen am
                24.09.2026 bei 320 px nimmt "Findet gerade statt" 141 px einer 288 px breiten
                Karte, und nach Streifen, Kachel und Abstaenden blieben dem Namen 57 px — ein
                Wort. Jetzt teilen sich Name und Abzeichen EINE umbrechende Zeile: der Name
                fordert mindestens 10 rem, und sobald beide zusammen nicht mehr passen, faellt
                das Abzeichen auf die naechste Zeile und der Name bekommt die ganze Breite.
                Auf dem Schreibtisch (419 px Textspalte) bleibt alles, wie es war. */}
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
              <div className="event-title min-w-40 flex-1">{/\b\d{4}\b/.test(c.name) ? c.name : `${c.name} ${c.year}`}</div>
              <span className="event-badge">{badge(c)}</span>
            </div>
            {/* ZWEI GRUPPEN, DIE NEBENEINANDER STEHEN ODER UNTEREINANDER. Datum und Ort waren
                EINE Zeichenkette mit einem Mittelpunkt dazwischen, mit `truncate` am Ende:
                "3. Okt. – 11. Okt. 2026 · Albuquerque, Vereinigte Staaten" braucht 343 px und
                hatte bei 320 px 186 (gemessen 24.09.2026). Eine umbrechende Zeile loest das
                nicht, solange beides EIN Element ist — also sind es jetzt zwei, jedes mit
                eigenem Symbol. Auf 419 px Textspalte stehen sie nebeneinander wie zuvor,
                darunter untereinander, und keines von beiden wird gekuerzt. */}
            <div className="event-meta flex-wrap gap-x-3 gap-y-1">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <SpriteIcon id={CALENDAR_DAYS_ID} className="size-3.5 text-brand" />
                <span suppressHydrationWarning className="truncate">{dateLabel(c)}</span>
              </span>
              <span className="inline-flex min-w-0 items-start gap-1.5">
                <SpriteIcon id={MAP_PIN_ID} className="mt-0.5 size-3.5 text-brand" />
                {/* Zwei Zeilen: "Albuquerque, Vereinigte Staaten" braucht 196 px und hat bei
                    320 px 186 (gemessen 24.09.2026) — und auf Japanisch, wo `truncate` mitten im
                    Wort endet, ebenso. Die Zeile steht ohnehin allein, sobald die Karte schmal
                    wird, also kostet die zweite Zeile nur die Faelle, die sie brauchen.
                    One string, not two JSX pieces: React separates adjacent text with <!-- -->. */}
                <span suppressHydrationWarning className="line-clamp-2">{`${localizedCity(c.city, code)}, ${localizedCountry(c.countryCode, code, c.country)}`}</span>
              </span>
            </div>
          </div>
        </Link>
      </motion.li>
    );
  };

  return (
    <motion.div className="space-y-4 pb-6" variants={container} initial="hidden" animate="show">
      {regionLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: regionLd }} />}
      <motion.nav variants={item} className="text-xs text-ink-dim" aria-label={t("lbl.breadcrumb")}>
        <Link href={langPrefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{t("ev.home")}</Link>
        <span className="mx-1.5">/</span>
        {regionName ? (
          <>
            <Link href={`${langPrefix}/event-weather`} className="inline-flex min-h-6 items-center transition hover:text-ink">{t("evh.heading")}</Link>
            <span className="mx-1.5">/</span>
            <span className="text-ink-soft">{regionName}</span>
          </>
        ) : (
          <span className="text-ink-soft">{t("evh.heading")}</span>
        )}
      </motion.nav>

      <motion.div variants={item}>
        <ViewHero
          view="events"
          title={regionName ? interp(t("evh.regionH1"), { region: regionName }, code) : t("evh.heading")}
          summary={regionName ? interp(t("evh.regionLead"), { region: regionName, count: String(cards.length) }, code) : t("evh.intro")}
        />
      </motion.div>

      {/* Search — filters by event name, city or country. */}
      <motion.div variants={item} className="relative">
        {/* z-10: the input comes after the icon and its glass fill painted over it — the field
            showed no magnifier at all. */}
        <Search className="pointer-events-none absolute start-4 top-1/2 z-10 size-5 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
        <input
          suppressHydrationWarning
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("evh.search")}
          aria-label={t("evh.search")}
          // Suchfeld mit Suchtastatur, ohne Autokorrektur — siehe BeachHubView.
          type="search"
          enterKeyHint="search"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full rounded-2xl glass py-3.5 ps-12 pe-4 text-base text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
        />
      </motion.div>

      {/* Category filter chips (All / Sport / Music / Festivals). */}
      <motion.div variants={item} className="flex flex-wrap gap-2" role="tablist" aria-label={t("evh.heading")}>
        {FILTERS.filter((f) => filterCount(f.key) > 0).map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${active ? "bg-brand text-on-brand shadow-sm" : "glass text-ink-soft hover:text-ink hover:ring-1 hover:ring-brand/30"}`}
            >
              {/* opacity-80, not -70: on the brand fill the count sat at 4.48:1 (ui-audit 12.09.2026). */}
              {/* Hoefliche Meldung fuer Screenreader — siehe BeachHubView. */}
              {f.label} <span className={active ? "opacity-80" : "text-ink-dim"}>{fmtNum(filterCount(f.key), tag)}</span>
            </button>
          );
        })}
      </motion.div>

      {/* Explore by region — continent + top-country sub-hubs (main hub only). */}
      {!regionName && (continentLinks.length > 0 || countryLinks.length > 0) && (
        <motion.section variants={item} className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{t("evh.regionExplore")}</h2>
          {continentLinks.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{t("evh.byContinent")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {continentLinks.map((c) => (
                  <Link key={c.slug} href={`${langPrefix}/event-weather/continent/${c.slug}`} className="chip">
                    <span suppressHydrationWarning>{c.label}</span> <span className="text-ink-dim">{fmtNum(c.count, tag)}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
          {countryLinks.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{t("evh.byCountry")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {countryLinks.map((c) => (
                  <Link key={c.slug} href={`${langPrefix}/event-weather/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><CountryFlag code={c.cc} /></span>
                    <span suppressHydrationWarning>{c.label}</span> <span className="text-ink-dim">{fmtNum(c.count, tag)}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
        </motion.section>
      )}

      {/* Region jump-nav — anchors to each continent section. */}
      {groups.length > 1 && (
        // No `suggest-row` cap: a jump-nav of ~6 continent anchors must show every target (it hid
        // all but three on a phone, with nothing to open it).
        <motion.nav variants={item} className="flex flex-wrap gap-2" aria-label={t("evh.heading")}>
          {groups.map((g) => (
            <a key={g.region} href={`#reg-${g.region}`} className="rounded-full glass px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:text-ink hover:ring-1 hover:ring-brand/30">
              {t(`evh.reg.${g.region}`)} <span className="text-ink-dim">{g.items.length}</span>
            </a>
          ))}
        </motion.nav>
      )}

      {/* This hub carried NO ad at all — the longest page on the site (~12,000 words across every
          region) earned nothing. Two units now sit BETWEEN region sections, never inside one, so
          no event list is ever interrupted mid-grid. Phones additionally get an inline banner
          after the first region: the page is an extremely long scroll on a phone, so mobile ends
          up with 3 units against 2 on desktop — deliberately, since ~72 % of visits are phones. */}
      {groups.length === 0 && (
        <motion.p role="status" variants={item} className="py-12 text-center text-sm text-ink-dim">{t("evh.none")}</motion.p>
      )}

      {groups.map((g, i) => (
        <Fragment key={g.region}>
          <RegionBlock
            region={g.region}
            heading={t(`evh.reg.${g.region}`)}
            items={g.items}
            renderCard={renderCard}
            itemVariants={item}
            mehr={loc.t("nav.more")}
            weniger={showLessLabel(code)}
            tag={tag}
          />
          {i === 0 && groups.length > 1 && (
            <motion.div variants={item}>
              <AdMobileBanner />
              <AdInArticle />
            </motion.div>
          )}
          {i === 2 && groups.length > 3 && (
            <motion.div variants={item}><AdInArticle /></motion.div>
          )}
        </Fragment>
      ))}

      {/* Related event hubs — foot-of-page internal linking on the region sub-hubs: neighbouring
          countries (non-European hubs only), European country hubs, and the continent hubs. */}
      {related && (related.neighbors.length > 0 || related.european.length > 0 || related.continents.length > 0) && (
        <motion.section variants={item} className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{t("evh.relatedExplore")}</h2>

          {related.neighbors.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{t("evh.neighborHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.neighbors.map((c) => (
                  <Link key={c.slug} href={`${langPrefix}/event-weather/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><CountryFlag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, code, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, tag)}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.european.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{t("evh.europeHubs")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.european.map((c) => (
                  <Link key={c.slug} href={`${langPrefix}/event-weather/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><CountryFlag code={c.cc} /></span>
                    <span suppressHydrationWarning>{localizedCountry(c.cc, code, c.name)}</span> <span className="text-ink-dim">{fmtNum(c.count, tag)}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}

          {related.continents.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{t("evh.byContinent")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {related.continents.map((c) => (
                  <Link key={c.slug} href={`${langPrefix}/event-weather/continent/${c.slug}`} className="chip">
                    {t(`evh.reg.${c.key}`)} <span className="text-ink-dim">{fmtNum(c.count, tag)}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
        </motion.section>
      )}

      {/* Rich SSR intro — the main hub only. Prose passed from the route (event-hub-i18n), so it is
          already in the route's language at SSR and never leaks English onto a localized twin.
          Since v1.26.1 it sits down here, before the FAQ, in a card: above the search it was two
          ~120-word paragraphs between the hero and the first event, a wall on a phone. Same words,
          same server HTML — only the order changed, so the page opens with search and filters. */}
      {intro && intro.length > 0 && !regionName && (
        <motion.section variants={item} className="space-y-3 rounded-3xl glass p-5 text-sm leading-relaxed text-ink-soft">
          {intro.map((p, i) => (<p key={i}>{p}</p>))}
        </motion.section>
      )}

      {/* FAQ. The main hub renders route-supplied copy (event-hub-i18n), mirrored as FAQPage
          JSON-LD in the route; a region sub-hub renders its own region-named questions and
          carries the matching JSON-LD itself, since its route emits none. */}
      {faqItems && faqItems.length > 0 && (
        <FaqList faqs={faqItems} lang={psLang} heading={faqHeading} />
      )}

      {children && <motion.div variants={item}>{children}</motion.div>}
    </motion.div>
  );
}
