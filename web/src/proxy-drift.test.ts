import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SEO_LANGS as PROXY_SEO_LANGS, SEO_NATIVE as PROXY_SEO_NATIVE, SEO_NATIVE_SUBPAGE_ONLY, APP_VIEWS } from "./proxy";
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

  it("every app/[lang]/ route dir is declared in the proxy (native, sub-page-native, or held)", () => {
    const langDir = resolve(process.cwd(), "src/app/[lang]");
    const dirs = readdirSync(langDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    // faq ships a localized per-city sub-page twin but is intentionally NOT routed native yet (its
    // per-city ×33 index surface is a pending operator decision), so its sub-pages stay
    // EN-consolidated. Listed here so the guard stays green while documenting the gap.
    // (outdoor-weather graduated to SEO_NATIVE_SUBPAGE_ONLY — it now routes native.)
    const HELD_SUBPAGE_TWINS = ["faq"];
    // Every app/[lang]/<view> must be declared so /<lang>/<view>[/…] routes deterministically:
    //   SEO_NATIVE            → whole subtree native (hub + sub-pages)
    //   SEO_NATIVE_SUBPAGE_ONLY → sub-pages native, bare hub client-localized
    //   HELD_SUBPAGE_TWINS    → localized sub-page twins exist but are deliberately not routed yet
    const declared = new Set([...PROXY_SEO_NATIVE, ...SEO_NATIVE_SUBPAGE_ONLY, ...HELD_SUBPAGE_TWINS]);
    expect(sorted(declared)).toEqual(sorted(dirs));
  });

  // nginx caches SSR HTML for 5 minutes keyed on the URL. On the URLs where the middleware
  // may LANGUAGE-REDIRECT (the un-prefixed root + app views), that cache must be skipped for
  // non-English visitors — otherwise the first English 200 is replayed to everyone and the
  // redirect silently disappears (exactly the bug this map was added to fix). If a new app
  // view is added to proxy.APP_VIEWS but not to nginx's $wv_lang_sensitive map, that view
  // starts serving cached English to German/French/… visitors. This guards that.
  it("nginx $wv_lang_sensitive lists exactly proxy.APP_VIEWS", () => {
    const conf = readFileSync(resolve(process.cwd(), "../deploy/nginx.conf"), "utf8");
    const map = /map \$uri \$wv_lang_sensitive \{([\s\S]*?)\n {2}\}/.exec(conf);
    expect(map, "the $wv_lang_sensitive map is missing from deploy/nginx.conf").not.toBeNull();

    const alternation = /"~\^\/\(([^)]+)\)/.exec(map![1]);
    expect(alternation, "the app-view alternation is missing from the map").not.toBeNull();
    const inNginx = alternation![1].split("|");

    expect(sorted(inNginx)).toEqual(sorted(APP_VIEWS));
    // The root must be language-sensitive too — it is the URL most visitors land on.
    expect(map![1]).toMatch(/^\s*"\/"\s+1;\s*$/m);
  });
});
