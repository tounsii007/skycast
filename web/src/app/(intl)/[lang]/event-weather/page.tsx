import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEO_LANGS, isSeoLang, localizedHreflang, OG_LOCALE, BCP47, RTL_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { collectionPageLd, itemListLd, trailLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { tstr } from "@/lib/i18n-server";
import { absoluteTitle, fullWidthTitle } from "@/lib/seo/title-clamp";
import { EventsHubView } from "@/components/seo/EventsHubView";
import { buildEventCards } from "@/lib/seo/event-cards";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { eventHubStrings, EVENT_HUB_EN } from "@/lib/seo/event-hub-i18n";

// Localized event hub — the /<lang>/ twin of /event-weather.
//
// event-weather was in the proxy's APP_VIEWS but not SEO_NATIVE, so /<lang>/event-weather was
// REWRITTEN to the English page. The hub is the richest page on the site (~12,000 words across
// 723 events), and every non-English market saw it in English with a canonical pointing at the
// English URL. That consolidation was at least honest — but Oktoberfest, Christkindlesmarkt and
// Karneval have a decidedly national audience, and there was no page for them to find.
//
// The card list itself already renders in the app locale (EventsHubView is a client component
// reading useLocale). What this route adds is the SSR layer around it: metadata, a self-canonical,
// a reciprocal hreflang cluster and a JSON-LD graph in the route's language.
export const revalidate = 3600;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// REAL PARAMS, unlike the homepage: this hub renders from BUNDLED data only — no place-store
// read — so the build-time render (where WEATHERVIO_BACKEND_ORIGIN is unset) IS the runtime one.
// Same call as /<lang>/outdoor-weather and /<lang>/weather-news.
export function generateStaticParams(): Array<{ lang: string }> {
  return SEO_LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return { title: SITE_NAME };
  const l = lang as PageLang;
  const t = eventHubStrings(l);
  const url = `${SITE_URL}/${lang}/event-weather`;
  // The social card is rendered by satori, whose shaper cannot join Arabic/Persian script — it
  // throws and the route 500s, leaving a broken image on every RTL page. Those two get the
  // English card; every other script shapes correctly and keeps its own.
  const cardTitle = RTL_LANGS.has(l) ? EVENT_HUB_EN.metaTitle : t.metaTitle;
  const images = [
    {
      url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(SITE_NAME)}&title=${encodeURIComponent(cardTitle)}&k=event`,
      width: 1200,
      height: 630,
      alt: cardTitle,
    },
  ];
  // eventHubStrings is one of the accessors that never reached maybeClampTitle. Measured over all
  // 34 languages it is nearly clean — one title, ja at 56 units, which " — Weathervio" would push
  // to 69. Same trade as the English hub: the brand gives way, not the event names.
  return {
    title: { absolute: absoluteTitle(t.metaTitle) },
    description: t.metaDesc,
    alternates: {
      canonical: url,
      languages: localizedHreflang("/event-weather", SITE_URL, () => true),
    },
    openGraph: {
      title: fullWidthTitle(t.metaTitle),
      description: t.metaDesc,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: OG_LOCALE[l],
      images,
    },
    twitter: { card: "summary_large_image", title: fullWidthTitle(t.metaTitle), description: t.metaDesc, images },
  };
}

export default async function LocalizedEventHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  const l = lang as PageLang;
  const t = eventHubStrings(l);

  // Same edition maths as the English hub — shared builder (concluded one-time events dropped).
  const cards = buildEventCards();

  const ld = jsonLdScript([
    trailLd([{ name: tstr(lang, "nav.home"), url: `/${lang}` }, { name: t.heading, url: `/${lang}/event-weather` }]),
    collectionPageLd({
      path: `/${lang}/event-weather`,
      name: t.metaTitle,
      description: t.metaDesc,
      inLanguage: BCP47[l],
    }),
    itemListLd(
      t.heading,
      cards.map((c) => ({
        name: `${/\b\d{4}\b/.test(c.name) ? c.name : `${c.name} ${c.year}`} weather`,
        url: `/${lang}/event-weather/${c.slug}`,
      })),
    ),
    // FAQPage only where localized FAQ copy exists (English now; others as translated) — never
    // emit an English FAQ graph under a localized URL.
    ...(t.faq ? [faqLd(t.faq)] : []),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <EventsHubView cards={cards} lang={lang} intro={t.intro} faq={t.faq} faqHeading={t.faqHeading}>
        <FreshnessNote lang={lang} />
      </EventsHubView>
    </>
  );
}
