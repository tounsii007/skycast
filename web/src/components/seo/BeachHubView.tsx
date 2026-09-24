"use client";

// Client-localized directory of every curated beach/island, grouped by country. SSR renders the
// route language (bare /beach = English x-default for crawlers, /<lang>/beach = that language),
// so the crawlable HTML stays correct; after mount the view re-localizes headings, COUNTRY names
// and BEACH names to the visitor's APP language — so a German user on /beach sees German without
// a redirect. The server page passes lightweight English-name seeds + emits the JSON-LD, so the
// 187 KB travel-data + the locations dataset never reach the client bundle. Mirrors SkiHubView.
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Waves } from "lucide-react";
import { SpriteIcon, WAVES_ID } from "@/components/ui/SpriteIcon";
import { useLocale } from "@/lib/i18n";
import { CardGrid } from "@/components/ui/CardGrid";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedBeachName } from "@/lib/seo/beach-names-l10n";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { indexBucket, indexLetters } from "@/lib/letter-index";
import { HubNearby } from "@/components/seo/HubNearby";
import { seoDict, isRtlLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { showLessLabel } from "@/lib/disclosure-labels";
import { continentOf } from "@/lib/travel";
import { countrySlugFromCode } from "@/lib/slug";
import { BeachScene } from "@/components/seo/BeachScene";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { FaqList } from "@/components/seo/FaqList";

/** Continent-region → URL slug + label key, for the "explore by region" sub-hub links. */
const REGION_SLUG: Record<"EU" | "AS" | "AF" | "AMER" | "OC", string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };
const REGION_MIN = 4;

/** English-name seed for one curated beach/island — the server resolves these; client localizes. */
export interface PlaceSeed {
  cc: string;
  name: string;
  country: string;
  slug: string;
  /** Latitude of the beach. Carried because the region sub-hubs answer a question about
   *  latitude and had no way to answer it — see BeachRegionHub. */
  lat: number;
  /** Laengengrad — gebraucht fuer den gebuendelten Live-Abruf der Sammel-Hubs
   *  (seo/collection-live.ts). Die Listenansicht selbst zeichnet ihn nicht. */
  lon: number;
}

