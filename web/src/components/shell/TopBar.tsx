"use client";

import { useRef, useState } from "react";
import { Bell, Check, ChevronDown, MapPin, Search } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useForecastData } from "@/lib/forecast-context";
import { useLocale, LOCALES, REVIEWED_LOCALES } from "@/lib/i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { Flag } from "@/components/ui/Flag";

function LanguagePicker() {
  const { code, locale, setCode, t } = useLocale();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <button
        ref={triggerRef}
        onClick={() => setOpen((o) => !o)}
        className="glass flex h-[38px] items-center gap-1.5 rounded-2xl px-3 text-sm font-semibold text-ink-soft transition hover:text-ink"
        title={t("lbl.language")}
        aria-label={t("lbl.language")}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Flag code={locale.country} className="text-base" />
        <span className="hidden uppercase sm:inline">{code}</span>
        <ChevronDown className="size-3.5 text-ink-dim" aria-hidden="true" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <ul
            role="listbox"
            aria-label={t("lbl.language")}
            className="absolute end-0 top-[46px] z-50 max-h-[60vh] w-60 overflow-y-auto rounded-2xl glass-strong p-1.5 no-scrollbar"
          >
            <li className="px-3 py-2 text-[11px] font-semibold uppercase tracking-widest text-ink-dim" aria-hidden="true">
              {t("lbl.language")}
            </li>
            {LOCALES.map((l) => (
              <li key={l.code} role="option" aria-selected={l.code === code}>
                <button
                  onClick={() => {
                    setCode(l.code);
                    close();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start text-sm transition hover:bg-white/5"
                >
                  <Flag code={l.country} className="text-base" />
                  <span className="min-w-0 flex-1 truncate text-ink">{l.name}</span>
                  {!REVIEWED_LOCALES.has(l.code) && (
                    <span className="shrink-0 rounded bg-white/8 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-ink-dim">
                      beta
                    </span>
                  )}
                  {l.code === code && <Check className="size-4 shrink-0 text-brand" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function TopBar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { place, units, toggleUnits } = useLocation();
  const { forecast } = useForecastData();
  const { t, code } = useLocale();
  const info = forecast ? weatherInfo(forecast.current.weatherCode) : null;

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 px-4 py-3.5 sm:px-6 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-gradient-to-b before:from-bg/95 before:via-bg/80 before:to-transparent before:backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-2 text-sm">
        <MapPin className="size-4 shrink-0 text-brand" />
        <span className="truncate font-semibold text-ink">{localizedCity(place.name, code)}</span>
        <span className="hidden truncate text-ink-dim sm:inline">
          {[place.admin1, localizedCountry(place.countryCode, code, place.country)].filter(Boolean).join(", ")}
        </span>
        {info && (
          <span className="ms-1 hidden rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-ink-soft md:inline">
            {conditionLabel(info.kind, code)}
          </span>
        )}
      </div>

      <div className="ms-auto flex items-center gap-2">
        <button
          onClick={onOpenSearch}
          aria-label={t("act.search")}
          className="glass flex items-center gap-2 rounded-2xl px-3.5 py-2 text-sm text-ink-soft transition hover:text-ink"
        >
          <Search className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t("act.search")}</span>
        </button>

        <LanguagePicker />

        <button
          onClick={toggleUnits}
          className="glass grid h-[38px] place-items-center rounded-2xl px-3 text-sm font-semibold text-ink-soft transition hover:text-ink"
          aria-label={units === "metric" ? t("aria.toFahrenheit") : t("aria.toCelsius")}
          aria-pressed={units === "imperial"}
        >
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className={units === "metric" ? "text-brand" : ""}>°C</span>
            <span className="text-ink-dim">/</span>
            <span className={units === "imperial" ? "text-brand" : ""}>°F</span>
          </span>
        </button>

        <button
          aria-label={t("aria.notifications")}
          className="glass relative grid size-[38px] place-items-center rounded-2xl text-ink-soft transition hover:text-ink"
        >
          <Bell className="size-4" aria-hidden="true" />
          <span className="absolute end-2.5 top-2.5 size-1.5 rounded-full bg-bad" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
