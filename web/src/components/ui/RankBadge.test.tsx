// @vitest-environment jsdom
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { RankBadge, rankMedal } from "./RankBadge";

afterEach(cleanup);

describe("rankMedal", () => {
  it("maps the top three ranks to gold / silver / bronze", () => {
    expect(rankMedal(1)).toBe("#F4C84B");
    expect(rankMedal(2)).toBe("#C8D2E0");
    expect(rankMedal(3)).toBe("#D98E54");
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
    // jsdom parses the #F4C84B hex (gold) into rgb in the serialized style.
    expect(getByText("1").getAttribute("style") ?? "").toContain("rgb(244, 200, 75)");
  });
  it("uses the neutral chip (no inline medal colour) from #4 on", () => {
    const { getByText } = render(<RankBadge rank={4} />);
    const style = getByText("4").getAttribute("style") ?? "";
    expect(style).not.toContain("rgb(244, 200, 75)");
    expect(getByText("4").className).toContain("text-ink-dim");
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
