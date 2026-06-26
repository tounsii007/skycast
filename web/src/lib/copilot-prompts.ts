// Float the single most contextually-relevant copilot intro prompt to the front of
// the (already context-filtered) pool, so the FIRST quick-prompt chip a user sees is
// actionable for the current weather: an umbrella/rain question when rain is near,
// a UV/sunscreen question when the index is high. Rain wins over UV (more time-
// critical). Order-preserving for the rest; pure → unit-tested.

const RAIN_FIRST = ["prompt.umbrella", "prompt.rain", "prompt.rainTiming"];
const UV_FIRST = ["prompt.uv", "prompt.sunscreen"];

export function orderIntroPrompts(
  keys: readonly string[],
  ctx: { rainSoon?: boolean; highUv?: boolean },
): string[] {
  const wanted: string[] = [];
  if (ctx.rainSoon) wanted.push(...RAIN_FIRST);
  if (ctx.highUv) wanted.push(...UV_FIRST);
  // Keep only the priority keys that actually survived the context filter.
  const front = wanted.filter((k) => keys.includes(k));
  if (front.length === 0) return [...keys];
  const pinned = new Set(front);
  return [...front, ...keys.filter((k) => !pinned.has(k))];
}
