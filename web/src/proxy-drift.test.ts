import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SEO_LANGS as PROXY_SEO_LANGS, SEO_NATIVE as PROXY_SEO_NATIVE, SEO_NATIVE_SUBPAGE_ONLY, APP_VIEWS, LANG_SENSITIVE_VIEWS } from "./proxy";
import { SEO_LANGS as I18N_SEO_LANGS } from "./lib/seo/i18n-seo";

// The proxy (Next middleware) keeps its OWN copies of the language + native-view lists because it
// must stay import-free (self-contained). That means the lists can silently drift out of sync with
// the real source of truth — and a drift is a live SEO bug: a language dropped from proxy.SEO_LANGS
// is silently de-localized, and a new app/(intl)/[lang]/<view> missing from proxy.SEO_NATIVE isn't routed
// to its native SSR (and can fall back to the layout's default canonical "/"). This test is that
// missing guard: it fails the moment the hand-maintained proxy lists diverge from reality.

const sorted = (s: Iterable<string>) => [...s].sort();

describe("proxy list drift guard", () => {
  it("proxy.SEO_LANGS matches lib/seo/i18n-seo.SEO_LANGS exactly", () => {
    expect(sorted(PROXY_SEO_LANGS)).toEqual(sorted(I18N_SEO_LANGS));
  });

  it("every app/(intl)/[lang]/ route dir is declared in the proxy (native, sub-page-native, or held)", () => {
    const langDir = resolve(process.cwd(), "src/app/(intl)/[lang]");
    const dirs = readdirSync(langDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    // No per-city sub-page twins are held out any more — weather-news, airport-weather,
    // outdoor-weather and faq all route native via SEO_NATIVE_SUBPAGE_ONLY. Kept as an explicit
    // (empty) anchor so a future held-out twin is added here deliberately, not silently.
    const HELD_SUBPAGE_TWINS: string[] = [];
    // Every app/(intl)/[lang]/<view> must be declared so /<lang>/<view>[/…] routes deterministically:
    //   SEO_NATIVE            → whole subtree native (hub + sub-pages)
    //   SEO_NATIVE_SUBPAGE_ONLY → sub-pages native, bare hub client-localized
    //   HELD_SUBPAGE_TWINS    → localized sub-page twins exist but are deliberately not routed yet
    const declared = new Set([...PROXY_SEO_NATIVE, ...SEO_NATIVE_SUBPAGE_ONLY, ...HELD_SUBPAGE_TWINS]);
    expect(sorted(declared)).toEqual(sorted(dirs));
  });

  // nginx caches SSR HTML keyed on the URL. On the URLs where the proxy may LANGUAGE-REDIRECT,
  // that cache must be skipped for non-English visitors — otherwise the first English 200 is
  // replayed to everyone and the redirect silently disappears (exactly the bug this map was added
  // to fix). If such a view is added to the proxy but not to nginx's $wv_lang_sensitive map, it
  // starts serving cached English to German/French/… visitors. This guards that.
  //
  // DIE GRUNDGESAMTHEIT WAR BIS ZUM 12.10.2026 ZU WEIT, und das kostete still Leistung. Sie stand
  // auf APP_VIEWS (23 Adressen) — aber 16 davon stehen AUCH in SEO_NATIVE, und `route()` prueft
  // SEO_NATIVE zuerst und antwortet dort mit 200; der Sprachzweig ist fuer sie unerreichbar. In der
  // Produktion nachgemessen liefern /climate, /weather-map, /weather-cities, /travel-weather und
  // /hourly-weather auf `de` wie auf `en` BYTE-GLEICHE Ruempfe. `$wv_skip_cache` schaltete den
  // HTML-Cache dort also fuer jeden nicht-englischen Besucher ab, um eine Unterscheidung zu
  // schuetzen, die es gar nicht gab.
  //
  // Die Menge ist jetzt LANG_SENSITIVE_VIEWS (APP_VIEWS ohne SEO_NATIVE) und im Code ABGELEITET,
  // nicht gepflegt — wandert eine Ansicht nach SEO_NATIVE, faellt sie hier von selbst heraus.
  it("nginx $wv_lang_sensitive lists exactly proxy.LANG_SENSITIVE_VIEWS", () => {
    const conf = readFileSync(resolve(process.cwd(), "../deploy/nginx.conf"), "utf8");
    const map = /map \$uri \$wv_lang_sensitive \{([\s\S]*?)\n {2}\}/.exec(conf);
    expect(map, "the $wv_lang_sensitive map is missing from deploy/nginx.conf").not.toBeNull();

    const alternation = /"~\^\/\(([^)]+)\)/.exec(map![1]);
    expect(alternation, "the app-view alternation is missing from the map").not.toBeNull();
    const inNginx = alternation![1].split("|");

    expect(sorted(inNginx)).toEqual(sorted(LANG_SENSITIVE_VIEWS));
    // Und die Gegenrichtung, damit niemand die Liste versehentlich wieder aufblaeht: keine
    // Adresse in der Karte darf eine SEO_NATIVE-Ansicht sein — die antworten sprachunabhaengig.
    expect(inNginx.filter((v) => PROXY_SEO_NATIVE.has(v))).toEqual([]);
    // Die Ableitung selbst muss eine echte Teilmenge bleiben: wird LANG_SENSITIVE_VIEWS je von
    // Hand gepflegt, faellt das hier auf.
    expect([...LANG_SENSITIVE_VIEWS].every((v) => APP_VIEWS.has(v))).toBe(true);
    // The root must be language-sensitive too — it is the URL most visitors land on.
    expect(map![1]).toMatch(/^\s*"\/"\s+1;\s*$/m);
  });
});
