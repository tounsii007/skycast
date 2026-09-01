import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";

/**
 * ── A prerendered route cannot read a runtime secret ──────────────────────────────────────────
 *
 * Ahrefs reported "4.932 changed pages not submitted" because the project has no IndexNow key.
 * The site half of that key had been implemented for months and looked correct in every reading:
 * lib/seo/indexnow.ts is complete, /api/indexnow works, and /indexnow-key.txt serves INDEXNOW_KEY.
 * Live, the file returned 404 — and the reason was not the missing env var.
 *
 * The route declared `dynamic = "force-static"`. INDEXNOW_KEY is a RUNTIME value: it is not a
 * Docker build arg, so during `next build` inside the image it is empty, GET() takes its 404
 * branch, and Next writes THAT into the image. Measured on the deployed frontend, 01.09.2026:
 *
 *   .next/server/app/indexnow-key.txt.body  →  "Not found"
 *   .next/server/app/indexnow-key.txt.meta  →  {"status":404,…}
 *
 * So setting the variable in the container would have changed nothing for a day (revalidate was
 * 86400), and the next deploy would have baked the 404 again. The failure mode is the dangerous
 * kind: the configuration looks done, and every verification still fails.
 *
 * The class is "a statically prerendered route whose output depends on a value that only exists at
 * runtime". NEXT_PUBLIC_* is exempt — those ARE build-time by definition (inlined by the compiler),
 * which is why ads.txt may read ADSENSE_CLIENT_ID and stay static. Everything else is a build-time
 * snapshot of an empty string.
 *
 * The walk is transitive because the read is rarely in the route file: here it sat two modules
 * deep, in lib/seo/indexnow.ts.
 */

/** Resolve a `@/…` import to a file under src/. */
function resolveAlias(spec: string): string | null {
  if (!spec.startsWith("@/")) return null;
  const base = `src/${spec.slice(2)}`;
  for (const ext of [".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    if (existsSync(base + ext)) return base + ext;
  }
  return null;
}

/** Every non-NEXT_PUBLIC process.env read reachable from `entry` through local `@/` imports. */
function runtimeEnvReads(entry: string): string[] {
  const seen = new Set<string>();
  const hits: string[] = [];
  const walk = (file: string, depth: number): void => {
    if (seen.has(file) || depth > 8) return;
    seen.add(file);
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/process\.env\.([A-Za-z_][A-Za-z0-9_]*)/g)) {
      if (!m[1].startsWith("NEXT_PUBLIC_")) hits.push(`${file} reads ${m[1]}`);
    }
    for (const m of src.matchAll(/from\s+"(@\/[^"]+)"/g)) {
      const target = resolveAlias(m[1]);
      if (target) walk(target, depth + 1);
    }
  };
  walk(entry, 0);
  return [...new Set(hits)];
}

/** Routes that actually DECLARE force-static — the declaration, not the word in a comment. */
function forceStaticRoutes(): string[] {
  return execSync("git grep -l force-static -- src/app", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean)
    .filter((f) => /export const dynamic\s*=\s*"force-static"/.test(readFileSync(f, "utf8")));
}

describe("no prerendered route depends on a runtime env var", () => {
  const routes = forceStaticRoutes();

  it("finds the force-static routes at all (the scan itself must not silently pass)", () => {
    // ads.txt, llms.txt and sitemap-index.xml on 01.09.2026. If this ever drops to zero the
    // assertions below become vacuous, which is a worse failure than any of them going red.
    expect(routes.length).toBeGreaterThanOrEqual(3);
  });

  for (const route of routes) {
    it(`${route} reads only build-time values`, () => {
      expect(
        runtimeEnvReads(route),
        `${route} is prerendered at BUILD time, where these are empty — its output would be a ` +
          `snapshot of "unconfigured" baked into the image. Make it force-dynamic, or move the ` +
          `value to a NEXT_PUBLIC_ build arg.`,
      ).toEqual([]);
    });
  }
});

