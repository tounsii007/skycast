"use client";
import { Download } from "lucide-react";
import { toCsv, csvSlug, type CsvCell } from "@/lib/csv";

// Thin client shell: turns a server-built header + rows into a CSV file and triggers a
// download. All serialization lives in lib/csv (unit-tested); this only wires up the Blob.
// The .csv (UTF-8 + BOM) opens directly in Excel, Numbers, LibreOffice and Google Sheets.
export function ExportButton({ header, rows, filenameBase, label }: {
  header: CsvCell[];
  rows: CsvCell[][];
  filenameBase: string;
  label: string;
}) {
  const onExport = () => {
    const csv = toCsv(header, rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${csvSlug(filenameBase)}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={onExport}
      data-tooltip={label}
      aria-label={label}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-ink-muted transition hover:bg-white/[0.08] hover:text-ink"
    >
      <Download className="h-3.5 w-3.5" /> CSV
    </button>
  );
}
