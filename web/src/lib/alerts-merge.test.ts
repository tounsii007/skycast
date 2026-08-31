// Ratsche gegen die doppelte Warnung.
//
// Der Anlassfall steht als erster Test — live gesehen am 31.08.2026 auf weathervio.com/de:
// dieselbe Gewitterlage stand ZWEIMAL in der Warnkarte. Einmal als „Gewitter · Rot" mit
// englischem Text und dem Abzeichen „WEATHERVIO-BACKEND", einmal als „Gewitterwarnung" auf
// Deutsch. Beide aus derselben Vorhersage, nur an zwei Stellen berechnet: im Java-Backend
// und im Browser. Zusammengeführt wurden sie nie — die Karte hängte die Listen aneinander.
//
// mergeAlerts lässt je Warnart genau einen Eintrag stehen. Die Rangfolge ist der Kern:
// amtlich schlägt selbst berechnet, und unter den selbst berechneten gewinnt die im
// Browser gerechnete Fassung, weil nur sie übersetzt und einheitenrichtig ist.

import { describe, expect, it } from "vitest";
import { mergeAlerts, type WeatherAlert } from "./alerts";

/** Die Backend-Fassung, wie sie über /api/warnings hereinkommt: englischer Text, weil
 *  localizeWarning ohne `area` auf das Original zurückfällt. */
const backendStorm: WeatherAlert = {
  id: "backend-Thunderstorm",
  severity: "warning",
  icon: "⛈️",
  title: "Gewitter · Rot",
  detail: "Thunderstorms expected within 12 hours. Lightning and gusty winds possible.",
  source: "",
  derived: true,
  kind: "thunderstorm",
};

/** Die im Browser gerechnete Fassung: vollständig übersetzt. */
const localStorm: WeatherAlert = {
  id: "storm",
  severity: "warning",
  icon: "⛈️",
  title: "Gewitterwarnung",
  detail: "Innerhalb von 12 Stunden werden Gewitter erwartet. Blitze und Böen möglich.",
};

/** Eine echte Behördenwarnung. */
const officialStorm: WeatherAlert = {
  id: "dwd-1",
  severity: "warning",
  icon: "⛈️",
  title: "Gewitter · Rot",
  detail: "Landkreis Marburg-Biedenkopf",
  source: "DWD",
  kind: "thunderstorm",
  area: "Landkreis Marburg-Biedenkopf",
};

describe("mergeAlerts — je Warnart genau eine Meldung", () => {
  it("der Anlassfall: Gewitter steht nur noch einmal, und zwar auf Deutsch", () => {
    const out = mergeAlerts([backendStorm], [localStorm]);
    expect(out).toHaveLength(1);
    expect(out[0].title).toBe("Gewitterwarnung");
    expect(out[0].detail).toContain("Blitze");
  });

  it("eine amtliche Warnung schlägt beide berechneten Fassungen", () => {
    const out = mergeAlerts([officialStorm, backendStorm], [localStorm]);
    expect(out).toHaveLength(1);
    expect(out[0].source).toBe("DWD");
  });

  it("verschiedene Warnarten bleiben nebeneinander stehen", () => {
    const flood: WeatherAlert = { id: "flood", severity: "watch", icon: "🌊", title: "Starkregen", detail: "40 mm" };
    const out = mergeAlerts([backendStorm], [localStorm, flood]);
    expect(out).toHaveLength(2);
    expect(out.map((a) => a.id).sort()).toEqual(["flood", "storm"]);
  });

  it("sortiert nach Warnstufe, die dringendste zuerst", () => {
    const advisory: WeatherAlert = { id: "uv", severity: "advisory", icon: "☀️", title: "UV", detail: "" };
    const watch: WeatherAlert = { id: "flood", severity: "watch", icon: "🌊", title: "Regen", detail: "" };
    const out = mergeAlerts([], [advisory, watch, localStorm]);
    expect(out.map((a) => a.severity)).toEqual(["warning", "watch", "advisory"]);
  });

  it("hält UV und Luftqualität auseinander, obwohl beide auf „other“ abbilden", () => {
    // Beide haben in der amtlichen Systematik keine Entsprechung. Über `kind` allein
    // wären sie EIN Topf und einer davon verschwände — deshalb bekommen sie ihren
    // eigenen Schlüssel aus der id.
    const uv: WeatherAlert = { id: "uv", severity: "advisory", icon: "☀️", title: "UV", detail: "" };
    const air: WeatherAlert = { id: "air", severity: "advisory", icon: "😷", title: "Luft", detail: "" };
    expect(mergeAlerts([], [uv, air])).toHaveLength(2);
  });

  it("nimmt bei gleichem Rang die höhere Warnstufe", () => {
    const mild: WeatherAlert = { ...localStorm, severity: "advisory" };
    const strong: WeatherAlert = { ...localStorm, id: "storm2", severity: "warning" };
    expect(mergeAlerts([], [mild, strong])[0].severity).toBe("warning");
  });

  it("lässt die Eingabelisten unangetastet", () => {
    const a = [backendStorm];
    const b = [localStorm];
    mergeAlerts(a, b);
    expect(a).toHaveLength(1);
    expect(b).toHaveLength(1);
    expect(a[0]).toBe(backendStorm);
  });

  it("kommt mit leeren Listen klar", () => {
    expect(mergeAlerts([], [])).toEqual([]);
    expect(mergeAlerts([officialStorm], [])).toHaveLength(1);
    expect(mergeAlerts([], [localStorm])).toHaveLength(1);
  });
});
