export interface PdfImagePage {
  jpeg: Uint8Array;
  width: number;
  height: number;
  text?: PdfText[];
}

export interface PdfText {
  value: string;
  x: number;
  y: number;
  size: number;
  width: number;
}

function searchableText({ value, x, y, size, width }: PdfText): string {
  if (!value || width <= 0) return "";
  const actual = value.split("").map(char => char.charCodeAt(0).toString(16).padStart(4, "0")).join("");
  const glyphs = "X".repeat(Array.from(value).length);
  const scale = 100 * width / (glyphs.length * size * 0.6);
  return `/Span << /ActualText <FEFF${actual}> >> BDC BT /F1 ${size} Tf 3 Tr ${scale.toFixed(2)} Tz ` +
    `1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${glyphs}) Tj ET EMC`;
}

/** Use the browser's shaping for appearance and Unicode ActualText for selection and search. */
export function imagePagesPdf(pages: PdfImagePage[], pageWidth: number, pageHeight: number): ArrayBuffer {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets = [0];
  let length = 0;

  function append(value: string | Uint8Array) {
    const bytes = typeof value === "string" ? encoder.encode(value) : value;
    chunks.push(bytes);
    length += bytes.length;
  }

  function object(content: string, stream?: Uint8Array) {
    offsets.push(length);
    append(`${offsets.length - 1} 0 obj\n${content}\n`);
    if (stream) {
      append("stream\n");
      append(stream);
      append("\nendstream\n");
    }
    append("endobj\n");
  }

  append("%PDF-1.4\n%âãÏÓ\n");
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + 3 * i} 0 R`).join(" ")}] >>`);
  object("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>");

  for (const { jpeg, width, height, text } of pages) {
    const imageId = offsets.length + 1;
    const contentsId = imageId + 1;
    const drawing = encoder.encode([
      `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /PageImage Do Q`,
      ...(text?.map(searchableText) ?? []),
    ].join("\n"));
    object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] ` +
      `/Resources << /XObject << /PageImage ${imageId} 0 R >> /Font << /F1 3 0 R >> >> /Contents ${contentsId} 0 R >>`);
    object(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB ` +
      `/BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
    object(`<< /Length ${drawing.length} >>`, drawing);
  }

  const xref = length;
  append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (const offset of offsets.slice(1)) append(`${String(offset).padStart(10, "0")} 00000 n \n`);
  append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);

  const output = new Uint8Array(length);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output.buffer;
}
