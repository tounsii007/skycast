import { DEFAULT_WEATHER_RETRY_MS, weatherRetryDelay } from "./example-weather";

export interface DataProvenance {
  status: "fresh" | "stale";
  checkedAt: string;
  rateLimitedForMs?: number;
}

export function provenanceFromHeaders(headers: Headers): DataProvenance | undefined {
  const checkedAt = headers.get("x-data-checked-at");
  if (!checkedAt || !Number.isFinite(Date.parse(checkedAt))) return undefined;
  const status = headers.get("x-data-source") === "stale" ? "stale" : "fresh";
  return { status, checkedAt, ...(status === "stale" && headers.get("x-upstream-status") === "429"
    ? { rateLimitedForMs: weatherRetryDelay(headers.get("retry-after")) ?? DEFAULT_WEATHER_RETRY_MS } : {}) };
}
