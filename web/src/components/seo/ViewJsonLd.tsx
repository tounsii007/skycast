// Server component: emits the JSON-LD for an interactive app-view — a WebApplication
// node (so Google understands the URL is a free browser tool) plus a FAQPage node when
// the view has a FAQ. Rendered into the page's SSR HTML regardless of the client board's
// load state. English copy is used because the app-views are client-localized and
// consolidated via a self-canonical to the un-prefixed /<view> URL.
import { faqLd, softwareAppLd, trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { viewApp, viewFaqItems } from "@/lib/seo/view-seo";
import { tstr } from "@/lib/i18n-server";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";

// `lang` (optional, default "en"): on the localized /<lang>/<view> routes the FAQ node is
// emitted in that language and every URL carries the /<lang>/ prefix so the structured
// data matches the page's localized self-canonical. Un-prefixed views pass nothing → the
// English surface, unchanged.
export function ViewJsonLd({ view, lang = "en" }: { view: string; lang?: string }) {
  const localized = lang !== "en" && lang !== "en-US";
  const prefix = localized ? `/${lang}` : "";
  const blocks: object[] = [];
  const app = viewApp(view);
  if (app) {
    // dateModified = honest editorial epoch (the tool's copy/layout revision), NOT the
    // request time — gives the WebApplication node a truthful freshness signal.
    blocks.push(softwareAppLd({ ...app, path: `${prefix}${app.path}`, dateModified: `${CONTENT_EPOCH}T00:00:00.000Z` }));
    // Home > View breadcrumb (rich-result signal), localized + prefixed to match the page.
    blocks.push(trailLd([{ name: tstr(lang, "nav.home"), url: `${prefix}/` }, { name: app.name, url: `${prefix}${app.path}` }]));
  }
  const faqs = viewFaqItems(view, lang);
  if (faqs.length) blocks.push(faqLd(faqs));
  if (!blocks.length) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(blocks) }} />;
}
