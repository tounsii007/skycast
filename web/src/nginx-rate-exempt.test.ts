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

const CONF = readFileSync(resolve(process.cwd(), "../deploy/nginx.conf"), "utf8");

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

describe("the global HTML brake still exists at all", () => {
  it("the zone is declared, and its key is the shared constant", () => {
    // A per-IP key here would look like a rate limit and brake nothing: the 30.08. flood came from
    // 27.132 addresses making ~2 requests each.
    expect(CONF).toMatch(/limit_req_zone \$globalhtml_key zone=globalhtml:\d+m rate=\d+r\/s;/);
    expect(CONF).toMatch(/map \$rl_exempt \$globalhtml_key \{/);
  });

  it("it is actually applied at the content locations, not just declared", () => {
    // Declaring a zone nobody uses is the silent version of switching the brake off.
    const applied = CONF.match(/limit_req zone=globalhtml burst=\d+ nodelay;/g) ?? [];
    expect(applied.length, "the brake must stay on BOTH content locations").toBe(2);
  });
});

describe("the exempt list", () => {
  it("keeps the verified search-engine networks", () => {
    const block = exemptBlock();
    for (const net of ["66.249.64.0/19", "2001:4860::/32", "40.77.0.0/16", "207.46.0.0/16"]) {
      expect(block, `${net} dropped out of the exempt list`).toContain(net);
    }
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
    // Measured 02.09.2026: 9 Google ranges (incl. IPv6) + 5 Bing + operator + 2 own subnets = 17.
    expect(granted.length, `exempt entries:\n  ${granted.join("\n  ")}`).toBe(17);
  });
});
