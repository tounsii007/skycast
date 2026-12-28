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

  it("publishes the same allow and disallow directives for every group", () => {
    const normalize = (entries: [string, string[]][]) => {
      const byAgent = new Map<string, Set<string>>();
      for (const [agent, directives] of entries) {
        const key = agent.toLowerCase();
        const merged = byAgent.get(key) ?? new Set<string>();
        directives.forEach((value) => merged.add(value));
        byAgent.set(key, merged);
      }
      return Object.fromEntries([...byAgent].map(([agent, values]) => [agent, [...values].sort()]));
    };

    const edge: [string, string[]][] = [];
    for (const group of edgeBody().split(/\r?\n\s*\r?\n/)) {
      const agents = [...group.matchAll(/^User-agent:[ \t]*(.+)$/gim)].map(([, agent]) => agent.trim());
      const directives = [...group.matchAll(/^(Allow|Disallow):[ \t]*(.+)$/gim)]
        .map(([, directive, path]) => directive.toLowerCase() + ":" + path.trim());
      edge.push(...agents.map((agent): [string, string[]] => [agent, directives]));
    }

    const rules = robots().rules;
    const array = (value: string | string[] | undefined) => Array.isArray(value) ? value : value ? [value] : [];
    const app = (Array.isArray(rules) ? rules : [rules]).flatMap((rule) => {
      const directives = [
        ...array(rule.allow).map((path) => "allow:" + path),
        ...array(rule.disallow).map((path) => "disallow:" + path),
      ];
      return array(rule.userAgent).map((agent): [string, string[]] => [agent, directives]);
    });

    expect(normalize(edge)).toEqual(normalize(app));
    expect(edgeBody().match(/^Sitemap:[ \t]*(.+)$/im)?.[1]?.trim()).toBe(robots().sitemap);
  });
});
