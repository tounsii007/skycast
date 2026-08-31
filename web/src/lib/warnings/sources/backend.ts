// Weathervio Spring-Boot backend `/alerts` as an ADDITIONAL warning source: derived
// severe-weather advisories (storm/flood/wind/heat/cold/UV/AQ) computed from the live
// forecast. It supplements — never replaces — the official authority warnings (NWS/DWD/
// Meteoalarm/…) that dispatch.ts resolves per country. Gated on WEATHERVIO_BACKEND_ORIGIN
// (unset ⇒ [] ⇒ zero behaviour change) and degrades to [] on any failure (safety-relevant).
import type { Severity, Warn, WarnCtx } from "../types";
import { iconFor } from "../types";
import { classifyWarnKind } from "@/lib/warn-i18n";

const BASE = process.env.WEATHERVIO_BACKEND_ORIGIN;

const toSeverity = (s: unknown): Severity => (s === "warning" || s === "watch" ? s : "advisory");

interface BackendAlert { id?: string; severity?: string; icon?: string; title?: string; detail?: string }

export async function backendAlerts(ctx: WarnCtx): Promise<Warn[]> {
  if (!BASE) return [];
  const res = await fetch(`${BASE}/api/v1/alerts?lat=${ctx.lat}&lon=${ctx.lon}`, {
    signal: ctx.signal,
    next: { revalidate: 900 },
  });
  if (!res.ok) return [];
  const raw: unknown = await res.json();
  if (!Array.isArray(raw)) return [];
  return (raw as BackendAlert[])
    .map((a): Warn => {
      const title = String(a.title ?? "");
      return {
        id: `backend-${a.id ?? title}`,
        severity: toSeverity(a.severity),
        icon: a.icon || iconFor(title),
        title,
        detail: String(a.detail ?? ""),
        // KEIN Herkunfts-Abzeichen: das Abzeichen sagt „eine Behörde hat gewarnt", und
        // das trifft hier nicht zu. Vorher stand die interne Kennung „weathervio-backend"
        // sichtbar in der Warnkarte (live gesehen am 31.08.2026).
        source: "",
        derived: true,
        kind: classifyWarnKind(`${title} ${a.detail ?? ""}`),
        area: "",
      };
    })
    .filter((w) => w.title);
}
