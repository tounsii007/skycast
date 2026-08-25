/**
 * REGRESSION: the server used to render raw i18n KEYS.
 *
 * LocaleProvider resolves `t` from `dicts`, which is parsed out of the DOM. During SSR there
 * is no DOM, so `dicts` is `{}` and every lookup fell through to `?? key`: the server shipped
 * "nav.overview" / "about.h1" as visible text on all ~1.15M pages, and the client replaced
 * them during hydration. That caused a text hydration mismatch (React #418) on every page
 * load AND showed crawlers placeholder keys instead of real copy and anchor text.
 *
 * THE TREE SHAPE IS THE WHOLE POINT, and it has changed once already — so it is spelled out
 * here and asserted below rather than assumed. An early attempt put the fallback in
 * LocaleProvider and shipped green tests that nested <RouteDictProvider><LocaleProvider>,
 * which was then the REVERSE of the real app: RouteDictProvider was mounted by the /<lang>/
 * layout, i.e. BELOW LocaleProvider, so the provider could never read it and the fix was inert
 * in production.
 *
 * Since v1.20.63 there is no nested [lang] layout — both trees have their own ROOT layout and
 * both mount RouteDictProvider in RootDocument, so the constraint that forced the old order is
 * gone. It is now deliberately the OUTER provider, which is what lets LocaleProvider seed its
 * per-locale map from the same data instead of from a second <script data-wv-i18n> island of
 * identical bytes (the dictionary used to ship three times per page):
 *
 *   root layout → <RouteDictProvider>        (the route language's dictionary)
 *                   <Providers>              (LocaleProvider — seeds itself from it)
 *                     <AppShell>             (nav/footer)
 *                       {children}           (page content)
 *
 * The shell position still matters, but for a different case: the error / not-found shells can
 * render OUTSIDE RouteDictProvider entirely, and SHELL_DICT is what covers them.
 *
 * They assert against renderToStaticMarkup — the ACTUAL server render — because a
 * Testing-Library render runs mount effects that resolve the locale and hide this state.
 */
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LocaleProvider, useLocale } from "@/lib/i18n";
import { RouteDictProvider } from "@/components/i18n/RouteDictProvider";

const mockPathname = vi.fn(() => "/");
vi.mock("next/navigation", () => ({ usePathname: () => mockPathname() }));

function Probe() {
  const { t, code } = useLocale();
  return (
    <>
      <span id="nav">{t("nav.overview")}</span>
      <span id="page">{t("about.h1")}</span>
      <span id="code">{code}</span>
    </>
  );
}

const DE = { "nav.overview": "Wetterübersicht", "about.h1": "Über uns" };

/** Server render with the REAL nesting: RouteDictProvider outermost, LocaleProvider inside. */
function ssrPageContent(path: string, dict: Record<string, string>, locale = path.split("/")[1] ?? "en"): string {
  mockPathname.mockReturnValue(path);
  return renderToStaticMarkup(
    <RouteDictProvider locale={locale} dict={dict}>
      <LocaleProvider>
        <Probe />
      </LocaleProvider>
    </RouteDictProvider>,
  );
}

/** Server render with NO route dictionary at all — the error / not-found shells. */
function ssrShell(path: string): string {
  mockPathname.mockReturnValue(path);
  return renderToStaticMarkup(
    <LocaleProvider>
      <Probe />
    </LocaleProvider>,
  );
}

describe("SSR of a localized route — page content (inside the /<lang>/ subtree)", () => {
  it("renders TRANSLATIONS, never the raw key", () => {
    const html = ssrPageContent("/de/about", DE);
    expect(html).toContain("Wetterübersicht");
    expect(html).toContain("Über uns");
    expect(html).not.toContain("nav.overview");
    expect(html).not.toContain("about.h1");
  });

  it("seeds `code` from the URL's language segment, not a hard-coded 'en'", () => {
    expect(ssrPageContent("/de/about", DE)).toContain('id="code">de<');
  });

  it("works for any supported locale prefix", () => {
    const html = ssrPageContent("/fr/about", { "nav.overview": "Aperçu météo", "about.h1": "À propos" });
    expect(html).toContain("Aperçu météo");
    expect(html).toContain('id="code">fr<');
  });

  it("leaves a key untranslated only when the route dict genuinely lacks it", () => {
    expect(ssrPageContent("/de/about", { "nav.overview": "Wetterübersicht" })).toContain(">about.h1<");
  });
});

describe("SSR with no route dictionary in scope (error / not-found shells)", () => {
  // Next renders these outside the root layout's provider tree, so no route dictionary is in
  // scope. SHELL_DICT covers exactly this position — without it the entire navigation shipped
  // as raw keys, which is what crawlers read as the site's anchor text.
  it("translates shell keys from SHELL_DICT even with no route dictionary", () => {
    const html = ssrShell("/de/about");
    expect(html).toContain("Wetterübersicht");
    expect(html).not.toContain(">nav.overview<");
  });

  it("translates the shell in other languages too", () => {
    expect(ssrShell("/fr/about")).not.toContain(">nav.overview<");
    expect(ssrShell("/es/about")).not.toContain(">nav.overview<");
  });

  it("leaves NON-shell keys to the route dictionary (slice stays a slice)", () => {
    // about.h1 is page content, deliberately absent from SHELL_DICT.
    expect(ssrShell("/de/about")).toContain(">about.h1<");
  });

  it("still seeds the language from the path", () => {
    expect(ssrShell("/de/about")).toContain('id="code">de<');
  });
});
