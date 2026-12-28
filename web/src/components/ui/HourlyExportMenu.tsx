"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, Download } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { toCsv, type CsvCell } from "@/lib/csv";
import { hourlyCsvRows, hourlyJson, hourlyXml, hourlyPdfTable } from "@/lib/hourly-export";
import { downloadFile } from "@/lib/download-file";
import { slugify } from "@/lib/slug";
import type { HourPoint } from "@/lib/types";

const FORMATS = ["CSV", "JSON", "XML", "PDF"] as const;
type Format = typeof FORMATS[number];

export function HourlyExportMenu({
  hours,
  csvHeader,
  timezone,
  place,
  placeLabel,
}: {
  hours: HourPoint[];
  csvHeader: CsvCell[];
  timezone: string;
  place: string;
  placeLabel: string;
}) {
  const { t, code } = useLocale();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const initialItem = useRef(0);

  const closeAndRestore = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')[initialItem.current]?.focus();
    const outside = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  async function exportFile(format: Format) {
    closeAndRestore();
    setFailed(false);
    const base = (slugify(place) || "hourly") + "-" + new Date().toISOString().slice(0, 10);
    try {
      if (format === "CSV") {
        downloadFile(toCsv(csvHeader, hourlyCsvRows(hours, timezone)), "text/csv;charset=utf-8", base + ".csv");
      } else if (format === "JSON") {
        downloadFile(hourlyJson(hours, place, timezone), "application/json;charset=utf-8", base + ".json");
      } else if (format === "XML") {
        downloadFile(hourlyXml(hours, place, timezone), "application/xml;charset=utf-8", base + ".xml");
      } else {
        const { makeHourlyPdf } = await import("@/lib/hourly-pdf");
        const rows = hourlyCsvRows(hours, timezone);
        const pdf = await makeHourlyPdf({
          title: placeLabel,
          subtitle: [t("home.d.hourly"), timezone].filter(Boolean).join(" · "),
          note: rows.some(row => row[14] === "true") ? t("home.rainEstimate") : undefined,
          rtl: code === "ar" || code === "fa",
          ...hourlyPdfTable(csvHeader, rows),
        });
        downloadFile(pdf, "application/pdf", base + ".pdf");
      }
    } catch {
      setFailed(true);
    }
  }

  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") {
      // Return to the trigger before the browser continues in the tab direction.
      closeAndRestore();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeAndRestore();
      return;
    }
    const items = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else if (event.key === "ArrowDown") next = (current + 1) % items.length;
    else if (event.key === "ArrowUp") next = (current + items.length - 1) % items.length;
    else return;
    event.preventDefault();
    items[next]?.focus();
  };

  return (
    <div className="relative shrink-0" ref={wrapper} onBlur={(event) => {
      if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button
        ref={trigger}
        type="button"
        onClick={() => { initialItem.current = 0; setOpen(value => !value); }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          initialItem.current = event.key === "ArrowUp" ? FORMATS.length - 1 : 0;
          setOpen(true);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={t("act.export")}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-strong bg-veil px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
      >
        <Download className="size-3.5" aria-hidden="true" /> {t("act.export")}
        <ChevronDown className={open ? "size-3 rotate-180 transition-transform" : "size-3 transition-transform"} aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menu}
          id={menuId}
          role="menu"
          aria-label={t("act.export")}
          onKeyDown={onMenuKey}
          className="absolute end-0 top-full z-50 mt-1.5 w-max min-w-28 rounded-xl border border-border bg-menu p-1 shadow-xl"
        >
          {FORMATS.map((format) => (
            <button
              key={format}
              role="menuitem"
              type="button"
              tabIndex={-1}
              onClick={() => { void exportFile(format); }}
              className="flex min-h-11 w-full items-center rounded-lg px-2.5 py-1.5 text-start text-sm font-medium text-ink-soft hover:bg-veil hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
            >
              {format}
            </button>
          ))}
        </div>
      )}
      {failed && <p role="alert" className="mt-1 text-xs text-ink-soft">{t("error.retry")}</p>}
    </div>
  );
}
