// Next.js instrumentation — register() runs ONCE when each server instance starts.
// The SEO place surface no longer holds a ~2.3 GB in-memory index (it now streams from the
// Java-primary /api/v1/places tier), so there is nothing to pre-warm there anymore. We still
// warm the smaller worldwide "Nearby" travel pool (built at module load). Node runtime only;
// failures never block startup.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    await import("@/lib/nearby"); // builds the worldwide "Nearby" travel pool at module load
  } catch (e) {
    console.warn(`[instrumentation] nearby pre-warm skipped: ${(e as Error).message}`);
  }
}
