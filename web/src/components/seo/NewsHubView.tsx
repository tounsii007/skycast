import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { CardGrid } from "@/components/ui/CardGrid";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { STRINGS } from "@/lib/i18n-strings";
import { EXTRA } from "@/lib/i18n-extra";
import { hasNewsLocale } from "@/lib/seo/news-topics-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { tstr } from "@/lib/i18n-server";
import { ogCityImage } from "@/lib/seo/og-url";
import { localizedCountry } from "@/lib/place-i18n";
import { trailLd, faqLd, itemListLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { BUNDESLAND_TOPICS, bundeslandCopy, bundeslandCountry } from "@/lib/seo/bundesland-news";
import { NEWS_DEFS, TOPIC_KEY, type NewsTopic } from "@/components/seo/WeatherNewsView";
import { AdInArticle } from "@/components/ads";

/**
 * ── /weather-news — the hub the vertical never had ─────────────────────────────────────────
 *
 * There were 384 per-topic ranking pages in the sitemap and NO index above them. `/weather-news`
 * answered 404, and the only site-wide entry point — the footer's "News" link — pointed at
 * `/weather-news/weather`, which is the one slug the index gate excludes by name and is therefore
 * permanently `noindex`. So every topic page's inbound links came from other topic pages: the
 * self-referencing mesh that route-reachability.guard.test.ts exists to catch, on the largest
 * cluster on the site.
 *
 * The copy was already there. `news.weather.*` — title, description, label — reads as a hub in all
 * 34 languages ("Weather News — Live Conditions & Global Extremes"), because that pseudo-topic was
 * a hub wearing a topic's URL. This page takes the copy and the job; `/weather-news/weather`
 * 301s here.
 *
 * Every topic is listed, including the ones whose ranking is currently thin. A thin topic is
 * `noindex, follow`, which is precisely a page worth linking and not worth indexing — and a topic
 * that recovers needs an inbound link already in place for Google to notice.
 */

interface TopicLink {
  slug: string;
  label: string;
}

interface TopicGroup {
  /** Localized heading — a country name, or the cross-border heading for the global topics. */
  heading: string;
  topics: TopicLink[];
}

/**
 * The chip text for one topic: the head of its title, without the descriptive tail.
 *
 * NOT `copy.label` — that is the place name alone ("Argentina", "California"), which is what the
 * OG eyebrow wants and exactly the wrong thing here: under a country heading, a heat topic and a
 * cold topic would both read "Argentina", so two chips side by side would carry identical anchor
 * text and tell a reader nothing. `copy.title` distinguishes them ("Heatwave in Argentina — Live
 * Temperatures"), and the part before the dash is the distinguishing half.
 */
function chipLabel(title: string): string {
  for (const sep of [" — ", " – ", " · ", ": "]) {
    const i = title.indexOf(sep);
    if (i > 0) return title.slice(0, i);
  }
  return title;
}

/** The global/continental topics (curated pools, not tied to one country) followed by every
 *  country that has at least one regional topic, each sorted by its localized name. */
export function newsTopicGroups(lang: PageLang): TopicGroup[] {
  const p = (k: string) => ps(lang, k);

  const global: TopicLink[] = (Object.keys(NEWS_DEFS) as Array<Exclude<NewsTopic, "weather">>).map((slug) => ({
    slug,
    label: p(`${TOPIC_KEY[slug]}.label`),
  }));

  const byCountry = new Map<string, TopicLink[]>();
  for (const t of BUNDESLAND_TOPICS) {
    const cc = bundeslandCountry(t);
    const list = byCountry.get(cc) ?? [];
    list.push({ slug: t.slug, label: chipLabel(bundeslandCopy(t, lang).title) });
    byCountry.set(cc, list);
  }

  const countryGroups: TopicGroup[] = [...byCountry.entries()]
    .map(([cc, topics]) => ({
      heading: localizedCountry(cc, lang),
      topics: topics.sort((a, b) => a.label.localeCompare(b.label, lang)),
    }))
    .sort((a, b) => a.heading.localeCompare(b.heading, lang));

  // "Worldwide" already ships in every language in the app dictionary (travel.worldwide);
  // reusing it keeps this hub from inventing a 35th translation of a word we own.
  return [{ heading: tstr(lang, "travel.worldwide"), topics: global }, ...countryGroups];
}

/** Metadata for /weather-news (and its localized twins). */
export function newsHubMetadata(lang: PageLang): Metadata {
  const p = (k: string) => ps(lang, k);
  const title = p("news.weather.metaTitle");
  const description = p("news.weather.metaDesc");
  const translated = lang !== "en" && hasNewsLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}/weather-news`;
  const images = ogCityImage(title, "", translated ? lang : "en", title, { eyebrow: p("news.weather.label"), kind: "news" });
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang("/weather-news", SITE_URL, hasNewsLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function NewsHubView({ lang }: { lang: PageLang }) {
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const groups = newsTopicGroups(lang);
  // `nav.more` / `act.close` stehen in EXTRA, nicht in STRINGS — derselbe Weg wie in CityWeather.
  const wort = (k: string) => STRINGS[lang]?.[k] ?? EXTRA[lang]?.[k] ?? STRINGS.en[k] ?? EXTRA.en[k] ?? k;

  const title = p("news.weather.metaTitle");
  const label = p("news.weather.label");
  // The generic three-question set. It is the RIGHT set here and the wrong one on a topic page:
  // the hub ranks nothing, so a question about "what this ranking shows" is answered generally,
  // which is exactly what news.faqQ*/faqA* say (see newsFaq() for why the topic pages moved off it).
  const faqs = ([1, 2, 3] as const).map((i) => ({
    q: p(`news.faqQ${i}`, { topic: label }),
    a: p(`news.faqA${i}`, { topic: label }),
  }));

  const flat = groups.flatMap((g) => g.topics.map((t) => ({ name: t.label, url: `/weather-news/${t.slug}` })));
  const ld = jsonLdScript([
    trailLd([
      { name: p("news.crumbHome"), url: prefix || "/" },
      { name: p("news.crumb"), url: `${prefix}/weather-news` },
    ]),
    webPageLd({ path: `${prefix}/weather-news`, name: title, description: p("news.weather.metaDesc"), inLanguage: BCP47[lang], speakable: ["[data-speakable]"] }),
    itemListLd(title, flat, prefix),
    faqLd(faqs),
  ]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-6 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{p("news.crumbHome")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("news.crumb")}</span>
      </nav>

      <header className="space-y-2">
        <h1 data-speakable className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{title}</h1>
        <p data-speakable className="max-w-3xl text-sm leading-relaxed text-ink-soft">{p("news.weather.metaDesc")}</p>
      </header>

      {/* Sechs Laenderbloecke offen, der Rest hinter dem Knopf. 120 Laender mit je einer
          Themenzeile waren 20 Telefonbildschirme — und die ersten sechs sind die, die eine
          deutschsprachige Leserin sucht. Alle Verweise bleiben im HTML. */}
      <CardGrid className="space-y-4" labelMore={wort("nav.more")} labelLess={wort("act.close")} tag={BCP47[lang] ?? "en"}>
        {groups.map((g) => (
        <section key={g.heading} className="space-y-2">
          <h2 className="text-sm font-semibold text-ink">{g.heading}</h2>
          {/* Beim ersten Durchgang als „Themenfilter" uebersprungen — es ist keiner: jede
              Zeile fuehrt in die Themen EINES Landes, und Deutschland allein hat 34. Mit
              eigenem Knopf, weil auch diese Reihe ihr Land vollstaendig fuehrt. */}
          <SuggestRow className="flex flex-wrap gap-1.5" labelMore={wort("nav.more")} labelLess={wort("act.close")} tag={BCP47[lang] ?? "en"}>
            {g.topics.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`${prefix}/weather-news/${t.slug}`}
                  className="chip"
                >
                  {t.label}
                </Link>
              </li>
            ))}
          </SuggestRow>
        </section>
        ))}
      </CardGrid>

      <AdInArticle />
      <FaqList faqs={faqs} lang={lang} />
    </div>
  );
}
