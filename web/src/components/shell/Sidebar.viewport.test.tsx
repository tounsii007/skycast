// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useDestinationBriefs } from "@/lib/hooks";
import { Sidebar } from "./Sidebar";

vi.mock("next/navigation", () => ({ usePathname: () => "/test", useRouter: () => ({ prefetch: vi.fn() }) }));
vi.mock("@/lib/forecast-context", () => ({ useForecastData: () => ({ forecast: null }) }));
vi.mock("@/lib/i18n", () => ({ useLocale: () => ({ t: (key: string) => key, code: "de", tag: "de-DE" }) }));
vi.mock("@/lib/hooks", () => ({ useDestinationBriefs: vi.fn(() => ({ data: [], loading: false })) }));
vi.mock("@/lib/location-context", () => ({
  useLocation: () => ({
    place: { id: 1, name: "Berlin", latitude: 52.52, longitude: 13.405, country: "Germany", countryCode: "DE" },
    recents: [],
    favorites: [{ id: 2, name: "Paris", latitude: 48.8566, longitude: 2.3522, country: "France", countryCode: "FR" }],
    setPlace: vi.fn(),
    toggleFavorite: vi.fn(),
    isFavorite: () => true,
    units: "metric",
  }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("keeps the weather batch empty while the desktop sidebar is hidden", () => {
  const media = new EventTarget();
  const viewport = Object.assign(media, { matches: false });
  vi.stubGlobal("matchMedia", () => viewport);
  render(<Sidebar />);
  expect(useDestinationBriefs).toHaveBeenLastCalledWith([]);
  act(() => {
    viewport.matches = true;
    viewport.dispatchEvent(new Event("change"));
  });
  expect(useDestinationBriefs).toHaveBeenLastCalledWith([expect.objectContaining({ name: "Paris", lat: 48.8566 })]);
});
