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
  // A language we don't publish can only reach here via a hand-typed URL (the proxy routes
  // only SEO_LANGS into this tree), so fall back to the English tag rather than emitting a
  // bogus one — a wrong <html lang> is worse than a conservative one.
  const known = isSeoLang(lang);
  const bcp = known ? BCP47[lang] : "en";
  // Arabic/Persian must read right-to-left in the SERVED markup, for crawlers and no-JS
  // clients, not only after the client LocaleProvider sets it.
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  // WELCHE SPRACHE FUER WELCHEN LINK, aus Sicht des lokalisierten Baums — die zweite Stelle des
  // render-Logs. Sie protokolliert die Sprache, die WIRKLICH als <html lang> ausgeliefert wird,
  // und mit `known=false` den Fall, in dem der Baum auf "en" zurueckfaellt, weil die URL eine
  // Sprache nennt, die wir nicht veroeffentlichen. Genau diese Abweichung — angefragte Sprache im
  // Pfad, englisches Dokument in der Antwort — war bisher in keinem Log sichtbar.
  logRender({ at: "layout", lang, link: `/${lang}`, meta: { tree: "intl", bcp, dir, known } });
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
