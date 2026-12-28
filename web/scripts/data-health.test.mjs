import { test } from "node:test";
import assert from "node:assert/strict";
import { checkDataHealth } from "./data-health.mjs";

test("validates the running revision and fresh normalized weather through the staging proxy", async () => {
  const revision = "a".repeat(40);
  const now = () => Date.parse("2026-12-14T09:00:00Z");
  const requestBodies = [];
  const run = (responseStatus, stale, deployedRevision) => checkDataHealth("https://staging.example.test", {
    now, controlledOnly: true, cacheOnly: true, expectedVersion: "1.41.91", expectedRevision: revision,
    fetchImpl: async (url, options) => {
      if (url.pathname === "/de") return new Response('<meta name="version" content="1.41.91">');
      if (url.pathname === "/api/healthz") return new Response(null, { headers: { "x-weathervio-revision": deployedRevision } });
      assert.equal(url.pathname, "/api/weather/forecast");
      assert.equal(options.method, "POST");
      assert.equal(options.headers.origin, "https://staging.example.test");
      assert.equal(options.headers["sec-purpose"], "prefetch");
      assert.equal(options.redirect, "error");
      requestBodies.push(JSON.parse(options.body));
      if (responseStatus === 204) return new Response(null, { status: 204 });
      return Response.json({
        source: { name: "Synthetic weather fixture" },
        forecast: { days: [{ date: "2026-12-14", minC: 0 }] },
        checkedAt: "2026-12-14T08:30:00Z", validUntil: "2026-12-14T09:30:00Z", stale,
      }, { headers: { "cache-control": "private, no-store" } });
    },
  });
  assert.equal((await run(200, false, revision)).ok, true);
  assert.deepEqual(requestBodies.map(body => body.country), ["DE", "GB"]);
  assert.equal((await run(204, false, revision)).results[0].reason, "forecast_unavailable");
  assert.equal((await run(200, true, revision)).results[0].reason, "stale_data");
  assert.equal((await run(200, false, "b".repeat(40))).results.at(-1).reason, "revision_mismatch");
});

test("accepts measured zero but rejects configuration failures, envelopes and stale data", async () => {
  for (const [body, status, headers, expected] of [
    [{ current: { us_aqi: 0, temperature_2m: -2 }, hourly: { time: ["2026-11-29T12:00"], cape: [0] }, status: "ok", warnings: [], checkedAt: "2026-11-29T12:00:00Z" }, 200, {}, null],
    [{ error: "upstream_configuration" }, 503, { "x-upstream-failure": "configuration" }, "provider_configuration"],
    [{ error: "unavailable" }, 200, {}, "invalid_data"],
    [{ current: { us_aqi: 5 } }, 200, { "x-data-source": "stale" }, "stale_data"],
    [{ current: { us_aqi: 5 } }, 200, { "x-data-checked-at": "2026-11-28T12:00:00Z" }, "stale_data"],
    [{ error: "rate_limited" }, 429, { "retry-after": "60" }, "rate_limited"],
  ]) {
    const report = await checkDataHealth("https://example.test", {
      now: () => Date.parse("2026-11-29T12:00:00Z"),
      fetchImpl: async () => Response.json(body, { status, headers }),
    });
    assert.equal(report.results[0].reason, expected);
    assert.equal(report.ok, expected === null);
  }
});

test("reports warning feed states and rejects a severe forecast with only timestamps", async () => {
  const report = await checkDataHealth("https://example.test", {
    fetchImpl: async url => {
      switch (url.searchParams.get("country")) {
        case "AU": return Response.json({ status: "unavailable", warnings: [], checkedAt: null });
        case "GB": return Response.json({ status: "partial", warnings: [], checkedAt: null });
        case "US": return Response.json({ status: "unsupported", warnings: [], checkedAt: null });
        default: return Response.json({ hourly: { time: ["2026-12-02T18:00"] } });
      }
    },
  });
  const reason = name => report.results.find(result => result.name === name).reason;
  assert.equal(reason("official-sydney"), "warning_source_unavailable");
  assert.equal(reason("official-london"), "warning_source_partial");
  assert.equal(reason("official-new-york"), "warning_source_unsupported");
  assert.equal(reason("severe-berlin"), "invalid_data");
});

test("connection failures are reported without leaking response bodies or URLs with keys", async () => {
  const report = await checkDataHealth("https://example.test", {
    fetchImpl: async () => { throw new TypeError("private provider URL"); },
  });
  assert.equal(report.ok, false);
  assert.equal(report.results[0].reason, "unreachable");
  assert.ok(!JSON.stringify(report).includes("private provider URL"));
});

test("starts the version check while provider probes are pending and reports their timeouts", async () => {
  let release;
  const providers = new Promise(resolve => { release = resolve; });
  const paths = [];
  const check = checkDataHealth("https://example.test", {
    expectedVersion: "1.41.82",
    fetchImpl: async url => {
      paths.push(url.pathname);
      if (url.pathname === "/de") return new Response('<meta name="version" content="1.41.82">');
      await providers;
      throw new DOMException("Deadline exceeded", "TimeoutError");
    },
  });
  try {
    assert.ok(paths.includes("/de"));
  } finally {
    release();
  }
  const report = await check;
  assert.equal(report.results[0].reason, "timeout");
  assert.equal(report.results.at(-1).version, "1.41.82");
});

test("checks the age of an official warning response even when its timestamp is in the JSON", async () => {
  const report = await checkDataHealth("https://example.test", {
    now: () => Date.parse("2026-12-02T18:00:00Z"),
    fetchImpl: async () => Response.json({ status: "ok", warnings: [], checkedAt: "2026-12-02T16:00:00Z" }),
  });
  assert.equal(report.results.find(({ name }) => name === "official-berlin").reason, "stale_data");
});

test("checks independent warning regions, missing freshness, slow responses and the deployed version", async () => {
  let elapsed = 0;
  const report = await checkDataHealth("https://example.test", {
    now: () => Date.parse("2026-12-02T18:00:00Z"),
    monotonicNow: () => elapsed,
    expectedVersion: "1.41.82",
    fetchImpl: async url => {
      if (url.pathname === "/de") return new Response('<meta content="1.41.81" name="version">');
      await Promise.resolve();
      if (url.searchParams.get("country") === "AU") elapsed = 5500;
      const checkedAt = url.searchParams.get("country") === "GB" ? undefined : "2026-12-02T18:00:00Z";
      return Response.json({ status: "ok", warnings: [], checkedAt });
    },
  });
  assert.deepEqual(report.results.filter(({ name }) => name.startsWith("official-")).map(({ name }) => name),
    ["official-berlin", "official-london", "official-new-york", "official-sydney"]);
  assert.equal(report.results.find(({ name }) => name === "official-london").reason, "missing_timestamp");
  assert.equal(report.results.find(({ name }) => name === "official-sydney").reason, "slow_response");
  assert.equal(report.results.find(({ name }) => name === "public-web-version").reason, "version_mismatch");
});
