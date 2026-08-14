// Localized-subtree language wrapper. The root <html lang> is static "en" (it is
// shared by the 1.15M-page SSG/ISR tree, so it can't read the route language without
// headers(), which would break static rendering). To still give crawlers a CORRECT
// server-rendered language signal on the localized routes, every /<lang>/… page's
// content is wrapped here in an element carrying the route language. `display:contents`
// means the wrapper generates no box — layout is unaffected — while `lang` is still
// inherited by the whole content subtree. The client LocaleProvider additionally
// corrects <html lang> after hydration; the SSR hreflang <link>s + og:locale carry the
// machine-readable cluster.
import { isSeoLang, isRtlLang, BCP47 } from "@/lib/seo/i18n-seo";
import { I18nSeed } from "@/components/i18n/I18nSeed";
import { RouteDictProvider } from "@/components/i18n/RouteDictProvider";
import { mergedDict } from "@/lib/i18n-dict";

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const bcp = isSeoLang(lang) ? BCP47[lang] : "en";
  // Arabic/Persian must read right-to-left already in the SSR markup (crawlers +
  // no-JS), not only after the client sets <html dir>. `dir` is inherited by the
  // subtree just like `lang`, so it works even with display:contents.
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  // Belt-and-suspenders for the <html> element itself. The static root <html lang="en">
  // can't read the route language without going dynamic (see file header), and the
  // client LocaleProvider only fixes it AFTER hydration. This inline script ships inside
  // the localized page's STATIC HTML and runs at parse time — so the correct lang/dir is
  // on <html> before first paint and before hydration, for every JS-capable crawler.
  // No-JS crawlers still get the content-level signal from the lang/dir wrapper below.
  const setHtmlLang = `document.documentElement.lang=${JSON.stringify(bcp)};document.documentElement.dir=${JSON.stringify(dir)};`;
  return (
    <div lang={bcp} dir={dir} style={{ display: "contents" }}>
      <script dangerouslySetInnerHTML={{ __html: setHtmlLang }} />
      {/* Seed the route language's dictionary (on top of the root's `en` seed) so the
          client LocaleProvider hydrates /<lang>/ pages in that language synchronously —
          no all-languages bundle, no hydration mismatch. */}
      <I18nSeed locale={lang} />
      {/* Seed the route language's full dict as hydration DATA so the components that SSR in the
          route language (PageHeading, ViewFaq, breadcrumbs, hub explorers) read it from context
          instead of importing the ~1.6 MB all-languages table into the client bundle. */}
      <RouteDictProvider dict={mergedDict(lang)}>{children}</RouteDictProvider>
    </div>
  );
}
