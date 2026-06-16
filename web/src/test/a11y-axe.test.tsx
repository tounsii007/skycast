// @vitest-environment jsdom
//
// Automated accessibility regression net. We render a handful of already-
// hardened primitives into real jsdom DOM and run axe-core over each, asserting
// zero violations. This locks in the a11y work (roles, accessible names, alt
// text, aria wiring) so a future edit that, say, drops the tablist's aria-label
// or the alert role turns the suite RED instead of silently regressing.
//
// Scope note: axe needs real layout for some checks, and jsdom has none. We
// therefore disable only the rules jsdom genuinely cannot evaluate
// (color-contrast → needs computed geometry; the page-level landmark/region
// rules → meaningless for an isolated component fragment). Every semantic rule
// that does NOT need layout — roles, accessible names, aria-* validity, image
// alt — stays ON, which is exactly the surface these components were hardened
// for.

import { afterEach, describe, expect, it } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import { LocaleProvider } from "@/lib/i18n";
import { LocationProvider } from "@/lib/location-context";
import { ErrorState } from "@/components/ui/ErrorState";
import { Segmented } from "@/components/ui/Segmented";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { StaleBadge } from "@/components/ui/StaleBadge";
import { CommandSearch } from "@/components/shell/CommandSearch";
import { CountryPicker } from "@/components/outlook/CountryPicker";

afterEach(cleanup);

// Rules that depend on visual layout (absent in jsdom) or on a full-page
// document structure (irrelevant to an isolated component under test). Turning
// these off keeps the run deterministic; everything else stays enabled.
const JSDOM_BLIND_RULES = {
  "color-contrast": { enabled: false },
  region: { enabled: false },
  "landmark-one-main": { enabled: false },
  "page-has-heading-one": { enabled: false },
  bypass: { enabled: false },
} as const;

/** Render `ui` into jsdom, run axe over the produced container, and return the
 *  violations array. We assert against the *full* violation objects (mapped to
 *  id + node targets) so a failure message names exactly what broke and where. */
async function runAxe(container: Element) {
  const results = await axe.run(container, {
    rules: JSDOM_BLIND_RULES,
    // We render fragments, not whole pages — restrict axe to the subtree it was
    // handed rather than walking up to <html>.
    elementRef: false,
  });
  return results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.map((n) => n.target.join(" ")),
  }));
}

async function violationsFor(ui: React.ReactElement) {
  const { container } = render(<LocaleProvider>{ui}</LocaleProvider>);
  return runAxe(container);
}

/** Some components consume the location context (recents, units) in addition to
 *  i18n. Wrap those in both providers. Axe runs over the whole document body
 *  here, not just the render container, because these components portal/fix
 *  themselves to the overlay layer (the CommandSearch dialog is `fixed inset-0`)
 *  rather than nesting inside `container`. */
async function violationsForWithLocation(ui: React.ReactElement) {
  render(
    <LocaleProvider>
      <LocationProvider>{ui}</LocationProvider>
    </LocaleProvider>,
  );
  return runAxe(document.body);
}

describe("a11y (axe-core) — hardened components have no semantic violations", () => {
  it("ErrorState (role=alert + accessible retry button) is clean", async () => {
    const v = await violationsFor(<ErrorState onRetry={() => {}} message="Could not load weather" />);
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("Segmented tablist (named group, roving tabs) is clean", async () => {
    const v = await violationsFor(
      <Segmented
        ariaLabel="Metric"
        value="temp"
        onChange={() => {}}
        items={[
          { key: "temp", label: "Temp" },
          { key: "precip", label: "Precip" },
          { key: "wind", label: "Wind" },
        ]}
      />,
    );
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("GlassCard with a CardLabel heading is clean", async () => {
    const v = await violationsFor(
      <GlassCard>
        <CardLabel>Severe weather</CardLabel>
        <p>No active alerts.</p>
      </GlassCard>,
    );
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("StaleBadge (decorative icon hidden from AT) is clean", async () => {
    const v = await violationsFor(<StaleBadge ts={Date.now() - 5 * 60_000} />);
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("CommandSearch (open dialog: named modal, combobox→listbox wiring, labeled close) is clean", async () => {
    // Open the command palette: a labeled role=dialog/aria-modal containing a
    // combobox input wired to a listbox, the icon-only close button (must carry
    // aria-label), and the live status region. Catches a regression in any of
    // those accessible names or aria relationships.
    const v = await violationsForWithLocation(<CommandSearch open onClose={() => {}} />);
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("CountryPicker (open combobox + listbox of options) is clean", async () => {
    // The flag/name country combobox. Open it (click the trigger) so the search
    // input + role=listbox of role=option entries render into the tree, then run
    // axe over the popup. Exercises aria-haspopup/-expanded/-controls + per-option
    // roles and names.
    // jsdom doesn't implement scrollIntoView; the picker calls it to keep the
    // active option visible. Stub it so opening doesn't throw (no layout to
    // scroll in jsdom anyway).
    if (!HTMLElement.prototype.scrollIntoView) {
      HTMLElement.prototype.scrollIntoView = () => {};
    }
    const { container, getByRole } = render(
      <LocaleProvider>
        <CountryPicker value="US" onChange={() => {}} />
      </LocaleProvider>,
    );
    fireEvent.click(getByRole("button", { name: /country/i }));
    const v = await runAxe(container);
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });
});
