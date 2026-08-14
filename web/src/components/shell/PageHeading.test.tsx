// @vitest-environment jsdom
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { LocaleProvider } from "@/lib/i18n";
import { PageHeading } from "./PageHeading";

// PageHeading reads the visitor's place (for the optional withPlace H1 suffix) via useLocation.
// This test renders it outside the app's LocationProvider, so stub the hook — mirrors how the
// sibling AlertsCard test isolates its data providers. Nothing here exercises withPlace.
vi.mock("@/lib/location-context", () => ({ useLocation: () => ({ place: { name: "Marburg" } }) }));

afterEach(cleanup);

const wrap = (ui: React.ReactNode) => render(<LocaleProvider>{ui}</LocaleProvider>);

// Localized page heading (h1 + description) read from the i18n table so server route
// files can stay server components. Verify the heading level + non-empty localized
// text + the custom wrapper className.
describe("PageHeading", () => {
  it("renders a level-1 heading and a description from the i18n keys", () => {
    const { getByRole, container } = wrap(<PageHeading titleKey="outlook.today" descKey="outlook.tomorrow" />);
    const h1 = getByRole("heading", { level: 1 });
    expect((h1.textContent ?? "").length).toBeGreaterThan(0);
    expect((container.querySelector("p")?.textContent ?? "").length).toBeGreaterThan(0);
  });

  it("applies a custom className wrapper (defaults otherwise)", () => {
    const { container } = wrap(<PageHeading titleKey="outlook.today" descKey="outlook.tomorrow" className="mb-8 custom-x" />);
    expect((container.firstChild as HTMLElement).className).toContain("custom-x");
  });
});
