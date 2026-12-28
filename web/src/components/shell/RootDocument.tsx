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
import { controlledWeatherUi } from "@/lib/server/controlled-weather";
import { AppShell } from "@/components/shell/AppShell";
import { SeoFooter } from "@/components/seo/SeoFooter";
import { LocaleRedirect } from "@/components/seo/LocaleRedirect";
import { ServiceWorker } from "@/components/shell/ServiceWorker";
import { WebVitals } from "@/components/shell/WebVitals";
import { AdSenseScript, AdblockNotice } from "@/components/ads";
import { AhrefsAnalytics } from "@/components/shell/AhrefsAnalytics";
import { I18nSeed } from "@/components/i18n/I18nSeed";
import { RegionSeed } from "@/components/i18n/RegionSeed";
import { RouteDictProvider } from "@/components/i18n/RouteDictProvider";
import { InstallPrompt } from "@/components/shell/InstallPrompt";
import { ResourceHints } from "@/components/shell/ResourceHints";
import { IconSprite } from "@/components/shell/IconSprite";
import { siteIdentityLd, jsonLdScript } from "@/lib/seo/jsonld";
import { THEME_NO_FLASH_SCRIPT } from "@/lib/theme";
import type { Dict } from "@/lib/i18n-dict";

// Module scope on purpose: next/font hashes each call site into its own font instance, so
// declaring these ONCE here (rather than in each root layout) keeps both trees on the same
// preloaded files and the same CSS variables.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

// Google Consent Mode v2 defaults: DENIED for everything, unconditionally.
//
// This used to read `localStorage['weathervio-consent']` and default to `granted` when a previous
// visit had answered our own banner "accept all". That had to go together with the banner. Google's
// certified CMP is now the only thing that may grant consent, and it is the only thing that knows
// whether a stored choice is still valid — it carries the TCF purposes, the vendor list and its own
// expiry, none of which that one localStorage string could represent. Leaving the read in place
// would have been worse than dead code: a returning visitor who clicked "accept all" months ago
// would have had ad_storage GRANTED before the CMP had said a word, on a key nothing writes any
// more and no UI can withdraw.
//
// Denied-by-default costs nothing, because that is exactly what Consent Mode is built for: the tag
// loads, holds cookieless, and `wait_for_update` gives the CMP 500 ms to upgrade the signal before
// anything is sent. Kept as a module constant so the inline script below is a static string — see
// the comment at its call site for why it is not a next/script tag.
const CONSENT_DEFAULT_SCRIPT = `
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
`;

/**
 * Die Consent-Mode-v2-Vorgaben als eigenes Bauteil — damit sie als ERSTES Kind von <body>
 * stehen koennen und ein Waechter das pruefen kann.
 *
 * WAS HIER NICHT GEHT, UND WARUM. Das Richtige waere, diesen Code in <head> VOR den
 * AdSense-Loader zu setzen. Mit React 19 und dem App Router geht das nicht:
 *
 *  - React hebt NUR `<script async src>` in den Head. Der AdSense-Loader ist genau das und
 *    landet deshalb bei Byte 2.638. Ein INLINE-Skript wird nicht gehoben und bleibt dort
 *    stehen, wo der Baum es rendert — also im Body.
 *  - `next/script` mit `strategy="beforeInteractive"` gibt im App Router gar kein Tag aus,
 *    sondern reiht die Quelle auf `self.__next_s` ein, die Nexts Client-Laufzeit erst nach
 *    dem Hauptbundle ausfuehrt. Das ist spaeter, nicht frueher.
 *  - Den Loader selbst per JavaScript einzuhaengen waere die saubere Reihenfolge, nimmt aber
 *    dem AdSense-Abgleich den woertlichen Schnipsel aus der HTML — genau der Zustand, den
 *    Google als „Ueberpruefung erforderlich" meldet (siehe AdSenseScript).
 *
 * BLEIBT ALSO EIN RENNEN, und das ist hier gemessen statt behauptet (11.10.2026, ausgelieferte
 * HTML von /de/weather/germany/berlin): Loader-Tag bei Byte 2.638, </head> bei 11.575, dieses
 * Skript jetzt bei ~11,6 KB. Der Loader ist `async`, muss also erst uebers Netz — der Parser
 * ist bei 11,6 KB praktisch immer schneller, und in der Messung stand `dataLayer[0]` auch
 * wirklich auf der Consent-Vorgabe. Bei warmem HTTP-Cache ist es nicht garantiert.
 *
 * Wer das schliessen will, hat genau eine Stellschraube: den Loader von `async` auf `defer`
 * und damit aus Reacts Hebung heraus. Dann steht der Schnipsel im Body statt im Head — und
 * das ist waehrend einer laufenden AdSense-Pruefung nichts, was man nebenbei aendert.
 */
