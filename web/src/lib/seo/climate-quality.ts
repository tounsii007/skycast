/** True only when a climate payload contains enough month-level evidence to support an
 * indexable climate or travel-timing page. Merely receiving an object is not sufficient:
 * upstream error shells and mostly-null responses must stay out of the search index. */
export function hasClimateData(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const candidate = value as {
    monthlyTempNormal?: unknown;
    monthlyPrecipNormal?: unknown;
  };
  const substantiveSeries = (series: unknown): boolean =>
    Array.isArray(series) &&
    series.length === 12 &&
    series.filter((item) => typeof item === "number" && Number.isFinite(item)).length >= 6;
  return substantiveSeries(candidate.monthlyTempNormal) && substantiveSeries(candidate.monthlyPrecipNormal);
}
