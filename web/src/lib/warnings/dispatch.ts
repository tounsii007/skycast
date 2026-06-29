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
async function withFallback(primary: Source, secondary: Source, ctx: WarnCtx): Promise<Warn[]> {
  try {
    return await primary(ctx);
  } catch {
    return safe(secondary, ctx);
  }
}

export function resolveWarnings(ctx: WarnCtx): Promise<Warn[]> {
  const c = ctx.country;
  if (!c) return Promise.resolve([]);
  switch (c) {
    case "US":
      return safe(nws, ctx);
    case "DE":
      return withFallback(dwd, meteoalarm, ctx); // richer DWD, Meteoalarm if DWD is down
    case "CA":
      return safe(eccc, ctx);
    case "NZ":
      return safe(metservice, ctx);
    case "JP":
      return safe(jma, ctx);
    case "AU":
      return withFallback(bom, wmo, ctx); // BOM is unofficial → WMO (au-bom) on failure
  }
  if (c in MA) return safe(meteoalarm, ctx); // other EUMETNET members
  return safe(wmo, ctx); // global fallback (≈147 countries)
}
