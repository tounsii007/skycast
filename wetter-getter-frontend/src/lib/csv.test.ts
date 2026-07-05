import { describe, it, expect } from "vitest";
import { toCsv, csvSlug } from "./csv";

const BOM = "﻿";

describe("toCsv", () => {
  it("prepends a UTF-8 BOM so Excel reads accents correctly", () => {
    expect(toCsv(["a"], [])).toBe(`${BOM}a`);
  });

  it("writes the header first, then rows, separated by CRLF", () => {
    const out = toCsv(["h1", "h2"], [["a", "b"], ["c", "d"]]);
    expect(out).toBe(`${BOM}h1,h2\r\na,b\r\nc,d`);
  });

  it("renders numbers without quotes", () => {
    expect(toCsv(["n"], [[42], [3.5]])).toBe(`${BOM}n\r\n42\r\n3.5`);
  });

  it("quotes and doubles inner quotes", () => {
    expect(toCsv(['say "hi"'], [])).toBe(`${BOM}"say ""hi"""`);
  });

  it("quotes fields containing the separator", () => {
    expect(toCsv(["12 mm, heavy"], [])).toBe(`${BOM}"12 mm, heavy"`);
  });

  it("quotes fields containing newlines", () => {
    expect(toCsv(["line1\nline2"], [])).toBe(`${BOM}"line1\nline2"`);
  });

  it("renders null/undefined as empty cells", () => {
    expect(toCsv([null, undefined, ""], [])).toBe(`${BOM},,`);
  });

  it("supports a custom separator and quotes accordingly", () => {
    // With ';' the comma is safe (no quoting) but a semicolon forces quotes.
    expect(toCsv(["a,b", "c;d"], [], ";")).toBe(`${BOM}a,b;"c;d"`);
  });

  it("does not quote plain values", () => {
    expect(toCsv(["Hamburg", "16", "SW"], [])).toBe(`${BOM}Hamburg,16,SW`);
  });
});

describe("csvSlug", () => {
  it("lowercases and hyphenates", () => {
    expect(csvSlug("New York")).toBe("new-york");
  });
  it("strips diacritics", () => {
    expect(csvSlug("München")).toBe("munchen");
    expect(csvSlug("Frankfurt am Main")).toBe("frankfurt-am-main");
  });
  it("collapses runs of non-alphanumerics and trims hyphens", () => {
    expect(csvSlug("  --A_B..C--  ")).toBe("a-b-c");
  });
  it("falls back to 'export' for empty or symbol-only input", () => {
    expect(csvSlug("")).toBe("export");
    expect(csvSlug("!!!")).toBe("export");
  });
});
