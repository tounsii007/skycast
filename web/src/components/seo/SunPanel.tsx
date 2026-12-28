import { IconTile } from "@/components/ui/IconTile";
import { ACCENTS, tint } from "@/lib/colors";
import { apStr } from "@/lib/seo/airport-locales";
import type { PageLang } from "@/lib/seo/i18n-seo";
import { clockMinutes, uvBand } from "@/lib/units";
import { sunWindows } from "@/lib/seo/aviation-ops";
import { SunArc } from "@/components/seo/SunArc";
import { Sunrise, Sunset, Sun, Moon, Eye } from "lucide-react";
import { numRange } from "@/lib/i18n-punctuation";

const hhmm = (min: number) => {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

// Iteration 4 — the "Sun & light" panel: a live daylight arc plus the golden-/blue-hour windows,
// the UV band and a low-sun pilot-glare caution. Server-rendered; the only live piece is the sun
// marker inside <SunArc/>. Golden/blue windows are absolute times, so they stay correct regardless
// of the ISR cache age. sunriseIso/sunsetIso are the local-time strings from the daily forecast.
export function SunPanel({ lang, sunriseIso, sunsetIso, uvMax, tz }: {
  lang: PageLang;
  sunriseIso: string;
  sunsetIso: string;
  uvMax: number;
  tz: string;
}) {
  const s = (k: string, v?: Record<string, string | number>) => apStr(lang, k, v);
  const rise = clockMinutes(sunriseIso);
  const set = clockMinutes(sunsetIso);
  if (rise == null || set == null) return null;
  const w = sunWindows(rise, set, rise); // windows only (now-independent)
  const uv = uvBand(uvMax, lang);

  const riseStr = hhmm(rise);
  const setStr = hhmm(set);
  // Daylight length (h m) — shown at the crown of the arc. Wrap-safe for polar edge cases.
  const dayMin = (((set - rise) % 1440) + 1440) % 1440;
  const daylightLabel = `${Math.floor(dayMin / 60)}h ${dayMin % 60}m`;

  const rows: Array<{ Icon: typeof Sun; label: string; value: string; color: string }> = [
    { Icon: Sunrise, label: s("sunriseLabel"), value: riseStr, color: ACCENTS.mod },
    { Icon: Sunset, label: s("sunsetLabel"), value: setStr, color: ACCENTS.hot },
    { Icon: Sun, label: s("sunGolden"), value: `${numRange(hhmm(w.goldenAM[0]), hhmm(w.goldenAM[1]), lang)} · ${numRange(hhmm(w.goldenPM[0]), hhmm(w.goldenPM[1]), lang)}`, color: ACCENTS.warn },
    { Icon: Moon, label: s("sunBlue"), value: `${numRange(hhmm(w.blueAM[0]), hhmm(w.blueAM[1]), lang)} · ${numRange(hhmm(w.bluePM[0]), hhmm(w.bluePM[1]), lang)}`, color: ACCENTS.info },
  ];

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="sun-panel-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="sun-panel-title" className="text-sm font-semibold text-ink">{s("sunTitle")}</h2>
        <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: tint(uv.color, 14), color: uv.color }}>
          {s("sunUv")} {Math.round(uvMax)} · {uv.label}
        </span>
      </div>

      <div className="mt-2">
        <SunArc sunriseMin={rise} sunsetMin={set} tz={tz} riseLabel={riseStr} setLabel={setStr} daylightLabel={daylightLabel} />
      </div>

      <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {rows.map(({ Icon, label, value, color }) => (
          <div
            key={label}
            className="relative min-w-0 rounded-2xl pe-3 ps-14 py-2.5"
            style={{ background: `linear-gradient(180deg, ${tint(color, 10)}, ${tint(color, 3)})`, border: `1px solid ${tint(color, 16)}` }}
          >
              <dt className="text-[11px] font-medium text-ink-dim">
                <span className="absolute start-3 top-1/2 -translate-y-1/2"><IconTile icon={Icon} color={color} size="md" /></span>
                {label}
              </dt>
              <dd className="tnum truncate text-sm font-semibold" style={{ color }} dir="ltr">{value}</dd>
          </div>
        ))}
      </dl>

      {/* Low-sun glare caution — golden hour = sun near the horizon = reduced forward visibility. */}
      <div className="mt-3 inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs" style={{ background: tint(ACCENTS.warn, 10), color: ACCENTS.warn }}>
        <Eye className="size-4 shrink-0" aria-hidden="true" />{s("sunGlare")}
      </div>
    </section>
  );
}
