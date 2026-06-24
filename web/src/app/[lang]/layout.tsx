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
  const dir = isRtlLang(lang) ? "rtl" : undefined;
  return (
    <div lang={bcp} dir={dir} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
