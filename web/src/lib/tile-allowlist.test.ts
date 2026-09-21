import { describe, it, expect } from "vitest";
import { upstreamFor, withCartoKey } from "./tile-allowlist";

// The tile-proxy SSRF boundary: only allowlisted providers/layers/services with
// fully numeric tile coords resolve; everything else returns null (→ the route 404s).
describe("upstreamFor — valid allowlisted tiles", () => {
  it("maps a carto layer to a cartocdn URL", () => {
    const u = upstreamFor(["carto", "dark_nolabels", "3", "4", "5.png"]);
    expect(u).toMatch(/^https:\/\/[abc]\.basemaps\.cartocdn\.com\/dark_nolabels\/3\/4\/5\.png$/);
  });
  it("maps the voyager layer to its rastertiles/ sub-path and keeps @2x", () => {
    const u = upstreamFor(["carto", "voyager_nolabels", "3", "4", "5@2x.png"]);
    expect(u).toContain("/rastertiles/voyager_nolabels/3/4/5@2x.png");
  });
  it("maps an arcgis service (z/y/x order) and the 3-segment back-compat default", () => {
    expect(upstreamFor(["arcgis", "imagery", "3", "4", "5"])).toBe(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/3/4/5",
    );
    expect(upstreamFor(["arcgis", "3", "4", "5"])).toContain("/World_Imagery/MapServer/tile/3/4/5");
  });
  it("maps a gibs dated tile and a flag", () => {
    expect(upstreamFor(["gibs", "2026-06-26", "3", "4", "5.jpg"])).toContain("gibs.earthdata.nasa.gov");
    expect(upstreamFor(["flag", "de.svg"])).toBe("https://flagcdn.com/de.svg");
  });
});

describe("upstreamFor — rejected (SSRF / traversal / malformed → null)", () => {
  it("rejects an unknown provider", () => {
    expect(upstreamFor(["evil", "a", "b", "c"])).toBeNull();
    expect(upstreamFor([])).toBeNull();
  });
  it("rejects off-allowlist carto layers and arcgis services", () => {
    expect(upstreamFor(["carto", "secret_internal", "3", "4", "5.png"])).toBeNull();
    expect(upstreamFor(["arcgis", "Admin_Service", "3", "4", "5"])).toBeNull();
  });
  it("rejects path traversal and non-numeric coordinates", () => {
    expect(upstreamFor(["carto", "dark_nolabels", "..", "4", "5.png"])).toBeNull();
    expect(upstreamFor(["arcgis", "imagery", "3", "4", "../../../etc/passwd"])).toBeNull();
    expect(upstreamFor(["carto", "dark_nolabels", "3", "4", "5.png/../../x"])).toBeNull();
  });
  it("rejects wrong extensions / shapes", () => {
    expect(upstreamFor(["carto", "dark_nolabels", "3", "4", "5.jpg"])).toBeNull();
    expect(upstreamFor(["gibs", "2026-06-26", "3", "4", "5.png"])).toBeNull(); // gibs needs .jpg
    expect(upstreamFor(["flag", "deu.svg"])).toBeNull(); // 3-letter cc
    expect(upstreamFor(["flag", "de.png"])).toBeNull();
  });
  it("no longer relays the retired commercial-use-restricted radar tile cache", () => {
    expect(upstreamFor(["rain" + "viewer", "v2", "radar", "1750000000", "256", "3", "4", "5", "2", "1_1.png"])).toBeNull();
  });
  it("leaves radar tiles to the dedicated radar branch (never the generic allowlist)", () => {
    expect(upstreamFor(["radar", "dwd", "20260916T2210Z", "7", "68", "42.png"])).toBeNull();
  });
});

// CARTO verlangt seit 2026 einen Schluessel — ohne ihn traegt jede Kachel "API KEY REQUIRED".
describe("withCartoKey", () => {
  const carto = "https://a.basemaps.cartocdn.com/dark_nolabels/8/202/119.png";
  it("haengt den Schluessel an eine Carto-Adresse", () => {
    expect(withCartoKey(carto, "abc 123")).toBe(`${carto}?key=abc+123`);
  });
  it("laesst die Adresse ohne Schluessel unveraendert", () => {
    expect(withCartoKey(carto, undefined)).toBe(carto);
    expect(withCartoKey(carto, "  ")).toBe(carto);
  });
  it("gibt den Schluessel NIE an einen anderen Host", () => {
    const esri = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/3/2/4";
    expect(withCartoKey(esri, "abc")).toBe(esri);
    expect(withCartoKey("https://flagcdn.com/de.svg", "abc")).toBe("https://flagcdn.com/de.svg");
    expect(withCartoKey("https://basemaps.cartocdn.com.evil.example/x.png", "abc")).toBe("https://basemaps.cartocdn.com.evil.example/x.png");
  });
});
