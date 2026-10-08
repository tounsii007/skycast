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

  it("still spends the exempt key on the connection caps, which ARE applied", () => {
    // The exempt list stays load-bearing even with the rate brake off: the same $rl_exempt feeds
    // the connection keys, and those are live at both content locations. If this ever reaches
    // zero, the whole geo block above is dead weight and the file's premise needs revisiting.
    //
    // THIS ASSERTION WAS RED FROM v1.39.54 UNTIL v1.39.55 and nobody noticed, which is the
    // lesson worth keeping. v1.39.54 moved the connection cap off $globalhtml_key onto its own
    // key — a deliberate, measured change — and this file, in a DIFFERENT test file from the one
    // that change came with, kept asserting the old name. A guard that names a zone by a literal
    // string breaks silently when the zone is renamed somewhere else, and the commit that
    // renamed it ran only its own file's tests.
    //
    // Since v1.39.55 there are TWO caps (first contact / returning), so this checks both and
    // checks them symmetrically — one applied and the other not is the state nobody intends.
    expect(CONF).toMatch(/limit_conn_zone \$connkey_first zone=connfirst:\d+m;/);
    expect(CONF).toMatch(/limit_conn_zone \$connkey_known zone=connknown:\d+m;/);
    const first = directives(CONF).match(/limit_conn connfirst \d+;/g) ?? [];
    const known = directives(CONF).match(/limit_conn connknown \d+;/g) ?? [];
    expect(first.length, "limit_conn connfirst is applied at both content locations").toBe(2);
    expect(known.length, "limit_conn connknown is applied at both content locations").toBe(2);

    // And the exempt list must actually be a SOURCE of those keys — that is the premise this
    // whole file rests on. Checking the zone names alone would survive the exemption being
    // dropped from the map.
    for (const key of ["$connkey_first", "$connkey_known"]) {
      expect(
        CONF,
        `${key} no longer reads $rl_exempt — the exempt block above would be dead weight`,
      ).toMatch(new RegExp(`map\\s+"?[^"\\n]*\\$rl_exempt[^"\\n]*"?\\s+\\${key}\\s*\\{`));
    }
  });
});

describe("the exempt list", () => {
  it("keeps the verified search-engine networks", () => {
    const block = exemptBlock();
    for (const net of ["66.249.64.0/19", "2001:4860::/32", "40.77.0.0/16", "207.46.0.0/16"]) {
      expect(block, `${net} dropped out of the exempt list`).toContain(net);
    }
  });

  it("keeps geo $own_stack in step with the own-stack half of geo $rl_exempt", () => {
    // Since v1.39.56 the own stack ALSO has its own connection bucket (geo $own_stack), because
    // $rl_exempt=1 empties both visitor keys and left our own warmer as the one client with no
    // cap at all. The two geo blocks now describe the same two networks and the same two gateway
    // carve-outs — in two places. nginx.conf says they mirror each other on purpose; this is the
    // assertion that makes "on purpose" survive the next edit to either one.
    //
    // Comments are stripped first, for the reason this file's header gives: the $own_stack block
    // QUOTES these very addresses in its prose, so a search over the raw text would answer
    // questions about the explanation instead of about the configuration.
    const geoRows = (name: string): Map<string, string> => {
      const at = CONF.indexOf(`geo ${name} {`);
      expect(at, `geo ${name} not found`).toBeGreaterThan(-1);
      const body = CONF.slice(at, CONF.indexOf("\n  }", at));
      const rows = new Map<string, string>();
      for (const line of body.split("\n")) {
        const bare = line.replace(/#.*$/, "").trim();
        const m = /^([0-9a-f.:]+\/\d+)\s+([01]);$/i.exec(bare);
        if (m) rows.set(m[1], m[2]);
      }
      return rows;
    };
    const exempt = geoRows("$rl_exempt");
    const own = geoRows("$own_stack");
    expect(own.size, "geo $own_stack carries no networks").toBeGreaterThanOrEqual(4);

    for (const netz of ["172.20.0.0/16", "172.20.0.1/32", "fd4a:7e2b:1c3d::/64", "fd4a:7e2b:1c3d::1/128"]) {
      expect(exempt.get(netz), `${netz} dropped out of geo $rl_exempt`).toBeDefined();
      expect(own.get(netz), `${netz} dropped out of geo $own_stack`).toBeDefined();
      expect(
        own.get(netz),
        `${netz}: the two geo blocks disagree (rl_exempt=${exempt.get(netz)}, own_stack=${own.get(netz)})`,
      ).toBe(exempt.get(netz));
    }

    // And the carve-out that matters most: nothing that is exempt for being a SEARCH ENGINE or
    // the operator's own line may appear in $own_stack — that would hand a search engine a
    // connection cap, as a side effect of throttling our warmer.
    const fremde = [...exempt.entries()]
      .filter(([n, v]) => v === "1" && !n.startsWith("172.20.") && !n.startsWith("fd4a:"))
      .map(([n]) => n);
    expect(fremde.length, "$rl_exempt should carry search-engine networks — else this proves nothing")
      .toBeGreaterThan(3);
    for (const n of fremde) {
      expect([...own.keys()], `${n} must NOT appear in geo $own_stack`).not.toContain(n);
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
