// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { BarSeries } from "./BarSeries";

afterEach(cleanup);

it("keeps missing values in the timeline without drawing them as measured zeros", () => {
  render(<BarSeries values={[null, 0, 3]} times={["Mon", "Tue", "Wed"]} color="red"
    ariaLabel="Rain" missingLabel="No data" formatValue={value => `${value} mm`} />);

  const plot = screen.getByRole("slider", { name: "Rain" });
  expect(plot).toHaveAttribute("aria-valuetext", "Mon · No data");
  expect(plot.children[0].children).toHaveLength(0);
  expect(plot.children[1].children).toHaveLength(1);
  fireEvent.keyDown(plot, { key: "ArrowUp" });
  expect(plot).toHaveAttribute("aria-valuetext", "Tue · 0 mm");
});
