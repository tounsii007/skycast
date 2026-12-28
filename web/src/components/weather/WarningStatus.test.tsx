// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { WarningStatus } from "./WarningStatus";

afterEach(cleanup);
it("explains partial coverage and allows a retry", () => {
  const retry = vi.fn();
  render(<WarningStatus status="partial" checkedAt={null} lang="de" onRetry={retry} />);
  expect(screen.getByRole("status")).toHaveTextContent("unvollständig");
  fireEvent.click(screen.getByRole("button"));
  expect(retry).toHaveBeenCalledOnce();
});
it("distinguishes unsupported coverage from a temporary outage", () => {
  render(<WarningStatus status="unsupported" checkedAt={null} lang="en" onRetry={vi.fn()} />);
  expect(screen.getByRole("status")).toHaveTextContent("coverage");
  expect(screen.queryByRole("button")).toBeNull();
});
it("does not crash the warning area on a malformed check timestamp", () => {
  const { container } = render(<WarningStatus status="ok" checkedAt="invalid" lang="de" />);
  expect(container).toBeEmptyDOMElement();
});
it("keeps the shared digit policy for an Arabic timestamp", () => {
  const { container } = render(<WarningStatus status="ok" checkedAt="2026-11-22T12:00:00Z" lang="ar" />);
  expect(container.querySelector("time")).toHaveAttribute("datetime", "2026-11-22T12:00:00Z");
  expect(container.querySelector("time")).toHaveTextContent("12:00 UTC");
  expect(container.querySelector("time")).not.toHaveTextContent(/[٠-٩۰-۹]/);
});
