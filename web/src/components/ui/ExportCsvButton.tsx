"use client";

import { Download } from "lucide-react";
import { toCsv, type CsvCell } from "@/lib/csv";
import { slugify } from "@/lib/slug";
import { Tip } from "@/components/ui/chart-tooltip";

// Thin client shell: turns a header + rows into a CSV file and triggers a download. All
// serialization lives in lib/csv (unit-tested). Styled with the app's own tokens (glass veil,
// ink text, Tip tooltip) so it matches Weathervio's UI rather than introducing a new look.
export function ExportCsvButton({ header, rows, filenameBase, label }: {
  header: CsvCell[];
  rows: CsvCell[][];
  filenameBase: string;
  label: string;
}) {
  const onExport = () => {
    const blob = new Blob([toCsv(header, rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(filenameBase) || "export"}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <Tip label={label}>
      <button
        type="button"
        onClick={onExport}
        aria-label={label}
        className="inline-flex items-center gap-1.5 rounded-full border border-strong bg-veil px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:text-ink"
      >
        <Download className="size-3.5" /> CSV
      </button>
    </Tip>
  );
}
