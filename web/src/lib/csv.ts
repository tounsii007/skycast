// Pure CSV serialization for table exports (e.g. the hourly forecast table). Kept
// side-effect-free so the download button stays a thin shell and the escaping rules are
// unit-tested. Fields containing the separator, a quote, or a newline are wrapped in double
// quotes with inner quotes doubled (RFC 4180). A UTF-8 BOM is prepended so Excel opens
// accented characters (ä, ö, °, …) correctly; rows use CRLF for spreadsheet compatibility.

export type CsvCell = string | number | null | undefined;

export function toCsv(header: CsvCell[], rows: CsvCell[][], sep = ","): string {
  const esc = (v: CsvCell): string => {
    const s = v == null ? "" : String(v);
    return s.includes(sep) || /["\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const line = (r: CsvCell[]) => r.map(esc).join(sep);
  return "﻿" + [header, ...rows].map(line).join("\r\n");
}
