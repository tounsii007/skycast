// @vitest-environment jsdom
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { RankBadge, rankMedal } from "./RankBadge";

afterEach(cleanup);

describe("rankMedal", () => {
  it("maps the top three ranks to gold / silver / bronze", () => {
    expect(rankMedal(1)).toBe("var(--color-medal-gold)");
    expect(rankMedal(2)).toBe("var(--color-medal-silver)");
    expect(rankMedal(3)).toBe("var(--color-medal-bronze)");
  });
  it("returns null past the podium and for non-positive / non-integer ranks", () => {
    expect(rankMedal(4)).toBeNull();
    expect(rankMedal(12)).toBeNull();
    expect(rankMedal(0)).toBeNull();
    expect(rankMedal(-1)).toBeNull();
    expect(rankMedal(1.5)).toBeNull();
  });
});

describe("RankBadge", () => {
  it("renders the rank number", () => {
    const { getByText } = render(<RankBadge rank={2} />);
    expect(getByText("2")).toBeTruthy();
  });
  it("tints the top three with their medal colour", () => {
    const { getByText } = render(<RankBadge rank={1} />);
    // The medal is a CSS variable now (theme-aware), so jsdom keeps it verbatim.
    expect(getByText("1").getAttribute("style") ?? "").toContain("var(--color-medal-gold)");
  });
  it("uses the neutral chip (no inline medal colour) from #4 on", () => {
    const { getByText } = render(<RankBadge rank={4} />);
    const style = getByText("4").getAttribute("style") ?? "";
    expect(style).not.toContain("var(--color-medal-gold)");
    // ink-soft, not ink-dim: dim over the bg-veil fill lands at 4.25:1, under AA.
    expect(getByText("4").className).toContain("text-ink-soft");
  });
  it("honours the sm size", () => {
    const { getByText } = render(<RankBadge rank={5} size="sm" />);
    expect(getByText("5").className).toContain("size-5");
  });

  it("is decorative (aria-hidden, no role) without a label — for ranks inside an <ol>", () => {
    const { getByText } = render(<RankBadge rank={2} />);
    const el = getByText("2");
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.getAttribute("role")).toBeNull();
    expect(el.getAttribute("aria-label")).toBeNull();
  });

  it("exposes role=img + the label to AT when a label is given — for non-list grids", () => {
    const { getByText } = render(<RankBadge rank={1} label="Rang 1" />);
    const el = getByText("1");
    expect(el.getAttribute("role")).toBe("img");
    expect(el.getAttribute("aria-label")).toBe("Rang 1");
    expect(el.getAttribute("aria-hidden")).toBeNull();
  });
});
