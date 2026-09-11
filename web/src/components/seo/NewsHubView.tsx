import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { Globe2, Newspaper } from "lucide-react";
import { CardGrid } from "@/components/ui/CardGrid";
import { showLessLabel } from "@/lib/disclosure-labels";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { Flag } from "@/components/ui/Flag";
import { HoverArrow } from "@/components/ui/HoverArrow";
import { continentAccent } from "@/lib/seo/continent-accent";
import { tint } from "@/lib/colors";
import { fmtNum } from "@/lib/units";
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
import { regionChipLabel } from "@/lib/seo/news-region-chip";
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
  /** ISO-2 of the country this card carries, or `null` for the cross-border "Worldwide" card.
   *  Drives the flag tile and the continent accent; `null` takes the globe and the brand tone. */
  cc: string | null;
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
  // Die GESPERRTEN Trennzeichen zuerst: sie sind eindeutig, und ein lateinischer Titel trennt so.
  for (const sep of [" — ", " – ", " · ", ": "]) {
    const i = title.indexOf(sep);
    if (i > 0) return title.slice(0, i);
  }
  // Danach die ungesperrten CJK-Formen. Japanisch und Chinesisch setzen keinen Zwischenraum um
  // den Gedankenstrich — „チュニジアの熱波——リアルタイム気温" —, also griff oben keine einzige
  // Regel und der Chip trug den ganzen Titel samt beschreibendem Schwanz. Gemessen am 08.09.2026
  // betraf das 328 der 432 japanischen und 322 der chinesischen Themen, also praktisch jeden Chip
  // auf diesen beiden Hubs, seit es sie gibt. Diese Reihenfolge ist der ganze Trick: eine
  // lateinische Sprache hat oben schon getrennt und kommt hier nie an, weshalb ein ungesperrter
  // Gedankenstrich innerhalb eines Namens unangetastet bleibt.
  for (const sep of ["——", "—", "–"]) {
    const i = title.indexOf(sep);
    if (i > 0) return title.slice(0, i);
  }
  return title;
}

/**
 * The country a language points at, read off the OG locale we already maintain (`de` → `de_DE`).
 *
 * There is no lang→country table in the repo and this hub does not justify inventing one: the OG
 * locale is a required, reviewed field for all 34 languages, and its region half is exactly the
 * country a reader of that language most likely wants first. `en` is the deliberate exception —
 * `en_US` would put the United States above every other country on the x-default page that also
 * serves Britain, India, Australia and Nigeria, so the English hub ranks purely by depth.
 */
function homeCountry(lang: PageLang): string | null {
  if (lang === "en") return null;
  const region = OG_LOCALE[lang]?.split("_")[1];
  return region && /^[A-Z]{2}$/.test(region) ? region : null;
}

/**
 * The global/continental topics first, then every country that has at least one regional topic.
 *
 * ORDER — four keys, in this order:
 *   1. the reader's own country (see `homeCountry`),
 *   2. how many of its topics are WRITTEN IN the reading language, descending,
 *   3. total topic count, descending,
 *   4. the localized country name.
 *
 * It used to be the localized name alone, so `/de/weather-news` opened on Afghanistan, Ägypten,
 * Albanien, Algerien, Angola — five countries with one topic each — while Germany's 34 sat
 * fourteen screens down, behind a "more" button. The old comment beside the grid even claimed the
 * first six were "what a German reader is looking for"; alphabetical order had never made that
 * true.
 *
 * WHY THE LANGUAGE COUNT COMES FIRST. Only 322–366 of the 432 topics author copy per language;
 * the rest fall back to English inside `bundeslandCopy`. Ranking on the RAW count therefore
 * promoted cards that are mostly English on exactly the pages that are not: it put Germany —
 * 2 of 34 topics translated — second on `/es` and `/ja`, which alone put 32 English chips on the
 * opening screen. Measured over the first six cards, ranking by translated depth instead cuts
 * the English chips from 80 to 32 on es/ja, 64 to 32 on fr and 42 to 32 on de. The raw count
 * stays as the second key, so among equally translated countries the deeper one still wins.
 *
 * This ranks; it does not hide. Every topic of every country stays in the card it belongs to,
 * English fallback included — the hub's job is to link all 444, and a demoted card is still one
 * button away.
 */