export function BeachHubView({ lang, places, live }: { lang: string; places: PlaceSeed[]; live?: ReactNode }) {
  const { code, tag, t: tApp } = useLocale();
  // SSR + first paint use the route language (deterministic, crawlable); after mount reflect
  // the app locale — gated on `mounted` so there is no hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const loc = mounted ? code : lang;
  const localeTag = mounted ? tag : "en";

  const t = hubStrings(loc);
  const prefix = (SEO_LANGS as readonly string[]).includes(loc) && loc !== "en" ? `/${loc}` : "";
  const dir = isRtlLang(loc) ? "rtl" : "ltr";

  // Group beaches by country, localizing country + beach names. Items keep curated order
  // (most-popular-first per country); countries are sorted by their localized name.
  const byCountry = new Map<string, { cc: string; country: string; items: Array<{ name: string; slug: string }> }>();
  for (const p of places) {
    const g = byCountry.get(p.cc) ?? { cc: p.cc, country: localizedCountry(p.cc, loc, p.country), items: [] };
    g.items.push({ name: localizedBeachName(p.slug, localizedCity(p.name, loc, p.cc), loc as never), slug: p.slug });
    byCountry.set(p.cc, g);
  }
  const groups = [...byCountry.values()].sort((a, b) => a.country.localeCompare(b.country, localeTag));

  // ── Interactive A–Z country filter + beach/country search (client-only; SSR shows everything) ──
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const g of groups) set.add(indexBucket(g.country, loc));
    return set;
  }, [groups, loc]);
  // The bar in the reader's own alphabet (lib/letter-index) — none for Chinese, and "#" only when
  // a country actually files there.
  const barLetters = useMemo(() => {
    const letters = indexLetters(loc);
    return letters ? [...letters, ...(availableLetters.has("#") ? ["#"] : [])] : [];
  }, [loc, availableLetters]);
  // A letter filters to countries whose (localized) name starts with it; the search box matches a
  // beach OR a country name — a country hit keeps all its beaches, else only the matching beaches.
  const filtered = useMemo(() => {
    let gs = groups;
    if (letter) gs = gs.filter((g) => indexBucket(g.country, loc) === letter);
    if (q) {
      gs = gs
        .map((g) => {
          const countryHit = g.country.toLowerCase().includes(q);
          const items = countryHit ? g.items : g.items.filter((it) => it.name.toLowerCase().includes(q));
          return items.length ? { ...g, items } : null;
        })
        .filter((g): g is (typeof groups)[number] => g != null);
    }
    return gs;
  }, [groups, letter, q, loc]);
  const totalBeaches = filtered.reduce((n, g) => n + g.items.length, 0);

  // Region sub-hub links (top beaches by continent / by country), computed from the seeds.
  const regionCounts = new Map<string, number>();
  const countryCounts = new Map<string, string>(); // cc → country (English)
  const ccCounts = new Map<string, number>();
  for (const pl of places) {
    const r = continentOf(pl.cc);
    if (r) regionCounts.set(r, (regionCounts.get(r) ?? 0) + 1);
    ccCounts.set(pl.cc, (ccCounts.get(pl.cc) ?? 0) + 1);
    countryCounts.set(pl.cc, pl.country);
  }
  const continentLinks = (Object.keys(REGION_SLUG) as Array<keyof typeof REGION_SLUG>)
    .map((r) => ({ slug: REGION_SLUG[r], label: t(`beach.continent.${REGION_SLUG[r]}`), count: regionCounts.get(r) ?? 0 }))
    .filter((c) => c.count >= REGION_MIN)
    .sort((a, b) => b.count - a.count);
  const countryLinks = [...ccCounts.entries()]
    .filter(([, n]) => n >= REGION_MIN)
    .sort((a, b) => b[1] - a[1])
    .map(([cc, n]) => ({ cc, slug: countrySlugFromCode(cc), label: localizedCountry(cc, loc, countryCounts.get(cc) ?? cc), count: n }));

  return (
    <div dir={dir} className="space-y-4 pb-6">
      <nav className="text-xs text-ink-dim" aria-label={seoDict(loc as PageLang).breadcrumb}>
        <Link href={prefix ? `${prefix}/` : "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{t("home")}</Link>
        <span className="mx-1.5">/</span>
        <span className="capitalize text-ink-soft">{t("beach.crumb")}</span>
      </nav>

      {/* Hero: animierte Strand-Szene mit H1 + Intro darüber — wie auf den Strand-Detailseiten */}
      <header className="animate-rise relative overflow-hidden rounded-3xl ring-1 ring-white/10">
        {/* The box grows with its text (min-h, content in flow) instead of a fixed h-44: on a phone a
            two-line title plus a three-line intro filled the whole 176 px, pushing the white title up
            into the pale sky where the scrim had already faded — unreadable in the light theme
            (seen 11.09.2026). Now the text always sits in the dark lower band, the scene above it. */}
        <div className="relative flex min-h-52 flex-col justify-end sm:min-h-56">
          <BeachScene />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/5" />
          <div className="relative flex flex-col gap-2 p-5 pt-20 sm:p-6 sm:pt-24">
            {/* Heading FIRST in the DOM, decorative icon after it — order-* keeps the row looking
                identical. Why it matters: seo/heading-icon-order.guard.test.ts. */}
            <div className="flex items-center gap-3">
              {/* `min-w-0` ist hier der Traeger, nicht `break-words`. Die automatische Mindestbreite
                  eines Flex-Kindes ist seine min-content-Breite — also sein LAENGSTES WORT —, und
                  `overflow-wrap: break-word` aendert daran nichts: die Regel wirkt beim Umbruch,
                  nicht bei der Berechnung dieser Mindestbreite. Auf Finnisch heisst die
                  Ski-Ueberschrift "Laskettelukeskusten sää ja lumitilanteet"; bei 320 px ragte sie
                  um 57 px aus ihrem Kasten, und weil der `overflow-hidden` traegt, rollte nichts —
                  sie war schlicht abgeschnitten (gemessen 24.09.2026, hub-audit mit fi). Mit
                  `min-w-0` darf die Ueberschrift schrumpfen, und erst dann greift `break-words`. */}
                <h1 className="order-2 min-w-0 text-2xl font-bold tracking-tight text-white drop-shadow-md text-balance hyphens-auto break-words sm:text-3xl">{t("beach.h1")}</h1>
              <span className="order-1 grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
                <Waves className="size-6 text-white" aria-hidden="true" />
              </span>
            </div>
            <p className="text-sm text-white/85 drop-shadow">{t("beach.intro")}</p>
          </div>
        </div>
      </header>

      {/* ZUERST DIE ANTWORT, dann das Verzeichnis. Diese Seite begann direkt mit dem
          Weltatlas darunter — Kontinente und Länder als Chips, aber kein Weg zu dem, was
          in der Nähe liegt (Befund vom 31.08.2026, dort am Berg-Hub beschrieben und
          ausdrücklich „stellvertretend für die Profi-Seiten"). Client-seitig, weil das
          Ergebnis am Besucher hängt und nicht an der URL — siehe HubNearby. */}
      <HubNearby kind="beach" lang={loc} title={t("beach.nearby")} prefix={prefix} />
      {live}

      <AdBanner />
      <AdMobileBanner />

      {/* ── Explore by region — continent + country sub-hubs ──────────────── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{t("beach.regionExplore")}</h2>
        <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{t("beach.byContinent")}</p>
        <SuggestRow className="flex flex-wrap gap-2">
          {continentLinks.map((c) => (
            <Link key={c.slug} href={`${prefix}/beach-weather/continent/${c.slug}`} className="chip">
              {c.label} <span className="text-ink-dim">{c.count}</span>
            </Link>
          ))}
        </SuggestRow>
        <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{t("beach.byCountry")}</p>
        <SuggestRow className="flex flex-wrap gap-2">
          {countryLinks.map((c) => (
            <Link key={c.slug} href={`${prefix}/beach-weather/country/${c.slug}`} className="group chip-lead">
              <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
              {/* The country name is SERVER-authoritative: it renders in the route language and
                  the served HTML is what crawlers index. lib/region-names.ts pins the four codes
                  whose ICU spelling differs between Node and the browser, so the two agree; this
                  absorbs the residual case of a browser that ships no data for the locale at all
                  (Electron has none for `is`), the same way the other hubs do. */}
              <span suppressHydrationWarning>{c.label}</span> <span className="text-ink-dim">{c.count}</span>
            </Link>
          ))}
        </SuggestRow>
      </section>

      {/* ── Filter: search box + A–Z country jump bar ─────────────────────── */}
      <div className="space-y-3">
        <div className="relative">
          {/* z-10: das Eingabefeld dahinter ist Glas (eigener Stapelkontext) und uebermalte die
              Lupe — dasselbe wie auf dem Event-Hub (v1.26.1), gesehen 22.09.2026. */}
          <Search className="pointer-events-none absolute start-4 top-1/2 z-10 size-5 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
          <input
            suppressHydrationWarning
            value={query}
            onChange={(e) => { setQuery(e.target.value); if (e.target.value) setLetter(null); }}
            placeholder={t("beach.search")}
            aria-label={t("beach.search")}
            // EIN SUCHFELD, DAS SICH ALS SUCHFELD ZU ERKENNEN GIBT. Bis hierher war es ein gewoehnliches
            // Textfeld: die Bildschirmtastatur eines Telefons zeigte darauf eine Eingabetaste statt
            // "Suchen", die Autokorrektur schrieb "Fuerteventura" in "Fuerte Ventura" um, und die
            // Grossschreibung machte aus jedem Wort einen Satzanfang. type="search" bringt ausserdem das
            // Loeschkreuz mit, das auf einem Telefon der einzige bequeme Weg aus einer Suche heraus ist
            // (globals.css gibt ihm die Farben des Themas). (24.09.2026)
            type="search"
            enterKeyHint="search"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-2xl glass py-3.5 ps-12 pe-4 text-base text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
          />
        </div>
        {barLetters.length > 0 && (
        <div className="flex flex-wrap gap-1" role="group" aria-label={t("beach.crumb")}>
          <button
            type="button"
            onClick={() => { setLetter(null); setQuery(""); }}
            aria-pressed={!letter && !q}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${!letter && !q ? "bg-brand/20 text-brand ring-1 ring-brand/40" : "bg-veil text-ink-soft hover:bg-veil hover:text-ink"}`}
          >
            {t("beach.all")}
          </button>
          {barLetters.map((L) => {
            const has = availableLetters.has(L);
            const sel = letter === L;
            return (
              <button
                key={L}
                type="button"
                disabled={!has}
                onClick={() => { setLetter(sel ? null : L); setQuery(""); }}
                aria-pressed={sel}
                className={`min-w-[1.9rem] rounded-lg px-2 py-1 text-xs font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${sel ? "bg-brand/20 text-brand ring-1 ring-brand/40" : has ? "bg-veil text-ink-soft hover:bg-veil hover:text-ink" : "cursor-default text-ink-dim/30"}`}
              >
                {L}
              </button>
            );
          })}
        </div>
        )}
        {/* EINE MELDUNG, DIE AUCH ANKOMMT. Wer mit einem Screenreader tippt, hoerte bis hierher
            nichts: die Liste darunter wurde still ausgetauscht. `role="status"` macht diese Zeile zu
            einer hoeflichen Meldung — sie unterbricht nicht, wird aber vorgelesen, sobald sie sich
            aendert. Sie steht IMMER da und nennt beide Zahlen, deckt also Tippen, Buchstabenfilter
            und das leere Ergebnis mit EINER Meldung ab; die uebrigen Hubs haben keine solche Zeile
            und melden deshalb an ihrem leeren Fall. (24.09.2026) */}
        <p role="status" className="text-xs text-ink-dim tabular-nums">{t("beach.countCountries").replace("{countries}", String(filtered.length)).replace("{beaches}", String(totalBeaches))}</p>
      </div>

      {/* SECHS LAENDERKARTEN, dann ein Knopf. 179 Karten untereinander waren 82 Telefon-
          bildschirme (gemessen 05.09.2026) — und wer ein Land sucht, scrollt nicht 82 Bild-
          schirme, er nimmt die Suche oder die Reihe „nach Land" darueber. Die restlichen
          Karten bleiben im HTML: dieser Hub IST der Verteiler auf 2.405 Strandseiten. */}
      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-dim">{t("beach.none")}</p>
      ) : (
      <CardGrid className="grid gap-4 lg:grid-cols-2" labelMore={tApp("nav.more")} labelLess={showLessLabel(code)} tag={tag}>
        {filtered.map((g) => {
          return (
            <section key={g.cc} className="relative overflow-hidden rounded-3xl glass p-5 [content-visibility:auto] [contain-intrinsic-size:auto_320px]">

              {/* Kopf in der Form der Ortsseiten-Karten (v1.33.42): 14-px-Ueberschrift, kleine Flagge,
                  neutrale Anzahl. Hier standen ein farbiger Kontinent-Verlauf, eine Flagge im Kasten,
                  ein 16-18-px-Laendername und eine farbige Trennlinie — die einzige Kartenart der App
                  mit eigenem Kopf (21.09.2026). */}
              <div className="relative flex items-center justify-between gap-3">
                <h2 className="flex min-w-0 items-center gap-2">
                  <Flag code={g.cc} className="size-4 shrink-0 rounded-[3px]" />
                  {/* KEIN DECKEL AUF EINER UEBERSCHRIFT. Der Name stand mit `truncate` da: bei 320 px
                      bleiben ihm nach Polsterung, Flagge und Zaehler 167 px, "Vereinigte Arabische
                      Emirate" braucht 200, "Kongon demokraattinen tasavalta" sogar drei Zeilen
                      (gemessen 24.09.2026, hub-audit, de und fi). Eine Kachel in einem dichten
                      Raster braucht einen Deckel, damit die Reihen gleich hoch bleiben — diese
                      Karte steht in einem Raster mit freier Zeilenhoehe und hat keinen Grund dazu.
                      Der Zaehler bleibt shrink-0: es wandert nichts, die Karte wird hoeher. */}
                  <span className="hyphens-auto text-sm font-semibold leading-snug text-ink">{g.country}</span>
                </h2>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-veil px-2 py-0.5 text-[11px] font-semibold tabular-nums text-ink-dim">
                  <SpriteIcon id={WAVES_ID} className="size-3" />
                  {g.items.length}
                </span>
              </div>


              {/* Strand-Chips — drei bis fuenf, und ein Knopf fuer die uebrigen. Die Karte
                  fuehrt DIESES Land vollstaendig und schreibt seine Zahl ins Abzeichen
                  daneben; drei von 25 ohne Weg zum Rest waeren ein abgeschnittener Satz. */}
              <SuggestRow className="relative mt-3 flex flex-wrap gap-2" tight labelMore={tApp("nav.more")} labelLess={showLessLabel(code)} tag={tag}>
                {g.items.map((it) => (
                  <Link key={it.slug} href={`${prefix}/beach-weather/${it.slug}`} className="group link-chip">
                    {it.name}                  </Link>
                ))}
              </SuggestRow>
            </section>
          );
        })}
      </CardGrid>
      )}

      {/* Ad zone 2 — tablet/desktop rectangle + a phone banner between the country grid and
          the FAQ (the rectangle is invisible on phones, where ~three quarters of the visits
          are). Suppressed when the continent filter matches no countries: an empty "none"
          listing must not carry ads. */}
      {filtered.length > 0 && (
        <>
          <AdRectangle />
          <AdMobileBanner />
        </>
      )}

      {/* FAQ — crawlable Q&A that matches the faqLd() emitted by the server page. */}
      <FaqList heading={t("beach.faqTitle")} faqs={[1, 2, 3].map((n) => ({ q: t(`beach.faqQ${n}`), a: t(`beach.faqA${n}`) }))} />

      {/* Ad zone 3 — desktop-only before-footer leaderboard (the 3rd unit on large screens).
          Also gated on a non-empty listing, so the "none" state stays ad-free. */}
      {filtered.length > 0 && <AdBanner visibilityClassName="hidden lg:block" />}
    </div>
  );
}
