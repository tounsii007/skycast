import { describe, expect, it } from "vitest";
import { imagePagesPdf } from "./pdf";

describe("imagePagesPdf", () => {
  it("writes binary image streams and byte-correct object offsets across pages", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x80, 0xff, 0xd9]);
    const image = { jpeg, width: 1684, height: 1190, text: [{ value: "قم", x: 10, y: 10, size: 12, width: 20 }] };
    const pdf = Buffer.from(imagePagesPdf([image, image], 842, 595));
    const source = pdf.toString("latin1");
    expect(source).toContain("/Count 2 /Kids [4 0 R 7 0 R]");
    expect(source).toContain("/ActualText <FEFF06420645>");
    expect(source).toContain("/MediaBox [0 0 842 595]");
    const xref = Number(source.match(/startxref\n(\d+)/)?.[1]);
    expect(pdf.subarray(xref, xref + 4).toString()).toBe("xref");
    const offsets = Array.from(source.matchAll(/^(\d{10}) 00000 n $/gm), match => Number(match[1]));
    expect(offsets).toHaveLength(9);
    offsets.forEach((offset, i) => expect(pdf.subarray(offset, offset + 7).toString()).toBe(`${i + 1} 0 obj`));
    expect(pdf.indexOf(jpeg)).toBeGreaterThan(offsets[4]);
    expect(pdf.lastIndexOf(jpeg)).toBeGreaterThan(offsets[7]);
  });
});
