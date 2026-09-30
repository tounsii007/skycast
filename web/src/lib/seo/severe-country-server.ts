import { cache } from "react";
import { meteoalarmCountry } from "@/lib/warnings/sources/meteoalarm";
import type { WarningsResult } from "@/lib/warnings/dispatch";

/**
 * All active official warnings for a EUMETNET/Meteoalarm member country — ONE national feed pull,
 * shared per-request (React cache) between generateMetadata and the page. Bounded 8 s, [] on any
 * failure (the page then renders the "no active warnings" state, which self-heals next revalidation).
 */
// `unsupported` kann hier nicht entstehen: CountryWarningsView ruft fuer jedes Land ausserhalb
// von Meteoalarm schon notFound(), die Seite existiert dort also gar nicht. Der gemeinsame Typ
// steht trotzdem hier, damit WarningStatus ueberall dieselbe Form bekommt.
export const getCountryWarningsCached = cache(async (cc: string): Promise<WarningsResult> => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    return { warnings: await meteoalarmCountry(cc, ctrl.signal), status: "ok", checkedAt: new Date().toISOString() };
  } catch {
    return { warnings: [], status: "unavailable", checkedAt: null };
  } finally {
    clearTimeout(timer);
  }
});
