import { describe, it, expect } from "vitest";
import { plural, type PluralForms } from "@/lib/plural";

const EN: PluralForms = { one: "{n} day", other: "{n} days" };

describe("plural — English (one / other)", () => {
  it("picks 'one' for n=1", () => {
    expect(plural("en", 1, EN)).toBe("1 day");
  });
  it("picks 'other' for n=0 and n>1", () => {
    expect(plural("en", 0, EN)).toBe("0 days");
    expect(plural("en", 5, EN)).toBe("5 days");
  });
});

describe("plural — Russian (one / few / many)", () => {
  const RU: PluralForms = { one: "{n} день", few: "{n} дня", many: "{n} дней" };
  it("uses 'one' for 1", () => {
    expect(plural("ru", 1, RU)).toBe("1 день");
  });
  it("uses 'few' for 2-4", () => {
    expect(plural("ru", 2, RU)).toBe("2 дня");
  });
  it("uses 'many' for 5+ and the teens", () => {
    expect(plural("ru", 5, RU)).toBe("5 дней");
    expect(plural("ru", 11, RU)).toBe("11 дней");
  });
});

describe("plural — Polish (one / few / many)", () => {
  const PL: PluralForms = { one: "{n} dzień", few: "{n} dni", many: "{n} dni" };
  it("uses 'few' for 2-4", () => {
    expect(plural("pl", 2, PL)).toBe("2 dni");
  });
  it("uses 'many' for 5", () => {
    expect(plural("pl", 5, PL)).toBe("5 dni");
  });
});

describe("plural — Arabic (zero / one / two / few / many / other)", () => {
  const AR: PluralForms = {
    zero: "{n} يوم-zero",
    one: "{n} يوم-one",
    two: "{n} يوم-two",
    few: "{n} يوم-few",
    many: "{n} يوم-many",
    other: "{n} يوم-other",
  };
  it("selects the full set of categories", () => {
    expect(plural("ar", 0, AR)).toBe("0 يوم-zero");
    expect(plural("ar", 1, AR)).toBe("1 يوم-one");
    expect(plural("ar", 2, AR)).toBe("2 يوم-two");
    expect(plural("ar", 3, AR)).toBe("3 يوم-few");
    expect(plural("ar", 11, AR)).toBe("11 يوم-many");
    expect(plural("ar", 100, AR)).toBe("100 يوم-other");
  });
});

describe("plural — fallbacks", () => {
  it("falls back to 'other' when the selected category is absent", () => {
    // Russian n=2 selects 'few', which isn't supplied → 'other'.
    expect(plural("ru", 2, { other: "{n} штук" })).toBe("2 штук");
  });
  it("falls back to 'one' when neither the category nor 'other' exist", () => {
    expect(plural("en", 5, { one: "{n} item" })).toBe("5 item");
  });
  it("falls back to any present form, else the bare count", () => {
    expect(plural("en", 3, { few: "{n}x" })).toBe("3x");
    expect(plural("en", 3, {})).toBe("3");
  });
  it("substitutes Latin digits for the count regardless of locale", () => {
    // The count is always rendered with String(n) — native digits are the
    // caller's responsibility, so even ar gets Latin digits here.
    expect(plural("ar", 3, { few: "عدد {n}" })).toBe("عدد 3");
  });
  it("replaces every {n} occurrence in the template", () => {
    expect(plural("en", 2, { other: "{n} of {n}" })).toBe("2 of 2");
  });
  it("treats an unknown locale tag as English", () => {
    expect(plural("zz-nonsense", 1, EN)).toBe("1 day");
    expect(plural("zz-nonsense", 4, EN)).toBe("4 days");
  });
});
