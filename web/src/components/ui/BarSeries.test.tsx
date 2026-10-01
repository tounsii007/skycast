// @vitest-environment jsdom
//
// Die Balkenreihe hat am 30.09.2026 vier Faehigkeiten bekommen — Grundlinie, Nachtstreifen,
// Achsenspalte und Ruhezustand. Drei davon entscheiden ueber den LEERFALL oder den Randfall,
// und genau die zeigt eine Sichtpruefung am Normalort nie: das Loch fiel erst an einem Ort mit
// 0 % Regenrisiko auf, der Nachtstreifen erst nachts, die Achsenspalte erst mit einer
// beschrifteten Hilfslinie.
//
// Die Grundlinie gilt UNBEDINGT und damit fuer alle acht Aufrufer der Komponente, nicht nur
// fuer das Profi-Board — das ist der Grund, warum sie hier festgehalten wird.
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { BarSeries } from "./BarSeries";

afterEach(cleanup);

/** Die Nachtstreifen — die einzigen Elemente, die das Nacht-Token als Hintergrund fuehren. */
const night = (c: HTMLElement) =>
  [...c.querySelectorAll("span")].filter((s) => s.style.background.includes("night-band"));

/** Der Kasten, der die Balken haelt (das Element mit `touch-action`). */
const plot = (c: HTMLElement) =>
  [...c.querySelectorAll("div")].find((d) => d.style.touchAction === "pan-y") as HTMLElement;

const bars = (c: HTMLElement) => plot(c).querySelectorAll(":scope > div");

describe("BarSeries", () => {
  it("rendert nichts fuer eine leere Reihe", () => {
    const { container } = render(<BarSeries values={[]} color="#09f" />);
    expect(container.querySelector("div")).toBeNull();
  });

  it("zeichnet einen Balken je Wert", () => {
    const { container } = render(<BarSeries values={[10, 20, 30]} color="#09f" />);
    expect(bars(container)).toHaveLength(3);
  });

  describe("Ruhezustand bei lauter Nullen", () => {
    // Eine Reihe, in der JEDER Wert null ist, ist kein Diagramm, sondern ein Zustand. Gezeichnet
    // wurde sie als 24 Balken auf dem Mindestanteil von 2 % — ein leeres Feld mit einem Streifen
    // am Boden (gemessen an Lissabon, 0 % Regenrisiko).
    it("laesst die Balken ganz weg", () => {
      const { container } = render(<BarSeries values={[0, 0, 0, 0]} color="#09f" />);
      expect(bars(container)).toHaveLength(0);
    });

    it("zeichnet weiterhin Balken, sobald EIN Wert ungleich null ist", () => {
      const { container } = render(<BarSeries values={[0, 0, 1, 0]} color="#09f" />);
      expect(bars(container)).toHaveLength(4);
    });

    it("schreibt Wort und gleichbleibenden Wert an die Ruhelinie", () => {
      const { container } = render(
        <BarSeries values={[0, 0, 0]} color="#09f" restLabel="gleichbleibend" formatValue={(v) => `${v} %`} />,
      );
      expect(container.textContent).toContain("gleichbleibend");
      expect(container.textContent).toContain("0 %");
    });

    it("unterdrueckt Nachtstreifen und Hilfslinien", () => {
      // Ein dunkler Block in einer 22 px hohen Zustandszeile ordnet nichts ein, er verdeckt nur
      // die Ruhelinie; und eine 50-%-Marke ueber einer Reihe, die durchgehend null ist,
      // behauptet eine Skala, auf der nichts liegt.
      const { container } = render(
        <BarSeries
          values={[0, 0, 0, 0]}
          max={100}
          color="#09f"
          daylight={[true, false, false, true]}
          gridAt={[50]}
          gridLabel={(v) => `${v} %`}
        />,
      );
      expect(night(container)).toHaveLength(0);
      expect(container.textContent).not.toContain("50 %");
    });

    it("waechst nicht mit, auch wenn grow gesetzt ist", () => {
      // Viel Platz laesst den Ruhezustand nach Ausfall aussehen, gerade weil er leer ist.
      const { container } = render(<BarSeries values={[0, 0]} color="#09f" height={56} grow />);
      expect(plot(container).style.height).not.toBe("100%");
    });
  });

  describe("Nachtstreifen", () => {
    it("fasst zusammenhaengende Nachtstunden zu EINEM Streifen je Lauf", () => {
      const { container } = render(
        <BarSeries values={[1, 2, 3, 4, 5]} color="#09f" daylight={[true, false, false, true, false]} />,
      );
      expect(night(container)).toHaveLength(2);
    });

    it("zeichnet KEINEN Streifen, wenn der ganze Zeitraum Nacht ist", () => {
      const { container } = render(<BarSeries values={[1, 2, 3]} color="#09f" daylight={[false, false, false]} />);
      expect(night(container)).toHaveLength(0);
    });

    it("ignoriert eine Tageslichtreihe, die nicht zur Werteliste passt", () => {
      const { container } = render(<BarSeries values={[1, 2, 3]} color="#09f" daylight={[true, false]} />);
      expect(night(container)).toHaveLength(0);
    });
  });

  describe("Achsenspalte", () => {
    // Sie wird NUR reserviert, wenn es eine beschriftete Hilfslinie gibt — sonst behielte ein
    // schlichtes Balkenband (sieben der acht Aufrufer) ohne Grund 26 px weniger Breite.
    it("bleibt ohne beschriftete Hilfslinie aus", () => {
      const { container } = render(<BarSeries values={[1, 2]} color="#09f" />);
      expect(plot(container).style.paddingInlineStart).toBe("");
    });

    it("rueckt die Balken ein, sobald eine beschriftete Hilfslinie da ist", () => {
      const { container } = render(
        <BarSeries values={[1, 2]} max={100} color="#09f" gridAt={[50]} gridLabel={(v) => `${v} %`} />,
      );
      expect(plot(container).style.paddingInlineStart).toBe("26px");
      expect(container.textContent).toContain("50 %");
    });

    it("laesst eine Hilfslinie ausserhalb der Skala weg", () => {
      const { container } = render(
        <BarSeries values={[1, 2]} max={100} color="#09f" gridAt={[0, 100, 150]} gridLabel={(v) => `${v} %`} />,
      );
      // 0 liegt auf der Grundlinie, 100 auf der Decke, 150 ausserhalb — keine davon traegt etwas bei.
      expect(container.textContent).not.toContain("150 %");
      expect(container.textContent).not.toContain("100 %");
    });
  });
});
