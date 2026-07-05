import { describe, it, expect } from "vitest";
import { toCsv } from "./csv";

const BOM = "﻿";

describe("toCsv", () => {
  it("prepends a UTF-8 BOM so Excel reads accents correctly", () => {
    expect(toCsv(["a"], [])).toBe(`${BOM}a`);
  });

  it("writes the header first, then rows, separated by CRLF", () => {
    expect(toCsv(["h1", "h2"], [["a", "b"], ["c", "d"]])).toBe(`${BOM}h1,h2\r\na,b\r\nc,d`);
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
    expect(toCsv(["a,b", "c;d"], [], ";")).toBe(`${BOM}a,b;"c;d"`);
  });

  it("does not quote plain values", () => {
    expect(toCsv(["Hamburg", "16", "SW"], [])).toBe(`${BOM}Hamburg,16,SW`);
  });
});
