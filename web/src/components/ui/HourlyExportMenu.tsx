"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { toCsv, type CsvCell } from "@/lib/csv";
import { hourlyJson, hourlyXml, hourlyPdfLines } from "@/lib/hourly-export";
import { textTablePdf } from "@/lib/pdf";
import { slugify } from "@/lib/slug";
import type { HourPoint } from "@/lib/types";

// Turns the hourly table into a downloadable file in four formats. CSV/JSON/XML/PDF all
// carry the SAME complete data (metric SI); the serializers live in lib (unit-tested) and
// this shell just wires a menu + triggers the download. Styled with the app's own tokens.
function download(bytes: BlobPart | Uint8Array, mime: string, filename: string) {
  const blob = new Blob([bytes as BlobPart], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function HourlyExportMenu({
  hours,
  csvHeader,
  csvRows,
  place,
  title,
}: {
  hours: HourPoint[];
  csvHeader: CsvCell[];
  csvRows: CsvCell[][];
  place: string;
  title: string;
}) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const base = `${slugify(place) || "hourly"}-${new Date().toISOString().slice(0, 10)}`;
  const items: Array<{ key: string; run: () => void }> = [
    { key: "CSV", run: () => download(toCsv(csvHeader, csvRows), "text/csv;charset=utf-8", `${base}.csv`) },
    { key: "JSON", run: () => download(hourlyJson(hours, place), "application/json;charset=utf-8", `${base}.json`) },
    { key: "XML", run: () => download(hourlyXml(hours, place), "application/xml;charset=utf-8", `${base}.xml`) },
    {
      key: "PDF",
      run: () =>
        download(
          textTablePdf({ title: place, subtitle: title, lines: hourlyPdfLines(csvRows) }),
          "application/pdf",
          `${base}.pdf`,
        ),
    },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("act.export")}
        className="inline-flex items-center gap-1.5 rounded-full border border-strong bg-veil px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:text-ink"
      >
        <Download className="size-3.5" /> {t("act.export")}
        <ChevronDown className={`size-3 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div
          role="menu"
          aria-label={t("act.export")}
          className="absolute end-0 top-full z-50 mt-1.5 w-28 rounded-xl border border-border bg-menu p-1 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
        >
          {items.map((it) => (
            <button
              key={it.key}
              role="menuitem"
              type="button"
              onClick={() => {
                it.run();
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-start text-xs font-medium text-ink-soft transition hover:bg-veil hover:text-ink"
            >
              {it.key}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
