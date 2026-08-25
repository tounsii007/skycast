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

/** Comments discuss this pattern constantly — including the note explaining why it was removed.
 *  Only real code counts. */
function stripComments(src: string): string {
  const withoutBlocks = src.replace(/\/\*[\s\S]*?\*\//g, " ");
  return withoutBlocks
    .split("\n")
    .filter((l) => {
      const t = l.trim();
      return !t.startsWith("//") && !t.startsWith("*");
    })
    .join("\n");
}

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
];

describe("no render-path fetch opts its route out of ISR", () => {
  const offenders = files(SRC)
    .filter((f) => !f.includes(`${sep}app${sep}api${sep}`))
    .filter((f) => !ROUTE_HANDLER_ONLY.some((allowed) => f.endsWith(allowed)))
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

  it("scans a plausible number of files (a broken walk would pass vacuously)", () => {
    expect(files(SRC).length).toBeGreaterThan(300);
  });

  it("really does strip comments (else the guard would flag its own prose)", () => {
    expect(stripComments('// cache: "no-store"\nconst a = 1;')).not.toMatch(NO_STORE);
    expect(stripComments('const a = { cache: "no-store" };')).toMatch(NO_STORE);
  });
});
