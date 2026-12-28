import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubBoard } from "@/components/seo/ViewHubBoard";
import { ViewHubNearby } from "@/components/seo/ViewHubNearby";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewHero } from "@/components/seo/ViewHero";
import { ViewMyPlace } from "@/components/seo/ViewMyPlace";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { isSeoLang, OG_LOCALE, altLocales, localizedHreflang } from "@/lib/seo/i18n-seo";
import { isViewTranslated, viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// 1800 statt 86400 (02.10.2026). Seit dieser Hub einen Werteblock traegt (ViewHubBoard), ist seine
// Frist nicht mehr die eines statischen Verzeichnisses: eine gefuehlte Temperatur, ein Gefahrenwert
// oder ein Wellengang von gestern ist nicht alt, er ist falsch. 1800 ist dieselbe Frist, die
// /mountains und die Ortsseiten derselben Vertikalen fuehren.
//
// Nachtrag, der die Entscheidung ohnehin erzwingt: ein einzelner fetch mit kleinerem `revalidate`
// zieht die GANZE Route auf seinen Wert (Next-Doku, caching-without-cache-components). Die Abrufe
// hinter dem Werteblock stehen auf 1800 — die Route lief damit schon auf 1800, und die 86400
// darueber waren Zierde. Jetzt steht die Zahl dort, wo sie gilt.
export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `ViewExplore` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

const HUB_PATH = "/heat-stress";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return { title: "Heat Stress — not found" };
  const title = ps(lang, "heatstress.hubMetaTitle");
  const description = ps(lang, "heatstress.hubMetaDesc");
  const canonical = `${SITE_URL}${isViewTranslated("heatstress", lang) ? `/${lang}` : ""}${HUB_PATH}`;
  const ogImage = [
    {
      url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(ps(lang, "heatstress.breadcrumb"))}&title=${encodeURIComponent(ps(lang, "heatstress.hubH1"))}&subtitle=${encodeURIComponent(ps(lang, "heatstress.hubTagline"))}&k=heatstress`,
      width: 1200,
      height: 630,
      alt: title,
    },
  ];
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(HUB_PATH, SITE_URL, (l) => isViewTranslated("heatstress", l)) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogImage },
    twitter: { card: "summary_large_image", title, description, images: ogImage },
  };
}

export default async function LocalizedMountainHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="heatstress" lang={lang} />
      <nav className="mb-2 text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={`/${lang}/`} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{ps(lang, "heatstress.breadcrumb")}</span>
      </nav>
      <ViewHero view="heatstress" title={ps(lang, "heatstress.hubH1")} summary={ps(lang, "heatstress.hubTagline")} />
      {/* Entry point to THIS view for the visitor's own city. The hub itself is static and
          world-wide; without this the only links out are the 24 popular world cities below, so a
          visitor had no path to their own town's page. Client-rendered on purpose — the target is
          per-visitor and below the population gates it is noindex, so it must not become an SSR
          crawl path. */}
      <ViewMyPlace view="heatstress" segment="heat-stress" label={ps(lang, "heatstress.breadcrumb")} lang={lang} />
      {/* Erst die Antwort, dann das Verzeichnis. Der Nahbereich haengt am Besucher und ist
          deshalb ein Client (dieselbe Begruendung wie ViewMyPlace); der Werteblock darunter ist
          die crawlbare Haelfte und steht im ausgelieferten HTML. */}
      <ViewHubNearby view="heatstress" lang={lang} />
      <ViewHubBoard view="heatstress" lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="heatstress" intro={viewIntro("heatstress", lang)} lang={lang} />
      <ViewExplore view="heatstress" lang={lang} />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und
          kann deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht — weder fuer
          einen Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war
          „Haeufig gestellte Fragen" das erste <h2> dieser Seite. Das FAQPage-JSON-LD
          (ViewJsonLd) ist davon unberuehrt — nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="heatstress" items={viewFaqItems("heatstress", lang)} lang={lang} />
    </div>
  );
}
