import { describe, it, expect } from "vitest";
import { iconFor, sevFromColor, sevFromWord, finalize, SEV_RANK, type Warn, type Severity } from "./types";

const w = (severity: Severity, id: string): Warn => ({
  id, severity, icon: "⚠️", title: id, detail: "", source: "test", kind: "other" as never, area: "",
});

describe("iconFor — emoji from event text (precedence-ordered)", () => {
  it("classifies the common hazards", () => {
    expect(iconFor("Severe Thunderstorm")).toBe("⛈️");
    expect(iconFor("Gale warning")).toBe("🌬️");
    expect(iconFor("Heavy snow and ice")).toBe("❄️");
    expect(iconFor("Dense fog")).toBe("🌫️");
    expect(iconFor("Extreme heat")).toBe("🥵");
    expect(iconFor("Severe cold")).toBe("🥶");
    expect(iconFor("Coastal flooding")).toBe("🌊"); // flood matches before generic rain
    expect(iconFor("Wildfire")).toBe("🔥");
    expect(iconFor("Avalanche risk")).toBe("🏔️");
    expect(iconFor("Heavy rain")).toBe("🌧️");
  });
  it("storm outranks wind when both words appear", () => {
    expect(iconFor("Windstorm with lightning")).toBe("⛈️");
  });
  it("falls back to the generic warning glyph", () => {
    expect(iconFor("Unspecified hazard")).toBe("⚠️");
    expect(iconFor("")).toBe("⚠️");
  });
});

describe("sevFromColor — MeteoAlarm colour tier", () => {
  it("maps red/orange/yellow", () => {
    expect(sevFromColor("Red warning: wind")).toBe("warning");
    expect(sevFromColor("Orange — rain")).toBe("watch");
    expect(sevFromColor("yellow snow")).toBe("advisory");
  });
  it("returns null when no colour word is present", () => {
    expect(sevFromColor("Wind warning")).toBeNull();
  });
  it("respects word boundaries (does not match 'reddish')", () => {
    expect(sevFromColor("reddish haze")).toBeNull();
  });
});

describe("sevFromWord — CAP severity word", () => {
  it("maps Extreme/Severe → warning, Moderate → watch, else advisory", () => {
    expect(sevFromWord("Extreme")).toBe("warning");
    expect(sevFromWord("severe")).toBe("warning");
    expect(sevFromWord("Moderate")).toBe("watch");
    expect(sevFromWord("Minor")).toBe("advisory");
    expect(sevFromWord("")).toBe("advisory");
  });
});

describe("finalize — sort by severity desc + cap", () => {
  it("orders warning > watch > advisory", () => {
    const out = finalize([w("advisory", "a"), w("warning", "b"), w("watch", "c")]);
    expect(out.map((x) => x.severity)).toEqual(["warning", "watch", "advisory"]);
    expect(SEV_RANK.warning).toBeGreaterThan(SEV_RANK.watch);
    expect(SEV_RANK.watch).toBeGreaterThan(SEV_RANK.advisory);
  });
  it("caps at 6 by default and at a custom cap", () => {
    const many = Array.from({ length: 12 }, (_, i) => w("advisory", `a${i}`));
    expect(finalize(many)).toHaveLength(6);
    expect(finalize(many, 3)).toHaveLength(3);
  });
  it("returns [] for an empty list", () => {
    expect(finalize([])).toEqual([]);
  });
  it("does NOT mutate the caller's array (no in-place reorder side effect)", () => {
    const input = [w("advisory", "a"), w("warning", "b")];
    const snapshot = input.map((x) => x.id);
    finalize(input);
    expect(input.map((x) => x.id)).toEqual(snapshot); // original order preserved
  });
});
