import { describe, it, expect } from "vitest";
import { capWikimediaWidth } from "./img";

describe("capWikimediaWidth — Wikimedia hero thumbnail cap", () => {
  it("turns a full-res commons file into a width-capped thumbnail", () => {
    expect(capWikimediaWidth("https://upload.wikimedia.org/wikipedia/commons/a/ab/Berlin_Skyline.jpg", 1280))
      .toBe("https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Berlin_Skyline.jpg/1280px-Berlin_Skyline.jpg");
  });
  it("renormalizes the width of an existing thumbnail", () => {
    expect(capWikimediaWidth("https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Berlin.jpg/800px-Berlin.jpg", 1280))
      .toBe("https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Berlin.jpg/1280px-Berlin.jpg");
  });
  it("leaves non-Wikimedia URLs untouched", () => {
    const u = "https://images.unsplash.com/photo-123?auto=format&w=1200";
    expect(capWikimediaWidth(u)).toBe(u);
  });
  it("leaves SVG / non-raster commons files untouched (photo guard excludes them anyway)", () => {
    const svg = "https://upload.wikimedia.org/wikipedia/commons/a/ab/Flag.svg";
    expect(capWikimediaWidth(svg)).toBe(svg);
  });
  it("is safe on empty / malformed input", () => {
    expect(capWikimediaWidth("")).toBe("");
    expect(capWikimediaWidth("not-a-url")).toBe("not-a-url");
  });
});
