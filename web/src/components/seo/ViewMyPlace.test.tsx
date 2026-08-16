// @vitest-environment jsdom
import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";

const { locate, state } = vi.hoisted(() => ({
  locate: vi.fn().mockResolvedValue(null),
  state: {
    place: {
      id: 1,
      name: "Marburg an der Lahn",
      latitude: 50.81,
      longitude: 8.77,
      country: "Germany",
      countryCode: "DE",
      timezone: "Europe/Berlin",
      seoPath: "/weather/germany/marburg-an-der-lahn" as string | undefined,
    },
    resolved: true,
    setPlace: vi.fn(),
  },
}));

vi.mock("@/lib/location-context", () => ({ useLocation: () => state }));
vi.mock("@/lib/i18n", () => ({ useLocale: () => ({ code: "de" }) }));
vi.mock("@/lib/use-geolocate", () => ({ useGeolocate: () => ({ locate, status: "idle" }) }));

import { ViewMyPlace } from "./ViewMyPlace";

afterEach(cleanup);

describe("ViewMyPlace", () => {
  it("links the visitor's own city into the vertical route, not /weather", () => {
    state.resolved = true;
    state.place.seoPath = "/weather/germany/marburg-an-der-lahn";
    render(<ViewMyPlace view="heatstress" segment="heat-stress" label="Hitzestress" lang="de" />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/de/heat-stress/germany/marburg-an-der-lahn");
    expect(link.textContent).toContain("Hitzestress");
    expect(link.textContent).toContain("Marburg an der Lahn");
  });

  it("drops the prefix on the English hub", () => {
    render(<ViewMyPlace view="fire" segment="fire-weather" label="Fire weather" lang="en" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/fire-weather/germany/marburg-an-der-lahn");
  });

  it("offers the locate button — not a broken link — while no place is known", () => {
    state.resolved = false;
    render(<ViewMyPlace view="soaring" segment="soaring-weather" label="Thermik-Wetter" lang="de" />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("button")).toHaveAccessibleName("Mein Standort");
    state.resolved = true;
  });

  it("falls back to the locate button when the store has no canonical path", () => {
    state.place.seoPath = undefined;
    render(<ViewMyPlace view="uv" segment="uv-index" label="UV-Index" lang="de" />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("button")).toBeTruthy();
    state.place.seoPath = "/weather/germany/marburg-an-der-lahn";
  });

  it('drops the country segment for the bare-slug routes (shape="city")', () => {
    state.resolved = true;
    state.place.seoPath = "/weather/germany/marburg-an-der-lahn";
    render(<ViewMyPlace view="climate-risk" segment="climate-risk" shape="city" label="Klimarisiko" lang="de" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/de/climate-risk/marburg-an-der-lahn");
  });

  it('takes the LAST segment, so a region-qualified twin path still yields the city slug', () => {
    state.place.seoPath = "/weather/germany/hesse/marburg";
    render(<ViewMyPlace view="travel" segment="best-time-to-visit" shape="city" label="Beste Reisezeit" lang="de" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/de/best-time-to-visit/marburg");
    state.place.seoPath = "/weather/germany/marburg-an-der-lahn";
  });
});
