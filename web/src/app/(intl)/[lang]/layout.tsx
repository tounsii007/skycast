// ROOT LAYOUT #2 — the localized tree (/de/weather/…, /ar/pollen/…, …).
//
// This is a ROOT layout, not a nested one: `(intl)` is a route group with no layout of its
// own, so `[lang]` is the first segment that owns a document. That is the whole point — the
// route language is available as a PARAM here, so `<html lang>` and `<html dir>` can be
// server-rendered correctly per locale while the subtree stays statically renderable.
//
// It used to be a nested layout under one shared `<html lang="en">`, which forced two
// workarounds that are now GONE:
//   • a `display:contents` wrapper carrying lang/dir for the content subtree — the real
//     <html> attributes replace it, so no-JS crawlers read the language off the document;
//   • an inline `document.documentElement.lang = …` script that patched <html> at parse
//     time for JS-capable crawlers — the served byte is already right;
//   • and, at the edge, deploy/nginx.conf's `sub_filter` rewriting lang="en" to the URL's
//     locale, which cleared ETag/Last-Modified on EVERY HTML response (see RootDocument).
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, isRtlLang, BCP47 } from "@/lib/seo/i18n-seo";
import { RootDocument } from "@/components/shell/RootDocument";
import { ROOT_METADATA, ROOT_VIEWPORT } from "@/lib/seo/root-metadata";
import { mergedDict } from "@/lib/i18n-dict";
import { logRender } from "@/lib/server-logger";

// Re-exported from lib/seo/root-metadata so both roots stay identical — see that file.
export const metadata: Metadata = ROOT_METADATA;
export const viewport: Viewport = ROOT_VIEWPORT;

export default async function LocalizedRootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  // A language we don't publish → a REAL 404, and it has to be thrown HERE.
  //
  // `[lang]` is a root dynamic segment, so it matches ANY first path segment the (en) tree has no
  // static route for: /th/country/france, /hi/country/germany, /th, /wp-admin. The proxy leaves
  // those alone (seg1 is not in its LOCALES), so they land in this tree. This layout used to fall
  // back to <html lang="en"> and render on; the page below then called notFound() — but the page
  // sits under loading.tsx's Suspense boundary, the shell had already streamed, and Next can only
  // answer 200 at that point. Measured live 13.09.2026: HTTP 200 with <meta robots=noindex>, the
  // title "Country weather — not found" and the English root description — a soft-404 on every
  // hand-typed or scraped foreign prefix. The layout renders ABOVE that boundary, before the
  // first byte, so notFound() here still sets the status (→ app/global-not-found.tsx, 404).
  // Not a 301 to the bare path: th/hi/id were never published, so there are no signals to move.
  // (en/en-US never get here — the proxy 301s /en/… onto the un-prefixed URL.)
  if (!isSeoLang(lang)) notFound();
  const bcp = BCP47[lang];
  // Arabic/Persian must read right-to-left in the SERVED markup, for crawlers and no-JS
  // clients, not only after the client LocaleProvider sets it.
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  // WELCHE SPRACHE FUER WELCHEN LINK, aus Sicht des lokalisierten Baums — die zweite Stelle des
  // render-Logs. Sie protokolliert die Sprache, die WIRKLICH als <html lang> ausgeliefert wird.
  // Den frueheren Fall `known=false` (URL nennt eine unveroeffentlichte Sprache, Dokument faellt
  // auf "en" zurueck) gibt es nicht mehr: der endet oben als 404.
  logRender({ at: "layout", lang, link: `/${lang}`, meta: { tree: "intl", bcp, dir } });
  return (
    // The route language's full dict travels as hydration DATA (not a static import) so the
    // components that SSR in the route language — PageHeading, ViewFaq, breadcrumbs, the hub
    // explorers — read it from context instead of pulling the ~1.6 MB all-languages table
    // into the client bundle. `seedLocale` serializes the same locale for the client
    // LocaleProvider, on top of RootDocument's universal `en` seed.
    <RootDocument lang={bcp} dir={dir} seedLocale={lang} dict={mergedDict(lang)}>
      {children}
    </RootDocument>
  );
}
