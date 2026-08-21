// The <html> document, shared by BOTH root layouts.
//
// WHY TWO ROOTS. The app has two trees: the un-prefixed English SEO tree (app/(en)/…, the
// x-default surface) and the localized tree (app/(intl)/[lang]/…). A single root layout can
// only ship ONE static `<html lang>` — it sits ABOVE the [lang] segment, so it cannot read the
// route language, and the only way to get it (headers()) de-opts the whole 1.15M-page ISR tree
// to dynamic rendering. So the two trees are separate ROUTE GROUPS with a root layout each
// (Next's "multiple root layouts"), and each passes its own `lang`/`dir` in here. Route groups
// don't appear in the URL, so no route moved.
//
// WHAT THIS REPLACED. Until v1.20.63 the served `<html lang>` byte was patched at the EDGE:
// deploy/nginx.conf ran a `sub_filter` over every HTML response rewriting `lang="en"` to the
// URL's locale. That worked, but ngx_http_sub_filter modifies the body and therefore CLEARS
// ETag and Last-Modified on every HTML response by design — so conditional GET was impossible
// site-wide and Googlebot could never receive a 304. Measured 19.08.2026: 52% of 480k Google
// crawl requests were refresh crawls, 52.1 GB, with no HTML response carrying either validator.
// Emitting the correct lang from the app is what lets that filter — and the validator loss — go.
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import { Providers } from "@/components/shell/Providers";
import { AppShell } from "@/components/shell/AppShell";
import { SeoFooter } from "@/components/seo/SeoFooter";
import { LocaleRedirect } from "@/components/seo/LocaleRedirect";
import { ServiceWorker } from "@/components/shell/ServiceWorker";
import { WebVitals } from "@/components/shell/WebVitals";
import { AdSenseScript, AdblockNotice } from "@/components/ads";
import { I18nSeed } from "@/components/i18n/I18nSeed";
import { RouteDictProvider } from "@/components/i18n/RouteDictProvider";
import { CookieConsent } from "@/components/legal/CookieConsent";
import { InstallPrompt } from "@/components/shell/InstallPrompt";
import { ResourceHints } from "@/components/shell/ResourceHints";
import { siteIdentityLd, jsonLdScript } from "@/lib/seo/jsonld";
import { THEME_NO_FLASH_SCRIPT } from "@/lib/theme";
import type { Dict } from "@/lib/i18n-dict";

// Module scope on purpose: next/font hashes each call site into its own font instance, so
// declaring these ONCE here (rather than in each root layout) keeps both trees on the same
// preloaded files and the same CSS variables.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

// Google Consent Mode v2 defaults, denied until the visitor opts in (an earlier choice is
// carried over from localStorage). Kept as a module constant so the inline script below is a
// static string — see the comment at its call site for why it is not a next/script tag.
const CONSENT_DEFAULT_SCRIPT = `
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
var c=null;try{c=localStorage.getItem('weathervio-consent');}catch(e){}
var g=c==='all'?'granted':'denied';
gtag('consent','default',{ad_storage:g,ad_user_data:g,ad_personalization:g,analytics_storage:'denied',wait_for_update:500});
`;

