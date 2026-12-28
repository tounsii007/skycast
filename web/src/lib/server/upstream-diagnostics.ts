const seen = new Map<string, number>();

export type UpstreamFailureStatus = number | "timeout" | "network" | "incomplete" | "configuration" | "invalid_payload" | "circuit_open" | "queue_timeout";

/** Bounded diagnostics: log a family and status, never URLs, keys or response bodies. */
export function upstreamFailure(family: string, status: UpstreamFailureStatus): void {
  const key = `${family}:${status}`;
  const now = Date.now();
  if (now - (seen.get(key) ?? -Infinity) < 60_000) return;
  if (seen.size >= 64) seen.delete(seen.keys().next().value!);
  seen.set(key, now);
  console.warn("[upstream]", { family, status });
}
