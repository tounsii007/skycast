import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { inter } from "../fonts";
import { LOCALES, LOCALE_META, isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { SettingsProvider } from "@/components/providers/Settings";
import { AutoLocale } from "@/components/providers/AutoLocale";
import { Sidebar } from "@/components/shell/Sidebar";
import { Topbar } from "@/components/shell/Topbar";
import { MobileNav } from "@/components/shell/MobileNav";
import { SearchBox } from "@/components/shell/SearchBox";
import { getForecast } from "@/lib/api";
import { controlledWeather } from "@/lib/controlled-weather";
import { DEFAULT_CITY } from "@/lib/cities";
import { codeToLabel, fmtTemp } from "@/lib/weather";
import { altLanguages, webSiteLd, organizationLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Footer } from "@/components/shell/Footer";
import { WebVitals } from "@/components/shell/WebVitals";
import { ServiceWorker } from "@/components/shell/ServiceWorker";
import { Tooltips } from "@/components/ui/Tooltips";
import { AdSenseScript } from "@/components/ads/AdSenseScript";
import { ConsentMode } from "@/components/consent/ConsentMode";
import { ConsentBanner } from "@/components/consent/ConsentBanner";
import { AdblockNotice } from "@/components/ads/AdblockNotice";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#020817",
  width: "device-width",
  initialScale: 1,
};

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wettergetter.de";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return {
    metadataBase: new URL(SITE),
    title: { default: dict.seo.homeTitle, template: `%s | ${dict.brand}.de` },
    description: dict.seo.homeDesc,
    applicationName: `${dict.brand}.de`,
    manifest: `/${l}/manifest.webmanifest`,
    icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website", siteName: `${dict.brand}.de`, locale: LOCALE_META[l].ogLocale,
      title: dict.seo.homeTitle, description: dict.seo.homeDesc, url: `${SITE}/${l}`,
      images: [{ url: `${SITE}/og`, width: 1200, height: 630, alt: `${dict.brand}.de` }],
    },
    twitter: {
      card: "summary_large_image", title: dict.seo.homeTitle, description: dict.seo.homeDesc,
      images: [`${SITE}/og`],
    },
    alternates: {
      canonical: `${SITE}/${l}`,
      languages: altLanguages((x) => `/${x}`),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);

  // Populate the sidebar "My location" mini-card (default city, cached).
  let loc: { name: string; country: string; temp: string; code: number; isDay: boolean; condition: string } | undefined;
  if (!controlledWeather) try {
    const f = await getForecast(DEFAULT_CITY.lat, DEFAULT_CITY.lon);
    loc = {
      name: DEFAULT_CITY.name,
      country: DEFAULT_CITY.country,
      temp: fmtTemp(f.current.temperature),
      code: f.current.weatherCode,
      isDay: f.current.isDay,
      condition: codeToLabel(f.current.weatherCode, locale, f.current.isDay),
    };
  } catch { /* sidebar renders without it */ }

  return (
    <html lang={LOCALE_META[locale].htmlLang} data-theme="dark" suppressHydrationWarning className={inter.variable}>
      {/* The LCP hero photo is an unoptimized cross-origin image from Wikimedia; warming the
          DNS+TCP+TLS connection shaves the handshake off the largest-paint request. React 19
          hoists these <link> tags into <head> automatically. */}
      <link rel="preconnect" href="https://upload.wikimedia.org" />
      <link rel="dns-prefetch" href="https://upload.wikimedia.org" />
      <body className="font-sans antialiased">
        {/* Consent Mode v2 defaults (denied) — must run before AdSense/analytics tags. */}
        <ConsentMode />
        <SettingsProvider>
          {/* First-visit language auto-selection by detected country (respects manual choice). */}
          <AutoLocale locale={locale} />
          <div className="flex min-h-screen">
            <Sidebar locale={locale} dict={dict} location={loc} />
            <div className="flex min-w-0 flex-1 flex-col">
              <Topbar locale={locale} dict={dict} />
              {/* Mobile search */}
              <div className="border-b border-white/6 px-4 py-2.5 sm:hidden">
                <SearchBox locale={locale} placeholder={dict.common.searchPlaceholder} compact />
              </div>
              <main className="min-w-0 flex-1 overflow-x-hidden px-4 pb-8 pt-4 sm:px-6">{children}</main>
              <Footer locale={locale} dict={dict} />
              <MobileNav locale={locale} dict={dict} />
            </div>
          </div>
        </SettingsProvider>
        <JsonLd data={organizationLd(`${dict.brand}.de`)} />
        <JsonLd data={webSiteLd(locale, `${dict.brand}.de`, dict.seo.homeDesc)} />
        {/* Field Core Web Vitals → first-party Postgres aggregate (measurement only). */}
        <WebVitals />
        {/* Offline shell + PWA installability (prod-only registration). */}
        <ServiceWorker />
        {/* App-wide styled tooltips for any [data-tooltip] element (replaces native title). */}
        <Tooltips />
        {/* Google AdSense loader — renders only in production when ads are enabled + a client
            id is set. Ad units are placed per view; this just loads the library once. */}
        <AdSenseScript />
        {/* Consent banner (Consent Mode v2). Shows once until a choice is made. */}
        <ConsentBanner locale={locale} />
        {/* Polite, non-blocking "please allow ads" notice — shows ONLY when an ad
            blocker is detected AND after the consent choice (never stacks). Never
            gates content; dismissible; SEO-safe (see components/ads/AdblockNotice). */}
        <AdblockNotice locale={locale} />
      </body>
    </html>
  );
}
