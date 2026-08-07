// SERVER-ONLY (imports a ~1 MB runway dataset). The runway/ICAO/elevation layer for the
// /airport-weather/<iata> view, sourced from OurAirports (public domain). Pure helpers pick the
// runway an aircraft would use into the current wind and split the wind into head/cross/tailwind
// components — the go/no-go numbers pilots reason in. Every function is testable in isolation.
import RUNWAYS from "@/lib/airport-runways.json";
import { crosswindKt, headwindKt, crosswindSide, kmhToKt } from "@/lib/flugwetter";

export interface Runway {
  le?: string; // low-end ident, e.g. "06L"
  he?: string; // high-end ident, e.g. "24R"
  leHdg: number; // low-end true heading (deg)
  heHdg: number; // high-end true heading (deg)
  lenFt?: number;
  surf?: string;
}
export interface RunwayData {
  icao?: string;
  elevFt?: number;
  rwy?: Runway[];
}

const DB = RUNWAYS as Record<string, RunwayData>;

/** Runway/ICAO/elevation record for an IATA code, or null when we have none. */
export function airportRunways(iata: string): RunwayData | null {
  return DB[iata.toUpperCase()] ?? null;
}

export interface RunwayWind {
  endIdent?: string; // the runway END in use (into the wind)
  endHdg: number;
  headwindKt: number; // negative = tailwind
  crosswindKt: number; // always ≥ 0 (magnitude)
  side: "left" | "right" | "none"; // which side the crosswind pushes from
}

/** For one runway, the END an aircraft would use now (most headwind) + the wind components on it. */
export function runwayWind(r: Runway, windDirDeg: number, windKt: number): RunwayWind {
  const useLe = headwindKt(windKt, windDirDeg, r.leHdg) >= headwindKt(windKt, windDirDeg, r.heHdg);
  const endHdg = useLe ? r.leHdg : r.heHdg;
  return {
    endIdent: useLe ? r.le : r.he,
    endHdg,
    headwindKt: headwindKt(windKt, windDirDeg, endHdg),
    crosswindKt: crosswindKt(windKt, windDirDeg, endHdg),
    side: crosswindSide(windDirDeg, endHdg),
  };
}

/** The runway an aircraft would actually use = the one giving the most headwind (least tailwind).
 *  Returns the chosen runway + its wind components, or null when there are no usable runways. */
export function activeRunway(runways: Runway[], windDirDeg: number, windKt: number): { runway: Runway; wind: RunwayWind } | null {
  let best: { runway: Runway; wind: RunwayWind } | null = null;
  for (const runway of runways) {
    const wind = runwayWind(runway, windDirDeg, windKt);
    if (!best || wind.headwindKt > best.wind.headwindKt) best = { runway, wind };
  }
  return best;
}

/** Convenience: pick the active runway straight from a km/h wind (what the view holds). */
export function activeRunwayFromKmh(runways: Runway[], windDirDeg: number, windKmh: number) {
  return activeRunway(runways, windDirDeg, kmhToKt(windKmh));
}
