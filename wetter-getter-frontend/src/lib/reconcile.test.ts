import { describe, it, expect } from "vitest";
import { reconcileCurrentCode } from "./weather";

// Guards the fix for the "Leichter Regen above a 'stays dry' nowcast" contradiction:
// a light-precip WMO code with 0 mm now + a dry nowcast is shown as the real sky state.
const dry = [{ precipitation: 0 }, { precipitation: 0 }, { precipitation: 0 }, { precipitation: 0 }];

describe("reconcileCurrentCode", () => {
  it("reclassifies a light-rain code with 0 mm + dry nowcast by cloud cover", () => {
    expect(reconcileCurrentCode(51, 0, 100, dry)).toBe(3); // overcast
    expect(reconcileCurrentCode(61, 0, 100, dry)).toBe(3);
    expect(reconcileCurrentCode(61, 0, 60, dry)).toBe(2);  // partly
    expect(reconcileCurrentCode(61, 0, 30, dry)).toBe(1);  // mainly clear
    expect(reconcileCurrentCode(61, 0, 10, dry)).toBe(0);  // clear
  });

  it("keeps the rain code when there is measurable precipitation", () => {
    expect(reconcileCurrentCode(61, 0.5, 100, dry)).toBe(61);
  });

  it("keeps the rain code when the nowcast shows rain within the hour", () => {
    const wet = [{ precipitation: 0 }, { precipitation: 0.3 }, { precipitation: 0 }, { precipitation: 0 }];
    expect(reconcileCurrentCode(61, 0, 100, wet)).toBe(61);
  });

  it("never touches moderate/heavy/freezing/thunderstorm codes", () => {
    expect(reconcileCurrentCode(63, 0, 100, dry)).toBe(63);
    expect(reconcileCurrentCode(65, 0, 100, dry)).toBe(65);
    expect(reconcileCurrentCode(66, 0, 100, dry)).toBe(66);
    expect(reconcileCurrentCode(95, 0, 100, dry)).toBe(95);
  });

  it("treats missing minutely data as dry (still reclassifies)", () => {
    expect(reconcileCurrentCode(51, 0, 100, undefined)).toBe(3);
  });

  it("passes non-precip codes through unchanged", () => {
    expect(reconcileCurrentCode(3, 0, 100, dry)).toBe(3);
    expect(reconcileCurrentCode(0, 0, 0, dry)).toBe(0);
    expect(reconcileCurrentCode(45, 0, 100, dry)).toBe(45); // fog untouched
  });
});
