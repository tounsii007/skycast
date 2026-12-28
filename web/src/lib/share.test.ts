import { describe, it, expect, vi } from "vitest";
import { compareShareText, shareLink } from "./share";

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

describe("shareLink", () => {
  const link = { title: "Weather comparison", url: "https://example.test/de/weather-compare/pair" };

  it("uses native sharing when it succeeds", async () => {
    const share = vi.fn(async () => {});
    const writeText = vi.fn(async () => {});
    await expect(shareLink(link, { share, clipboard: { writeText } })).resolves.toBe("shared");
    expect(share).toHaveBeenCalledWith(link);
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies the exact link when native sharing fails, but respects cancellation", async () => {
    const share = vi.fn().mockRejectedValueOnce(new DOMException("Unavailable", "NotAllowedError"))
      .mockRejectedValueOnce(new DOMException("Cancelled", "AbortError"));
    const writeText = vi.fn(async () => {});
    await expect(shareLink(link, { share, clipboard: { writeText } })).resolves.toBe("copied");
    await expect(shareLink(link, { share, clipboard: { writeText } })).resolves.toBe("cancelled");
    expect(writeText).toHaveBeenCalledExactlyOnceWith(link.url);
  });

  it("signals manual copying when the clipboard is unavailable or refused", async () => {
    await expect(shareLink(link, {})).resolves.toBe("manual");
    await expect(shareLink(link, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("Denied")) } })).resolves.toBe("manual");
  });
});
