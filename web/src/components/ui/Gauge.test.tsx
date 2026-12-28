// @vitest-environment jsdom
//
// Die Rundanzeige hat am 30.09.2026 eine SKALA bekommen (Striche plus beschriftete Enden).
// Ohne sie zeigte der Bogen, dass etwas „ziemlich voll" ist, aber nicht, gegen welchen Bereich —
// auf einem Profi-Board ist genau das die Auskunft: UV 8 von 12, VPD 1,3 von 2,5.
//
// Mitgeprueft wird hier ausserdem die Maschinenlesbarkeit (role="meter" samt Wertebereich), weil
// die Striche rein zierend sind und ein Screenreader die Skala sonst gar nicht bekaeme.
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { Gauge } from "./Gauge";

afterEach(cleanup);

const ticks = (c: HTMLElement) => c.querySelectorAll("line");

describe("Gauge", () => {
  it("bleibt ohne ticks ohne Skalenstriche", () => {
    const { container } = render(<Gauge value={5} max={10} color="#09f" />);
    expect(ticks(container)).toHaveLength(0);
  });

  it("zeichnet ABSCHNITTE, nicht Striche: ticks={4} ergibt fuenf Marken", () => {
    // Vier Viertel haben fuenf Grenzen — die beiden Enden eingeschlossen. Wer das als „vier
    // Striche" liest, bekommt eine Skala, deren letzte Marke nicht auf dem Hoechstwert liegt.
    const { container } = render(<Gauge value={5} max={10} color="#09f" ticks={4} />);
    expect(ticks(container)).toHaveLength(5);
  });

  it("setzt die beiden aeusseren Marken staerker als die inneren", () => {
    const { container } = render(<Gauge value={5} max={10} color="#09f" ticks={4} />);
    const w = [...ticks(container)].map((l) => l.getAttribute("stroke-width"));
    expect(w[0]).toBe("1.6");
    expect(w[w.length - 1]).toBe("1.6");
    expect(w[1]).toBe("1");
  });

  it("schreibt die Enden der Skala nur zusammen mit ticks", () => {
    const ohne = render(<Gauge value={5} max={12} color="#09f" range={["0", "12"]} />);
    expect(ohne.container.textContent).not.toContain("12");
    ohne.unmount();
    const mit = render(<Gauge value={5} max={12} color="#09f" ticks={6} range={["0", "12"]} />);
    expect(mit.container.textContent).toContain("0");
    expect(mit.container.textContent).toContain("12");
  });

  it("bleibt ein Messwert, kein Bild — mit Wert und Bereich fuer die Assistenz", () => {
    const { container } = render(
      <Gauge value={8} max={12} color="#09f" ticks={6} label="8" sublabel="Sehr hoch" name="UV" />,
    );
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("role")).toBe("meter");
    expect(svg.getAttribute("aria-valuenow")).toBe("8");
    expect(svg.getAttribute("aria-valuemax")).toBe("12");
    expect(svg.getAttribute("aria-label")).toBe("UV: 8 Sehr hoch");
  });

  it("haelt die Skalenenden UNTER der Bogenkappe, nicht daneben", () => {
    // Bei 0,13/0,86 lag die Marke im Kasten der runden Kappe und klebte am Bogenende; bei
    // gefuelltem Bogen sah die Null aus wie ein Teil davon.
    const { container } = render(<Gauge value={1} max={10} color="#09f" size={100} ticks={4} range={["0", "10"]} />);
    const marken = [...container.querySelectorAll("span")].filter((s) => s.className.includes("text-[9px]"));
    expect(marken).toHaveLength(2);
    for (const m of marken) expect((m as HTMLElement).style.top).toBe("90.5px");
  });
});
