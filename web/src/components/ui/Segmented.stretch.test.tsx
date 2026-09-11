// @vitest-environment jsdom
//
// `stretch` macht die Reiterleiste auf dem Telefon zu einem Balken ueber die volle Breite:
// jeder Reiter so breit wie sein Wort plus ein gleicher Anteil am Rest (flex-auto — NICHT
// flex-1, das schnitt "Niederschlag" bei 320 px ab, waehrend "Wind" Luft hatte). Ohne die
// Option bleibt jede andere Leiste exakt, wie sie war.
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Segmented } from "./Segmented";

afterEach(cleanup);

const items = [
  { key: "temp" as const, label: "Temperatur" },
  { key: "precip" as const, label: "Niederschlag" },
  { key: "wind" as const, label: "Wind" },
];
const noop = () => {};

describe("Segmented stretch", () => {
  it("lets the tabs share the width by content on phones and truncates instead of wrapping", () => {
    const { getAllByRole } = render(<Segmented items={items} value="temp" onChange={noop} ariaLabel="x" stretch />);
    for (const tab of getAllByRole("tab")) {
      expect(tab.className).toContain("flex-auto");
      expect(tab.className).toContain("sm:flex-none");
      expect(tab.className).not.toMatch(/(^|\s)flex-1(\s|$)/);
      expect(tab.querySelector("span.truncate")).not.toBeNull();
    }
  });

  it("changes nothing for callers that do not ask for it", () => {
    const { getAllByRole } = render(<Segmented items={items} value="temp" onChange={noop} ariaLabel="x" />);
    for (const tab of getAllByRole("tab")) {
      expect(tab.className).not.toContain("flex-auto");
      expect(tab.querySelector("span.truncate")).toBeNull();
    }
  });
});
