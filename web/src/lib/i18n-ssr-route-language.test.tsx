/**
 * REGRESSION: the server used to render raw i18n KEYS.
 *
 * LocaleProvider resolves `t` from `dicts`, which is read out of the DOM (`readSeededDicts`).
 * During SSR there is no DOM, so `dicts` is `{}` and every lookup fell through to `?? key` —
 * the server shipped "nav.overview" / "a11y.skip" as visible text on all 1.15M pages, and the
 * client then replaced them during hydration. Two consequences, both measured on production
 * (weathervio.com: 45 distinct raw keys in the served HTML of every page):
 *   1. a text hydration mismatch (minified React #418) on every single page load, and
 *   2. crawlers saw placeholder keys instead of real anchor text for the entire navigation.
 *
 * `code` starting at a hard-coded "en" was the second half of the same bug: even with a
 * dictionary available, a /de/ page hydrated in English over German server markup.
 *
 * These assert against renderToStaticMarkup — the ACTUAL server render — rather than a
 * Testing-Library render, whose mount effects immediately resolve the locale and would hide
 * exactly the state being pinned here.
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
      <span id="code">{code}</span>
    </>
  );
}

const DE = { "nav.overview": "Wetterübersicht", "a11y.skip": "Zum Inhalt springen" };

/** The server render of <Probe/> under a given path, with or without a route dictionary. */
function ssr(path: string, dict?: Record<string, string>): string {
  mockPathname.mockReturnValue(path);
  const tree = (
    <LocaleProvider>
      <Probe />
    </LocaleProvider>
  );
  return renderToStaticMarkup(dict ? <RouteDictProvider dict={dict}>{tree}</RouteDictProvider> : tree);
}

describe("LocaleProvider — server render of a localized route", () => {
  it("renders the TRANSLATION, never the raw key", () => {
    const html = ssr("/de/about", DE);
    expect(html).toContain("Wetterübersicht");
    expect(html).not.toContain("nav.overview");
  });

  it("seeds `code` from the URL's language segment, not a hard-coded 'en'", () => {
    expect(ssr("/de/about", DE)).toContain('id="code">de<');
  });

  it("works for any supported locale prefix, not just German", () => {
    const html = ssr("/fr/about", { "nav.overview": "Aperçu météo" });
    expect(html).toContain("Aperçu météo");
    expect(html).toContain('id="code">fr<');
  });

  it("treats a non-locale first segment as English", () => {
    expect(ssr("/climate/berlin")).toContain('id="code">en<');
  });

  it("falls back to the raw key only when there is genuinely no dictionary", () => {
    // The un-prefixed tree has no RouteDictProvider; the key is the documented last resort,
    // so this asserts the fallback chain still ENDS there rather than blank/undefined.
    expect(ssr("/")).toContain(">nav.overview<");
  });
});
