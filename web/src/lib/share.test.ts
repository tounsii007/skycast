import { describe, it, expect } from "vitest";
import { compareShareText } from "./share";

describe("compareShareText", () => {
  it("builds a name-pair title + brand-suffixed text", () => {
    expect(compareShareText("London", "Paris")).toEqual({
      title: "London vs Paris",
      text: "London vs Paris — Weathervio",
    });
  });

  it("preserves unicode city names", () => {
    const s = compareShareText("München", "Zürich");
    expect(s.title).toBe("München vs Zürich");
    expect(s.text).toBe("München vs Zürich — Weathervio");
  });
});
