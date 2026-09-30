// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { WarningStatus } from "./WarningStatus";
import { statusCopy } from "@/lib/status-copy";

afterEach(cleanup);

describe("WarningStatus", () => {
  it("sagt beim Fehlschlag ausdruecklich, dass es KEINE Entwarnung ist", () => {
    render(<WarningStatus status="unavailable" checkedAt={null} lang="en" />);
    expect(screen.getByRole("status")).toHaveTextContent(statusCopy("en").warningsUnavailable);
  });

  it("trennt fehlende Deckung vom fehlgeschlagenen Abruf — anderer Satz", () => {
    render(<WarningStatus status="unsupported" checkedAt={null} lang="en" />);
    const a = screen.getByRole("status").textContent ?? "";
    expect(a).toContain(statusCopy("en").warningsUnsupported);
    expect(a).not.toContain(statusCopy("en").warningsUnavailable);
  });

  it("bietet den Wiederholungsknopf NUR an, wo Wiederholen etwas bewirken kann", () => {
    // Der Kern der Unterscheidung. Bei `unavailable` gibt es einen Dienst, den wir nicht
    // erreicht haben — ein zweiter Versuch kann durchkommen. Bei `unsupported` gibt es
    // ueberhaupt keinen, und ein Knopf waere ein Versprechen, das nichts einloest.
    const retry = vi.fn();
    const { rerender } = render(<WarningStatus status="unavailable" checkedAt={null} lang="en" onRetry={retry} />);
    expect(screen.getByRole("button")).toBeInTheDocument();

    rerender(<WarningStatus status="unsupported" checkedAt={null} lang="en" onRetry={retry} />);
    expect(screen.queryByRole("button")).toBeNull();

    rerender(<WarningStatus status="loading" checkedAt={null} lang="en" onRetry={retry} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("zeigt im Erfolgsfall den Zeitstempel — und ohne ihn gar nichts", () => {
    const { container, rerender } = render(<WarningStatus status="ok" checkedAt="2026-09-29T18:00:00.000Z" lang="en" />);
    expect(container.querySelector("time")?.getAttribute("dateTime")).toBe("2026-09-29T18:00:00.000Z");

    rerender(<WarningStatus status="ok" checkedAt={null} lang="en" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("ueberlebt einen unbrauchbaren Zeitstempel, statt die Seite zu werfen", () => {
    const { container } = render(<WarningStatus status="ok" checkedAt="keine-zeit" lang="en" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("schreibt die Uhrzeit in ar mit LATEINISCHEN Ziffern", () => {
    // Die Seite formatiert jede Zahl ueber stableCalendarTag, das fuer ar und fa
    // `-u-nu-latn` anhaengt. Ein `toLocaleString(lang)` hier haette arabisch-indische
    // Ziffern gesetzt — auf derselben Seite, auf der Temperatur und Windstaerke
    // lateinisch stehen. Dagegen zieht indic-digits.guard ueber dem Korpus.
    const { container } = render(<WarningStatus status="ok" checkedAt="2026-09-29T18:00:00.000Z" lang="ar" />);
    const text = container.querySelector("time")?.textContent ?? "";
    expect(text.length).toBeGreaterThan(0);
    const indisch = [...text].filter((c) => {
      const n = c.codePointAt(0)!;
      return (n >= 0x0660 && n <= 0x0669) || (n >= 0x06f0 && n <= 0x06f9);
    });
    expect(indisch, `arabisch-indische Ziffern in ${JSON.stringify(text)}`).toEqual([]);
  });

  it("nimmt einen vollen Sprachtag an", () => {
    render(<WarningStatus status="unsupported" checkedAt={null} lang="de-AT" />);
    expect(screen.getByRole("status")).toHaveTextContent(statusCopy("de").warningsUnsupported);
  });
});
