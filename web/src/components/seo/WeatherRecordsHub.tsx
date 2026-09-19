import type { Metadata } from "next";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { allCountriesDetailed } from "@/lib/db/seo";
import { localizedCountry } from "@/lib/place-i18n";
import { tstr } from "@/lib/i18n-server";
import { localizedHreflang } from "@/lib/seo/i18n-seo";
import { hasWeatherRecordsLocale } from "@/lib/seo/weather-records-i18n";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { continentOf } from "@/lib/travel";
import { continentAccent } from "@/lib/seo/continent-accent";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { ogCityImage } from "@/lib/seo/og-url";

// Hub / distributor for the per-country /weather-records/<slug> leaves. The PRO_NAV "records"
// entry links to /weather-records, but only the country leaves existed — so the hub itself 404'd
// (unlike every sibling hub: severe-weather, weather-countries, best-weather all ship an index).
// This restores it. Shared by the bare EN route and its /<lang>/ twin. Localized via nav.records +
// records.hubIntro + the beach.continent.* headings, and country names via localizedCountry.

const PATH = "/weather-records";

// continentOf() region code → localized-heading slug + display order (Europe first, then the
// Americas, Asia, Africa, Oceania — matches the outlook / beach hubs).
const REGION_SLUG: Record<string, string> = { EU: "europe", AMER: "americas", AS: "asia", AF: "africa", OC: "oceania" };
const REGION_ORDER = ["EU", "AMER", "AS", "AF", "OC"];

/** Translated exactly where the country LEAVES are (so the hub's hreflang cluster matches its
 *  children); English is the canonical base. */
const recordsHubTranslated = (l: string): boolean => l !== "en" && hasWeatherRecordsLocale(l);

/** Localized <head>: a translated language self-canonicals with a reciprocal hreflang cluster;
 *  everything else canonicalises back to the English /weather-records. */
