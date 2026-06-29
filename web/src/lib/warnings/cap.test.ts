import { describe, expect, it } from "vitest";
import { parseCapAlerts, severityTier } from "./cap";

// CAP 1.2 parser — the shared shape behind DWD/ECCC/MetService/WMO-Alert-Hub feeds.
// Must be namespace-agnostic (bare + cap: tags), prefer the English <info> block,
// pull geometry per <area>, and never throw on malformed input.

const EN_DE_ALERT = `
<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2">
  <identifier>urn:test:abc-123</identifier>
  <sender>nws@noaa.gov</sender>
  <status>Actual</status>
  <msgType>Alert</msgType>
  <info>
    <language>de-DE</language>
    <event>Schweres Gewitter</event>
    <severity>Severe</severity>
    <onset>2026-06-29T15:00:00Z</onset>
    <expires>2026-06-29T17:00:00Z</expires>
    <headline>Amtliche Unwetterwarnung</headline>
    <area>
      <areaDesc>Kreis Test</areaDesc>
      <polygon>47.0,11.0 47.0,12.0 48.0,12.0 48.0,11.0 47.0,11.0</polygon>
    </area>
  </info>
  <info>
    <language>en-US</language>
    <event>Severe Thunderstorm</event>
    <severity>Severe</severity>
    <onset>2026-06-29T15:00:00Z</onset>
    <expires>2026-06-29T17:00:00Z</expires>
    <headline>Severe Thunderstorm Warning</headline>
    <area>
      <areaDesc>Test County</areaDesc>
      <polygon>47.0,11.0 47.0,12.0 48.0,12.0 48.0,11.0 47.0,11.0</polygon>
    </area>
  </info>
</alert>`;

describe("severityTier", () => {
  it("maps CAP severity words to app tiers", () => {
    expect(severityTier("Extreme")).toBe("warning");
    expect(severityTier("Severe")).toBe("warning");
    expect(severityTier("Moderate")).toBe("watch");
    expect(severityTier("Minor")).toBe("advisory");
    expect(severityTier("Unknown")).toBe("advisory");
  });
});

describe("parseCapAlerts", () => {
  it("parses a CAP alert and prefers the English info block", () => {
    const [a] = parseCapAlerts(EN_DE_ALERT);
    expect(a.identifier).toBe("urn:test:abc-123");
    expect(a.event).toBe("Severe Thunderstorm"); // English, not "Schweres Gewitter"
    expect(a.lang).toMatch(/^en/);
    expect(a.severity).toBe("warning");
    expect(a.areaDesc).toBe("Test County");
    expect(a.area.polygons).toHaveLength(1);
    expect(a.area.polygons[0][0]).toEqual([47, 11]);
    expect(Number.isFinite(a.expires)).toBe(true);
  });

  it("reads cap:-prefixed tags (namespace-agnostic)", () => {
    const xml = `<cap:alert><cap:identifier>x1</cap:identifier><cap:info>
      <cap:language>en</cap:language><cap:event>Gale Warning</cap:event>
      <cap:severity>Moderate</cap:severity>
      <cap:area><cap:areaDesc>Coast</cap:areaDesc>
      <cap:circle>50.0,-5.0 30</cap:circle></cap:area></cap:info></cap:alert>`;
    const [a] = parseCapAlerts(xml);
    expect(a.event).toBe("Gale Warning");
    expect(a.severity).toBe("watch");
    expect(a.area.circles).toEqual([{ lat: 50, lon: -5, radiusKm: 30 }]);
  });

  it("parses multiple concatenated <alert> blocks in a feed", () => {
    const feed = `<feed>${EN_DE_ALERT}${EN_DE_ALERT.replace("abc-123", "def-456")}</feed>`;
    const alerts = parseCapAlerts(feed);
    expect(alerts.map((a) => a.identifier)).toEqual(["urn:test:abc-123", "urn:test:def-456"]);
  });

  it("decodes XML entities and CDATA in text fields", () => {
    const xml = `<alert><identifier>e1</identifier><info><language>en</language>
      <event>Wind &amp; Rain</event><severity>Minor</severity>
      <headline><![CDATA[Heads up: gusts > 60 km/h]]></headline>
      <area><areaDesc>Zone &quot;A&quot;</areaDesc></area></info></alert>`;
    const [a] = parseCapAlerts(xml);
    expect(a.event).toBe("Wind & Rain");
    expect(a.headline).toBe("Heads up: gusts > 60 km/h");
    expect(a.areaDesc).toBe('Zone "A"');
  });

  it("falls back to the first info block when no English one exists", () => {
    const xml = `<alert><identifier>f1</identifier><info><language>fr-FR</language>
      <event>Vent violent</event><severity>Severe</severity>
      <area><areaDesc>Bretagne</areaDesc></area></info></alert>`;
    const [a] = parseCapAlerts(xml);
    expect(a.event).toBe("Vent violent");
    expect(a.lang).toBe("fr-fr");
  });

  it("returns [] on malformed / empty input (never throws)", () => {
    expect(parseCapAlerts("")).toEqual([]);
    expect(parseCapAlerts("<not-cap/>")).toEqual([]);
    expect(parseCapAlerts("<alert><info></info></alert>")).toEqual([]); // no event → dropped
  });
});