export function RootDocument({
  lang,
  dir,
  dict,
  seedLocale,
  children,
}: {
  /** BCP-47 tag for <html lang> — "en" for the un-prefixed tree, BCP47[lang] for /<lang>/. */
  lang: string;
  /** "rtl" for ar/fa, else "ltr". Server-rendered so crawlers and no-JS clients read the
   *  page in the right direction without waiting for the client LocaleProvider. */
  dir: "ltr" | "rtl";
  /** The dictionary the SSR-in-route-language components read (see RouteDictProvider). */
  dict: Dict;
  /** Route locale to serialize IN ADDITION to the universal `en` seed. Omitted on the
   *  English tree, where the `en` seed already is the route language. */
  seedLocale?: string;
  children: ReactNode;
}) {
  return (
    // suppressHydrationWarning on <html>/<body>: browser extensions (password
    // managers, form scanners, Grammarly, …) inject attributes here before React
    // hydrates; this keeps those extension-only diffs from logging a hydration
    // warning. It only suppresses each element's own attributes, not app markup.
    <html
      lang={lang}
      dir={dir}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body suppressHydrationWarning>
        {/* Early connection hints for the third-party ad origins — emitted whenever the
            AdSense loader ships — hoisted into <head> by React. */}
        <ResourceHints />
        {/* Theme no-flash: stamps html[data-theme] from the stored preference
            (dark | light | system) synchronously, before anything paints, so a
            light-theme visitor never sees a dark flash (and vice versa). The
            script string lives in lib/theme.ts next to the provider that owns
            the same rules (ADR-0005). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_NO_FLASH_SCRIPT }} />
        {/* Google Consent Mode v2 defaults — MUST run before the AdSense loader so ad
            cookies are denied until the visitor consents (carried over from any prior
            choice in localStorage). The cookie banner calls consent 'update' on choice.
            A PLAIN inline script, like the theme one above, NOT next/script: in the App
            Router `strategy="beforeInteractive"` does not emit a script tag at all, it
            queues the source on `self.__next_s` for Next's client runtime to run once the
            main bundle has downloaded and executed — far too late to still be "before the
            loader", which React hoists into <head> as a plain async tag. Inline and
            parser-executed, this runs while the document is still being parsed.
            It sits ABOVE the i18n seeds deliberately: those serialize ~43 KB of dictionary
            JSON, and every byte between <head> and this tag is parsing the async loader
            could finish downloading during. Nothing here depends on them, so keeping the
            consent state the first thing after the theme script leaves the loader almost
            no window in which to win the race. */}
        <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT_SCRIPT }} />
        {/* Per-locale i18n seed: the English dictionary is the universal fallback and is
            serialized on every page so the client LocaleProvider reads it synchronously
            (no all-languages bundle). A localized route seeds its own language on top. */}
        <I18nSeed locale="en" />
        {seedLocale && seedLocale !== "en" ? <I18nSeed locale={seedLocale} /> : null}
        {/* Site-wide Organization + WebSite(SearchAction) identity graph — one entity
            home for the whole 1.15M-page footprint; enables the sitelinks searchbox. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(siteIdentityLd()) }} />
        <Providers>
          {/* On an EN SEO route, sends SEO-language visitors to the localized /<lang>/
              route (title + body in their language); no-ops elsewhere + for Googlebot. */}
          <LocaleRedirect />
          {/* The page copy the client islands read. On the English tree this is a SLICE
              (~90 keys, ~6.5 KB) of the English table, not the whole thing: seeding all of
              it was measured at +48 KB raw / +15.6 KB gzip on EVERY page, and gzip cannot
              collapse the duplicate because it falls outside its 32 KB window. On a /<lang>/
              route it is that language's COMPLETE merged dict, which is what stops the
              components that SSR in the route language from emitting raw keys. */}
          <RouteDictProvider dict={dict}>
            <AppShell footer={<SeoFooter />}>{children}</AppShell>
          </RouteDictProvider>
          {/* GDPR consent banner — localized; drives Consent Mode for AdSense. */}
          <CookieConsent />
          {/* Polite, non-blocking "please allow ads" notice — shows ONLY when an ad
              blocker is detected AND after the cookie choice (never stacks). Never
              gates content; dismissible; SEO-safe (see components/ads/AdblockNotice). */}
          <AdblockNotice />
          {/* PWA "add to home screen" prompt — retention lever (installed users return more). */}
          <InstallPrompt />
        </Providers>
        <ServiceWorker />
        {/* Field Core Web Vitals → GA (gtag already loaded); measurement only. */}
        <WebVitals />
        {/* Google AdSense loader. Rendered here, but React HOISTS it into <head> — which
            is where AdSense verification and policy review look for the snippet. One tag
            covers both root layouts, since both render this document. */}
        <AdSenseScript />
      </body>
    </html>
  );
}
