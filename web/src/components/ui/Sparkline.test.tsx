// @vitest-environment jsdom
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { Sparkline } from "./Sparkline";

afterEach(cleanup);

const d = (p: Element | null) => p?.getAttribute("d") ?? "";

describe("Sparkline", () => {
  it("renders nothing for an empty series", () => {
    const { container } = render(<Sparkline values={[]} />);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("draws a smooth (cubic-bézier) line for a multi-point series", () => {
    const { container } = render(<Sparkline values={[1, 5, 3, 8, 4]} />);
    const paths = [...container.querySelectorAll("path")];
    expect(paths.length).toBeGreaterThan(0);
    expect(paths.some((p) => d(p).includes("C"))).toBe(true); // bezier, not zig-zag L's
  });

  it("renders the area fill by default and drops it when fill=false", () => {
    const withFill = render(<Sparkline values={[2, 4, 6]} />);
    expect([...withFill.container.querySelectorAll("path")].some((p) => (p.getAttribute("fill") ?? "").startsWith("url("))).toBe(true);
    withFill.unmount();
    const noFill = render(<Sparkline values={[2, 4, 6]} fill={false} />);
    expect([...noFill.container.querySelectorAll("path")].some((p) => (p.getAttribute("fill") ?? "").startsWith("url("))).toBe(false);
  });

  it("shows endpoint markers by default and none when dot+live are off", () => {
    const on = render(<Sparkline values={[1, 2, 3]} />);
    expect(on.container.querySelectorAll("span").length).toBeGreaterThan(0);
    on.unmount();
    const off = render(<Sparkline values={[1, 2, 3]} dot={false} live={false} />);
    expect(off.container.querySelectorAll("span").length).toBe(0);
  });

  it("becomes an interactive (crosshair) container only when interactive", () => {
    const plain = render(<Sparkline values={[1, 2, 3]} />);
    expect(plain.container.querySelector(".cursor-crosshair")).toBeNull();
    plain.unmount();
    const scrub = render(<Sparkline values={[1, 2, 3]} interactive />);
    expect(scrub.container.querySelector(".cursor-crosshair")).not.toBeNull();
  });

  describe("extremes (always-on min / max)", () => {
    const ext = { format: (n: number) => `${n} °C`, highLabel: "Max.", lowLabel: "Min." };
    const texts = (c: HTMLElement) => [...c.querySelectorAll("span.whitespace-nowrap")].map((s) => s.textContent);

    it("writes the highest and the lowest value into the chart, with the given words", () => {
      const { container } = render(<Sparkline values={[24, 27, 29, 26, 22, 23]} extremes={ext} />);
      expect(texts(container)).toEqual(["Max. 29 °C", "Min. 22 °C"]);
    });

    it("marks the FIRST occurrence when an extreme repeats", () => {
      const { container } = render(<Sparkline values={[5, 9, 9, 1, 1]} extremes={ext} />);
      expect(texts(container)).toEqual(["Max. 9 °C", "Min. 1 °C"]);
    });

    it("shows no extremes for a flat series — there is no range to point at", () => {
      const { container } = render(<Sparkline values={[18, 18, 18]} extremes={ext} />);
      expect(texts(container)).toEqual([]);
    });

    it("adds nothing when the prop is absent, so the other charts keep their exact shape", () => {
      const plain = render(<Sparkline values={[1, 5, 3]} height={100} />);
      const withExt = render(<Sparkline values={[1, 5, 3]} height={100} extremes={ext} />);
      expect(texts(plain.container)).toEqual([]);
      // Without extremes the curve reaches close to the top edge; with them it keeps a label band.
      const peakY = (c: HTMLElement) => Math.min(...(d(c.querySelector("path[fill='none']")).match(/[\d.]+,[\d.]+/g) ?? []).map((p) => Number(p.split(",")[1])));
      expect(peakY(plain.container)).toBeLessThan(10);
      expect(peakY(withExt.container)).toBeGreaterThan(18);
    });

    // v1.26.5: on by default wherever the chart can already write its values.
    it("marks the extremes by default when the chart has a formatValue, with the hour from `times`", () => {
      const { container } = render(
        <Sparkline values={[3, 8, 5]} times={["13:00", "14:00", "15:00"]} formatValue={(n) => `${n} W`} />,
      );
      expect(texts(container)).toEqual(["8 W · 14:00", "3 W · 13:00"]);
    });

    it("gives the overlay series its own min / max when it carries a format", () => {
      const { container } = render(
        <Sparkline
          values={[0, 526, 0, 10]}
          formatValue={(n) => `${n} W/m²`}
          overlaySeries={{ values: [16, 4, 2, 0], color: "var(--color-brand)", format: (n) => `${n} %` }}
        />,
      );
      expect(texts(container)).toEqual(["526 W/m²", "0 W/m²", "16 %", "0 %"]);
    });

    it("switches off with extremes={false} (an inline micro-trend has no room)", () => {
      const { container } = render(<Sparkline values={[1, 5, 3]} formatValue={(n) => `${n}`} extremes={false} />);
      expect(texts(container)).toEqual([]);
    });

    // 15.09.2026: an extreme on the last hour hung 3–4 px out of every city page's 24-hour card;
    // the first fix clamped in px on a glyph ESTIMATE, which counts characters and knows nothing
    // of Arabic or CJK widths. The label now sits ON its point and slides by a share of its OWN
    // width, clamped in CSS between "left edge at 0" and "right edge at the box" — the browser
    // clamps with the real glyph width. jsdom has no layout (nor ResizeObserver: the box is the
    // 240 px fallback), so these tests read the clamp: min = −x, max = box − x, for any width.
    const place = (c: HTMLElement, key: string) => {
      const el = c.querySelector(`[data-extreme="${key}"]`) as HTMLElement;
      const x = (Number(el.style.left.replace("%", "")) / 100) * 240;
      // CSSOM may simplify the third argument to "-100% + Npx".
      const translate = el.style.translate.replace(/-100% \+ (-?[\d.]+)px/, "calc($1px - 100%)");
      const m = translate.match(/^clamp\((-?[\d.]+)px, (-?[\d.]+)%, calc\((-?[\d.]+)px - 100%\)\) /);
      if (!m) throw new Error(`unexpected translate: ${el.style.translate}`);
      return { x, min: Number(m[1]), share: Number(m[2]), max: Number(m[3]) };
    };
    const extT = { ...ext, format: (n: number) => `${n} °C` };
    const hours = ["08:00", "12:00", "16:00", "20:00"];

    it("keeps an extreme on the LAST point inside the box", () => {
      const { container } = render(<Sparkline values={[17, 18, 19, 22]} times={hours} extremes={extT} />);
      const p = place(container, "max");
      expect(p.x).toBeGreaterThan(230); // the last point, 4.5 px from the edge
      // The serialized percentage is rounded before it is converted back to pixels.
      expect(p.min).toBeCloseTo(-p.x, 3); // left edge never before 0 …
      expect(p.max).toBeCloseTo(240 - p.x, 3); // … right edge never past the box
      expect(p.share).toBe(-92); // mostly to the inward side
    });

    it("keeps an extreme on the FIRST point inside the box too", () => {
      const { container } = render(<Sparkline values={[12, 18, 19, 20]} times={hours} extremes={extT} />);
      const p = place(container, "min");
      expect(p.x).toBeLessThan(10);
      expect(p.min).toBeCloseTo(-p.x, 3);
      expect(p.max).toBeCloseTo(240 - p.x, 3);
      expect(p.share).toBe(-8);
    });

    it("still centres a label on a point in the middle", () => {
      const { container } = render(<Sparkline values={[10, 11, 20, 11, 10]} extremes={{ ...ext, format: (n: number) => `${n}` }} />);
      const p = place(container, "max");
      expect(p.x).toBeCloseTo(120, 0);
      expect(p.share).toBe(-50);
    });

    it("adds the label bands AROUND the requested height, so the curve keeps its size", () => {
      const box = (el: HTMLElement) => (el.firstElementChild as HTMLElement).style.height;
      expect(box(render(<Sparkline values={[1, 5, 3]} height={48} />).container)).toBe("48px");
      expect(box(render(<Sparkline values={[1, 5, 3]} height={48} formatValue={String} />).container)).toBe("84px");
    });
  });

  // -------- Ruhezustand, Nachtband, Wachstum (30.09.2026) --------
  //
  // Drei Faehigkeiten, die das Profi-Board eingefuehrt hat und die jede andere Ansicht erbt,
  // sobald sie die Eigenschaften setzt. Sie entscheiden ueber den LEERFALL, und genau der ist
  // der, den eine Sichtpruefung am Normalort nie zeigt.
  describe("Ruhezustand bei einer Reihe ohne Spanne", () => {
    // Das Merkmal ist die DECKKRAFT, nicht `stroke-dasharray`: framer-motion setzt beim
    // Einzeichnen (pathLength) selbst ein "1 1" auf jeden animierten Pfad, also auch auf eine
    // ganz gewoehnliche Kurve. `stroke-opacity` steht nur an der Ruhelinie.
    const line = (c: HTMLElement) => [...c.querySelectorAll("path")].find((x) => x.getAttribute("fill") === "none");
    const ruht = (c: HTMLElement) => line(c)?.getAttribute("stroke-opacity") === "0.7";

    it("zeichnet sie zurueckgenommen und ohne Verlaufsflaeche", () => {
      const { container } = render(<Sparkline values={[0, 0, 0, 0]} />);
      expect(ruht(container)).toBe(true);
      // keine Flaeche: kein Pfad mit einem Verlaufs-fill
      expect([...container.querySelectorAll("path")].some((x) => (x.getAttribute("fill") ?? "").startsWith("url("))).toBe(false);
    });

    it("laesst den Endpunkt und den Live-Ring weg", () => {
      const { container } = render(<Sparkline values={[3, 3, 3]} />);
      expect(container.querySelectorAll("span").length).toBe(0);
    });

    it("zeichnet eine Kurve MIT Spanne weiterhin durchgezogen", () => {
      const { container } = render(<Sparkline values={[0, 1, 0]} />);
      expect(ruht(container)).toBe(false);
    });

    it("hebt den Ruhezustand auf, wenn die Ueberlagerungsreihe eine Spanne hat", () => {
      const { container } = render(
        <Sparkline values={[2, 2, 2]} overlaySeries={{ values: [1, 5, 2], color: "#f00" }} />,
      );
      expect(ruht(container)).toBe(false);
    });

    it("schreibt Wort und gleichbleibenden Wert an die Ruhelinie", () => {
      const { container } = render(
        <Sparkline values={[0, 0, 0]} restLabel="gleichbleibend" formatValue={(n) => `${n} mm`} />,
      );
      expect(container.textContent).toContain("gleichbleibend");
      expect(container.textContent).toContain("0 mm");
    });
  });

  describe("Nachtband", () => {
    const nightRects = (c: HTMLElement) =>
      [...c.querySelectorAll("rect")].filter((r) => (r.getAttribute("fill") ?? "").includes("night-band"));

    it("fasst zusammenhaengende Nachtstunden zu EINEM Rechteck je Lauf", () => {
      // Tag, Nacht, Nacht, Tag, Nacht  ->  zwei Laeufe
      const { container } = render(
        <Sparkline values={[1, 2, 3, 4, 5]} daylight={[true, false, false, true, false]} />,
      );
      expect(nightRects(container)).toHaveLength(2);
    });

    it("zeichnet KEIN Band, wenn der ganze Zeitraum Nacht ist", () => {
      // Ein Rechteck ueber die ganze Karte traegt keine Auskunft und verdunkelt nur die Kurve.
      const { container } = render(<Sparkline values={[1, 2, 3]} daylight={[false, false, false]} />);
      expect(nightRects(container)).toHaveLength(0);
    });

    it("ignoriert eine Tageslichtreihe, die nicht zur Werteliste passt", () => {
      // Sonst laege das Band an willkuerlichen Stunden — schlimmer als gar keines.
      const { container } = render(<Sparkline values={[1, 2, 3]} daylight={[true, false]} />);
      expect(nightRects(container)).toHaveLength(0);
    });
  });

  describe("Wachstum", () => {
    const box = (el: HTMLElement) => (el.firstElementChild as HTMLElement).style;

    it("setzt ohne grow eine feste Hoehe", () => {
      expect(box(render(<Sparkline values={[1, 5, 3]} height={40} />).container).height).toBe("40px");
    });

    it("gibt die Hoehe mit grow frei und deckelt sie beim Doppelten", () => {
      const st = box(render(<Sparkline values={[1, 5, 3]} height={40} grow />).container);
      expect(st.height).toBe("");
      expect(st.minHeight).toBe("40px");
      expect(st.maxHeight).toBe("80px");
    });

    it("laesst eine RUHELINIE nicht wachsen", () => {
      // Eine Ruhelinie auf doppelter Hoehe ist ein grosses leeres Feld mit einem Strich darin —
      // sie sieht nach Ausfall aus, gerade weil sie so viel Platz bekommt.
      const st = box(render(<Sparkline values={[0, 0, 0]} height={40} grow />).container);
      expect(st.height).toBe("40px");
      expect(st.maxHeight).toBe("");
    });
  });
});
