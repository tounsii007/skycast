// Server component: emits the JSON-LD for an interactive app-view — a WebApplication
// node (so Google understands the URL is a free browser tool) plus a FAQPage node when
// the view has a FAQ. Rendered into the page's SSR HTML regardless of the client board's
// load state. English copy is used because the app-views are client-localized and
// consolidated via a self-canonical to the un-prefixed /<view> URL.
import { faqLd, softwareAppLd, trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { viewApp, viewFaqItems } from "@/lib/seo/view-seo";

export function ViewJsonLd({ view }: { view: string }) {
  const blocks: object[] = [];
  const app = viewApp(view);
  if (app) {
    blocks.push(softwareAppLd(app));
    // Home > View breadcrumb (rich-result signal). English labels because the
    // app-views are client-localized and consolidated via a self-canonical to the
    // un-prefixed /<view> URL, so English is the indexable surface.
    blocks.push(trailLd([{ name: "Home", url: "/" }, { name: app.name, url: app.path }]));
  }
  const faqs = viewFaqItems(view, "en");
  if (faqs.length) blocks.push(faqLd(faqs));
  if (!blocks.length) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(blocks) }} />;
}
