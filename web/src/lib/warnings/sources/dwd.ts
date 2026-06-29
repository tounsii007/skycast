// DWD (Deutscher Wetterdienst) — official German warnings. The GeoServer WFS layer
// dwd:Warnungen_Gemeinden returns GeoJSON with full CAP fields AND does the
// point-in-polygon server-side via a CQL_FILTER, so one keyless call resolves the
// warnings covering the user's coordinate — no warncell→geometry table, no client
// geometry maths. Richer than the Meteoalarm DE feed, so DE routes here.
// Attribution: "Quelle: Deutscher Wetterdienst".
import { cachedText } from "../http";
import { classifyWarnKind, finalize, iconFor, sevFromWord, type Warn, type WarnCtx } from "../types";

const WFS = "https://maps.dwd.de/geoserver/dwd/ows";

interface DwdFeature {
  properties?: {
    IDENTIFIER?: string;
    EVENT?: string; // German free text
    EC_GROUP?: string; // English category tags, e.g. "THUNDERSTORM;RAIN;HAIL;WIND"
    HEADLINE?: string; // German official headline
    AREADESC?: string;
    NAME?: string;
    SEVERITY?: string; // CAP: Minor | Moderate | Severe | Extreme
    EXPIRES?: string;
  };
}

export async function dwd(ctx: WarnCtx): Promise<Warn[]> {
  if (!Number.isFinite(ctx.lat) || !Number.isFinite(ctx.lon)) return [];
  // The geometry attribute MUST be THE_GEOM (a wrong name 400s); POINT is (lon lat),
  // the inner space URL-encoded so the CQL parser sees a single token.
  const cql = `CONTAINS(THE_GEOM,POINT(${ctx.lon.toFixed(4)}%20${ctx.lat.toFixed(4)}))`;
  const url =
    `${WFS}?service=WFS&version=2.0.0&request=GetFeature` +
    `&typeName=dwd:Warnungen_Gemeinden&outputFormat=application/json&srsName=EPSG:4326` +
    `&CQL_FILTER=${cql}`;

  const json = JSON.parse(await cachedText(url, { signal: ctx.signal })) as { features?: DwdFeature[] };
  const now = Date.now();
  const seen = new Set<string>();
  const out: Warn[] = [];
  for (const f of json.features ?? []) {
    const p = f.properties ?? {};
    const expires = Date.parse(p.EXPIRES ?? "");
    if (Number.isFinite(expires) && expires < now) continue; // defensive (WFS usually serves only current)
    const id = p.IDENTIFIER || `${p.NAME}-${p.EVENT}`;
    if (seen.has(id)) continue;
    seen.add(id);
    // EC_GROUP carries English category tags → reliable classification; EVENT/HEADLINE
    // are German (the client localizes off `kind`+severity, so German text is a fallback).
    const classifyText = `${p.EC_GROUP ?? ""} ${p.EVENT ?? ""}`;
    out.push({
      id,
      severity: sevFromWord(p.SEVERITY ?? ""),
      icon: iconFor(classifyText),
      title: p.HEADLINE || p.EVENT || "Warnung",
      detail: p.AREADESC || p.NAME || "",
      source: "DWD",
      kind: classifyWarnKind(classifyText),
      area: p.AREADESC || p.NAME || "",
    });
  }
  return finalize(out);
}