function ConsentDefaults() {
  return <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT_SCRIPT }} />;
}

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
      // Rueckfall im SSR-Markup fuer Besucher, bei denen das No-Flash-Skript nicht laeuft.
      //
      // Die CSS ist dark-first: die dunklen Werte stehen auf `:root`, hell ist die
      // Ueberschreibung unter html[data-theme="light"]. Ohne dieses Attribut saehe jeder dunkel,
      // bei dem das Skript nicht laeuft — abgeschaltetes JavaScript, ein CSP-Fehler, ein
      // Textbrowser. Der Server kennt den Systemzustand nicht, also hell.
      //
      // Das Skript weiter unten setzt den echten Wert: seit 14.09.2026 folgt es ohne gespeicherte
      // Wahl dem Dunkelmodus des Geraets (lib/theme.ts). Es laeuft im <head> und damit vor dem
      // ersten Anstrich. `suppressHydrationWarning` deckt die Abweichung ab, die dabei zwischen
      // Server- und Client-Markup entsteht.
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body suppressHydrationWarning>
        {/* ERSTES Kind von <body>, und das ist Absicht — siehe den langen Hinweis am
            Consent-Skript weiter unten. Gemessen am 11.10.2026 in der ausgelieferten HTML von
            /de/weather/germany/berlin: </head> endet bei Byte 11.575, der AdSense-Loader steht
            bei 2.638 (von React in den Head gehoben), das Consent-Skript stand bei 13.997 —
            also 11,4 KB NACH dem Loader-Tag. Ganz nach vorn gezogen sind es noch 11,6 KB statt
            14,0 KB, die der Parser bis dahin liest. Das schliesst das Rennen nicht, es
            verkuerzt es; warum es sich mit React/Next nicht schliessen laesst, steht unten. */}
        <ConsentDefaults />
        {/* The <symbol> definitions the repeated link-chip arrow references — once per document,
            before any <use> that points at it. */}
        <IconSprite />
        {/* Early connection hints for the third-party ad origins — emitted whenever the
            AdSense loader ships — hoisted into <head> by React. */}
        <ResourceHints />
        {/* Theme no-flash: stamps html[data-theme] from the stored preference
            (dark | light | system) synchronously, before anything paints, so a
            light-theme visitor never sees a dark flash (and vice versa). The
            script string lives in lib/theme.ts next to the provider that owns
            the same rules (ADR-0005). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_NO_FLASH_SCRIPT }} />
        {/* Early-click capture for the search field. Before hydration the search trigger is a
            dead button — on a heavy city page that was the first 3–4 s (live, 12.09.2026). This
            records the tap; AppShell opens the dialog the moment it hydrates. Capture phase, and
            a no-op once __wvHydrated is set, so it never competes with React's own handler. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.addEventListener('click',function(e){if(window.__wvHydrated)return;var t=e.target;t=t&&t.closest&&t.closest('[data-open-search]');if(t)window.__wvSearchPending=true},true)",
          }}
        />
        {/* Per-locale i18n seed — the English dictionary as the universal fallback, so a
            language the visitor switches to before its /api/i18n fetch lands still resolves.
            It is emitted ONLY on a localized route: on the English tree the route dictionary
            below IS the English one, and LocaleProvider now seeds itself from that, so an
            island here would be a byte-for-byte duplicate of data already in the page.
            The ROUTE language never gets an island at all any more, for the same reason —
            it used to, and the dictionary consequently shipped three times per page (raw
            island + the island's copy inside the RSC flight payload + the prop below), five
            times on a localized page. Measured on /de/weather/germany/berlin, 25.08.2026:
            777 KB of HTML, ~260 KB of it the same two dictionaries over and over. */}
        {seedLocale && seedLocale !== "en" ? <I18nSeed locale="en" fallbackFor={seedLocale} /> : null}
        {/* Country names, same idea, same mechanism — but only for a localized route. The client
            resolves them through Intl.DisplayNames, whose data is the RUNTIME's, not ours: four
            codes are spelled differently by every browser (pinned in lib/region-names.ts) and a
            browser can carry no data for the language at all — Electron has none for `is`, so it
            answered /is/ pages in English for all 255 codes while the server answered natively,
            reordering every list that sorts or buckets by that name. 5.2 KB for German, 2.5 KB
            gzipped, on a page already carrying 88.7 KB of dictionary. English needs none. */}
        {seedLocale && seedLocale !== "en" ? <RegionSeed locale={seedLocale} /> : null}
        {/* Site-wide Organization + WebSite(SearchAction) identity graph — one entity
            home for the whole 1.15M-page footprint; enables the sitelinks searchbox. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(siteIdentityLd()) }} />
        {/* The route language's COMPLETE dictionary, as hydration data. It wraps Providers
            rather than sitting inside it: LocaleProvider seeds its own per-locale map from
            this context, which is only possible from ABOVE. That one move is what let the
            route-language <script data-wv-i18n> island go — the two carried identical bytes,
            and this one is needed for SSR anyway (the island can only be read from the DOM,
            which does not exist during the server render). */}
        <RouteDictProvider locale={seedLocale ?? "en"} dict={dict}>
          <Providers controlledWeather={controlledWeatherUi}>
            {/* On an EN SEO route, sends SEO-language visitors to the localized /<lang>/
                route (title + body in their language); no-ops elsewhere + for Googlebot. */}
            <LocaleRedirect />
            {/* SeoFooter is a SERVER component and takes the ROUTE language explicitly: it
                resolves its ~100 labels from the fat per-language tables here, so none of
                them reach the client bundle (see SeoFooterView for the measurement). It is
                passed as an element prop, which is what keeps it server-rendered even though
                AppShell itself is a client component. */}
            <AppShell footer={<SeoFooter lang={seedLocale ?? "en"} />}>{children}</AppShell>
          {/* NO consent banner of our own — ONE CMP is the source of truth. Consent is
              collected by Google's certified CMP, configured in the AdSense account and delivered
              by the loader in <head>.
              Why ours went, precisely: it was not certified, so it never satisfied the EEA
              requirement on its own, and running it ALONGSIDE the CMP made things worse than
              having neither — both wrote Consent Mode signals, so a visitor could reject in the
              CMP and have our banner grant afterwards, with the last writer winning.
              What this does NOT assume is that consent only matters in the EEA. It does not:
              India's DPDP Act is consent-based, South Korea's PIPA requires opt-in for ad
              personalisation, Quebec's Law 25 is strict, and the US state laws require opt-out
              plus Global Privacy Control. Those regions are covered by ENABLING the matching
              message types in Google's CMP (GDPR, US states, and the other regional cookie
              messages) — they are configuration, not defaults, so they must be switched on in the
              account. Coverage lives there now, in one place, instead of being split between a
              certified CMP and a homegrown banner that could contradict it.
              The denied-by-default above covers the window before the CMP has loaded. */}
            {/* Polite, non-blocking "please allow ads" notice — shows ONLY when an ad
                blocker is detected AND after the cookie choice (never stacks). Never
                gates content; dismissible; SEO-safe (see components/ads/AdblockNotice). */}
            <AdblockNotice />
            {/* PWA "add to home screen" prompt — retention lever (installed users return more). */}
            <InstallPrompt />
          </Providers>
        </RouteDictProvider>
        <ServiceWorker />
        {/* Field Core Web Vitals → GA (gtag already loaded); measurement only. */}
        <WebVitals />
        {/* Google AdSense loader. Rendered here, but React HOISTS it into <head> — which
            is where AdSense verification and policy review look for the snippet. One tag
            covers both root layouts, since both render this document. */}
        <AdSenseScript />
        {/* Ahrefs Web Analytics — same mechanism, and a plain async <script> for the same
            reason: the vendor's "Installation überprüfen" reads the SERVED HTML, which is
            exactly what next/script does not put a <script src> into in the App Router.
            NOT behind the CMP, because it is cookieless — see lib/ahrefs-analytics.ts for
            that decision and for the two CSP directives it depends on. Last of the tags on
            purpose: nothing on the page waits for it. */}
        <AhrefsAnalytics />
      </body>
    </html>
  );
}
