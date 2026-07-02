"use client";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

// Live local clock for the displayed city, ticking every second in the city's own
// timezone (IANA name from the Open-Meteo response). Renders nothing on the server to
// avoid a hydration mismatch, then starts on the client.
export function LocalClock({ timeZone, locale = "de", className = "" }: { timeZone?: string; locale?: string; className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const tz = timeZone && timeZone !== "auto" ? timeZone : undefined;
  let time = "";
  let date = "";
  if (now) {
    try {
      time = new Intl.DateTimeFormat(locale, { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
      date = new Intl.DateTimeFormat(locale, { timeZone: tz, weekday: "short", day: "2-digit", month: "short" }).format(now);
    } catch {
      time = now.toLocaleTimeString(locale, { hour12: false });
    }
  }

  const label = getDict(isLocale(locale) ? locale : "de").ui.localTime;

  return (
    <div className={`glass inline-flex items-center gap-2.5 rounded-xl px-3 py-2 ${className}`} suppressHydrationWarning>
      <Clock className="h-4 w-4 shrink-0 text-cyan" />
      <div className="leading-tight">
        <div className="text-[10px] uppercase tracking-wide text-ink-muted">{label}</div>
        <div className="font-semibold tabular-nums text-ink" style={{ minWidth: "5.5rem" }}>
          {time || "—:—:—"}
          {date && <span className="ml-2 text-xs font-normal text-ink-muted">{date}</span>}
        </div>
      </div>
    </div>
  );
}
