// Dispatch: route a place's country code to its OFFICIAL warning source, with resilient
// fallbacks. Dedicated national sources are preferred where they're richest; the WMO
// SWIC aggregator is the global catch-all (≈147 countries) and the AU fallback.
//
//   US → NWS            DE → DWD (→ Meteoalarm)     CA → ECCC        NZ → MetService
//   JP → JMA            AU → BOM (→ WMO)            EU* → Meteoalarm  else → WMO
//
// Die Route wirft nie — aber sie SCHLUCKT den Fehlschlag auch nicht mehr. Bis v1.35.83 lag
// `safe()` um jede Quelle, und ein nicht erreichter Warndienst kam als leere Liste heraus,
// ununterscheidbar von „keine Warnung". Die Quellen werfen jetzt wieder; `resolveWarningsResult`
// faengt das EINMAL, zentral, und uebersetzt es in `status` (ok | unavailable | unsupported).
// `safe()` bleibt nur dort, wo eine leere Liste wirklich die richtige Antwort ist: bei den
// abgeleiteten Meldungen des Backends, die nur eine Zugabe sind.
import { NoWarningCoverage, isNoWarningCoverage, type Warn, type WarnCtx, type WarnStatus } from "./types";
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
    return secondary(ctx);
  }
}

function officialFor(ctx: WarnCtx): Promise<Warn[]> {
  const c = ctx.country;
  // Ohne Laenderkuerzel laesst sich gar nicht erst zu einer Quelle routen — das ist eine
  // Aussage ueber die DECKUNG, nicht ueber einen misslungenen Abruf.
  if (!c) return Promise.reject(new NoWarningCoverage());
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
      return withFallback(bom, wmo, ctx); // BOM is unofficial → WMO (au-bom) on failure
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

export interface WarningsResult {
  warnings: Warn[];
  status: WarnStatus;
  /** Zeitpunkt des GEGLUECKTEN Abrufs; `null` in jedem anderen Zustand. */
  checkedAt: string | null;
}

/** Preserve official-source failure even when derived advisories are available.
 *
 *  Der Fehlschlag wird dabei in seine zwei Arten getrennt: ein Land ohne amtlichen Dienst
 *  (`unsupported`) ist etwas anderes als ein Dienst, den wir nicht erreicht haben
 *  (`unavailable`) — das erste laesst sich durch Wiederholen nicht heilen, und die
 *  Oberflaeche darf dort keinen Knopf anbieten, der nichts bewirkt.
 *
 *  Die abgeleiteten Meldungen des Backends kommen in ALLEN drei Zustaenden dazu. Sie sind
 *  kein Ersatz fuer eine amtliche Warnung, aber ein Ort ohne amtlichen Dienst ist genau der,
 *  an dem sie das Einzige sind, was wir haben. */
export async function resolveWarningsResult(ctx: WarnCtx, withDerived = true): Promise<WarningsResult> {
  const [official, derived] = await Promise.all([
    officialFor(ctx).then((warnings): WarningsResult => {
      if (ctx.signal?.aborted) throw new Error("warnings_aborted");
      return { warnings, status: "ok", checkedAt: new Date().toISOString() };
    })
      .catch((e): WarningsResult => ({
        warnings: [],
        status: isNoWarningCoverage(e) ? "unsupported" : "unavailable",
        checkedAt: null,
      })),
    withDerived ? safe(backendAlerts, ctx) : Promise.resolve([] as Warn[]),
  ]);
  return { ...official, warnings: mergeDerived(official.warnings, derived) };
}
