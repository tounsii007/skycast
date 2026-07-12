import { describe, it, expect } from "vitest";
import { icuFormat, selectPlural } from "./i18n-plural";

describe("icuFormat — plain substitution (backward compatible)", () => {
  it("substitutes simple {vars}", () => {
    expect(icuFormat("Hi {name}, {city}", { name: "Ada", city: "Munich" }, "en")).toBe("Hi Ada, Munich");
  });
  it("leaves non-ICU templates untouched", () => {
    expect(icuFormat("no placeholders here", {}, "en")).toBe("no placeholders here");
  });
  it("renders a missing param as empty string (like interp)", () => {
    expect(icuFormat("[{x}]", {}, "en")).toBe("[]");
  });
  it("substitutes numbers as-is in plain slots", () => {
    expect(icuFormat("{n}", { n: 5 }, "en")).toBe("5");
  });
});

describe("icuFormat — plural selection", () => {
  it("English one/other", () => {
    const t = "in {days, plural, one {# day} other {# days}}";
    expect(icuFormat(t, { days: 1 }, "en")).toBe("in 1 day");
    expect(icuFormat(t, { days: 2 }, "en")).toBe("in 2 days");
    expect(icuFormat(t, { days: 69 }, "en")).toBe("in 69 days");
  });
  it("German dative one/other", () => {
    const t = "in {days, plural, one {# Tag} other {# Tagen}}";
    expect(icuFormat(t, { days: 1 }, "de")).toBe("in 1 Tag");
    expect(icuFormat(t, { days: 69 }, "de")).toBe("in 69 Tagen");
  });
  it("Russian one/few/many", () => {
    const t = "через {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}";
    expect(icuFormat(t, { days: 1 }, "ru")).toBe("через 1 день");
    expect(icuFormat(t, { days: 2 }, "ru")).toBe("через 2 дня");
    expect(icuFormat(t, { days: 5 }, "ru")).toBe("через 5 дней");
    expect(icuFormat(t, { days: 22 }, "ru")).toBe("через 22 дня");
  });
  it("Arabic few(3–10)/many(11–99)", () => {
    const t = "{days, plural, one {# يوم} two {# يومين} few {# أيام} many {# يومًا} other {# يوم}}";
    expect(icuFormat(t, { days: 3 }, "ar")).toContain("أيام");
    expect(icuFormat(t, { days: 11 }, "ar")).toContain("يومًا");
  });
  it("Romanian few vs other adds the required 'de' for >=20", () => {
    const t = "în {days, plural, one {# zi} few {# zile} other {# de zile}}";
    expect(icuFormat(t, { days: 1 }, "ro")).toBe("în 1 zi");
    expect(icuFormat(t, { days: 16 }, "ro")).toBe("în 16 zile");
    expect(icuFormat(t, { days: 20 }, "ro")).toBe("în 20 de zile");
  });
  it("supports an exact =n branch overriding the category", () => {
    const t = "{days, plural, =0 {today} one {# day} other {# days}}";
    expect(icuFormat(t, { days: 0 }, "en")).toBe("today");
    expect(icuFormat(t, { days: 1 }, "en")).toBe("1 day");
  });
  it("falls back to the other branch when the category is absent", () => {
    // Only 'other' provided — any n uses it.
    expect(icuFormat("{n, plural, other {# items}}", { n: 3 }, "ru")).toBe("3 items");
  });
});

describe("selectPlural", () => {
  it("matches known CLDR categories", () => {
    expect(selectPlural("en", 1)).toBe("one");
    expect(selectPlural("en", 2)).toBe("other");
    expect(selectPlural("ru", 5)).toBe("many");
    expect(selectPlural("ru", 2)).toBe("few");
  });
});
