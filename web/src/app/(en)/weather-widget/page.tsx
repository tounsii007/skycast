// Free weather widget for other websites: the builder for /embed/weather. Its job is off-page SEO —
// Bing Webmaster (17.09.2026) counted ONE referring domain, and a widget that site owners embed
// carries a followed link back to the city page it shows (see lib/embed/weather-widget.ts).
// A single English route: the builder UI is English, the widget itself renders in every language
// that has condition labels.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { TRANSLATION_LANGS } from "@/lib/seo/i18n-seo";
import { jsonLdScript, trailLd } from "@/lib/seo/jsonld";
import { conditionLabel } from "@/lib/weather-codes";
import { WeatherWidgetBuilder, type BuilderCity } from "@/components/seo/WeatherWidgetBuilder";

const TITLE = "Free Weather Widget for Your Website";
const DESCRIPTION =
  // 160 characters is the snippet budget; the first version rendered 161 live.
  "Add a free weather widget to your website: current conditions and a 5-day forecast for any city, in 30+ languages, °C or °F, light or dark. One iframe line.";
const CANONICAL = `${SITE_URL}/weather-widget`;

// This page had NO og:image while still declaring `summary_large_image` — the one combination that
// is worse than either alternative: Twitter/X and LinkedIn are told to expect a wide card and find
// nothing to put in it, so the share renders as a bare link. It matters more here than on a
// forecast page, because the page's whole job is off-page SEO (Bing Webmaster counted ONE referring
// domain on 17.09.2026) and the way a site owner finds it is somebody sharing it.
// `brand` is the honest kind from the OG registry: this is a builder UI, not a weather view.
const OG_IMAGE = `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("Weathervio")}&title=${encodeURIComponent(TITLE)}&k=brand`;
const IMAGES = [{ url: OG_IMAGE, width: 1200, height: 630, alt: TITLE }];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, siteName: "Weathervio", type: "website", images: IMAGES },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: IMAGES },
};

/** Example cities for the picker; any other city page URL can be pasted. */
const CITIES: BuilderCity[] = [
  { label: "Berlin", place: "germany/berlin" },
  { label: "London", place: "united-kingdom/london" },
  { label: "Paris", place: "france/paris" },
  { label: "Madrid", place: "spain/madrid" },
  { label: "New York", place: "united-states/new-york" },
  { label: "Istanbul", place: "turkiye/istanbul" },
  { label: "Tokyo", place: "japan/tokyo" },
  { label: "Dubai", place: "united-arab-emirates/dubai" },
];

/** Only languages with their own condition labels — a widget in Icelandic that says "Rain" in
 *  English would be worse than offering English. */
const LANGS = ["en", ...TRANSLATION_LANGS.filter((l) => conditionLabel("rain", l) !== conditionLabel("rain", "en"))];

export default function WeatherWidgetPage() {
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: "Weather widget", url: "/weather-widget" }]),
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${CANONICAL}#app`,
      name: "Weathervio weather widget",
      url: CANONICAL,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      publisher: { "@id": `${SITE_URL}/#org` },
    },
  ]);

  return (
    <div className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold text-ink md:text-3xl">{TITLE}</h1>
        <p className="text-ink-soft">
          Show live weather on your site: current conditions and up to five days of forecast for any of the cities on
          Weathervio. No sign-up, no script, no cookies. The widget is a single iframe that updates itself every 30
          minutes.
        </p>
      </header>
      <WeatherWidgetBuilder cities={CITIES} langs={LANGS} />
      <section className="glass space-y-2 rounded-2xl p-4 text-sm text-ink-soft">
        <h2 className="text-base font-semibold text-ink">How it works</h2>
        <ul className="list-disc space-y-1 ps-5">
          <li>Pick an example city or paste the address of any Weathervio city page, for example weathervio.com/weather/germany/munich.</li>
          <li>Choose the language, °C or °F, a light or dark theme and how many days to show.</li>
          <li>Copy the code and paste it into your page where the widget should appear. It is 320 pixels wide and shrinks on small screens.</li>
          <li>The forecast blends several weather models and refreshes every 30 minutes. The link in the widget opens the full forecast for that city.</li>
        </ul>
      </section>
    </div>
  );
}
