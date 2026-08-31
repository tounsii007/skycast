import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { outdoorHubStr, hasOutdoorHubLocale } from "@/lib/seo/outdoor-hub-locales";
import { trailLd, itemListLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ViewMyPlace } from "@/components/seo/ViewMyPlace";
import { AdInArticle } from "@/components/ads";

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
const ACTIVITIES: Array<{ key: string; path: string }> = [
  { key: "hiking", path: "/best-weather-for-hiking" },
  { key: "running", path: "/best-weather-for-running" },
  { key: "cycling", path: "/best-weather-for-cycling" },
  { key: "camping", path: "/best-weather-for-camping" },
  { key: "grilling", path: "/best-weather-for-grilling" },
];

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
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-6 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{crumb}</span>
      </nav>

      <header className="space-y-2">
        <h1 data-speakable className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
        <p data-speakable className="max-w-3xl text-sm leading-relaxed text-ink-soft">{description}</p>
      </header>

      <ul className="flex flex-wrap gap-1.5">
        {ACTIVITIES.map((a) => (
          <li key={a.key}>
            <Link
              href={`${prefix}${a.path}`}
              className="inset-surface inline-block rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30"
            >
              {ps(lang, `outdoor.act.${a.key}`)}
            </Link>
          </li>
        ))}
      </ul>

      {/* The visitor&apos;s own town. Client-rendered on purpose: the target is per-visitor and,
          below the population gate, noindex — so it must not become an SSR crawl path. */}
      <ViewMyPlace view="outdoor" segment="outdoor-weather" label={crumb} lang={lang} />

      <AdInArticle />
    </div>
  );
}
