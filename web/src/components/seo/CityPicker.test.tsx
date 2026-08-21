// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";

const { geocode } = vi.hoisted(() => ({ geocode: vi.fn() }));
vi.mock("@/lib/open-meteo", () => ({ geocode }));

import { LocaleProvider } from "@/lib/i18n";
import { CityPicker } from "./CityPicker";
import type { GeoPlace } from "@/lib/types";

const bremen: GeoPlace = {
  id: 2944388,
  name: "Bremen",
  latitude: 53.07,
  longitude: 8.8,
  country: "Germany",
  countryCode: "DE",
  admin1: "Bremen",
  timezone: "Europe/Berlin",
};
const bremenGA: GeoPlace = { ...bremen, id: 4180386, latitude: 32.13, longitude: -83.62, country: "United States", countryCode: "US", admin1: "Georgia" };

afterEach(() => {
  cleanup();
  geocode.mockReset();
});

function open(onSelect = vi.fn()) {
  render(
    <LocaleProvider>
      <CityPicker label="London" flagCode="GB" onSelect={onSelect} />
    </LocaleProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  return { input: screen.getByRole("combobox"), onSelect };
}

/** Type a query and wait for the debounced (220 ms) geocode to settle. */
async function type(input: HTMLElement, value: string) {
  fireEvent.change(input, { target: { value } });
  await waitFor(() => expect(geocode).toHaveBeenCalled(), { timeout: 2000 });
}

describe("CityPicker panel states", () => {
  it("shows the pre-search hint before anything is typed", () => {
    geocode.mockResolvedValue([]);
    open();
    expect(screen.getByText(/Search for a place/i)).toBeInTheDocument();
  });

  it("says NO PLACES FOUND for a query that came back empty — not the pre-search hint", async () => {
    // The bug: typing 12 characters and getting "Search for a place" back, which reads as
    // "we have not searched yet" when in fact we searched and found nothing.
    geocode.mockResolvedValue([]);
    const { input } = open();
    await type(input, "Qwxyzzyplugh");

    await waitFor(() => expect(screen.getByText(/No places found/i)).toBeInTheDocument());
    expect(screen.queryByText(/Search for a place/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Qwxyzzyplugh/)).toBeInTheDocument();
  });

  it("says the search FAILED — not 'no places found' — when the lookup rejects", async () => {
    geocode.mockRejectedValue(new Error("502"));
    const { input } = open();
    await type(input, "Bremen");

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/temporarily unavailable/i));
    expect(screen.queryByText(/No places found/i)).not.toBeInTheDocument();
  });

  it("treats an abort as superseded, not as a failure", async () => {
    const abort = Object.assign(new Error("Aborted"), { name: "AbortError" });
    geocode.mockRejectedValue(abort);
    const { input } = open();
    await type(input, "Bremen");

    // Still the neutral hint — an aborted run belongs to the keystroke that replaced it.
    await waitFor(() => expect(screen.getByText(/Search for a place/i)).toBeInTheDocument());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("CityPicker combobox semantics", () => {
  it("wires the input to a listbox of options", async () => {
    geocode.mockResolvedValue([bremen, bremenGA]);
    const { input } = open();
    await type(input, "Bremen");

    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));
    expect(input).toHaveAttribute("aria-autocomplete", "list");
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(input).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
    expect(input).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[0].id);
  });

  it("moves the active option with the arrow keys and selects it with Enter", async () => {
    geocode.mockResolvedValue([bremen, bremenGA]);
    const { input, onSelect } = open();
    await type(input, "Bremen");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));

    fireEvent.keyDown(input, { key: "ArrowDown" });
    await waitFor(() => expect(screen.getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true"));
    expect(input).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[1].id);

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith(bremenGA);
  });

  it("does not walk past either end of the list", async () => {
    geocode.mockResolvedValue([bremen, bremenGA]);
    const { input } = open();
    await type(input, "Bremen");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));

    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(screen.getAllByRole("option")[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    await waitFor(() => expect(screen.getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true"));
  });

  it("gives the input a real accessible name and search-input hygiene", () => {
    geocode.mockResolvedValue([]);
    const { input } = open();
    // A placeholder vanishes the moment the user types — it is not an accessible name.
    expect(input).toHaveAccessibleName(/Search any city, town or village/i);
    expect(input).toHaveAttribute("autocomplete", "off");
    expect(input).toHaveAttribute("maxlength", "120");
    expect(input).toHaveAttribute("enterkeyhint", "search");
  });
});
