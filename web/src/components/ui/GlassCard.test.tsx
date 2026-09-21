// @vitest-environment jsdom
/**
 * EINE KARTENFAMILIE, NICHT ZWEI (§43).
 *
 * Bis v1.33.38 standen auf der Uebersicht zwei Kartenarten untereinander: die Karten des
 * Hero-Redesigns (Stundenleiste, Heute — `rounded-3xl glass p-5`, Ueberschrift `text-sm
 * font-semibold text-ink`) und die aelteren GlassCards (Glanzkante, farbiger Dauerrand,
 * 11-px-Ueberschrift in gedaempften Grossbuchstaben). Gemessen am 21.09.2026 an /de, 390 px.
 * Dieser Test haelt fest, dass GlassCard und CardLabel dieselbe Form tragen wie die neuen Karten.
 */
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { GlassCard, CardLabel } from "./GlassCard";

afterEach(cleanup);

describe("GlassCard · Standard der Karten", () => {
  it("ist schlichtes Glas mit rounded-3xl und p-5 auf jeder Breite", () => {
    const { container } = render(<GlassCard>x</GlassCard>);
    const karte = container.firstElementChild as HTMLElement;
    expect(karte).toHaveClass("rounded-3xl", "glass", "p-5");
    expect(karte).not.toHaveClass("sheen");
    expect(karte.className).not.toMatch(/\bp-4\b/);
  });

  it("zeigt keinen farbigen Dauerrand — nur anklickbare Karten bekommen ihn als Rueckmeldung", () => {
    const { container: still } = render(<GlassCard edge="breathe">x</GlassCard>);
    expect(still.querySelector(".card-edge")).toBeNull();
    cleanup();
    const { container: klickbar } = render(<GlassCard edge="ring" interactive>x</GlassCard>);
    expect(klickbar.querySelector(".card-edge")).not.toBeNull();
  });
});

describe("CardLabel · dieselbe Ueberschrift wie die neuen Karten", () => {
  it("text-sm, halbfett, text-ink, normale Schreibung, linksbuendig", () => {
    const { container } = render(<CardLabel>Heute</CardLabel>);
    const h = container.firstElementChild as HTMLElement;
    expect(h.tagName).toBe("H2");
    expect(h).toHaveClass("text-sm", "font-semibold", "text-ink", "text-start", "self-stretch");
    expect(h).not.toHaveClass("eyebrow");
    expect(h.className).not.toMatch(/uppercase|text-\[11px\]|text-ink-dim/);
  });
});