export function weatherRecordsHubMetadata(lang: string): Metadata {
  const translated = recordsHubTranslated(lang);
  // Bare title — the root layout's `%s — Weathervio` template adds the brand suffix to the
  // document <title>; OG/Twitter get the branded form explicitly (no template applies there).
  const title = tstr(lang, "nav.records");
  const branded = `${title} — Weathervio`;
  const description = `Live weather extremes by country — the hottest, coldest, windiest and wettest cities right now, ranked. Pick a country for its current records.`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${PATH}`;
  // The hub shipped no og:image (an openGraph block without `images` also suppresses the
  // root card), so a share of the extremes hub previewed as plain text.
  const images = ogCityImage(title, "", lang, branded, { kind: "records" });
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(PATH, SITE_URL, recordsHubTranslated) },
    openGraph: { title: branded, description, url: canonical, siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title: branded, description, images },
  };
}

/** The hub body — a gradient hero, an SSR example outlook (so a crawler sees DATA, not just links),
 *  and the crawlable country grid grouped by continent with flags, bridging to every leaf. */
export async function WeatherRecordsHub({ lang }: { lang: string }) {
  const countries = (await allCountriesDetailed())
    .map((c) => ({ slug: c.slug, cc: c.cc, name: localizedCountry(c.cc, lang, c.name) }))
    .filter((c) => c.slug && c.name)
    .sort((a, b) => a.name.localeCompare(b.name));
  const prefix = lang === "en" ? "" : `/${lang}`;
  const t = hubStrings(lang);
  const title = tstr(lang, "nav.records");

  // Group the countries by continent, preserving the name-sort inside each group.
  const byRegion = new Map<string, typeof countries>();
  for (const c of countries) {
    const r = continentOf(c.cc) as string;
    if (!REGION_SLUG[r]) continue;
    let arr = byRegion.get(r);
    if (!arr) { arr = []; byRegion.set(r, arr); }
    arr.push(c);
  }
  const groups = REGION_ORDER.filter((r) => (byRegion.get(r)?.length ?? 0) > 0).map((r) => ({
    key: r,
    label: t(`beach.continent.${REGION_SLUG[r]}`),
    items: byRegion.get(r)!,
  }));

  // The hub answered no questions of its own: it is the page people reach when they search for
  // "weather records", and the one thing they most often want is the distinction between the live
  // extremes ranked here and the all-time records that live on the climate pages.
  const faqs = ([1, 2, 3] as const).map((i) => ({
    q: ps(lang as never, `records.hub.faqQ${i}`),
    a: ps(lang as never, `records.hub.faqA${i}`),
  }));

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript([faqLd(faqs)]) }} />
      <ViewBreadcrumb titleKey="nav.records" lang={lang === "en" ? undefined : lang} />

      {/* Hero — warm records/podium gradient with an award glyph. */}
      <header className="animate-rise relative overflow-hidden rounded-3xl ring-1 ring-veil-strong">
        <div className="relative min-h-40 p-5 sm:p-6" style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--color-warn) 20%, transparent), #ff54701f 45%, transparent)" }}>
          <div className="pointer-events-none absolute -right-10 -top-10 size-56 rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--color-warn) 33%, transparent), transparent 70%)" }} aria-hidden="true" />
          <div className="relative flex h-full flex-col justify-end gap-2">
            {/* Heading FIRST in the DOM, decorative icon after it — order-* keeps the row looking
                identical. Why it matters: seo/heading-icon-order.guard.test.ts. */}
            <div className="flex items-center gap-3">
              <h1 className="order-2 text-2xl font-bold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{title}</h1>
              <span className="order-1 grid size-11 shrink-0 place-items-center rounded-2xl ring-1 ring-veil-strong" style={{ background: "color-mix(in srgb, var(--color-warn) 15%, transparent)", color: "var(--color-warn)" }}>
                <Trophy className="size-6" aria-hidden="true" />
              </span>
            </div>
            <p className="text-sm text-ink-soft">{t("records.hubIntro")}</p>
          </div>
        </div>
      </header>

      {/* SSR live example so the hub carries real forecast DATA (non-thin), like the severe hub.
          English only: ViewExampleForecast is written in English ("Example for Berlin …", "Day",
          "Conditions", English weekdays), and the 34 localized hubs showed it verbatim (15.09.2026).
          The localized severe hub has no example either. */}
      {lang === "en" && <ViewExampleForecast variant="conditions" heading={title} />}

      {/* Und fuer die anderen 33 Sprachen: derselbe Zweck, aber lokalisiert.
          Am 19.09.2026 live nachgemessen trug /de/weather-records 126 Woerter Fliesstext und
          NULL Messwerte — der englische Beispielblock darueber erscheint dort ja bewusst nicht,
          und damit blieb von „die heissesten, kaeltesten, windigsten Staedte GERADE JETZT",
          was die Seitenbeschreibung verspricht, genau nichts uebrig. ViewHubLive zeigt zwoelf
          Staedte mit ihrem Wert und einen Absatz aus eben diesen Zahlen — auf einer Seite ueber
          Extreme ist das nicht Beiwerk, sondern ihr Gegenstand. */}
      <ViewHubLive view="records" lang={lang} total={null} />

      <AdBanner />
      <AdMobileBanner />

      {/* Country grid grouped by continent, each pill a flag + name with a continent-accent edge. */}
      {groups.map((g, gi) => (
        <section key={g.key} className="animate-rise rounded-3xl glass p-5" style={{ animationDelay: `${gi * 0.05}s` }} aria-label={g.label}>
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-dim">{g.label}</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {g.items.map((c) => {
              const accent = continentAccent(c.cc);
              return (
                <Link
                  key={c.slug}
                  href={`${prefix}${PATH}/${c.slug}`}
                  className="group relative flex items-center gap-2 overflow-hidden rounded-2xl bg-veil py-2.5 pe-2.5 ps-3.5 transition duration-200 hover:-translate-y-0.5 hover:bg-veil-strong hover:ring-1 hover:ring-veil-strong"
                >
                  {/* Inset pill, not an edge-to-edge bar: clipped by the chip's rounded-2xl corners the
                      full-height stripe read as a "(" before every flag. The name gets more room (13 px,
                      a 24 px flag tile, tighter gaps) and wraps with real hyphenation instead of
                      truncating — "Deutschland" and "Griechenland" fit a 375 px phone on one line,
                      "Bosnien und Herzegowina" on two (check of 12.09.2026). */}
                  <span className="absolute inset-y-2.5 start-1 w-1 rounded-full" style={{ background: accent }} aria-hidden="true" />
                  <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-md bg-veil text-sm ring-1 ring-veil-strong"><Flag code={c.cc} /></span>
                  <span className="line-clamp-2 min-w-0 flex-1 hyphens-auto text-[13px] font-medium leading-tight text-ink-soft transition group-hover:text-ink">{c.name}</span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      <FaqList faqs={faqs} lang={lang} />

      <AdBanner />
      <AdMobileBanner />
    </div>
  );
}
