// Server component: emits the JSON-LD for an interactive app-view — a WebApplication
// node (so Google understands the URL is a free browser tool) plus a FAQPage node when
// the view has a FAQ. Rendered into the page's SSR HTML regardless of the client board's
// load state. English copy is used because the app-views are client-localized and
// consolidated via a self-canonical to the un-prefixed /<view> URL.
import { faqLd, softwareAppLd, trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { viewApp, viewFaqItems } from "@/lib/seo/view-seo";
import { tstr } from "@/lib/i18n-server";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";
import { logRender } from "@/lib/server-logger";

// `lang` (optional, default "en"): on the localized /<lang>/<view> routes the FAQ node is
// emitted in that language and every URL carries the /<lang>/ prefix so the structured
// data matches the page's localized self-canonical. Un-prefixed views pass nothing → the
// English surface, unchanged.
export function ViewJsonLd({ view, lang = "en" }: { view: string; lang?: string }) {
  const localized = lang !== "en" && lang !== "en-US";
  const prefix = localized ? `/${lang}` : "";
  const blocks: object[] = [];
  const app = viewApp(view);
  // WELCHE SPRACHE FUER WELCHE ANSICHT — die dritte und aussagekraeftigste Stelle des render-Logs
  // (die beiden anderen sind die Wurzel-Layouts, siehe lib/server-logger.logRender).
  //
  // Hier, weil diese Komponente als EINZIGE serverseitige Stelle beides zugleich kennt: den
  // Ansichtsschluessel und die Sprache, in der ihre Texte aufgeloest werden — und weil sie von 51
  // Ansichten gerendert wird, also eine Aenderung 51 Stellen abdeckt. Die Geschwister ViewIntro,
  // ViewFaq und ViewBreadcrumb tragen dieselben zwei Werte, sind aber Client-Komponenten und
  // koennen den serverseitigen Logger nicht aufrufen.
  //
  // `link` ist die KANONISCHE Ansichts-URL, nicht die angefragte: eine Server-Komponente kaeme an
  // den echten Pfad nur ueber headers(), und das macht die Route dynamisch — genau das Gegenteil
  // dessen, was hier gerade an Vorrendern aufgebaut wird. Der angefragte Pfad steht ohnehin im
  // nginx-Log; was dort fehlt und hier steht, ist die Sprache und die Ansicht dazu.
  //
  // Nebeneffekt, der ein Vorteil ist: bei einer vorgerenderten Route laeuft dieser Code nur beim
  // TATSAECHLICHEN Rendern, nicht bei einem Cache-Treffer. Das Log zaehlt damit Renderings, und
  // das ist die Groesse, die am 02.09. die Replikas umgebracht hat.
  logRender({
    at: "view",
    lang,
    view,
    link: app ? `${prefix}${app.path}` : `${prefix}/${view}`,
    meta: { tree: localized ? "intl" : "en" },
  });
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
