import { describe, it, expect } from "vitest";
import robots from "./robots";
import { metadata as searchMetadata } from "./(en)/search/page";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// robots.txt and a noindex meta tag are ALTERNATIVES, not partners. A blocked URL is never
// fetched, so its noindex is never read — and a blocked-but-linked URL is precisely the state
// Google indexes URL-only, with no snippet and no way to remove it.
//
// Measured live on 22.08.2026: robots.txt carried "Disallow: /search" while /search served
// <meta name="robots" content="noindex, follow">. The block made the noindex unreachable. The
// localized twins (/de/search, /fr/search) were never covered by that prefix at all, so they were
// crawlable, noindex, and canonicalised at a URL the crawler was forbidden to fetch.
describe("robots.txt", () => {
  const wildcard = () => {
    const rules = robots().rules;
    const list = Array.isArray(rules) ? rules : [rules];
    const rule = list.find((r) => r.userAgent === "*");
    expect(rule, "no wildcard rule").toBeTruthy();
    const d = rule!.disallow;
    return Array.isArray(d) ? d : d ? [d] : [];
  };

  it("still blocks the API", () => {
    expect(wildcard()).toContain("/api/");
  });

  it("does not block a path the app itself marks noindex", () => {
    // If /search stops being noindex this test should be revisited, not silently passed.
    expect(searchMetadata.robots).toMatchObject({ index: false });
    const blocked = wildcard().filter((p) => p === "/search" || p === "/search/" || p === "/search*");
    expect(blocked, "blocking a noindex page keeps it in the index instead of removing it").toEqual([]);
  });

  it("still keeps the query permutations out", () => {
    // One crawlable URL per search term is what the block was actually for.
    const d = wildcard();
    expect(d).toContain("/search?");
    expect(d, "the localized twins need their own pattern — /search never matched /de/search")
      .toContain("/*/search?");
  });
});

// nginx serves /robots.txt ITSELF — deploy/nginx.conf has a `location = /robots.txt` that returns
// the whole file inline, so app/robots.ts never reaches a crawler in production. Two sources of
// truth, and they had already drifted: the v1.21.12 fix went into the app route, shipped, and
// changed nothing on the live site. Measured 22.08.2026 right after that deploy —
//
//   curl https://weathervio.com/robots.txt          -> Disallow: /search        (nginx, stale)
//   docker exec frontend wget -qO- .../robots.txt   -> Disallow: /search?       (app, fixed)
//
// Whichever file is edited, this test fails until the other agrees.
describe("robots.txt: the nginx edge copy matches the app route", () => {
  const NGINX = join(__dirname, "..", "..", "..", "deploy", "nginx.conf");

  /** The literal robots.txt body nginx returns for /robots.txt. */
  const edgeBody = (): string => {
    const conf = readFileSync(NGINX, "utf8");
    const at = conf.indexOf("location = /robots.txt");
    expect(at, "no `location = /robots.txt` in deploy/nginx.conf").toBeGreaterThan(-1);
    const open = conf.indexOf("return 200 '", at);
    expect(open, "no `return 200 '` inside that location").toBeGreaterThan(-1);
    const start = open + "return 200 '".length;
    const end = conf.indexOf("';", start);
    expect(end, "unterminated nginx string").toBeGreaterThan(-1);
    return conf.slice(start, end);
  };

  /** Disallow lines of the FIRST (wildcard) group of a robots.txt body. */
  const wildcardDisallows = (body: string): string[] => {
    const firstGroup = body.split(/\n\s*\n/)[0]!;
    expect(firstGroup, "first group is not the wildcard one").toMatch(/User-agent:\s*\*/i);
    return [...firstGroup.matchAll(/^Disallow:\s*(\S+)\s*$/gim)].map((m) => m[1]);
  };

  const appDisallows = (): string[] => {
    const rules = robots().rules;
    const list = Array.isArray(rules) ? rules : [rules];
    const rule = list.find((r) => r.userAgent === "*")!;
    const d = rule.disallow;
    return Array.isArray(d) ? d : d ? [d] : [];
  };

  it("blocks exactly the same paths for the wildcard agent", () => {
    expect(wildcardDisallows(edgeBody()).sort()).toEqual(appDisallows().sort());
  });

  it("blocks the same set of user-agents", () => {
    // Order and grouping differ between the two by nature; the SET is what must agree.
    const agentsIn = (body: string) =>
      new Set([...body.matchAll(/^User-agent:\s*(.+?)\s*$/gim)].map((m) => m[1]).filter((a) => a !== "*"));
    const rules = robots().rules;
    const list = Array.isArray(rules) ? rules : [rules];
    const appAgents = new Set(
      list.flatMap((r) => (Array.isArray(r.userAgent) ? r.userAgent : r.userAgent ? [r.userAgent] : []))
        .filter((a) => a !== "*"),
    );
    const edgeAgents = agentsIn(edgeBody());
    const onlyEdge = [...edgeAgents].filter((a) => !appAgents.has(a));
    const onlyApp = [...appAgents].filter((a) => !edgeAgents.has(a));
    expect({ onlyEdge, onlyApp }).toEqual({ onlyEdge: [], onlyApp: [] });
  });
});
