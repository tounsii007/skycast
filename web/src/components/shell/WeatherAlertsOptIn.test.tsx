// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { subscribeToPush, unsubscribeFromPush } from "@/lib/push-client";
import { WeatherAlertsOptIn } from "./WeatherAlertsOptIn";

vi.mock("@/lib/location-context", () => ({
  useLocation: () => ({
    place: { latitude: 48.14, longitude: 11.57, name: "München", countryCode: "DE" },
    resolved: true,
    units: "metric",
  }),
}));
vi.mock("@/lib/i18n", () => ({
  useLocale: () => ({ code: "de", t: (key: string) => key }),
}));
vi.mock("@/lib/push-client", () => ({
  pushSupported: () => true,
  notificationPermission: () => "granted",
  readPushLocation: vi.fn(async () => ({ lat: 52.52, lon: 13.405, name: "Berlin", countryCode: "DE" })),
  subscribeToPush: vi.fn(async () => ({
    status: "subscribed",
    location: { lat: 48.14, lon: 11.57, name: "München", countryCode: "DE" },
  })),
  unsubscribeFromPush: vi.fn(async () => true),
}));

afterEach(cleanup);

it("keeps the recorded warning location until the user moves or disables the subscription", async () => {
  render(<WeatherAlertsOptIn />);
  const moveButton = await screen.findByRole("button", { name: /Warnort wechseln zu.*München/ });
  expect(screen.getByText("Berlin")).toBeVisible();
  fireEvent.click(moveButton);
  await screen.findByText("München");
  expect(screen.queryByText("Berlin")).toBeNull();
  expect(subscribeToPush).toHaveBeenCalledWith(expect.objectContaining({ lat: 48.14, lon: 11.57, name: "München" }));
  fireEvent.click(screen.getByRole("button", { name: "Deaktivieren" }));
  await screen.findByRole("button", { name: "push.cta" });
  expect(unsubscribeFromPush).toHaveBeenCalledOnce();
});
