import { describe, it, expect, beforeEach, vi } from "vitest";
import { pagePlaceStore, type PagePlace } from "./page-place";

const PLACE: PagePlace = { name: "Berlin", countryCode: "DE", weatherCode: 1, isDay: true };

beforeEach(() => pagePlaceStore.set(null)); // reset the singleton between tests

describe("pagePlaceStore — external store (useSyncExternalStore)", () => {
  it("starts null and reflects the last set value", () => {
    expect(pagePlaceStore.get()).toBeNull();
    pagePlaceStore.set(PLACE);
    expect(pagePlaceStore.get()).toBe(PLACE);
    pagePlaceStore.set(null);
    expect(pagePlaceStore.get()).toBeNull();
  });

  it("notifies every subscriber on set", () => {
    const a = vi.fn();
    const b = vi.fn();
    const ua = pagePlaceStore.subscribe(a);
    const ub = pagePlaceStore.subscribe(b);
    pagePlaceStore.set(PLACE);
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
    ua();
    ub();
  });

  it("stops notifying after unsubscribe", () => {
    const a = vi.fn();
    const ua = pagePlaceStore.subscribe(a);
    pagePlaceStore.set(PLACE);
    ua();
    pagePlaceStore.set(null);
    expect(a).toHaveBeenCalledTimes(1); // only the first set, not the post-unsubscribe one
  });

  it("unsubscribing twice is safe (idempotent)", () => {
    const a = vi.fn();
    const ua = pagePlaceStore.subscribe(a);
    ua();
    expect(() => ua()).not.toThrow();
    pagePlaceStore.set(PLACE);
    expect(a).not.toHaveBeenCalled();
  });

  it("fires on every set, including no-op-value sets (subscribers decide equality)", () => {
    const a = vi.fn();
    const ua = pagePlaceStore.subscribe(a);
    pagePlaceStore.set(PLACE);
    pagePlaceStore.set(PLACE);
    expect(a).toHaveBeenCalledTimes(2);
    ua();
  });

  it("a subscriber that unsubscribes itself during notify doesn't drop the others", () => {
    const order: string[] = [];
    let unsubA: () => void = () => {};
    const a = () => {
      order.push("a");
      unsubA(); // self-remove mid-notification (mutates the Set being iterated)
    };
    const c = () => order.push("c");
    unsubA = pagePlaceStore.subscribe(a);
    const unsubC = pagePlaceStore.subscribe(c);
    pagePlaceStore.set(PLACE);
    expect(order).toContain("a");
    expect(order).toContain("c"); // c still ran despite `a` removing itself mid-notify
    unsubC();
  });
});
