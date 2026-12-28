#!/usr/bin/env node
// Read-only data checks. A 200 error envelope or stale response must also fail.
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";

const finite = value => typeof value === "number" && Number.isFinite(value) && value >= 0;
const hasHours = body => Array.isArray(body?.hourly?.time) && body.hourly.time.length > 0;
const hasHazardData = body => hasHours(body) && ["cape", "wind_gusts_10m", "precipitation"].some(field => {
  const series = body.hourly[field];
  return Array.isArray(series) && series.length === body.hourly.time.length && series.some(finite);
});
const official = (city, country, lat, lon) => ({
  name: `official-${city}`,
  path: `/api/warnings?lat=${lat}&lon=${lon}&country=${country}&derived=0`,
  valid: b => b?.status === "ok" && Array.isArray(b.warnings),
  requireTimestamp: true,
  latencyBudgetMs: 5000,
});
const probes = [
  { name: "air-berlin", path: "/api/air?lat=52.52&lon=13.405", valid: b => finite(b?.current?.us_aqi) },
  { name: "air-london", path: "/api/air?lat=51.5074&lon=-0.1278", valid: b => finite(b?.current?.us_aqi) },
  { name: "severe-berlin", path: "/api/severe?lat=52.52&lon=13.405", valid: hasHazardData },
  official("berlin", "DE", 52.52, 13.405),
  official("london", "GB", 51.5074, -0.1278),
  official("new-york", "US", 40.7128, -74.006),
  official("sydney", "AU", -33.8688, 151.2093),
  { name: "forecast-berlin", path: "/api/forecast?lat=52.52&lon=13.405", valid: b => Number.isFinite(b?.current?.temperature_2m) && hasHours(b) },
];
const controlledLocations = [
  { city: "berlin", lat: 52.52, lon: 13.405, country: "DE", timezone: "Europe/Berlin" },
  { city: "london", lat: 51.5074, lon: -0.1278, country: "GB", timezone: "Europe/London" },
];

