// Minimal, dependency-free PDF generator for tabular data exports. Produces a valid,
// multi-page PDF using the built-in Courier font (no font embedding), so the hourly
// table can be downloaded as a real .pdf without pulling in a heavy library. It is NOT
// a general renderer — it lays out monospaced text lines with automatic pagination,
// which is exactly what a fixed-width data table needs.

const ENC = new TextEncoder();

// Courier (a Type1 base font) uses StandardEncoding, so non-Latin bytes render wrong.
// Fold diacritics to ASCII (Zürich → Zurich) and drop anything still non-printable, so
// the output is always legible and the byte offsets stay predictable.
// Letters that are NOT base+diacritic (so NFKD leaves them intact) get an explicit
// transliteration; everything else folds via NFKD, then any remaining non-printable
// byte becomes "?".
const SPECIAL: Record<string, string> = {
  "ø": "o", "Ø": "O", "æ": "ae", "Æ": "AE", "œ": "oe", "Œ": "OE", "ß": "ss",
  "ł": "l", "Ł": "L", "đ": "d", "Đ": "D", "þ": "th", "Þ": "Th", "ð": "d", "Ð": "D", "ı": "i",
};
function asciiFold(s: string): string {
  return s
    .replace(/[øØæÆœŒßłŁđĐþÞðÐı]/g, (ch) => SPECIAL[ch] ?? ch)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\x20-\x7e]/g, "?");
}

// Escape a string for a PDF literal ( … ).
function lit(s: string): string {
  return asciiFold(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export interface PdfDoc {
  title: string;
  subtitle?: string;
  /** Monospaced content lines — already column-padded by the caller. */
  lines: string[];
}

/**
 * Render a title + optional subtitle + monospaced text lines to PDF bytes (Letter,
 * portrait, auto-paginated). Returns the raw file bytes ready for a Blob download.
 */
export function textTablePdf({ title, subtitle, lines }: PdfDoc): Uint8Array {
  const W = 612, H = 792, M = 40;
  const titleSize = 15, metaSize = 9, rowSize = 8, lh = 10.5;
  const top = H - M;
  const bottom = M;
  // First page reserves room for the title (+ subtitle); rows fill the rest.
  const headerBlock = titleSize + 6 + (subtitle ? metaSize + 8 : 8);
  const rowsFirst = Math.max(1, Math.floor((top - headerBlock - bottom) / lh));
  const rowsRest = Math.max(1, Math.floor((top - bottom) / lh));

  // Paginate: fewer rows on page 1 (header eats space), more on the rest.
  const pages: string[][] = [];
  if (lines.length === 0) {
    pages.push([]);
  } else {
    pages.push(lines.slice(0, rowsFirst));
    for (let i = rowsFirst; i < lines.length; i += rowsRest) pages.push(lines.slice(i, i + rowsRest));
  }

  const contentFor = (pageLines: string[], first: boolean): string => {
    let y = top;
    const p: string[] = ["BT"];
    if (first) {
      p.push(`/F1 ${titleSize} Tf`, `1 0 0 1 ${M} ${y} Tm`, `(${lit(title)}) Tj`);
      y -= titleSize + 6;
      if (subtitle) {
        p.push(`/F1 ${metaSize} Tf`, `1 0 0 1 ${M} ${y} Tm`, `(${lit(subtitle)}) Tj`);
        y -= metaSize + 8;
      } else {
        y -= 8;
      }
    }
    p.push(`/F1 ${rowSize} Tf`);
    for (const line of pageLines) {
      p.push(`1 0 0 1 ${M} ${y} Tm`, `(${lit(line)}) Tj`);
      y -= lh;
    }
    p.push("ET");
    return p.join("\n");
  };

  // Object numbers: 1 Catalog, 2 Pages, 3 Font, then (page, content) pairs.
  const objs: string[] = [];
  const pageNums: number[] = [];
  const contentNums: number[] = [];
  let next = 4;
  for (let i = 0; i < pages.length; i++) {
    pageNums.push(next++);
    contentNums.push(next++);
  }
  const total = next - 1;

  objs[1] = `<< /Type /Catalog /Pages 2 0 R >>`;
  objs[2] = `<< /Type /Pages /Count ${pages.length} /Kids [${pageNums.map((p) => `${p} 0 R`).join(" ")}] >>`;
  objs[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>`;
  for (let i = 0; i < pages.length; i++) {
    objs[pageNums[i]] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] ` +
      `/Resources << /Font << /F1 3 0 R >> >> /Contents ${contentNums[i]} 0 R >>`;
    const stream = contentFor(pages[i], i === 0);
    objs[contentNums[i]] = `<< /Length ${ENC.encode(stream).length} >>\nstream\n${stream}\nendstream`;
  }

  // Serialize with a byte-accurate xref table.
  let body = "%PDF-1.4\n";
  const offsets = new Array(total + 1).fill(0);
  for (let i = 1; i <= total; i++) {
    offsets[i] = ENC.encode(body).length;
    body += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xrefStart = ENC.encode(body).length;
  body += `xref\n0 ${total + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= total; i++) body += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  body += `trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return ENC.encode(body);
}
