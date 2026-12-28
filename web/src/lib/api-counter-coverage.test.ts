import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { resolve, join } from "node:path";

// Guard: every backend API route is call-counted so it shows up in /api/stats. Wrapping a handler
// with withApiCounter is manual and easy to forget when a new endpoint is added — and nothing fails
// loudly, the route just stays invisible in the stats dashboard. This test makes that omission a
// failure: every src/app/api/**/route.ts must either call withApiCounter(...) or be listed in the
// META allowlist below (telemetry ingest, health, internal warmer, and the stats readers
// themselves — which must NOT count their own reads).
const META_ALLOWLIST = new Set([
  "src/app/api/feedback/route.ts",     // anonymous feedback ingest
  "src/app/api/healthz/route.ts",      // liveness probe
  // Prerendered per-locale dictionary: generateStaticParams builds one static JSON per shipped
  // language and it is served immutable for a day, so almost no request reaches the handler.
  // A runtime counter there would under-report by design and put work on a hot static path.
  "src/app/api/i18n/[locale]/route.ts",// static, edge-cached dictionary asset
  // Dieselbe Sache fuer ORTSNAMEN (seit 12.10.2026): generateStaticParams baut je Sprache ein
  // statisches JSON mit der Staedte-/Regionsnamen-Scheibe, immutable einen Tag. Es ersetzt die
  // 396 KB brotli Exonymtabelle, die bis dahin im geteilten Client-Chunk JEDER Seite stand
  // (docs/pagespeed-plan-2026-10-12.md, B2). Ein Laufzeitzaehler auf einem statischen Pfad
  // unterzaehlt hier aus demselben Grund wie oben.
  "src/app/api/place-names/[locale]/route.ts",
  // Dieselbe Art Anlage wie das Woerterbuch darueber, nur fuer die Ansichts-Prosa: eine
  // nach Sprache geschnittene Scheibe der Erklaerabsaetze und FAQ, ueber
  // generateStaticParams je Sprache vorgerendert und einen Tag `immutable` ausgeliefert.
  // Sie ersetzt seit dem 12.10.2026 ein Client-Chunk von 616 KiB brotli auf JEDER
  // Ansichtsseite (docs/pagespeed-plan-2026-10-12.md, B3/B13); ein Laufzeitzaehler wuerde
  // hier aus demselben Grund untertreiben wie dort.
  "src/app/api/view-seo/[locale]/route.ts",
  // Und dasselbe fuer die REISEZIELE (seit 12.10.2026): generateStaticParams baut je
  // Sprache ein statisches JSON mit den kuratierten Listen und ihren Schlagzeilen,
  // immutable einen Tag. Es ersetzt 1.583 KB brotli Schlagzeilen in 33 Sprachen plus
  // 98 KB Zieldaten, die bis dahin im Buendel von /travel-weather lagen
  // (docs/pagespeed-plan-2026-10-12.md, B3/B13).
  "src/app/api/travel-destinations/[locale]/route.ts",
  // NOT an application endpoint: the IndexNow key VERIFICATION file. It sits under /api only
  // because next.config rewrites /<key>.txt onto it, and the URL a search engine fetches is that
  // root path. Counting it would file a static verification asset alongside the app's real
  // endpoints, the same reason the i18n dictionary above is exempt.
  "src/app/api/indexnow-key/[key]/route.ts",
  "src/app/api/indexnow/route.ts",     // IndexNow ping
  "src/app/api/seo/dashboard/route.ts",// reads the SEO dashboard
  "src/app/api/seo/ingest/route.ts",   // ingests GSC/AdSense data
  "src/app/api/stats/route.ts",        // reads api stats (must not inflate them)
  "src/app/api/views/pages/route.ts",  // reads page stats
  "src/app/api/views/stats/route.ts",  // reads view stats
  "src/app/api/vitals/route.ts",       // web-vitals beacon
  "src/app/api/warm-targets/route.ts", // internal ISR warmer
]);

function routeFiles(dir: string, base: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(resolve(base, dir), { withFileTypes: true })) {
    const rel = join(dir, e.name).replace(/\\/g, "/");
    if (e.isDirectory()) out.push(...routeFiles(rel, base));
    else if (e.name === "route.ts") out.push(rel);
  }
  return out;
}

describe("api-counter coverage", () => {
  const base = process.cwd();
  const routes = routeFiles("src/app/api", base);

  it("finds the API routes", () => {
    expect(routes.length).toBeGreaterThan(30);
  });

  it("every non-meta API route is wrapped with withApiCounter", () => {
    const unwrapped = routes.filter(
      (r) => !META_ALLOWLIST.has(r) && !/withApiCounter\s*\(/.test(readFileSync(resolve(base, r), "utf8")),
    );
    expect(unwrapped, `these routes are invisible in /api/stats — wrap them with withApiCounter (or add to META_ALLOWLIST): ${JSON.stringify(unwrapped)}`).toEqual([]);
  });

  it("the META allowlist has no stale entries (every listed route still exists and is still unwrapped)", () => {
    const stale = [...META_ALLOWLIST].filter(
      (r) => !routes.includes(r) || /withApiCounter\s*\(/.test(readFileSync(resolve(base, r), "utf8")),
    );
    expect(stale, `META_ALLOWLIST is stale — remove: ${JSON.stringify(stale)}`).toEqual([]);
  });
});
