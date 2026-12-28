// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { WeatherWidgetBuilder } from "./WeatherWidgetBuilder";
import { widgetCopy } from "@/lib/seo/widget-locales";

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, "clipboard");
});

it("only confirms the exact widget configuration that went to the clipboard", async () => {
  let finishCopy!: () => void;
  const writeText = vi.fn()
    .mockImplementationOnce(() => new Promise<void>(resolve => { finishCopy = resolve; }))
    .mockResolvedValueOnce(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  const labels = widgetCopy("en");
  render(<WeatherWidgetBuilder cities={[{ place: "germany/berlin", label: "Berlin" }]} langs={["en"]} uiLang="en" labels={labels} />);

  fireEvent.click(screen.getByRole("button", { name: labels.copy }));
  fireEvent.change(screen.getByRole("combobox", { name: labels.theme }), { target: { value: "dark" } });
  await act(async () => finishCopy());

  expect(writeText).toHaveBeenNthCalledWith(1, expect.stringContaining("theme=light"));
  expect(screen.queryByRole("button", { name: labels.copied })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: labels.copy }));
  expect(await screen.findByRole("button", { name: labels.copied })).toBeTruthy();
  expect(writeText).toHaveBeenNthCalledWith(2, expect.stringContaining("theme=dark"));
});
