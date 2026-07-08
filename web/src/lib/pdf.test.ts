import { describe, it, expect } from "vitest";
import { textTablePdf } from "./pdf";

const dec = (bytes: Uint8Array) => new TextDecoder("latin1").decode(bytes);

describe("textTablePdf — dependency-free PDF bytes", () => {
  it("produces a structurally valid PDF (header, xref, trailer, EOF)", () => {
    const pdf = textTablePdf({ title: "Marburg", subtitle: "Hourly forecast", lines: ["a b c", "1 2 3"] });
    const s = dec(pdf);
    expect(s.startsWith("%PDF-1.")).toBe(true);
    expect(s).toContain("/Type /Catalog");
    expect(s).toContain("/Type /Pages");
    expect(s).toContain("/BaseFont /Courier");
    expect(s).toContain("xref");
    expect(s).toContain("trailer");
    expect(s.trimEnd().endsWith("%%EOF")).toBe(true);
  });

  it("has a byte-accurate xref (offsets point at each 'N 0 obj')", () => {
    const pdf = textTablePdf({ title: "T", lines: ["x"] });
    const s = dec(pdf);
    const startxref = Number(s.match(/startxref\s+(\d+)/)![1]);
    expect(s.slice(startxref, startxref + 4)).toBe("xref");
    // Parse the xref offsets and check each points at "<n> 0 obj".
    const xrefBody = s.slice(startxref).split("trailer")[0];
    const entries = [...xrefBody.matchAll(/(\d{10}) (\d{5}) (f|n)/g)];
    let obj = 0;
    for (const [, off, , kind] of entries) {
      if (kind === "n") expect(s.slice(Number(off)).startsWith(`${obj} 0 obj`)).toBe(true);
      obj++;
    }
  });

  it("embeds the content and paginates a long table across multiple pages", () => {
    const many = Array.from({ length: 200 }, (_, i) => `row ${i} value`);
    const pdf = textTablePdf({ title: "Big", lines: many });
    const s = dec(pdf);
    const pageCount = Number(s.match(/\/Count (\d+)/)![1]);
    expect(pageCount).toBeGreaterThan(1); // 200 rows spill past one page
    expect(s).toContain("(row 0 value) Tj");
    expect(s).toContain("(row 199 value) Tj");
  });

  it("folds non-ASCII so Courier stays legible (Zürich → Zurich)", () => {
    const pdf = textTablePdf({ title: "Zürich", lines: ["Tromsø"] });
    const s = dec(pdf);
    expect(s).toContain("(Zurich) Tj");
    expect(s).toContain("(Tromso) Tj");
  });

  it("still emits a valid one-page PDF for an empty table", () => {
    const pdf = textTablePdf({ title: "Empty", lines: [] });
    const s = dec(pdf);
    expect(s).toContain("/Count 1");
    expect(s.trimEnd().endsWith("%%EOF")).toBe(true);
  });
});