async function checkWebVersion(origin, fetchImpl, expectedVersion) {
  try {
    const response = await fetchImpl(new URL("/de", origin), { signal: AbortSignal.timeout(15000), cache: "no-store" });
    const tags = (await response.text()).match(/<meta\b[^>]*>/gi) ?? [];
    const versionTag = tags.find(tag => /\bname=["']version["']/i.test(tag));
    const version = versionTag?.match(/\bcontent=["'](\d+\.\d+\.\d+)["']/i)?.[1] ?? null;
    const ok = response.ok && version === expectedVersion;
    return { name: "public-web-version", status: response.status, ok, reason: ok ? null : "version_mismatch", expectedVersion, version };
  } catch (error) {
    return { name: "public-web-version", ok: false, reason: error?.name === "TimeoutError" ? "timeout" : "unreachable", error: error?.name, expectedVersion };
  }
}

async function checkWebRevision(origin, fetchImpl, expectedRevision) {
  try {
    const response = await fetchImpl(new URL("/api/healthz", origin), {
      signal: AbortSignal.timeout(6000), cache: "no-store", redirect: "error",
    });
    const revision = response.headers.get("x-weathervio-revision");
    const ok = response.ok && revision === expectedRevision;
    return { name: "public-web-revision", ok, status: response.status, revision, expectedRevision,
      reason: ok ? null : "revision_mismatch" };
  } catch (error) {
    return { name: "public-web-revision", ok: false, reason: error?.name === "TimeoutError" ? "timeout" : "unreachable" };
  }
}

async function checkControlledForecast(origin, fetchImpl, now, cacheOnly, { city, ...location }) {
  const name = `controlled-forecast-${city}`;
  try {
    const headers = { "content-type": "application/json", origin };
    if (cacheOnly) headers["sec-purpose"] = "prefetch";
    const response = await fetchImpl(new URL("/api/weather/forecast", origin), {
      method: "POST", headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      body: JSON.stringify(location),
    });
    const body = response.status === 200 ? await response.json() : null;
    const checkedAt = Date.parse(body?.checkedAt);
    const validUntil = Date.parse(body?.validUntil);
    const at = now();
    const model = body?.forecast;
    const today = new Date(at - 86400000).toISOString().slice(0, 10);
    const hasForecast = (Array.isArray(model?.days) && model.days.some(day => /^\d{4}-\d{2}-\d{2}$/.test(day?.date) && day.date >= today
      && (Number.isFinite(day.minC) || Number.isFinite(day.maxC))))
      || (Array.isArray(model?.samples) && model.samples.some(sample => Date.parse(sample?.time) >= at - 10800000
        && Number.isFinite(sample?.temperatureC)));
    const result = /(?:^|,)\s*no-store\s*(?:,|$)/i.test(response.headers.get("cache-control") ?? "")
      && typeof body?.source?.name === "string" && body.source.name.trim() !== "" && hasForecast;
    const reason = response.status === 204 ? "forecast_unavailable"
      : response.status !== 200 ? "http_error"
      : !result ? "invalid_data"
      : body.stale !== false || !Number.isFinite(checkedAt) || checkedAt < at - 86400000
        || checkedAt > at + 60000 || !(validUntil > at) ? "stale_data"
      : null;
    return { name, status: response.status, ok: reason === null, reason, cacheOnly };
  } catch (error) {
    const reason = error?.name === "TimeoutError" ? "timeout" : error?.name === "SyntaxError" ? "invalid_data" : "unreachable";
    return { name, ok: false, reason, cacheOnly };
  }
}

export async function checkDataHealth(origin, {
  fetchImpl = fetch, now = () => Date.now(), monotonicNow = () => performance.now(), expectedVersion,
  expectedRevision, controlledOnly = false, cacheOnly = false,
} = {}) {
  const base = new URL(origin);
  if (!["http:", "https:"].includes(base.protocol) || base.username || base.password) throw Error("Use an HTTP origin without credentials");
  if (expectedVersion !== undefined && !/^\d+\.\d+\.\d+$/.test(expectedVersion)) throw Error("Invalid expected web version");
  if (expectedRevision !== undefined && !/^[0-9a-f]{40}$/.test(expectedRevision)) throw Error("Invalid expected web revision");
  const checks = (controlledOnly ? [] : probes).map(async probe => {
    const started = monotonicNow();
    try {
      const signal = AbortSignal.timeout(15000);
      const response = await fetchImpl(new URL(probe.path, base.origin), { signal });
      const body = await response.json().catch(() => {
        signal.throwIfAborted();
        return null;
      });
      const checkedAt = response.headers.get("x-data-checked-at") ?? (typeof body?.checkedAt === "string" ? body.checkedAt : null);
      const age = checkedAt ? (now() - Date.parse(checkedAt)) / 1000 : null;
      const stale = response.headers.get("x-data-source") === "stale" ||
        (age !== null && (!Number.isFinite(age) || age > 1800 || age < -60));
      const failure = response.headers.get("x-upstream-failure");
      const ms = Math.round(monotonicNow() - started);
      const latencyOk = probe.latencyBudgetMs == null || ms <= probe.latencyBudgetMs;
      const sourceStatus = probe.requireTimestamp && ["unavailable", "unsupported", "partial"].includes(body?.status)
        ? `warning_source_${body.status}` : null;
      const reason = failure === "configuration" || ["upstream_configuration", "provider_configuration"].includes(body?.error) ? "provider_configuration"
        : response.status === 429 ? "rate_limited"
        : stale ? "stale_data"
        : !response.ok ? "http_error"
        : sourceStatus !== null ? sourceStatus
        : !body || body.error || !probe.valid(body) ? "invalid_data"
        : probe.requireTimestamp && !checkedAt ? "missing_timestamp" : null;
      return { name: probe.name, status: response.status, ok: reason === null && latencyOk, dataOk: reason === null,
        reason: reason ?? (latencyOk ? null : "slow_response"),
        upstreamStatus: response.headers.get("x-upstream-status"), source: response.headers.get("x-forecast-source") ?? response.headers.get("x-data-source"), stale, checkedAt,
        ageSeconds: age !== null && Number.isFinite(age) ? Math.round(age) : null,
        retryAfter: response.headers.get("retry-after"), latencyBudgetMs: probe.latencyBudgetMs ?? null, latencyOk, ms };
    } catch (error) {
      return { name: probe.name, ok: false, dataOk: false, latencyOk: null,
        reason: error?.name === "TimeoutError" ? "timeout" : "unreachable", error: error?.name, ms: Math.round(monotonicNow() - started) };
    }
  });
  if (controlledOnly) {
    checks.push(...controlledLocations.map(location => checkControlledForecast(base.origin, fetchImpl, now, cacheOnly, location)));
  }
  if (expectedVersion !== undefined) checks.push(checkWebVersion(base.origin, fetchImpl, expectedVersion));
  if (expectedRevision !== undefined) checks.push(checkWebRevision(base.origin, fetchImpl, expectedRevision));
  const results = await Promise.all(checks);
  return { origin: base.origin, checkedAt: new Date(now()).toISOString(), ok: results.every(r => r.ok), results };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = process.argv.find(value => value.startsWith("--base="))?.slice(7);
  const expectedVersion = process.argv.find(value => value.startsWith("--expected-version="))?.slice(19);
  const expectedRevision = process.argv.find(value => value.startsWith("--expected-revision="))?.slice("--expected-revision=".length);
  const report = await checkDataHealth(arg ?? "http://localhost:3000", {
    expectedVersion, expectedRevision, controlledOnly: process.argv.includes("--controlled-only"),
    cacheOnly: process.argv.includes("--cache-only"),
  });
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.ok ? 0 : 1;
}
