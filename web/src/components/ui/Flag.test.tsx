// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { Flag } from "./Flag";

// Behaviour of the flag renderer: it serves the BUNDLED static SVG first, then falls back to
// the flagcdn proxy, then to the ISO-code chip — the chain that fixes the /countries page
// showing bare codes instead of flags. See also src/lib/flag-bundle.test.ts (asset coverage).
afterEach(cleanup);
const img = () => document.querySelector("img");

describe("Flag", () => {
  it("renders the bundled static SVG for a valid ISO-2 code (case-insensitive)", () => {
    render(<Flag code="DE" />);
    expect(img()?.getAttribute("src")).toBe("/flags/de.svg");
  });

  it("loads eagerly (not lazy) so every flag is present on open", () => {
    render(<Flag code="fr" />);
    expect(img()?.getAttribute("loading")).not.toBe("lazy");
  });

  it("shows the ISO-code chip (no img) for an invalid / missing code", () => {
    render(<Flag code="X" />);
    expect(img()).toBeNull();
    expect(screen.getByText("X")).toBeTruthy();

    cleanup();
    render(<Flag />);
    expect(img()).toBeNull();
    expect(screen.getByText("🏳")).toBeTruthy();
  });

  it("falls back bundle → flagcdn proxy → ISO-code chip on repeated load errors", () => {
    render(<Flag code="fr" />);
    expect(img()?.getAttribute("src")).toBe("/flags/fr.svg");

    fireEvent.error(img()!); // bundle miss → flagcdn proxy
    expect(img()?.getAttribute("src")).toBe("/api/tiles/flag/fr.svg");

    fireEvent.error(img()!); // proxy also fails → ISO code chip
    expect(img()).toBeNull();
    expect(screen.getByText("FR")).toBeTruthy();
  });

  it("re-resets the fallback chain when the country code changes", () => {
    const { rerender } = render(<Flag code="fr" />);
    fireEvent.error(img()!); // fr → proxy stage
    expect(img()?.getAttribute("src")).toBe("/api/tiles/flag/fr.svg");
    rerender(<Flag code="jp" />); // new country → back to the bundled asset
    expect(img()?.getAttribute("src")).toBe("/flags/jp.svg");
  });

  it("labels the flag for assistive tech, or hides it decoratively", () => {
    render(<Flag code="it" label="Italy" />);
    const el = img()!;
    expect(el.getAttribute("alt")).toBe("Italy");

    cleanup();
    render(<Flag code="it" />); // decorative (sits next to its own country name)
    expect(img()?.getAttribute("alt")).toBe("");
  });
});
