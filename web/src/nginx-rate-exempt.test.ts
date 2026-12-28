import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * ── Who is exempt from the global HTML brake, and who must never be ───────────────────────────
 *
 * `limit_req_zone $globalhtml_key zone=globalhtml rate=8r/s` is ONE shared bucket: every client
 * whose $rl_exempt is 0 draws from the same 8 requests per second. It exists because on 30.08.2026
 * a flood put the site into a state where EVERY visitor got an error page, and it is deliberately
 * set below what it is meant to brake. The price is stated in nginx.conf itself: under load, real
 * visitors are turned away too.
 *
 * SINCE 02.09.2026 the RATE brake is applied at no location — one shared bucket turned real
 * visitors away, so the long-running-crawler cap (zone=longbot) took its place and the zone was
 * left declared as the fast way back. The exempt list is load-bearing regardless: the same
 * $globalhtml_key keys `limit_conn globalconn`, which IS live at both content locations. The
 * paragraph above therefore describes what the zone does WHEN APPLIED, not what it does today.
 *
 * That makes the exempt list load-bearing in both directions, and this file pins both.
 *
 * ── WHO MUST BE IN IT ─────────────────────────────────────────────────────────────────────────
 *
 * The verified search-engine networks — they are the reason the site exists, and the brake must
 * never cost us a crawl.
 *
 * And, since 02.09.2026, our own containers. Measured 05:18–06:18 UTC:
 *
 *   13.826 requests in the hour · 8.332 from the warmer (172.20.0.7) · 296 from the gateway
 *   → 62 % of the load was our own stack. The warmer alone held 2,3 r/s of the 8;
 *     AhrefsBot managed 1,26 r/s and collected 30 × 429.
 *
 * The warmer pre-renders pages so a visitor lands on a warm one. Letting it hold a third of the
 * emergency bucket — and push a crawler out of it — inverts the purpose of both.
 *
 * ── WHO MUST NOT ──────────────────────────────────────────────────────────────────────────────
 *
 * The Docker GATEWAY, 172.20.0.1. `EnableUserlandProxy: true` on this host, and docker-proxy
 * rewrites the source address to the gateway on the paths it serves. Today that is only the host
 * itself (all 5.144 requests from .1 carry agent="node" — post-deploy-cache and healthcheck) and
 * external clients keep their real address; verified in the access log. But the brake would be
 * completely bypassable the moment anything external reached it that way, so the /32 sits in front
 * of the /16 and nginx's longest-prefix match keeps the gateway limited.
 *
 * A future edit that "simplifies" this to a single 172.20.0.0/16 line is exactly the regression
 * this file exists to catch.
 */

const CONF = readFileSync(resolve(process.cwd(), "../deploy/nginx.conf"), "utf8").replace(/\r\n?/g, "\n");

/** The `geo $rl_exempt { … }` body. */
const exemptBlock = (): string => {
  const start = CONF.indexOf("geo $rl_exempt {");
  expect(start, "geo $rl_exempt not found — the brake's exempt list is gone").toBeGreaterThan(-1);
  const end = CONF.indexOf("\n  }", start);
  return CONF.slice(start, end);
};

/**
 * The DIRECTIVE lines only — comments stripped.
 *
 * The block carries a long explanation that names the very addresses under discussion, so a naive
 * search over the raw text answers questions about the prose rather than about the configuration.
 * (This cost one red test while writing the file: the assertion that 172.20.0.7 is absent matched
 * the sentence explaining why it is absent.)
 */