describe("the IndexNow key file specifically", () => {
  const SRC = "src/app/indexnow-key.txt/route.ts";

  it("is rendered per request, so the key can be configured without a rebuild", () => {
    const src = readFileSync(SRC, "utf8");
    expect(src).toMatch(/export const dynamic = "force-dynamic"/);
    expect(src, "revalidate has no meaning here and would only re-open the 24h blind window").not.toMatch(
      /export const revalidate/,
    );
  });

  it("still serves nothing at all when the key is unset", () => {
    // A 200 with an empty body would make IndexNow accept the domain and reject every submission.
    expect(readFileSync(SRC, "utf8")).toMatch(/if \(!indexNowConfigured\(\)\) return new Response\("Not found", \{ status: 404 \}\)/);
  });

  it("keeps a cache-control header, since being dynamic must not mean being uncached", () => {
    expect(readFileSync(SRC, "utf8")).toMatch(/cache-control": "public, max-age=\d+/);
  });
});

describe("the key is served where the SUBMITTERS look for it", () => {
  /**
   * Two URLs, one file. The spec allows any path as long as the submission names it in
   * `keyLocation` — lib/seo/indexnow.ts does, pointing at /indexnow-key.txt, and that is why our
   * own submissions verify. Ahrefs submits on our behalf and sends no keyLocation, so it checked
   * the DEFAULT path and reported, on 01.09.2026, for a key that was live and correct:
   *
   *   "Datei nicht gefunden … Mit dem Schlüssel als Namen:
   *    https://weathervio.com/e7eb2973ca8602eb3c4469ea69ddf1b6.txt"
   */
  const HANDLER = "src/app/api/indexnow-key/[key]/route.ts";

  it("a rewrite maps /<key>.txt to the handler, AFTER the filesystem routes", () => {
    const cfg = readFileSync("next.config.ts", "utf8");
    // afterFiles is the whole safety argument: /robots.txt, /ads.txt, /llms.txt and
    // /indexnow-key.txt are route handlers and must keep winning.
    expect(cfg).toMatch(/afterFiles:/);
    const after = cfg.slice(cfg.indexOf("afterFiles:"), cfg.indexOf("fallback:"));
    expect(after).toMatch(/source: "\/:key\(\[a-zA-Z0-9-\]\{8,128\}\)\.txt"/);
    expect(after).toMatch(/destination: "\/api\/indexnow-key\/:key"/);
  });

  it("the pattern accepts exactly what indexNowConfigured accepts", () => {
    // Same charset and bounds as the key regex in lib/seo/indexnow.ts. A wider pattern would
    // start intercepting root .txt paths that are none of our business.
    const src = readFileSync("src/lib/seo/indexnow.ts", "utf8");
    expect(src).toMatch(/\[a-zA-Z0-9-\]\{8,128\}/);
  });

  it("the handler serves ONLY the configured key, and nothing at all when unset", () => {
    const src = readFileSync(HANDLER, "utf8");
    expect(src).toMatch(/if \(!indexNowConfigured\(\)\) return NOT_FOUND/);
    // Guessing a key must not be distinguishable from the file being absent.
    expect(src).toMatch(/if \(key !== INDEXNOW_KEY\) return NOT_FOUND/);
    expect(src).toMatch(/export const dynamic = "force-dynamic"/);
  });

  it("both locations answer with the same body and the same cache header", () => {
    const a = readFileSync("src/app/indexnow-key.txt/route.ts", "utf8");
    const b = readFileSync(HANDLER, "utf8");
    for (const src of [a, b]) {
      expect(src).toMatch(/new Response\(INDEXNOW_KEY, \{/);
      expect(src).toMatch(/"content-type": "text\/plain; charset=utf-8"/);
      expect(src).toMatch(/"cache-control": "public, max-age=86400"/);
    }
  });
});
