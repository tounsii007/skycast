/** Canonical targets identify places; names alone cannot distinguish homonyms. */
export function uniqueCityTargets<T extends { path: string }>(cities: readonly T[]): T[] {
  const seen = new Set<string>();
  return cities.filter((city) => {
    const key = city.path.replace(/\/$/, "");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
