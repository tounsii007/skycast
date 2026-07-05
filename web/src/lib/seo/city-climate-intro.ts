// EVERGREEN per-city climate intro — a short, factual, NON-live-data paragraph so every
// indexable city page carries distinguishing descriptive prose (not just interpolated
// current numbers). It is seeded from latitude (Köppen-style band) + hemisphere + a
// name-hash so the wording varies city to city — the mitigation for Google's Helpful-
// Content "templated at scale" signal on a gazetteer-sized site. Pure + unit-tested.

export type ClimateZone = "tropical" | "subtropical" | "temperate" | "cold" | "polar";

/** Latitude band → coarse climate zone (absolute latitude). */
export function climateZone(lat: number): ClimateZone {
  const a = Math.abs(lat);
  if (a < 23.5) return "tropical";
  if (a < 35) return "subtropical";
  if (a < 55) return "temperate";
  if (a < 66.5) return "cold";
  return "polar";
}

const ZONE: Record<ClimateZone, { climate: string; summer: string; winter: string }> = {
  tropical: { climate: "a tropical climate", summer: "hot, humid and often rainy", winter: "warm and a little drier" },
  subtropical: { climate: "a warm subtropical climate", summer: "hot and frequently dry", winter: "mild" },
  temperate: { climate: "a temperate climate", summer: "warm", winter: "cool to cold" },
  cold: { climate: "a cold, continental climate", summer: "short and mild", winter: "long and cold" },
  polar: { climate: "a polar climate", summer: "brief and cool", winter: "long, dark and freezing" },
};

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** A 2-sentence evergreen climate intro (English — rendered on the x-default surface). */
export function cityClimateIntro(name: string, country: string, lat: number): string {
  const z = ZONE[climateZone(lat)];
  const south = lat < 0;
  const seasons = south
    ? `summers (December to February) are ${z.summer}, while winters (June to August) are ${z.winter}`
    : `summers (June to August) are ${z.summer}, while winters (December to February) are ${z.winter}`;
  const opening = [
    `${name} has ${z.climate}`,
    `The weather in ${name}, ${country}, is shaped by ${z.climate}`,
    `${name} lies in ${z.climate.replace(/^a /, "").replace(/^an /, "")} zone`,
    `Set in ${z.climate.replace(/^a(n)? /, "$1 ")}, ${name}`,
  ][hash(name + country) % 4];
  return `${opening}: ${seasons}. The forecast below shows how today's live conditions in ${name} compare with that seasonal baseline, hour by hour and across the next 16 days.`;
}
