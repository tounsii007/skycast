// @vitest-environment jsdom
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { LocaleProvider } from "@/lib/i18n";
import { ErrorState } from "./ErrorState";
import { StaleBadge } from "./StaleBadge";
import { Flag } from "./Flag";
import { Gauge } from "./Gauge";
import { Skeleton } from "./Skeleton";

afterEach(cleanup);

// Render-smoke coverage for shared UI primitives that lacked a test — they must
// mount without throwing and expose their core a11y affordances.

describe("ErrorState", () => {
  it("renders an alert with a retry control + a custom message", () => {
    const { getByRole, getByText } = render(
      <LocaleProvider>
        <ErrorState onRetry={() => {}} message="Boom happened" />
      </LocaleProvider>,
    );
    expect(getByRole("alert")).toBeTruthy();
    expect(getByRole("button")).toBeTruthy(); // retry
    expect(getByText("Boom happened")).toBeTruthy();
  });

  it("renders without a retry button when none is given", () => {
    const { queryByRole } = render(
      <LocaleProvider>
        <ErrorState />
      </LocaleProvider>,
    );
    expect(queryByRole("button")).toBeNull();
  });
});

describe("StaleBadge", () => {
  it("mounts with a timestamp and shows a status with relative time", () => {
    const { container } = render(
      <LocaleProvider>
        <StaleBadge ts={Date.now() - 5 * 60_000} />
      </LocaleProvider>,
    );
    expect(container.textContent ?? "").not.toBe("");
  });
});

describe("Flag", () => {
  it("renders a flag image for a valid 2-letter code", () => {
    const { container } = render(<Flag code="DE" label="Germany" />);
    expect(container.querySelector("img")).not.toBeNull();
  });
  it("renders a fallback (no crash) for an invalid/empty code", () => {
    const { container } = render(<Flag code="" />);
    expect(container.firstChild).not.toBeNull();
  });
});

describe("Gauge", () => {
  it("exposes role=meter with an accessible name", () => {
    const { getByRole } = render(<Gauge value={62} max={100} color="#22c55e" name="Comfort score" />);
    const meter = getByRole("meter");
    expect(meter.getAttribute("aria-label") ?? "").toContain("Comfort score");
  });
});

describe("Skeleton", () => {
  it("renders a decorative placeholder with the skeleton class", () => {
    const { container } = render(<Skeleton className="h-10 w-20" />);
    const el = container.firstChild as HTMLElement;
    expect(el.className).toContain("skeleton");
    expect(el.getAttribute("aria-hidden")).toBe("true");
  });
});
