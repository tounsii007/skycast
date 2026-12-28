import "server-only";
import { boundedEnv, RequestBudget, withRequestBudget } from "./request-budget";

const BUDGET_MS = boundedEnv(process.env.SSR_OPTIONAL_WEATHER_BUDGET_MS, 1500, 250, 5000);

/** Use one deadline for independently recoverable parts of a supplementary request. */
export function optionalWeatherBudget(): RequestBudget {
  return new RequestBudget(BUDGET_MS);
}

/** Optional readings have one deadline, including retries and fallback fan-out. */
export async function optionalWeather<T>(load: (signal: AbortSignal) => Promise<T>, fallback: T): Promise<T> {
  try { return await withRequestBudget(BUDGET_MS, budget => load(budget.signal)); }
  catch { return fallback; }
}