const exemptDirectives = (): string[] =>
  exemptBlock()
    .split("\n")
    .map((l) => l.replace(/#.*$/, "").trim())
    .filter((l) => /^[0-9a-f].*;$/i.test(l));

/**
 * The same idea for the whole file: configuration with every comment removed.
 *
 * nginx.conf documents its own switches by QUOTING the directive that would flip them, so any
 * count taken over the raw text counts the documentation too. Ask what the server does, not what
 * the file says about it.
 */
const directives = (text: string): string =>
  text
    .split("\n")
    .map((l) => l.replace(/#.*$/, ""))
    .join("\n");

describe("the global HTML brake still exists at all", () => {
  it("the zone is declared, and its key is the shared constant", () => {
    // A per-IP key here would look like a rate limit and brake nothing: the 30.08. flood came from
    // 27.132 addresses making ~2 requests each.
    expect(CONF).toMatch(/limit_req_zone \$globalhtml_key zone=globalhtml:\d+m rate=\d+r\/s;/);
    // The SOURCE of the map may grow another dimension — v1.24.99 keyed it on
    // "$google_verified$rl_exempt" so verified Googlebot stops falling into the cap — and this
    // assertion used to spell that source out literally, so it went red on a change it was never
    // meant to police. What it must actually hold is the two things the header states: the map
    // still reads $rl_exempt, and what it produces is $globalhtml_key.
    expect(CONF).toMatch(/map\s+"?[^"\n]*\$rl_exempt[^"\n]*"?\s+\$globalhtml_key\s*\{/);
  });

  it("is applied at BOTH content locations or at neither — never at one", () => {
    // Since 02.09.2026 the rate brake is applied NOWHERE: it was one shared bucket and turned real
    // visitors away, so it was replaced by the long-running-crawler cap (zone=longbot). The zone
    // stays declared on purpose — nginx.conf calls it the fastest way back, by re-commenting the
    // two lines in. So "applied twice" is no longer the invariant; SYMMETRY is. One location
    // braked and the other not is the state nobody intends and nobody would notice.
    //
    // Counted over the comment-stripped config. The raw text carries the directive inside the
    // prose that explains how to switch it back on, and matching that was what made this
    // assertion read 1 — the same trap this file's header documents for the exempt block.
    const applied = directives(CONF).match(/limit_req zone=globalhtml burst=\d+ nodelay;/g) ?? [];
    expect(applied.length, "the brake must be on both content locations or on neither").not.toBe(1);
  });

  it("keeps the zone declared, so the brake can be switched back on", () => {
    expect(CONF).toMatch(/limit_req_zone \$globalhtml_key zone=globalhtml:\d+m rate=\d+r\/s;/);
  });

  it("still spends the exempt key on the connection cap, which IS applied", () => {
    // The exempt list stays load-bearing even with the rate brake off: the same $globalhtml_key
    // keys limit_conn, and that one is live at both content locations. If this ever reaches zero,
    // the whole geo block above is dead weight and the file's premise needs revisiting.
    // Since 28.12.2026 the zone is keyed on $globalconn_key (navigation only);
    // prefetch draws from its own lower zone so it cannot starve navigation.
    expect(CONF).toMatch(/limit_conn_zone \$globalconn_key zone=globalconn:\d+m;/);
    expect(CONF).toMatch(/limit_conn_zone \$globalprefetchconn_key zone=globalprefetchconn:\d+m;/);
    const conn = directives(CONF).match(/limit_conn globalconn \d+;/g) ?? [];
    expect(conn.length, "limit_conn globalconn is applied at the content locations").toBe(2);
    const prefetch = directives(CONF).match(/limit_conn globalprefetchconn (\d+);/g) ?? [];
    expect(prefetch.length, "prefetch cap is applied at both content locations").toBe(2);
    // Prefetch must stay strictly below the navigation cap, and the navigation
    // cap itself must not silently grow — it is the measured OOM brake.
    expect(conn.every((l) => l === "limit_conn globalconn 8;")).toBe(true);
    expect(prefetch.every((l) => l === "limit_conn globalprefetchconn 4;")).toBe(true);
    expect(CONF).toMatch(/map "\$globalhtml_key:\$wv_prefetch" \$globalconn_key/);
    expect(CONF).toMatch(/map "\$globalhtml_key:\$wv_prefetch" \$globalprefetchconn_key/);
  });
});

describe("the exempt list", () => {
  it("keeps broad vendor networks out of the operator and stack exceptions", () => {
    expect(exemptDirectives().join("\n")).not.toMatch(/66\.249|2001:4860|40\.77|207\.46/);
  });

  it("exempts our own containers by SUBNET, not by a container address", () => {
    // 172.20.0.7 was the warmer's address on 02.09.2026 and Docker reassigns it on every recreate.
    // Pinning the address would make the exemption silently inert after the next deploy.
    const rows = exemptDirectives();
    expect(rows).toContain("172.20.0.0/16      1;");
    expect(
      rows.filter((r) => /^172\.20\.0\.\d+\/32/.test(r) && / 1;$/.test(r)),
      "a single container address is not a stable exemption",
    ).toEqual([]);
  });

  it("does NOT exempt the Docker gateway — userland-proxy makes it forgeable", () => {
    expect(
      exemptDirectives(),
      "172.20.0.1/32 must be listed with 0. docker-proxy can present it as the source address, so " +
        "exempting it would make the brake bypassable from outside.",
    ).toContain("172.20.0.1/32      0;");
  });

  it("applies the same split to the IPv6 side of the edge network", () => {
    const rows = exemptDirectives();
    expect(rows.some((r) => /^fd4a:7e2b:1c3d::1\/128\s+0;$/.test(r)), "IPv6 gateway must stay limited").toBe(true);
    expect(rows.some((r) => /^fd4a:7e2b:1c3d::\/64\s+1;$/.test(r)), "IPv6 edge subnet must be exempt").toBe(true);
  });

  it("exempts no address beyond the documented ones", () => {
    // The exempt list is a bypass of the last line of defence. Everything in it must be either a
    // verified search-engine range, our own private network, or the operator's line. A new entry
    // should be a deliberate act, so this counts them and fails when the number moves.
    const granted = exemptDirectives().filter((r) => / 1;$/.test(r));
    expect(granted, `exempt entries:\n  ${granted.join("\n  ")}`).toHaveLength(3);
  });
});

describe("internal API boundary parity: nginx block list vs Java auth filter", () => {
  // The same internal-route boundary is maintained twice by hand: nginx returns
  // 404 for /api/v1/<group> publicly, and InternalApiAuthFilter demands the
  // internal token if the API is reached directly. hero-images was in the nginx
  // list but missing from the filter (found 28.12.2026) — defense in depth only
  // works if both lists move together, so this pins them against each other.
  const FILTER = readFileSync(
    resolve(
      process.cwd(),
      "../api/src/main/java/com/weathervio/api/observability/InternalApiAuthFilter.java",
    ),
    "utf8",
  );

  const filterRoots = (): string[] => {
    const block = /PROTECTED_ROOTS\s*=\s*\{([\s\S]*?)\};/.exec(FILTER)?.[1] ?? "";
    return [...block.matchAll(/"\/api\/v1\/([a-z-]+)"/g)].map((m) => m[1]);
  };

  const nginxBlocked = (): string[] => {
    const m = /location ~ "\^\/api\/v1\/\(\?:([a-z| -]+)\)/.exec(directives(CONF));
    return (m?.[1] ?? "").split("|");
  };

  it("every token-protected route group is also blocked at the public edge", () => {
    const blocked = nginxBlocked();
    expect(blocked.length).toBeGreaterThan(0);
    for (const root of filterRoots()) {
      expect(blocked, `/api/v1/${root} is token-protected but not nginx-blocked`).toContain(root);
    }
  });

  it("hero-images and controlled-weather are protected in BOTH lists", () => {
    expect(filterRoots()).toContain("hero-images");
    expect(filterRoots()).toContain("controlled-weather");
    expect(nginxBlocked()).toContain("hero-images");
    expect(nginxBlocked()).toContain("controlled-weather");
  });
});
