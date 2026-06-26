import { describe, it, expect } from "vitest";
import { classifyWarnKind, localizeWarning, type WarnKind } from "./warn-i18n";
import { LOCALES } from "./i18n";

describe("classifyWarnKind", () => {
  it("maps the common MeteoAlarm / NWS event phrasings to a kind", () => {
    expect(classifyWarnKind("Red High-temperature Warning")).toBe("heat");
    expect(classifyWarnKind("Kreis X — extreme heat")).toBe("heat");
    expect(classifyWarnKind("Yellow Low-temperature Warning")).toBe("cold");
    expect(classifyWarnKind("Orange wind warning")).toBe("wind");
    expect(classifyWarnKind("Thunderstorm Warning")).toBe("thunderstorm");
    expect(classifyWarnKind("snow-ice")).toBe("snowice");
    expect(classifyWarnKind("Coastal Event")).toBe("coast");
    expect(classifyWarnKind("Forest fire warning")).toBe("fire");
    expect(classifyWarnKind("Avalanches")).toBe("avalanche");
    expect(classifyWarnKind("Flash Flood Watch")).toBe("flood");
    expect(classifyWarnKind("Fog")).toBe("fog");
    expect(classifyWarnKind("Heavy rain")).toBe("rain");
  });

  it("prefers thunderstorm over wind when both could match", () => {
    expect(classifyWarnKind("Severe thunderstorm with damaging winds")).toBe("thunderstorm");
  });

  it("returns 'other' for unrecognized text", () => {
    expect(classifyWarnKind("Special marine statement")).toBe("other");
    expect(classifyWarnKind("")).toBe("other");
  });
});

describe("localizeWarning", () => {
  const base = { severity: "warning" as const, title: "Red High-temperature Warning", detail: "Area X — extreme heat", area: "Area X" };

  it("builds a '<kind> · <level>' title and uses the area as the detail", () => {
    expect(localizeWarning({ ...base, kind: "heat" }, "de")).toEqual({ title: "Hitze · Rot", detail: "Area X" });
    expect(localizeWarning({ ...base, kind: "heat" }, "fr")).toEqual({ title: "Chaleur · Rouge", detail: "Area X" });
    expect(localizeWarning({ ...base, kind: "heat" }, "ar")).toEqual({ title: "موجة حر · أحمر", detail: "Area X" });
  });

  it("maps the severity tier to the MeteoAlarm colour level", () => {
    expect(localizeWarning({ ...base, kind: "wind", severity: "warning" }, "de").title).toBe("Wind · Rot");
    expect(localizeWarning({ ...base, kind: "wind", severity: "watch" }, "de").title).toBe("Wind · Orange");
    expect(localizeWarning({ ...base, kind: "wind", severity: "advisory" }, "de").title).toBe("Wind · Gelb");
  });

  it("falls back to the upstream English title/detail when kind is missing or 'other'", () => {
    expect(localizeWarning(base, "de")).toEqual({ title: base.title, detail: base.detail });
    expect(localizeWarning({ ...base, kind: "other" }, "de")).toEqual({ title: base.title, detail: base.detail });
  });

  it("falls back to English wording for an unsupported language", () => {
    expect(localizeWarning({ ...base, kind: "heat" }, "xx")).toEqual({ title: "Heat · Red", detail: "Area X" });
  });
});

describe("warn-i18n locale coverage", () => {
  const KINDS: Exclude<WarnKind, "other">[] = [
    "thunderstorm", "wind", "snowice", "fog", "heat", "cold", "flood", "coast", "fire", "avalanche", "rain",
  ];
  it("has a non-empty localized title for every kind in all 30 app locales", () => {
    for (const { code } of LOCALES) {
      for (const kind of KINDS) {
        const { title } = localizeWarning({ kind, severity: "warning", title: "x", detail: "y", area: "Area" }, code);
        expect(title.length, `${code}/${kind}`).toBeGreaterThan(2);
        expect(title.includes("undefined"), `${code}/${kind}`).toBe(false);
      }
    }
  });
});
