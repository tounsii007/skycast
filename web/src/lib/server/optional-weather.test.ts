import { afterEach, describe, expect, it, vi } from "vitest";
import { optionalWeather, optionalWeatherBudget } from "./optional-weather";

afterEach(() => vi.useRealTimers());
describe('optional weather deadline', () => {
  it('does not hold the primary page for a hanging secondary provider', async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const result=optionalWeather(s=>{signal=s;return new Promise<string>(()=>{});},'unavailable');
    await vi.advanceTimersByTimeAsync(1500);
    expect(await result).toBe('unavailable');
    expect(vi.getTimerCount()).toBe(0);
    expect(signal?.aborted).toBe(true);
  });
  it('retains a fast secondary result and tolerates provider errors', async () => {
    expect(await optionalWeather(async()=>[42],[])).toEqual([42]);
    expect(await optionalWeather(async()=>{throw Error('upstream');},null)).toBeNull();
  });
  it('lets a fast result survive a shared deadline when another request hangs', async () => {
    vi.useFakeTimers();
    const budget = optionalWeatherBudget();
    const quick = budget.run(async () => ['Paris']);
    const slow = budget.run(() => new Promise<never>(() => {})).catch(() => []);
    await vi.advanceTimersByTimeAsync(1500);
    expect(await Promise.all([quick, slow])).toEqual([['Paris'], []]);
    await expect(budget.run(async () => 'late')).rejects.toMatchObject({ name: 'TimeoutError' });
    budget.dispose();
  });
});
