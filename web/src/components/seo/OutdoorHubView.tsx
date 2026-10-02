import { ViewTitle } from "@/components/shell/ViewTitle";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { outdoorHubStr, hasOutdoorHubLocale } from "@/lib/seo/outdoor-hub-locales";
import { trailLd, itemListLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ViewMyPlace } from "@/components/seo/ViewMyPlace";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { AdInArticle } from "@/components/ads";
import { GUIDE_DATA } from "@/components/seo/ActivityGuide";
import { ACTIVITY_GUIDE_TEMPLATES } from "@/lib/seo/activity-guide-locales";
import type { Activity } from "@/lib/seo/activity-score";
import { frInterpolate } from "@/lib/seo/fr-liaison";

/**
 * ── /outdoor-weather — the family had no page saying what it is ────────────────────────────
 *
 * Measured live 25.08.2026: the path answered 404 while /outdoor-weather/<country>/<city> was
 * indexed. Unlike the airport family those city pages were never orphaned — the city weather page
 * links them — so this is not a link-graph repair. What was missing is the page that names the
 * family and gathers its five worldwide rankings, which had no index above them either.
 *
 * Made almost entirely of strings the codebase already owns: the activity labels are
 * `outdoor.act.*` and the breadcrumb `outdoor.crumb`, both native in all 34 languages. Only the
 * title and description are new (outdoor-hub-locales).
 */

/** The five activities, each with the worldwide ranking that owns it. */
const ACTIVITIES: Array<{ key: Activity; path: string }> = [
  { key: "hiking", path: "/best-weather-for-hiking" },
  { key: "running", path: "/best-weather-for-running" },
  { key: "cycling", path: "/best-weather-for-cycling" },
  { key: "camping", path: "/best-weather-for-camping" },
  { key: "grilling", path: "/best-weather-for-grilling" },
];

/**
 * ── Why this hub carries prose at all ────────────────────────────────────────────────────────
 *
 * Measured 06.09.2026 over the whole sitemap: `/outdoor-weather` rendered 51 content words — an
 * H1, one meta-description-length sentence and five bare chips. It was the thinnest page in the
 * `core` chunk by a wide margin and, as the parent of five worldwide rankings and ~57k per-city
 * pages, the one with the least excuse for it.
 *
 * NOT ONE NEW STRING WAS TRANSLATED FOR THIS. Everything below already ships natively in all 34
 * languages: the activity names are `outdoor.act.*`, and the ideal band, the dominant factor and
 * the per-activity reasoning come from ACTIVITY_GUIDE_TEMPLATES / GUIDE_DATA — the same data that
 * makes each /best-weather-for-<activity> page distinct, and which is aligned to the real weights
 * in activity-score.ts. So the hub says something true and different about each of its five
 * children instead of listing their names, and it says it in the reader's language.
 */
const sub = (t: string, v: Record<string, string>, lang?: string) =>
  lang === "fr" ? frInterpolate(t ?? "", v, false) : (t ?? "").replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

export function outdoorHubMetadata(lang: PageLang): Metadata {
  const title = outdoorHubStr(lang, "hubMetaTitle");
  const description = outdoorHubStr(lang, "hubMetaDesc");
  const translated = lang !== "en" && hasOutdoorHubLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}/outdoor-weather`;
  const images = [
    {
      url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(ps(lang, "outdoor.crumb"))}&title=${encodeURIComponent(title)}&k=outdoor`,
      width: 1200,
      height: 630,
      alt: title,
    },
  ];
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang("/outdoor-weather", SITE_URL, hasOutdoorHubLocale) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function OutdoorHubView({ lang }: { lang: PageLang }) {
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const title = outdoorHubStr(lang, "hubMetaTitle");
  const description = outdoorHubStr(lang, "hubMetaDesc");
  const crumb = ps(lang, "outdoor.crumb");
  // Falls back to English per LANGUAGE, exactly as ActivityGuide does — a half-translated card
  // is worse than an English one.
  const G = ACTIVITY_GUIDE_TEMPLATES[lang] ?? ACTIVITY_GUIDE_TEMPLATES.en;

  const items = ACTIVITIES.map((a) => ({ name: ps(lang, `outdoor.act.${a.key}`), url: a.path }));
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: crumb, url: `${prefix}/outdoor-weather` },
    ]),
    webPageLd({ path: `${prefix}/outdoor-weather`, name: title, description, inLanguage: BCP47[lang], speakable: ["[data-speakable]"] }),
    itemListLd(title, items, prefix),
  ]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{crumb}</span>
      </nav>

      {/* Derselbe Kopf wie jede Ansicht (ViewTitle: Menue-Symbol + h1), 22.09.2026. */}
      <ViewTitle view="outdoor" speakable title={title} summary={description} />

      <ul className="grid gap-4 sm:grid-cols-2">
        {ACTIVITIES.map((a) => {
          const act = ps(lang, `outdoor.act.${a.key}`);
          const d = GUIDE_DATA[a.key];
          const band = { lo: String(d.lo), hi: String(d.hi) };
          return (
            <li key={a.key} className="rounded-3xl glass p-5 space-y-1.5">
              <h2 className="text-sm font-semibold text-ink">
                {/* min-h-6: an 18 px heading link is under the 24 px WCAG 2.2 target (ui-audit 12.09.2026). */}
                <Link href={`${prefix}${a.path}`} className="inline-flex min-h-6 items-center transition hover:text-brand">{act}</Link>
              </h2>
              <p className="text-sm leading-relaxed text-ink-soft">
                {sub(G.lead, { act, ...band, factor: G[`f.${d.dominant}`] ?? d.dominant }, lang)}
              </p>
              {G[`nuance.${a.key}`] && (
                <p className="text-sm leading-relaxed text-ink-dim">{G[`nuance.${a.key}`]}</p>
              )}
            </li>
          );
        })}
      </ul>

      {/* Keine Breitenbremse: die Zeile erklaert die Liste darueber, die bis zum Rand laeuft.
          Gedeckelt endete sie bei 768 von 1.368 px (gemessen 23.09.2026, 1700-px-Schirm). */}
      <p className="text-xs leading-relaxed text-ink-dim">
        {sub(G.method, { act: crumb.toLocaleLowerCase(BCP47[lang]) }, lang)}
      </p>

      {/* The visitor&apos;s own town. Client-rendered on purpose: the target is per-visitor and,
          below the population gate, noindex — so it must not become an SSR crawl path. */}
      <ViewMyPlace view="outdoor" segment="outdoor-weather" label={crumb} lang={lang} />

      {/* ── Drei Bloecke, die diese Seite bisher nicht hatte ────────────────────────────────
          Gemessen an der Produktion am 02.10.2026 (ausgeliefertes HTML, Huelle abgezogen,
          Verweisbloecke mitgezaehlt) trug /outdoor-weather 247 Woerter und FUENF Messwerte —
          die duennste indexierbare Ansicht der Website. Sie beschrieb fuenf Taetigkeiten und
          zeigte zu keiner eine Zahl.

          Alle drei Bloecke sind fertig lokalisiert und kosten keine neue Zeichenkette:
          die Beispielvorhersage seit v1.36.11, die Weltweit-Zeile und das Verweisraster
          ohnehin. */}
      <ViewExampleForecast variant="conditions" lang={lang} />
      <ViewHubLive view="outdoor" lang={lang} />
      <ViewExplore view="outdoor" lang={lang} />

      <AdInArticle />
    </div>
  );
}
