import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join, sep } from "node:path";

/**
 * ── `cache: "no-store"` must never appear on a PAGE-RENDER path ────────────────────────────
 *
 * In the App Router a single `fetch(..., { cache: "no-store" })` reached during a render opts the
 * WHOLE ROUTE into dynamic rendering. `export const revalidate` is then ignored: nothing is stored
 * in the ISR cache, Next answers `Cache-Control: private, no-cache, no-store, max-age=0,
 * must-revalidate`, and — because a dynamic render is streamed — it emits no ETag either.
 *
 * That is not a theoretical cost. lib/api/places.ts retried a failed place-store request that way
 * (the right instinct: a cached 429 had once held every sitemap on HTTP 500 for ten hours).
 * Measured live on 25.08.2026, the side effect was that /climate/<city> and /climate-risk/<city>
 * shipped with no `x-nextjs-cache` header at all — ISR off for two whole families, every crawl a
 * full re-render, and no validator for deploy/nginx.conf's evergreen carve-out to pass through, so
 * the 304 those families are configured to receive was impossible.
 *
 * ROUTE HANDLERS ARE DIFFERENT. `app/api/**` is dynamic by definition, so no-store there is
 * correct and this guard does not look at it.
 */

const SRC = resolve(process.cwd(), "src");
const NO_STORE = /cache:\s*"no-store"/;

// Die Kommentar-Entfernung stand hier als eigene Kopie und entfernte BLOECKE ZUERST. In
// lib/api/places.ts — der Datei, wegen der dieser Waechter geschrieben wurde — steht in Zeile 2
// "(/api/v1/places/*)" in einem ZEILENkommentar; das "/*" darin sah fuer die Regex wie ein
// Blockanfang aus, und sie verschlang bis zum naechsten "*​/" 2.675 Zeichen echten Code. Der
// Waechter schaute also an einem Teil ausgerechnet dieser Datei vorbei und blieb dabei gruen.
// Die gemeinsame Fassung nimmt erst die Zeilen, dann die Bloecke.
import { stripComments } from "./strip-comments";

function files(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) files(p, out);
    else if (/\.(ts|tsx)$/.test(e) && !/\.test\.(ts|tsx)$/.test(e)) out.push(p);
  }
  return out;
}

/** Modules that only ever run inside a Route Handler, where dynamic IS the contract. */
const ROUTE_HANDLER_ONLY = [
  join("lib", "api", "stats.ts"), // app/api/stats + app/api/views/pages
  join("lib", "paid-guard.ts"), // request-time authorization
  join("lib", "stats-auth.ts"),
  join("lib", "images", "photo-proxy.ts"), // only used by app/api/photo and app/api/hero
];
const RETENTION_RENDER = join("components", "seo", "ControlledWeather.tsx");
const RETENTION_TRANSPORT = join("lib", "server", "controlled-weather.ts");

describe("no render-path fetch opts its route out of ISR", () => {
  const offenders = files(SRC)
    .filter((f) => !f.includes(`${sep}app${sep}api${sep}`))
    .filter((f) => !ROUTE_HANDLER_ONLY.some((allowed) => f.endsWith(allowed)))
    .filter((f) => !f.endsWith(RETENTION_TRANSPORT))
    .filter((f) => NO_STORE.test(stripComments(readFileSync(f, "utf8"))))
    .map((f) => f.slice(SRC.length + 1));

  it("finds none", () => {
    expect(
      offenders,
      'a `cache: "no-store"` here makes the whole route dynamic — give the request its own cache key instead (see lib/api/places.ts)',
    ).toEqual([]);
  });

  it("the places retry keeps its own cache key without going dynamic", () => {
    const code = stripComments(readFileSync(join(SRC, "lib", "api", "places.ts"), "utf8"));
    expect(code).toMatch(/_retry=1/);
    expect(code).toMatch(/next: \{ revalidate: RETRY_REVALIDATE_S \}/);
    expect(code).not.toMatch(NO_STORE);
  });

  it("keeps weather subject to retention out of both ISR and the Nginx HTML cache", () => {
    const render = stripComments(readFileSync(join(SRC, RETENTION_RENDER), "utf8"));
    const transport = stripComments(readFileSync(join(SRC, RETENTION_TRANSPORT), "utf8"));
    expect(transport).toMatch(NO_STORE);
    expect(render).toContain("await connection()");
    for (const route of ["app/(en)/weather/[...slug]/page.tsx", "app/(intl)/[lang]/weather/[...slug]/page.tsx"]) {
      const source = stripComments(readFileSync(join(SRC, route), "utf8"));
      expect(source).toContain("export const revalidate = 0;");
      expect(source).not.toContain("generateStaticParams");
    }
    const nginx = readFileSync(resolve(SRC, "..", "..", "deploy", "nginx.conf"), "utf8");
    expect(nginx).toMatch(/proxy_cache_bypass[^;]+\$wv_weather_html;/);
    expect(nginx).toMatch(/proxy_no_cache[^;]+\$wv_weather_html;/);
  });

  it("scans a plausible number of files (a broken walk would pass vacuously)", () => {
    expect(files(SRC).length).toBeGreaterThan(300);
  });

  it("really does strip comments (else the guard would flag its own prose)", () => {
    expect(stripComments('// cache: "no-store"\nconst a = 1;')).not.toMatch(NO_STORE);
    expect(stripComments('const a = { cache: "no-store" };')).toMatch(NO_STORE);
  });

  it("ein `/*` in einem Zeilenkommentar frisst keinen Code mehr", () => {
    // Der konkrete Fall aus lib/api/places.ts. Vorher verschwand alles bis zum naechsten
    // Blockende — hier also die ganze zweite Zeile.
    const quelle = '// Klient fuer (/api/v1/places/*). Mehr dazu unten.\nconst WERT = 60;\n';
    expect(stripComments(quelle)).toMatch(/const WERT = 60;/);
  });

  it("und der Waechter sieht places.ts wirklich ganz", () => {
    // Gegenprobe am echten Fall: diese Konstante lag im verschluckten Bereich.
    const code = stripComments(readFileSync(join(SRC, "lib", "api", "places.ts"), "utf8"));
    expect(code).toMatch(/RETRY_REVALIDATE_S = \d+/);
  });
});
