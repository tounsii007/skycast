import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// ── A failed page render reaches clients as 503 + Retry-After, not as a bare 500 ─────────────
//
// 21.09.2026: ~5,400 page 500s in 43 h (147 to Googlebot, ~510 to Bingbot), nearly all the same
// transient fault — the api's JDBC pool ran dry in a swap storm and the strict city resolve threw.
// Next cannot choose a page render's status, so deploy/nginx.conf intercepts the upstream 500 on the
// two frontend HTML locations and answers from @wv_store_unavailable. This pins the three pieces:
// the named location, and the interception in BOTH content locations (nginx-validators.test.ts keeps
// the two blocks identical; this test says what they must both contain).

const CONF = readFileSync(resolve(process.cwd(), "../deploy/nginx.conf"), "utf8");
const DIRECTIVES = CONF.split("\n")
  .filter((l) => !l.trim().startsWith("#"))
  .join("\n");

function block(opening: string): string {
  const start = DIRECTIVES.indexOf(opening);
  expect(start, `not found: ${opening}`).toBeGreaterThan(-1);
  let depth = 1;
  for (let i = start + opening.length; i < DIRECTIVES.length; i++) {
    if (DIRECTIVES[i] === "{") depth++;
    else if (DIRECTIVES[i] === "}" && --depth === 0) return DIRECTIVES.slice(start + opening.length, i);
  }
  throw new Error(`unbalanced: ${opening}`);
}

describe("nginx: failed page render → 503 + Retry-After", () => {
  const named = block("location @wv_store_unavailable {");

  it("answers 503 with Retry-After and never lets the answer be cached", () => {
    expect(named).toMatch(/return 503 '/);
    expect(named).toMatch(/add_header Retry-After \d+ always;/);
    expect(named).toMatch(/add_header Cache-Control "no-store" always;/);
  });

  it("serves a noindex page that reloads itself, not plain text", () => {
    expect(named).toContain("default_type text/html;");
    expect(named).toContain('<meta name="robots" content="noindex">');
    expect(named).toContain('http-equiv="refresh"');
  });

  it("both frontend HTML locations intercept exactly the 500", () => {
    const hits = DIRECTIVES.match(/error_page 500 = @wv_store_unavailable;/g) ?? [];
    expect(hits).toHaveLength(2);
    expect((DIRECTIVES.match(/proxy_intercept_errors on;/g) ?? []).length).toBe(2);
    // 404 must stay the app's own answer (real "no such place" pages), so no other code is mapped.
    expect(DIRECTIVES).not.toMatch(/error_page[^;]*\b404\b[^;]*@wv_store_unavailable/);
  });
});
