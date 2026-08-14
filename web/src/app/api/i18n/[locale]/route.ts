// Per-locale UI dictionary endpoint — serves ONE language's complete merged dict as
// JSON so the client can lazily load a language the visitor switches TO after load,
// instead of the whole 34-language table shipping in the initial bundle. Deterministic
// per locale and build-time constant, so it is prerendered for every shipped language
// (generateStaticParams) and served with an immutable day-long cache: a switch costs at
// most one edge-cached fetch. Unknown / malformed locales get a cheap 404.
//
// The heavy full tables (STRINGS + EXTRA) stay SERVER-SIDE here (i18n-dict is
// server-only); the browser only ever receives the single requested language.
import { mergedDict, DICT_LOCALES } from "@/lib/i18n-dict";

const SUPPORTED = new Set(DICT_LOCALES);
// Immutable: a given locale's strings only change on a new deploy (new hashed build),
// so a browser / the edge cache never needs to re-fetch one within a release.
const CACHE = "public, max-age=86400, s-maxage=86400, immutable";

/** Prerender every shipped base language as a static JSON asset. Regional codes we
 *  ship no own table for (de-AT, en-US, …) render on demand and collapse onto their
 *  base language inside mergedDict — still cached by the headers below. */
export function generateStaticParams() {
  return DICT_LOCALES.map((locale) => ({ locale }));
}

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ locale: string }> },
): Promise<Response> {
  const { locale } = await ctx.params;
  const base = locale.split("-")[0];
  if (!SUPPORTED.has(base)) {
    return new Response("not_found", { status: 404, headers: { "cache-control": "no-store" } });
  }
  return Response.json(mergedDict(locale), { headers: { "cache-control": CACHE } });
}
