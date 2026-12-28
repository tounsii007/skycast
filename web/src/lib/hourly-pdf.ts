import { imagePagesPdf, type PdfImagePage, type PdfText } from "./pdf";

const WIDTH = 842;
const HEIGHT = 595;
const MARGIN = 30;
const SCALE = 2;
const ROW_HEIGHT = 18;
const LEADING = 12;
const FONT = '"WeatherExportArabic", Arial, "Noto Sans CJK", "Yu Gothic", "Microsoft YaHei", "Malgun Gothic", sans-serif';

interface HourlyPdfOptions {
  title: string;
  subtitle: string;
  note?: string;
  columns: string[];
  rows: string[][];
  rtl: boolean;
}

function wrapHeader(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

let arabicFont: Promise<FontFace> | undefined;

async function jpegFromCanvas(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.9));
  if (blob?.type !== "image/jpeg") throw new Error("Unable to encode PDF page");
  return new Uint8Array(await blob.arrayBuffer());
}

export async function makeHourlyPdf({ title, subtitle, note, columns, rows, rtl }: HourlyPdfOptions): Promise<ArrayBuffer> {
  if (/\p{Script=Arabic}/u.test([title, subtitle, ...columns].join(""))) {
    arabicFont ??= new FontFace("WeatherExportArabic", "url(/fonts/NotoSansArabic-Regular.ttf)").load()
      .then(face => { document.fonts.add(face); return face; })
      .catch(error => { arabicFont = undefined; throw error; });
    // Platform fallback fonts still support shaping if the bundled font is unavailable offline.
    await arabicFont.catch(() => {});
  }

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * SCALE;
  canvas.height = HEIGHT * SCALE;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("A 2D context is required for PDF export");
  const ctx = context;
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = "middle";

  const tableWidth = WIDTH - 2 * MARGIN;
  const timeWidth = 116;
  ctx.font = `600 10px ${FONT}`;
  const weights = columns.slice(1).map(column =>
    Math.min(115, Math.max(50, ...column.split(/\s+/).map(word => ctx.measureText(word).width + 8))),
  );
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const widths = [timeWidth, ...weights.map(weight => (tableWidth - timeWidth) * weight / totalWeight)];
  let columnStart = MARGIN;
  const centers = widths.map(width => {
    const center = columnStart + width / 2;
    columnStart += width;
    return rtl ? WIDTH - center : center;
  });
  const columnWidth = (i: number) => widths[i] - 8;
  const header = columns.map((column, i) => wrapHeader(ctx, column, columnWidth(i)));
  const headerHeight = Math.max(1, ...header.map(lines => lines.length)) * LEADING + 16;
  const headerTop = 90;
  const rowsTop = headerTop + headerHeight;
  const capacity = Math.max(1, Math.floor((HEIGHT - rowsTop - 56) / ROW_HEIGHT));
  const pageCount = Math.max(1, Math.ceil(rows.length / capacity));
  const pages: PdfImagePage[] = [];

  for (let page = 0; page < pageCount; page++) {
    const text: PdfText[] = [];
    function print(value: string, x: number, y: number, size: number, maxWidth: number, displayed = value) {
      ctx.fillText(displayed, x, y, maxWidth);
      const width = Math.min(maxWidth, ctx.measureText(displayed).width);
      const xOffset = ctx.textAlign === "right" ? width : ctx.textAlign === "center" ? width / 2 : 0;
      text.push({ value, x: x - xOffset, y: HEIGHT - y - size / 3, size, width });
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.textAlign = rtl ? "right" : "left";
    ctx.direction = rtl ? "rtl" : "ltr";
    const start = rtl ? WIDTH - MARGIN : MARGIN;
    ctx.fillStyle = "#132638";
    ctx.font = `600 23px ${FONT}`;
    print(title, start, 43, 23, tableWidth);
    ctx.font = `12px ${FONT}`;
    print(subtitle, start, 68, 12, tableWidth);

    ctx.fillStyle = "#e8f0f7";
    ctx.fillRect(MARGIN, headerTop, tableWidth, headerHeight);
    ctx.fillStyle = "#132638";
    ctx.font = `600 10px ${FONT}`;
    ctx.textAlign = "center";
    header.forEach((lines, col) => lines.forEach((line, i) => {
      const y = headerTop + headerHeight / 2 + (i - (lines.length - 1) / 2) * LEADING;
      const displayed = rtl ? line.replace(/\([^()]+\)/g, unit => `\u2066${unit}\u2069`) : line;
      print(line, centers[col], y, 10, columnWidth(col), displayed);
    }));

    ctx.direction = "ltr";
    ctx.font = `10px ${FONT}`;
    rows.slice(page * capacity, (page + 1) * capacity).forEach((row, i) => {
      const y = rowsTop + i * ROW_HEIGHT;
      if (i % 2 === 0) {
        ctx.fillStyle = "#f4f7fa";
        ctx.fillRect(MARGIN, y, tableWidth, ROW_HEIGHT);
      }
      ctx.fillStyle = "#132638";
      row.forEach((value, col) => print(value, centers[col], y + ROW_HEIGHT / 2, 10, columnWidth(col)));
    });
    print(`${page + 1} / ${pageCount}`, WIDTH / 2, HEIGHT - 22, 10, tableWidth);
    if (note) {
      ctx.direction = rtl ? "rtl" : "ltr";
      ctx.textAlign = rtl ? "right" : "left";
      print(note, start, HEIGHT - 42, 10, tableWidth);
    }
    pages.push({ jpeg: await jpegFromCanvas(canvas), width: canvas.width, height: canvas.height, text });
  }
  return imagePagesPdf(pages, WIDTH, HEIGHT);
}
