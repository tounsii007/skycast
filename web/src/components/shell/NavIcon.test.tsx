// @vitest-environment jsdom
//
// The menu's icon system (v1.25.93): one hue per section, drawn by ONE component. These tests
// keep a later edit from quietly going back to per-item colours or hard-coded hex values.
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Radar } from "lucide-react";
import { NavIcon } from "./NavIcon";
import { NAV_TONES, PRO_GROUPS, PRIMARY_NAV, viewIconFor } from "./nav-items";

afterEach(cleanup);

describe("menu palette", () => {
  it("gives every section a tone from the palette, and the palette only theme tokens", () => {
    for (const g of PRO_GROUPS) expect(Object.keys(NAV_TONES)).toContain(g.tone);
    for (const c of Object.values(NAV_TONES)) expect(c).toMatch(/^var\(--color-[a-z0-9-]+\)$/);
  });

  it("uses each tone once, so neighbouring sections never share a hue", () => {
    const tones = PRO_GROUPS.map((g) => g.tone);
    expect(new Set(tones).size).toBe(tones.length);
  });

  it("carries no per-item colour any more", () => {
    for (const it of [...PRIMARY_NAV, ...PRO_GROUPS.flatMap((g) => g.items)]) expect(it).not.toHaveProperty("accent");
  });
});

describe("NavIcon", () => {
  it("tints the tile in the section hue when idle", () => {
    const { container } = render(<NavIcon icon={Radar} tone="teal" />);
    const tile = container.firstElementChild as HTMLElement;
    expect(tile.getAttribute("aria-hidden")).toBe("true");
    expect(tile.style.background).toContain("var(--color-teal)");
    expect((tile.querySelector("svg") as SVGElement).style.color).toBe("var(--color-teal)");
  });

  it("fills the tile and flips the glyph to the on-brand ink when active", () => {
    const { container } = render(<NavIcon icon={Radar} tone="violet" active />);
    const tile = container.firstElementChild as HTMLElement;
    expect(tile.style.background).toBe("var(--color-accent)");
    expect((tile.querySelector("svg") as SVGElement).style.color).toBe("var(--color-on-brand)");
  });
});

// Der Kopf jeder Ansicht (ViewTitle) traegt die Menue-Kachel der Ansicht. Diese Tests halten fest,
// dass Kopf und Menue dieselbe Glyphe im selben Ton zeigen — auch unter Sprachpraefix und auf
// Detailseiten — und dass jeder `view`-Schluessel der Koepfe ein Symbol findet.
describe("viewIconFor", () => {
  it("gives every menu view exactly its menu tile, with and without locale prefix", () => {
    for (const g of PRO_GROUPS) {
      for (const it of g.items) {
        expect(viewIconFor(it.href)).toEqual({ icon: it.icon, tone: g.tone });
        expect(viewIconFor(`/de${it.href}`)).toEqual({ icon: it.icon, tone: g.tone });
        expect(viewIconFor(`/ja${it.href}/japan/tokyo`)).toEqual({ icon: it.icon, tone: g.tone });
      }
    }
  });

  it("matches whole path segments, never a longer sibling path", () => {
    // /weather-map ist ein Hauptpunkt, /weather-map-forecast ein anderer.
    expect(viewIconFor("/weather-map-forecast")?.icon).toBe(PRIMARY_NAV.find((i) => i.href === "/weather-map-forecast")?.icon);
    // /air-quality-history ist NICHT die Luftqualitaet von heute.
    expect(viewIconFor("/air-quality-history")?.tone).toBe("blue");
  });

  it("has no tile for the start page or an unknown path", () => {
    expect(viewIconFor("/")).toBeNull();
    expect(viewIconFor("/de")).toBeNull();
    expect(viewIconFor("/impressum-gibt-es-nicht")).toBeNull();
  });

  it("resolves every view key a page header passes", () => {
    const keys = [
      "air-quality", "beach", "best-time", "climate-risk", "confidence", "events", "farming", "fire", "flood",
      "flood-risk", "heatstress", "mountain", "nowcast", "pollen", "river", "river-weather", "ski", "soaring",
      "solar", "summit", "surf", "uv", "windenergy",
    ];
    for (const k of keys) expect(viewIconFor(k), k).not.toBeNull();
  });
});
