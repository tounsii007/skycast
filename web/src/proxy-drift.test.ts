import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { SEO_LANGS as PROXY_SEO_LANGS, SEO_NATIVE as PROXY_SEO_NATIVE } from "./proxy";
import { SEO_LANGS as I18N_SEO_LANGS } from "./lib/seo/i18n-seo";

// The proxy (Next middleware) keeps its OWN copies of the language + native-view lists because it
// must stay import-free (self-contained). That means the lists can silently drift out of sync with
// the real source of truth — and a drift is a live SEO bug: a language dropped from proxy.SEO_LANGS
// is silently de-localized, and a new app/[lang]/<view> missing from proxy.SEO_NATIVE isn't routed
// to its native SSR (and can fall back to the layout's default canonical "/"). This test is that
// missing guard: it fails the moment the hand-maintained proxy lists diverge from reality.

const sorted = (s: Iterable<string>) => [...s].sort();

describe("proxy list drift guard", () => {
  it("proxy.SEO_LANGS matches lib/seo/i18n-seo.SEO_LANGS exactly", () => {
    expect(sorted(PROXY_SEO_LANGS)).toEqual(sorted(I18N_SEO_LANGS));
  });

  it("proxy.SEO_NATIVE matches the real app/[lang]/ route directories exactly", () => {
    const langDir = resolve(process.cwd(), "src/app/[lang]");
    const dirs = readdirSync(langDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    // Every app/[lang]/<view> must be declared native in the proxy (so /<lang>/<view> routes to
    // its localized SSR), and the proxy must not claim a native view that has no [lang] directory.
    expect(sorted(PROXY_SEO_NATIVE)).toEqual(sorted(dirs));
  });
});
