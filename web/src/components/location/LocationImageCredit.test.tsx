// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { LocationImageCredit } from "./LocationImageCredit";

afterEach(cleanup);
it("keeps authors, provider and licence linked while removing a technical file prefix", () => {
  render(<LocationImageCredit color="#fff" label={(author, provider) => `${author} · ${provider}`}
    attribution={{ provider: "wikimedia", photographer: "File:Berlin street.jpg: Alice; derivative work: Bob", photographerUrl: "https://example.com/author",
      providerName: "Wikimedia Commons", providerUrl: "https://example.com/photo", license: "CC BY-SA 4.0", licenseUrl: "https://example.com/licence" }} />);
  expect(screen.getByRole("link", { name: "Alice; derivative work: Bob" })).toHaveAttribute("href", "https://example.com/author");
  expect(screen.getByRole("link", { name: "Wikimedia Commons" })).toHaveAttribute("href", "https://example.com/photo");
  expect(screen.getByRole("link", { name: "CC BY-SA 4.0" })).toHaveAttribute("href", "https://example.com/licence");
  expect(screen.queryByText(/^File:/)).toBeNull();
});

it("preserves ordinary photographer names", () => {
  render(<LocationImageCredit color="#fff" label={(author, provider) => `${author} · ${provider}`}
    attribution={{ provider: "pexels", photographer: "Alice Example", photographerUrl: "https://example.com/author", providerName: "Pexels", providerUrl: "https://example.com/photo" }} />);
  expect(screen.getByRole("link", { name: "Alice Example" })).toBeInTheDocument();
});
