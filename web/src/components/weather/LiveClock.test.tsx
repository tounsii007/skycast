// @vitest-environment jsdom
/**
 * DIE ORTSZEIT LAEUFT — und zwar zur vollen Minute, nicht eine Minute nach dem Oeffnen.
 *
 * Mit gestellter Uhr: wer die Seite um 08:00:50 oeffnet, muss um 08:01:00 "08:01" lesen, nicht
 * erst um 08:01:50. Und wer den Tab liegen laesst (Browser drosseln dort die Zeitgeber) und
 * zurueckkommt, muss sofort die richtige Zeit sehen.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, cleanup } from "@testing-library/react";
import { LiveClock } from "./LiveClock";

const PARTS = [{ opts: { hour: "2-digit" as const, minute: "2-digit" as const } }];

describe("LiveClock", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // 08:00:50 in Berlin (Sommerzeit, UTC+2) = 06:00:50 UTC.
    vi.setSystemTime(new Date("2026-09-21T06:00:50Z"));
  });
  afterEach(() => {
    // Ohne Aufraeumen haengen die Uhren der vorigen Faelle noch im Dokument — und stellen
    // sich beim `visibilitychange` alle mit.
    cleanup();
    vi.useRealTimers();
  });

  it("zeigt bis zum Einhaengen, was der Server gerendert hat", () => {
    render(<LiveClock tag="de-DE" timeZone="Europe/Berlin" parts={PARTS} initial="SERVER" />);
    expect(screen.getByText("SERVER")).toBeInTheDocument();
  });

  it("stellt sich beim Einhaengen auf die echte Ortszeit", () => {
    render(<LiveClock tag="de-DE" timeZone="Europe/Berlin" parts={PARTS} initial="08:00" />);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText("08:00")).toBeInTheDocument();
    expect(screen.getByText("08:00").tagName).toBe("TIME");
  });

  it("springt GENAU zur vollen Minute um, nicht eine Minute nach dem Oeffnen", () => {
    render(<LiveClock tag="de-DE" timeZone="Europe/Berlin" parts={PARTS} initial="08:00" />);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    // Zehn Sekunden (und die 50 ms Sicherheit) spaeter ist 08:01 — nicht erst nach 60 s.
    act(() => {
      vi.advanceTimersByTime(10_100);
    });
    expect(screen.getByText("08:01")).toBeInTheDocument();
    // Und danach Minute fuer Minute.
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByText("08:02")).toBeInTheDocument();
  });

  it("stellt sich sofort, wenn der Tab wieder sichtbar wird", () => {
    render(<LiveClock tag="de-DE" timeZone="Europe/Berlin" parts={PARTS} initial="08:00" />);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    // Eine Stunde spaeter — ohne dass ein Zeitgeber gelaufen waere (gedrosselter Hintergrund-Tab).
    vi.setSystemTime(new Date("2026-09-21T07:13:20Z"));
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(screen.getByText("09:13")).toBeInTheDocument();
  });

  it("rechnet in der Zeitzone des ORTES, nicht des Besuchers", () => {
    render(<LiveClock tag="de-DE" timeZone="Asia/Tokyo" parts={PARTS} initial="" />);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    // 06:00 UTC = 15:00 in Tokio.
    expect(screen.getByText("15:00")).toBeInTheDocument();
  });

  it("setzt Datum und festen Text aus Teilen zusammen", () => {
    render(
      <LiveClock
        tag="de-DE"
        timeZone="Europe/Berlin"
        parts={[{ opts: { day: "numeric", month: "short" } }, { text: " · " }, ...PARTS, { text: " Ortszeit" }]}
        initial=""
      />,
    );
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText(/21\. Sept\. · 08:00 Ortszeit/)).toBeInTheDocument();
  });
});
