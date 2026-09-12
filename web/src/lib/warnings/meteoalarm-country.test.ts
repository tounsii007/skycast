import { describe, it, expect } from "vitest";
import { parseMeteoalarmCountry } from "./sources/meteoalarm";

// A tiny Meteoalarm legacy-atom fragment: two active entries + one expired, to check the
// active-window filter, severity mapping and area/event extraction — all pure (no network).
const NOW = Date.parse("2025-07-15T12:00:00Z");
const entry = (o: { area: string; event: string; sev: string; title: string; expires: string; onset?: string; id: string }) =>
  `<entry><title>${o.title}</title><cap:identifier>${o.id}</cap:identifier><cap:event>${o.event}</cap:event>` +
  `<cap:severity>${o.sev}</cap:severity><cap:areaDesc>${o.area}</cap:areaDesc>` +
  `<cap:onset>${o.onset ?? "2025-07-15T06:00:00Z"}</cap:onset><cap:expires>${o.expires}</cap:expires></entry>`;

const FEED =
  `<feed>` +
  entry({ area: "Île-de-France", event: "Thunderstorms", sev: "Severe", title: "Red thunderstorm warning issued for Île-de-France", expires: "2025-07-15T20:00:00Z", id: "a1" }) +
  entry({ area: "Bretagne", event: "Wind", sev: "Moderate", title: "Orange wind warning issued for Bretagne", expires: "2025-07-15T18:00:00Z", id: "a2" }) +
  entry({ area: "Corse", event: "Heat", sev: "Extreme", title: "Expired heat warning", expires: "2025-07-14T00:00:00Z", id: "a3" }) + // expired
  `</feed>`;

describe("parseMeteoalarmCountry", () => {
  it("returns only active warnings, sorted by severity, with area + tier", () => {
    const w = parseMeteoalarmCountry(FEED, NOW);
    expect(w.length).toBe(2); // the expired one is dropped
    // Sorted severity-desc: the red (warning) first.
    expect(w[0].severity).toBe("warning");
    expect(w[0].area).toBe("Île-de-France");
    expect(w[1].severity).toBe("watch"); // orange → watch
    expect(w.some((x) => x.area === "Corse")).toBe(false);
  });

  it("gives every warning a unique id when one CAP alert covers several areas", () => {
    // One identifier, two areas — the feed lists the alert once per area (DWD, 12.09.2026). Both
    // stay (different areas), but they are React keys on the country board, so they must differ.
    const feed =
      `<feed>` +
      entry({ area: "Kreis Marburg-Biedenkopf", event: "Gewitter", sev: "Moderate", title: "Orange thunderstorm warning", expires: "2025-07-15T20:00:00Z", id: "dwd-1" }) +
      entry({ area: "Kreis Gießen", event: "Gewitter", sev: "Moderate", title: "Orange thunderstorm warning", expires: "2025-07-15T20:00:00Z", id: "dwd-1" }) +
      `</feed>`;
    const w = parseMeteoalarmCountry(feed, NOW);
    expect(w.length).toBe(2);
    expect(new Set(w.map((x) => x.id)).size).toBe(2);
    expect(w.map((x) => x.id)).toContain("dwd-1"); // the first keeps the feed's identifier as-is
  });

  it("returns [] for an empty or entry-less feed", () => {
    expect(parseMeteoalarmCountry("<feed></feed>", NOW)).toEqual([]);
    expect(parseMeteoalarmCountry("", NOW)).toEqual([]);
  });
});
