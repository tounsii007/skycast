// Dispatch: route a place's country code to its OFFICIAL warning source, with resilient
// fallbacks. Dedicated national sources are preferred where they're richest; the WMO
// SWIC aggregator is the global catch-all (≈147 countries) and the AU fallback.
//
//   US → NWS            DE → DWD (→ Meteoalarm)     CA → ECCC        NZ → MetService
//   JP → JMA            AU → BOM (→ WMO)            EU* → Meteoalarm  else → WMO
//
// Every source call is wrapped so any upstream failure degrades to [] — this route is
// safety-relevant and must never throw.
import type { Warn, WarnCtx } from "./types";
import { nws } from "./sources/nws";
import { meteoalarm, MA } from "./sources/meteoalarm";
import { dwd } from "./sources/dwd";
import { eccc } from "./sources/eccc";
import { jma } from "./sources/jma";
import { bom } from "./sources/bom";
import { metservice } from "./sources/metservice";
import { wmo } from "./sources/wmo";
import { backendAlerts } from "./sources/backend";
import { finalize } from "./types";
import { WarningSourceError } from "./source-error";

export type { Warn, WarnCtx };

type Source = (ctx: WarnCtx) => Promise<Warn[]>;

/** Run a source, degrading any throw to []. */
async function safe(fn: Source, ctx: WarnCtx): Promise<Warn[]> {
  try {
    return await fn(ctx);
  } catch {
    return [];
  }
}

/** Try `primary`; if it THROWS (upstream failure), fall back to `secondary`. A clean
 *  empty result from `primary` is authoritative (no fallback) — it means "no warnings". */
async function withFallback(primary: Source, secondary: Source, ctx: WarnCtx, primaryTimeoutMs?: number): Promise<Warn[]> {
  ctx.signal?.throwIfAborted();
  const timeout = primaryTimeoutMs === undefined ? undefined : AbortSignal.timeout(primaryTimeoutMs);
  const signal = ctx.signal && timeout ? AbortSignal.any([ctx.signal, timeout]) : timeout ?? ctx.signal;
  try {
    return await primary(timeout ? { ...ctx, signal } : ctx);
  } catch (error) {
    ctx.signal?.throwIfAborted();
    try { return await secondary(ctx); }
    catch (fallbackError) {
      if (error instanceof WarningSourceError && error.warnings.length) throw error;
      if (fallbackError instanceof WarningSourceError && fallbackError.status === "unsupported") throw error;
      throw fallbackError;
    }
  }
}

function officialFor(ctx: WarnCtx): Promise<Warn[]> {
  const c = ctx.country;
  if (!c) return Promise.reject(new WarningSourceError("unsupported"));
  switch (c) {
    case "US":
      return nws(ctx);
    case "DE":
      return withFallback(dwd, meteoalarm, ctx); // richer DWD, Meteoalarm if DWD is down
    case "CA":
      return eccc(ctx);
    case "NZ":
      return metservice(ctx);
    case "JP":
      return jma(ctx);
    case "AU":
      return withFallback(bom, wmo, ctx, 3000); // Keep part of the warning request budget for WMO.
  }
  if (c in MA) return meteoalarm(ctx);
  return wmo(ctx);
}

// Append the backend's derived advisories AFTER the official warnings, dropping any that
// duplicate an official warning of the same kind+severity, then sort+cap via finalize.
// With no derived alerts (the default — backend not configured) the official list is
// returned untouched, so this is a zero-change addition unless WEATHERVIO_BACKEND_ORIGIN
// is set.
function mergeDerived(official: Warn[], derived: Warn[]): Warn[] {
  if (!derived.length) return official;
  const seen = new Set(official.map((w) => `${w.kind}|${w.severity}`));
  const extra = derived.filter((w) => !seen.has(`${w.kind}|${w.severity}`));
  return extra.length ? finalize([...official, ...extra]) : official;
}

/** Official authority warnings for the place (per-country source), SUPPLEMENTED by the
 *  weathervio backend's derived /alerts advisories when WEATHERVIO_BACKEND_ORIGIN is set.
 *
 *  `withDerived: false` lässt die abgeleiteten Meldungen weg. Das ist kein Sparmodus,
 *  sondern die richtige Antwort für Aufrufer, die dieselben Meldungen SELBST aus der
 *  Vorhersage rechnen, die sie ohnehin schon haben (deriveAlerts im Browser). Für die war
 *  der Weg zum Java-Backend reine Doppelarbeit — und ihr Ergebnis sogar schlechter, weil
 *  es englisch bleibt und keine Einheiten umrechnet. */
export async function resolveWarnings(ctx: WarnCtx, withDerived = true): Promise<Warn[]> {
  return (await resolveWarningsResult(ctx, withDerived)).warnings;
}

/** Preserve official-source failure even when derived advisories are available. */
export async function resolveWarningsResult(ctx: WarnCtx, withDerived = true) {
  const [official, derived] = await Promise.all([
    officialFor(ctx).then(warnings => {
      if (ctx.signal?.aborted) throw new Error("warnings_aborted");
      return { warnings, status: "ok" as const, checkedAt: new Date().toISOString() };
    })
      .catch((error: unknown) => ({
        warnings: error instanceof WarningSourceError ? error.warnings : [] as Warn[],
        status: error instanceof WarningSourceError ? error.status : "unavailable" as const,
        checkedAt: null,
      })),
    withDerived ? safe(backendAlerts, ctx) : Promise.resolve([] as Warn[]),
  ]);
  return { ...official, warnings: mergeDerived(official.warnings, derived) };
}
