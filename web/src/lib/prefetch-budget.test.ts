import { describe, expect, it } from "vitest";
import { PrefetchBudget } from "./prefetch-budget";

describe("navigation prefetch budget", () => {
  it("deduplicates destinations and limits a sweep across different menus", () => {
    const budget = new PrefetchBudget();
    expect(budget.take("/de", 0)).toBe(true);
    expect(budget.take("/de", 1_001)).toBe(false);
    expect(budget.take("/hourly-weather", 200)).toBe(false);
    for (let i = 1; i < 4; i++) expect(budget.take(`/page-${i}`, i * 1_000)).toBe(true);
    expect(budget.take("/fifth", 5_000)).toBe(false);
    expect(budget.take("/de", 60_000)).toBe(true);
  });
  it("allows a failed destination again within the request budget", () => {
    const budget = new PrefetchBudget();
    budget.take("/de", 0); budget.failed("/de");
    expect(budget.take("/de", 1_000)).toBe(true);
  });
  it("only prefetches internal paths", () => {
    const budget = new PrefetchBudget();
    for (const target of ["https://example.com", "//example.com", "/\\example.com", "/bad path", ""]) {
      expect(budget.take(target)).toBe(false);
    }
  });
});
