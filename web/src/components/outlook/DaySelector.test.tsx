// @vitest-environment jsdom
import { render, cleanup, fireEvent } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { LocaleProvider } from "@/lib/i18n";
import { DaySelector } from "./DaySelector";

afterEach(cleanup);

const wrap = (ui: React.ReactNode) => render(<LocaleProvider>{ui}</LocaleProvider>);

// Segmented Today/Tomorrow/+2 control driving the outlook map's selected day.
// Honest toggle buttons (role=group + aria-pressed) — verify the a11y contract,
// the click → onChange wiring, and that disabled blocks interaction.
describe("DaySelector", () => {
  it("renders three toggle buttons in a group with the active one pressed", () => {
    const { getByRole, getAllByRole } = wrap(<DaySelector value={1} onChange={() => {}} />);
    expect(getByRole("group")).toBeTruthy();
    const btns = getAllByRole("button");
    expect(btns).toHaveLength(3);
    expect(btns[1].getAttribute("aria-pressed")).toBe("true");
    expect(btns[0].getAttribute("aria-pressed")).toBe("false");
    expect(btns[2].getAttribute("aria-pressed")).toBe("false");
  });

  it("calls onChange with the clicked day index", () => {
    const onChange = vi.fn();
    const { getAllByRole } = wrap(<DaySelector value={0} onChange={onChange} />);
    fireEvent.click(getAllByRole("button")[2]);
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("does not fire onChange while disabled", () => {
    const onChange = vi.fn();
    const { getAllByRole } = wrap(<DaySelector value={0} onChange={onChange} disabled />);
    const btns = getAllByRole("button");
    expect(btns[0].hasAttribute("disabled")).toBe(true);
    fireEvent.click(btns[1]);
    expect(onChange).not.toHaveBeenCalled();
  });
});
