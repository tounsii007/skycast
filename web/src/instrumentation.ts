import type { Instrumentation } from "next";

// Next.js instrumentation — register() runs ONCE when each server instance starts.
// The SEO place surface no longer holds a ~2.3 GB in-memory index (it now streams from the
// Java-primary /api/v1/places tier), so there is nothing to pre-warm there anymore. We still
// warm the smaller worldwide "Nearby" travel pool (built at module load). Node runtime only;
// failures never block startup.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // Beim Bauen laeuft register() ebenfalls, aber es lauscht kein Server: ein Herzschlag haette dort
  // nichts zu bezeugen und wuerde nur scheitern.
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  const { logApp, logError } = await import("@/lib/server-logger");
  // ZUERST, und in eigenem try: der Herzschlag haelt die Container-Sonde am Leben
  // (web/scripts/health-probe.sh), also darf ihn kein Fehler im Vorwaermen darunter verhindern.
  try {
    const { startHealthBeat } = await import("@/lib/server/health-beat");
    startHealthBeat();
  } catch (e) {
    logError("health beat not armed", e, { role: process.env.APP_ROLE ?? "web" });
  }
  // Die Haldenzeile, in EIGENEM try und nach dem Herzschlag: sie ist eine Messung, also darf sie
  // weder den Herzschlag verhindern noch das Vorwaermen darunter. Begruendung in heap-watch.
  try {
    const { startHeapWatch } = await import("@/lib/server/heap-watch");
    startHeapWatch();
  } catch (e) {
    logError("heap watch not armed", e, { role: process.env.APP_ROLE ?? "web" });
  }
  try {
    await import("@/lib/nearby"); // builds the worldwide "Nearby" travel pool at module load
    logApp("server instance started", { role: process.env.APP_ROLE ?? "web" });
  } catch (e) {
    logError("nearby pre-warm skipped", e, { role: process.env.APP_ROLE ?? "web" });
  }
}

/**
 * Every SERVER error Next captures — a throwing page/layout render, a route handler, a server
 * action. nginx already logs that the request came back non-2xx (link + status); this is the
 * piece the proxy cannot see: the EXCEPTION and stack that caused it, plus which route file it
 * came from. Written to logs/web/http-errors-YYYY-MM-DD.log.
 *
 * A render error is served as a 500 by Next, so that is the status recorded here. Errors that
 * surface through Server Components may be re-wrapped by React — `digest` identifies the
 * original, so it is logged alongside.
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  const digest =
    typeof err === "object" && err !== null && "digest" in err ? String(err.digest) : undefined;
  // The file logger imports node:fs, which the Edge runtime lacks. NEXT_RUNTIME is replaced with a
  // per-bundle literal at build time, so in the EDGE instrumentation bundle this branch is dead code
  // and the logger import is eliminated (no node:fs trace, no build error). Edge-route errors fall
  // through to console.error, which Docker still captures. The Node tier gets the full file log.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { logHttpError } = await import("@/lib/server-logger");
    logHttpError({
      method: request.method,
      link: request.path,
      status: 500,
      err,
      meta: {
        routePath: context.routePath,
        routeType: context.routeType,
        renderSource: context.renderSource,
        digest,
      },
    });
    return;
  }
  console.error(`[onRequestError] ${request.method} ${request.path} -> 500`, err);
};
