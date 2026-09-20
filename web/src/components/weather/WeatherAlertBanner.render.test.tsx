// @vitest-environment jsdom
/**
 * Der Kasten selbst — dass die Regel aus `tierOf` auch ANKOMMT.
 *
 * `WeatherAlertBanner.test.tsx` prueft die Regel als Funktion. Dieser Test prueft, dass die
 * gerenderte Karte sie traegt: das richtige Wort am richtigen Eintrag, das Quellen-Abzeichen
 * nur bei amtlichen Meldungen, und kein Kasten, wenn es nichts zu melden gibt.
 */
import { describe, expect, it } from "vitest";
import { render, screen, within, cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";
import { WeatherAlertBanner, type AlertBannerItem } from "./WeatherAlertBanner";

afterEach(cleanup);

const LABELS = { info: "Hinweis", elevated: "Warnung", severe: "Amtliche Warnung" } as const;

function renderBanner(items: AlertBannerItem[]) {
  return render(<WeatherAlertBanner label="Unwetter" items={items} tierLabels={LABELS} />);
}

const abgeleitet: AlertBannerItem = {
  key: "storm",
  title: "Gewitter",
  detail: "Kräftige Gewitter möglich.",
  severity: "warning",
  derived: true,
};

const amtlich: AlertBannerItem = {
  key: "official",
  title: "Sturmwarnung · Rot",
  detail: "Landkreis Marburg-Biedenkopf",
  severity: "warning",
  derived: false,
  source: "Meteoalarm",
};

describe("WeatherAlertBanner", () => {
  it("rendert gar nichts, wenn es nichts zu melden gibt", () => {
    const { container } = renderBanner([]);
    expect(container.firstChild).toBeNull();
  });

  it("gibt einer ABGELEITETEN Gewitterwarnung das Wort der mittleren Stufe, nicht der hoechsten", () => {
    renderBanner([abgeleitet]);
    expect(screen.getByText("Warnung")).toBeInTheDocument();
    expect(screen.queryByText("Amtliche Warnung")).toBeNull();
  });

  it("gibt einer AMTLICHEN Warnung die hoechste Stufe und ihr Quellen-Abzeichen", () => {
    renderBanner([amtlich]);
    expect(screen.getByText("Amtliche Warnung")).toBeInTheDocument();
    expect(screen.getByText("Meteoalarm")).toBeInTheDocument();
  });

  it("zeigt das Quellen-Abzeichen NICHT bei einer selbst gerechneten Meldung", () => {
    // Eine abgeleitete Meldung kann eine Quelle mitbringen (das Backend rechnet sie auch) —
    // das Abzeichen sagt aber "eine Behoerde hat gewarnt", und das darf sie nicht behaupten.
    renderBanner([{ ...abgeleitet, source: "weathervio-backend" }]);
    expect(screen.queryByText("weathervio-backend")).toBeNull();
  });

  it("jede Meldung traegt ihr eigenes Wort, auch wenn beide Stufen im selben Kasten stehen", () => {
    renderBanner([amtlich, abgeleitet]);
    expect(screen.getByText("Amtliche Warnung")).toBeInTheDocument();
    expect(screen.getByText("Warnung")).toBeInTheDocument();
  });

  it("der Kasten ist als Region anspringbar und traegt seinen Namen", () => {
    renderBanner([abgeleitet]);
    const region = screen.getByRole("region", { name: "Unwetter" });
    expect(within(region).getByText("Gewitter")).toBeInTheDocument();
  });
});
