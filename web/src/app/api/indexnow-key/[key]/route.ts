// The IndexNow key file at the location the SUBMITTERS actually look for: /<key>.txt at the site
// root. Reached through the `afterFiles` rewrite in next.config.ts, so it never shadows a real
// route — /robots.txt, /ads.txt, /llms.txt and /indexnow-key.txt are filesystem routes and win.
//
// WHY BOTH LOCATIONS. The IndexNow spec allows a key file anywhere as long as each submission
// names it in `keyLocation`, and lib/seo/indexnow.ts does exactly that — it points at
// /indexnow-key.txt, which is why that route exists and why our OWN submissions work. What the
// spec permits, the tools do not all implement: entering the key in Ahrefs Site Audit on
// 01.09.2026 produced
//
//   "Datei nicht gefunden … dass du eine korrekte UTF-8-Textschlüsseldatei im Stammverzeichnis
//    deiner Website hostest: Mit dem Schlüssel als Namen:
//    https://weathervio.com/e7eb2973ca8602eb3c4469ea69ddf1b6.txt"
//
// Ahrefs submits on our behalf and does not send a keyLocation, so it verifies — and Bing then
// verifies — against the default root path. One file served at two URLs is the whole fix; there is
// no second key and nothing to keep in sync.
//
// The comparison is against the env var, not a hard-coded string, so rotating INDEXNOW_KEY is a
// config change and a container restart, never a code change.
import { INDEXNOW_KEY, indexNowConfigured } from "@/lib/seo/indexnow";

// Never prerendered: INDEXNOW_KEY is a RUNTIME value, and a build-time snapshot of it is the empty
// string — see the docblock in app/indexnow-key.txt/route.ts for the 404 that got baked into an
// image, and lib/seo/static-route-runtime-env.guard.test.ts for the rule.
export const dynamic = "force-dynamic";

const NOT_FOUND = new Response("Not found", { status: 404 });

export async function GET(_req: Request, ctx: { params: Promise<{ key: string }> }): Promise<Response> {
  const { key } = await ctx.params;
  // Unconfigured → 404, exactly like the other location: a 200 with an empty body would make
  // IndexNow accept the domain and then reject every submission.
  if (!indexNowConfigured()) return NOT_FOUND.clone();
  // Only OUR key is served. Any other name is a 404, so this cannot be used to probe whether some
  // guessed key is the live one — the answer is the key itself or nothing.
  if (key !== INDEXNOW_KEY) return NOT_FOUND.clone();
  return new Response(INDEXNOW_KEY, {
    status: 200,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" },
  });
}
