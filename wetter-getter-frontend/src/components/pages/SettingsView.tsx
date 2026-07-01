"use client";
import { useState } from "react";
import { useSettings } from "@/components/providers/Settings";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { Dict } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { LOCALE_META, LOCALES } from "@/i18n/config";
import { useRouter, usePathname } from "next/navigation";

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={onClick}
      className={cn("relative h-6 w-11 rounded-full border border-white/10 transition", on ? "bg-primary" : "bg-white/15")}>
      <span className={cn("absolute top-0.5 h-[18px] w-[18px] rounded-full bg-white transition-transform", on ? "translate-x-[22px]" : "translate-x-1")} />
    </button>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between py-3"><span className="text-sm text-ink">{label}</span>{children}</div>;
}

function Seg<T extends string>({ value, options, onChange }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-lg border border-white/10 bg-white/[0.04] p-0.5">
      {options.map((o) => (
        <button key={o.v} onClick={() => onChange(o.v)}
          className={cn("rounded-md px-3 py-1 text-xs font-medium transition", value === o.v ? "bg-primary text-white" : "text-ink-muted hover:text-ink")}>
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
    <div className="grid gap-4">
      <Card className="card-pad" hover={false}>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-ink-muted">{st.general}</h2>
        <div className="divide-y divide-white/[0.06]">
          <Row label={st.unit}>
            <Seg value={s.unit} onChange={s.setUnit} options={[{ v: "c", l: "°C" }, { v: "f", l: "°F" }]} />
          </Row>
          <Row label={st.windUnit}>
            <Seg value={s.wind} onChange={s.setWind} options={[{ v: "kmh", l: "km/h" }, { v: "mph", l: "mph" }]} />
          </Row>
          <Row label={dict.common.language}>
            <Seg value={locale} onChange={switchLocale} options={LOCALES.map((l) => ({ v: l, l: LOCALE_META[l].flag + " " + l.toUpperCase() }))} />
          </Row>
          <Row label={st.theme}>
            <Seg value={s.theme} onChange={s.setTheme} options={[{ v: "dark", l: st.dark }, { v: "light", l: st.light }, { v: "system", l: st.system }]} />
          </Row>
        </div>
      </Card>

      <Card className="card-pad" hover={false}>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-ink-muted">{st.notifications}</h2>
        <div className="divide-y divide-white/[0.06]">
          <Row label={st.warnings}><Toggle on={notif.warnings} onClick={() => setNotif((n) => ({ ...n, warnings: !n.warnings }))} /></Row>
          <Row label={st.dailyForecast}><Toggle on={notif.daily} onClick={() => setNotif((n) => ({ ...n, daily: !n.daily }))} /></Row>
          <Row label={st.pollenAlerts}><Toggle on={notif.pollen} onClick={() => setNotif((n) => ({ ...n, pollen: !n.pollen }))} /></Row>
        </div>
      </Card>

      <Card className="card-pad" hover={false}>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-ink-muted">{st.dataUpdate}</h2>
        <div className="divide-y divide-white/[0.06]">
          <Row label={st.autoUpdate}><Toggle on={notif.autoUpdate} onClick={() => setNotif((n) => ({ ...n, autoUpdate: !n.autoUpdate }))} /></Row>
          <Row label={st.wifiPreferred}><Toggle on={notif.wifi} onClick={() => setNotif((n) => ({ ...n, wifi: !n.wifi }))} /></Row>
        </div>
      </Card>

      <Card className="card-pad" hover={false}>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-ink-muted">{st.about}</h2>
        <Row label={`${dict.brand}.de`}><span className="text-sm text-ink-muted">{st.version} 1.0.0</span></Row>
      </Card>
    </div>
  );
}
