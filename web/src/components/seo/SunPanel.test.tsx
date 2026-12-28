// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import axe from "axe-core";
import { SunPanel } from "./SunPanel";

vi.mock("./SunArc", () => ({ SunArc: () => <div /> }));
afterEach(cleanup);
it("associates sunlight labels and values through valid description groups", async () => {
  const { container } = render(<SunPanel lang="de" sunriseIso="2026-11-29T07:45" sunsetIso="2026-11-29T16:00" uvMax={1} tz="Europe/Berlin" />);
  const results = await axe.run(container, { runOnly: { type: "rule", values: ["definition-list", "dlitem"] } });
  expect(results.violations).toEqual([]);
  expect(container.querySelectorAll("dl > div > dt")).toHaveLength(4);
});