export function newsTopicGroups(lang: PageLang): TopicGroup[] {
  const p = (k: string) => ps(lang, k);

  const global: TopicLink[] = (Object.keys(NEWS_DEFS) as Array<Exclude<NewsTopic, "weather">>).map((slug) => ({
    slug,
    label: p(`${TOPIC_KEY[slug]}.label`),
  }));

  const byCountry = new Map<string, TopicLink[]>();
  // Wie viele Themen des Landes in der Lesesprache geschrieben sind — der erste Sortierschlüssel
  // nach dem Heimatland. `bundeslandCopy` faellt still auf Englisch zurueck, also ist das hier
  // die einzige Stelle, an der der Unterschied ueberhaupt noch sichtbar ist.
  const localized = new Map<string, number>();
  for (const t of BUNDESLAND_TOPICS) {
    const cc = bundeslandCountry(t);
    const list = byCountry.get(cc) ?? [];
    // Subnationale Regionen schreiben nur ihre Landessprache; sonst stünde hier der englische
    // Titel mitten zwischen übersetzten Chips. regionChipLabel setzt den Wegweiser aus dem
    // lokalisierten Regionsnamen und dem Metrik-Nomen zusammen — ohne die Seite selbst zu
    // übersetzen, also ohne den /<lang>-Zwilling indexierbar zu machen.
    list.push({ slug: t.slug, label: regionChipLabel(t, lang) ?? chipLabel(bundeslandCopy(t, lang).title) });
    byCountry.set(cc, list);
    if ((t.copy as Record<string, unknown>)[lang]) localized.set(cc, (localized.get(cc) ?? 0) + 1);
  }

  const home = homeCountry(lang);
  const countryGroups: TopicGroup[] = [...byCountry.entries()]
    .map(([cc, topics]) => ({
      cc,
      heading: localizedCountry(cc, lang),
      topics: topics.sort((a, b) => a.label.localeCompare(b.label, lang)),
    }))
    .sort((a, b) =>
      (a.cc === home ? 0 : 1) - (b.cc === home ? 0 : 1)
      || (localized.get(b.cc) ?? 0) - (localized.get(a.cc) ?? 0)
      || b.topics.length - a.topics.length
      || a.heading.localeCompare(b.heading, lang));

  // "Worldwide" already ships in every language in the app dictionary (travel.worldwide);
  // reusing it keeps this hub from inventing a 35th translation of a word we own.
  return [{ heading: tstr(lang, "travel.worldwide"), cc: null, topics: global }, ...countryGroups];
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
  const totalTopics = flat.length;
  // Ohne die Weltweit-Karte: sie traegt kein Land, und als „120 Länder" gezaehlt waere die Zahl falsch.
  const countryCount = groups.filter((g) => g.cc).length;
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
        {/* Zwei Kennzahlen statt eines Satzes: die Groesse dieses Verteilers ist die Aussage, und
            sie steht in Zahlen, die sich mit dem Bestand mitbewegen. Beide Woerter besitzt die App
            schon in allen 34 Sprachen (nachgezaehlt), also kostet die Zeile keine Uebersetzung. */}
        <dl className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { n: totalTopics, w: p("news.crumb") },
            { n: countryCount, w: wort("nav.countries") },
          ].map((s) => (
            <div key={s.w} className="inset-surface flex items-baseline gap-1.5 rounded-full px-3 py-1.5">
              <dd className="text-sm font-semibold tabular-nums text-ink">{fmtNum(s.n, BCP47[lang] ?? "en")}</dd>
              <dt className="text-[12px] text-ink-dim">{s.w}</dt>
            </div>
          ))}
        </dl>
      </header>

      {/* Sechs Laenderkarten offen, der Rest hinter dem Knopf. 119 Laender mit je einer
          Themenzeile waren 20 Telefonbildschirme. Alle Verweise bleiben im HTML.

          Karten statt nackter Ueberschriften (08.09.2026): dasselbe Muster wie BeachHubView —
          Flaggenkachel, Themenzaehler, Kontinent-Akzent. Ein Ueberschriftstext von 13 Pixeln
          ueber einer Chipreihe gab 119 Laendern dieselbe Flaeche; die Flagge ist das einzige
          Merkmal, das ein Leser im Vorbeiscrollen ohne Lesen erkennt. */}
      <CardGrid className="grid gap-3 lg:grid-cols-2" labelMore={wort("nav.more")} labelLess={showLessLabel(lang)} tag={BCP47[lang] ?? "en"}>
        {groups.map((g) => {
          // Die Weltweit-Karte hat kein Land und damit keinen Kontinent — sie bekommt den
          // Markenton, sonst faerbte `continentAccent`s Rueckfallwert sie wie Europa ein.
          const accent = g.cc ? continentAccent(g.cc) : "var(--color-brand)";
          return (
          <section key={g.heading} className={`relative overflow-hidden rounded-3xl glass p-5 [content-visibility:auto] [contain-intrinsic-size:auto_320px] ${g.cc ? "" : "lg:col-span-2"}`}>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 rounded-t-3xl" style={{ background: `linear-gradient(to bottom, ${tint(accent, 12)}, transparent)` }} aria-hidden="true" />

            <div className="relative flex items-center justify-between gap-3">
              <h2 className="flex min-w-0 items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-veil text-lg ring-1 ring-white/10" style={{ boxShadow: `inset 0 0 0 1px ${tint(accent, 20)}` }}>
                  {g.cc ? <Flag code={g.cc} /> : <Globe2 className="size-4.5" style={{ color: accent }} aria-hidden="true" />}
                </span>
                <span className="truncate text-base font-semibold tracking-tight text-ink sm:text-lg">{g.heading}</span>
              </h2>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums" style={{ background: tint(accent, 10), color: accent }}>
                <Newspaper className="size-3" aria-hidden="true" />
                {g.topics.length}
              </span>
            </div>

            <div className="relative my-4 h-px w-full" style={{ background: `linear-gradient(to right, ${tint(accent, 33)}, transparent)` }} />

            {/* Beim ersten Durchgang als „Themenfilter" uebersprungen — es ist keiner: jede
                Zeile fuehrt in die Themen EINES Landes, und Deutschland allein hat 34. Mit
                eigenem Knopf, weil auch diese Reihe ihr Land vollstaendig fuehrt. */}
            <SuggestRow className="relative flex flex-wrap gap-2" tight labelMore={wort("nav.more")} labelLess={showLessLabel(lang)} tag={BCP47[lang] ?? "en"}>
              {/* KEIN <li>: SuggestRow rendert ein <div>, kein <ul>. Die alten <li> standen
                  damit ausserhalb einer Liste — ungueltiges Markup, das der Browser trotzdem
                  als Listenelement anzeigte: der Aufzaehlungspunkt links neben jeder Chipreihe
                  war genau das, in allen 34 Sprachen. */}
              {g.topics.map((t) => (
                <Link
                  key={t.slug}
                  href={`${prefix}/weather-news/${t.slug}`}
                  className="group inset-surface flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30"
                >
                  {t.label}
                  <HoverArrow className="size-3 text-ink-dim opacity-0 transition group-hover:opacity-100" />
                </Link>
              ))}
            </SuggestRow>
          </section>
          );
        })}
      </CardGrid>

      <AdInArticle />
      <FaqList faqs={faqs} lang={lang} />
    </div>
  );
}
