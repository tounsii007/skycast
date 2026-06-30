// Next.js instrumentation — register() runs ONCE when each server instance starts
// (before it serves traffic). We use it to PRE-WARM the heavy in-memory SEO/travel
// indexes so the first real request (or Googlebot) hits a warm server instead of
// paying the cold build on demand:
//   • lib/seo/locations  — the ~62MB world-places parse + bySlug/byCitySlug/region
//     indexes (this was the ~27s cold TTFB on /weather/*).
//   • lib/nearby         — the worldwide "Nearby" pool (built at import).
// On the long-lived backend container this cost is paid once at boot (absorbed by the
// healthcheck/deploy), not by a user. Node runtime only; failures never block startup.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const t0 = Date.now();
  try {
    const loc = await import("@/lib/seo/locations");
    loc.warm();
    await import("@/lib/nearby"); // builds the Nearby pool at module load
    console.log(`[instrumentation] SEO/travel indexes pre-warmed in ${Date.now() - t0}ms`);
  } catch (e) {
    console.warn(`[instrumentation] pre-warm skipped: ${(e as Error).message}`);
  }
}
