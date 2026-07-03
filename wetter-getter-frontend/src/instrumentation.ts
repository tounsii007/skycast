// Next.js server-error hook. Fires for every uncaught exception during SSR / route handling
// (App Router), BEFORE the client sees the opaque "Application error … Digest: N" screen.
// We log the route + full stack to stdout (visible in `docker logs`) and persist a per-(route,
// message) aggregate, so a transient upstream blip on a cold render is diagnosable after the
// fact instead of vanishing. Never throws — telemetry must not mask the original error.
export async function onRequestError(
  err: unknown,
  request: { path?: string; method?: string },
  context: { routePath?: string; renderSource?: string; revalidateReason?: string }
): Promise<void> {
  try {
    const route = request?.path || context?.routePath || "?";
    const stack = err instanceof Error ? err.stack || err.message : String(err);
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[onRequestError] ${request?.method ?? "GET"} ${route} (source=${context?.renderSource ?? "?"} reason=${context?.revalidateReason ?? "-"})\n${stack}`);
    // pg pulls in Node built-ins (path/stream) that the edge bundle can't resolve, so only
    // touch the DB in the Node runtime — the guard lets Next drop this from the edge bundle.
    if (process.env.NEXT_RUNTIME === "nodejs") {
      const { recordServerError } = await import("@/lib/db");
      await recordServerError(route, message);
    }
  } catch {
    /* telemetry is best-effort — never rethrow */
  }
}
