// Server component: emits the JSON-LD for an interactive app-view — a WebApplication
// node (so Google understands the URL is a free browser tool) plus a FAQPage node when
// the view has a FAQ. Rendered into the page's SSR HTML regardless of the client board's
// load state. Localized URLs describe the same native introduction and feature names that
// visitors read on that page; the un-prefixed English version remains the x-default.
import { faqLd, softwareAppLd, trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { viewApp, viewFaqItems, viewIntro } from "@/lib/seo/view-seo";
import { tstr } from "@/lib/i18n-server";
import { logRender } from "@/lib/server-logger";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { LINK_LABEL_KEY } from "@/lib/seo/internal-links";
import { ps } from "@/lib/seo/i18n-seo-pages";

const EXTRA_TITLE_KEY: Record<string, string> = {
  confidence: "confidence.hubMetaTitle", mountain: "mountain.hubMetaTitle", soaring: "soaring.hubMetaTitle",
};
// Copy, schema language and application descriptions revised together on this date.
const APP_VIEW_CONTENT_DATE = "2026-12-02T00:00:00.000Z";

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
    // Schema must describe the visible language, not an English application under a native URL.
    const intro = viewIntro(view, lang);
    const nameKey = LINK_LABEL_KEY[app.path];
    const nativeName = nameKey ? tstr(lang, nameKey) : EXTRA_TITLE_KEY[view] ? ps(lang as PageLang, EXTRA_TITLE_KEY[view]) : "";
    const name = localized && nativeName && nativeName !== nameKey ? nativeName : app.name;
    const description = localized && intro ? intro.lead : app.description;
    const features = localized && intro ? intro.groups.map(group => group.label) : app.features;
    // This revision changed application schema throughout the shared view family. Do not
    // stamp request time or advance the epoch of unrelated sitemap categories.
    blocks.push(softwareAppLd({ ...app, name, description, features, inLanguage: BCP47[lang as PageLang] ?? "en", path: `${prefix}${app.path}`, dateModified: APP_VIEW_CONTENT_DATE }));
    // Home > View breadcrumb (rich-result signal), localized + prefixed to match the page.
    blocks.push(trailLd([{ name: tstr(lang, "nav.home"), url: prefix || "/" }, { name, url: `${prefix}${app.path}` }]));
  }
  const faqs = viewFaqItems(view, lang);
  if (faqs.length) blocks.push(faqLd(faqs));
  if (!blocks.length) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(blocks) }} />;
}
