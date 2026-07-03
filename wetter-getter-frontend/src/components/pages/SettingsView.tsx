"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { useSettings } from "@/components/providers/Settings";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { Dict } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { LOCALES, LOCALE_META } from "@/i18n/config";
import { Flag, LOCALE_FLAG } from "@/components/ui/Flag";
import { Toggle } from "@/components/ui/Toggle";
import { APP_VERSION } from "@/lib/version";
import { useRouter, usePathname } from "next/navigation";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between py-3"><span className="text-sm text-ink">{label}</span>{children}</div>;
}

function Seg<T extends string>({ value, options, onChange }: { value: T; options: { v: T; l: React.ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-lg border border-white/10 bg-white/[0.04] p-0.5">
      {options.map((o, i) => (
        <button key={i} onClick={() => onChange(o.v)}
          className={cn("flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition", value === o.v ? "bg-primary text-white shadow-glow" : "text-ink-muted hover:text-ink")}>
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function SettingsView({ dict, locale }: { dict: Dict; locale: Locale }) {
  const s = useSettings();
  const router = useRouter();
  const pathname = usePathname();
  const [notif, setNotif] = useState({ warnings: true, daily: true, pollen: false, autoUpdate: true, wifi: true });
  const st = dict.settings;

  function switchLocale(l: Locale) {
    const parts = pathname.split("/"); parts[1] = l; router.push(parts.join("/"));
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <Card className="card-pad" hover={false}>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-ink-muted">{st.general}</h2>
        <div className="divide-y divide-white/[0.06]">
          <Row label={st.unit}>
            <Seg value={s.unit} onChange={s.setUnit} options={[{ v: "c", l: "°C" }, { v: "f", l: "°F" }]} />
          </Row>
          <Row label={st.windUnit}>
            <Seg value={s.wind} onChange={s.setWind} options={[{ v: "kmh", l: "km/h" }, { v: "mph", l: "mph" }]} />
          </Row>
          <div className="py-3">
            <span className="text-sm text-ink">{dict.common.language}</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
              {LOCALES.map((l) => {
                const active = l === locale;
                return (
                  <button
                    key={l}
                    onClick={() => switchLocale(l)}
                    aria-pressed={active}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition",
                      active
                        ? "border-primary/60 bg-primary/15 shadow-glow"
                        : "border-white/[0.08] bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"
                    )}
                  >
                    <Flag code={LOCALE_FLAG[l]} className="text-lg" />
                    <span className="min-w-0">
                      <span className={cn("block truncate text-[13px] font-semibold", active ? "text-ink" : "text-ink-muted")}>
                        {LOCALE_META[l].label}
                      </span>
                      <span className="block text-[10px] uppercase tracking-wide text-ink-muted/70">{l}</span>
                    </span>
                    {active && <Check className="ml-auto h-4 w-4 shrink-0 text-cyan" />}
                  </button>
                );
              })}
            </div>
          </div>
          <Row label={st.theme}>
            <Seg value={s.theme} onChange={s.setTheme} options={[{ v: "dark", l: st.dark }, { v: "light", l: st.light }, { v: "system", l: st.system }]} />
          </Row>
        </div>
      </Card>

      <Card className="card-pad" hover={false}>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-ink-muted">{st.notifications}</h2>
        <div className="divide-y divide-white/[0.06]">
          <Row label={st.warnings}><Toggle on={notif.warnings} onChange={() => setNotif((n) => ({ ...n, warnings: !n.warnings }))} /></Row>
          <Row label={st.dailyForecast}><Toggle on={notif.daily} onChange={() => setNotif((n) => ({ ...n, daily: !n.daily }))} /></Row>
          <Row label={st.pollenAlerts}><Toggle on={notif.pollen} onChange={() => setNotif((n) => ({ ...n, pollen: !n.pollen }))} /></Row>
        </div>
      </Card>

      <Card className="card-pad" hover={false}>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-ink-muted">{st.dataUpdate}</h2>
        <div className="divide-y divide-white/[0.06]">
          <Row label={st.autoUpdate}><Toggle on={notif.autoUpdate} onChange={() => setNotif((n) => ({ ...n, autoUpdate: !n.autoUpdate }))} /></Row>
          <Row label={st.wifiPreferred}><Toggle on={notif.wifi} onChange={() => setNotif((n) => ({ ...n, wifi: !n.wifi }))} /></Row>
        </div>
      </Card>

      <Card className="card-pad" hover={false}>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-ink-muted">{st.about}</h2>
        <Row label={`${dict.brand}.de`}><span className="text-sm text-ink-muted">{st.version} {APP_VERSION}</span></Row>
      </Card>
    </div>
  );
}
