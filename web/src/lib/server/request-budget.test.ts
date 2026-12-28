import { afterEach, describe, expect, it, vi } from "vitest";
import { boundedEnv, withRequestBudget } from "./request-budget";

afterEach(() => vi.useRealTimers());

describe("shared upstream deadline", () => {
  it("bounds even a provider that never settles and cancels its signal", async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const result = withRequestBudget(100, (budget) => budget.run((s) => {
      signal = s;
      return new Promise(() => {});
    }));
    const rejected = expect(result).rejects.toMatchObject({ name: "TimeoutError" });
    await vi.advanceTimersByTimeAsync(100);
    await rejected;
    expect(signal?.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("charges backoff against the same deadline and prevents subsequent calls", async () => {
    vi.useFakeTimers();
    const second = vi.fn();
    const result = withRequestBudget(100, async (budget) => {
      await budget.wait(70);
      await budget.wait(70);
      return budget.run(second);
    });
    const rejected = expect(result).rejects.toMatchObject({ name: "TimeoutError" });
    await vi.advanceTimersByTimeAsync(100);
    await rejected;
    expect(second).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("removes its deadline after success or failure", async () => {
    vi.useFakeTimers();
    await expect(withRequestBudget(100, async () => 42)).resolves.toBe(42);
    await expect(withRequestBudget(100, async () => { throw new Error("down"); })).rejects.toThrow("down");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("clamps invalid and excessive environment settings", () => {
    expect(boundedEnv("NaN", 4, 1, 6)).toBe(4);
    expect(boundedEnv("", 4, 1, 6)).toBe(4);
    expect(boundedEnv("Infinity", 4, 1, 6)).toBe(4);
    expect(boundedEnv("99999", 4, 1, 6)).toBe(6);
    expect(boundedEnv("-5", 4, 1, 6)).toBe(1);
  });
});
