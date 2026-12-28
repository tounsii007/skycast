import { ACCENTS, tint } from "@/lib/colors";
import { apKindStr, apStr } from "@/lib/seo/airport-locales";
import type { AirportKind } from "@/lib/seo/airports";
import type { PageLang } from "@/lib/seo/i18n-seo";
import { BCP47 } from "@/lib/seo/i18n-seo";
import { fmtNum } from "@/lib/units";
import { mToFt } from "@/lib/flugwetter";
import { activeRunwayFromKmh, type RunwayData } from "@/lib/seo/airport-runways";
import { Navigation, Mountain, MapPin, Clock, PlaneTakeoff } from "lucide-react";

// Iteration 5 — runway/ICAO/elevation info + the active-runway wind breakdown (head/cross/tailwind),
// from OurAirports data. Server-rendered. Crosswind is coloured by a conservative light-aircraft
// scale (≤15 kt ok, ≤25 kt caution, >25 kt high). Aviation acronyms (ICAO/IATA) stay verbatim.
const xwindColor = (kt: number) => (kt > 25 ? ACCENTS.bad : kt > 15 ? ACCENTS.warn : ACCENTS.good);

export function AirportRunways({ lang, kind, iata, data, lat, lon, tzLabel, windDir, windKmh }: {
  lang: PageLang;
  kind?: AirportKind;
  iata: string;
  data: RunwayData;
  lat: number;
  lon: number;
  tzLabel: string;
  windDir: number;
  windKmh: number;
}) {
  const s = (k: string, v?: Record<string, string | number>) => apKindStr(lang, kind, k, v);
  const bcp = BCP47[lang];
  const n = (x: number, d = 0) => fmtNum(x, bcp, { maximumFractionDigits: d });
  const runways = data.rwy ?? [];
  const calm = windKmh < 2;
  const active = calm ? null : activeRunwayFromKmh(runways, windDir, windKmh);

  // Airport-info chips (ICAO/IATA acronyms verbatim; the rest localized).
  const info: Array<{ Icon: typeof MapPin; label: string; value: string }> = [];
  if (data.icao) info.push({ Icon: PlaneTakeoff, label: "ICAO", value: data.icao });
  info.push({ Icon: PlaneTakeoff, label: "IATA", value: iata.toUpperCase() });
  if (data.elevFt != null) info.push({ Icon: Mountain, label: s("infoElevation"), value: `${n(data.elevFt)} ft · ${n(data.elevFt / mToFt(1))} m` });
  info.push({ Icon: MapPin, label: s("infoCoordinates"), value: `${n(lat, 3)}, ${n(lon, 3)}` });
  info.push({ Icon: Clock, label: s("infoTimezone"), value: tzLabel });
  if (runways.length) info.push({ Icon: Navigation, label: s("infoRunwayCount"), value: n(runways.length) });

  return (
    <>
      {/* ── Airport information ── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="airport-runways-ap-info-title">
        <h2 id="airport-runways-ap-info-title" className="text-sm font-semibold text-ink">{s("apInfoTitle")}</h2>
        <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {info.map(({ Icon, label, value }) => (
            <div key={label} className="inset-surface relative min-w-0 rounded-2xl pe-3 ps-14 py-2.5">
              <dt className="text-[11px] font-medium text-ink-dim">
                <span className="absolute start-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-xl bg-veil"><Icon className="size-4 text-ink-soft" aria-hidden="true" /></span>
                {label}
              </dt>
              <dd className="tnum min-w-0 text-sm font-medium text-ink [overflow-wrap:anywhere] sm:truncate" dir="ltr">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Runways & crosswind ── */}
      {runways.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="airport-runways-title">
          <h2 id="airport-runways-title" className="text-sm font-semibold text-ink">{s("runwaysTitle")}</h2>

          {/* Active-runway wind breakdown — NOT on a closed field.
              The same care as AirportWeatherView's ops panel, which stops one component too
              early: "Aktive Piste · Gegenwind · Seitenwind" is an operating recommendation, and
              six closed fields still carried one. KTI printed a 13,123 ft concrete runway with
              its crosswind under the heading "Kratie" and the badge "Stillgelegt" — that runway
              belongs to Techo International, 176 km away. */}
          {active && kind !== "closed" && (
            <div className="mt-3 rounded-2xl p-4" style={{ background: tint(ACCENTS.info, 8), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.info, 18)}` }}>
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-medium text-ink-dim">{s("rwyActive")}</span>
                <span className="rounded-lg bg-black/30 px-2.5 py-1 font-mono text-base font-bold text-ink" dir="ltr">{active.wind.endIdent ?? apStr(lang, "factVisibilityNone")}</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {(() => {
                  const hw = Math.round(active.wind.headwindKt);
                  const xw = Math.round(active.wind.crosswindKt);
                  const tiles = [
                    hw >= 0
                      ? { label: s("rwyHeadwind"), value: `${n(hw)} kt`, color: ACCENTS.good }
                      : { label: s("rwyTailwind"), value: `${n(-hw)} kt`, color: ACCENTS.bad },
                    { label: s("rwyCrosswind"), value: `${n(xw)} kt`, color: xwindColor(xw), sub: xw > 0 ? s(active.wind.side === "left" ? "rwySideLeft" : "rwySideRight") : undefined },
                  ];
                  return tiles.map((t) => (
                    <div key={t.label} className={t.label === s("rwyCrosswind") ? "col-span-2" : ""} style={{ background: tint(t.color, 12), borderRadius: 16 }}>
                      <div className="px-3 py-2.5">
                        <div className="text-[11px] font-medium text-ink-dim">{t.label}</div>
                        <div className="tnum text-lg font-bold" style={{ color: t.color }} dir="ltr">{t.value}</div>
                        {"sub" in t && t.sub && <div className="text-[11px] text-ink-dim">{t.sub}</div>}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          )}
          {calm && <p className="mt-3 text-sm text-ink-soft">{s("rwyCalmAny")}</p>}

          {/* full runway list */}
          <div className="mt-3 flex flex-wrap gap-2">
            {runways.map((r, i) => (
              <div key={i} className="inset-surface rounded-2xl px-3 py-2" dir="ltr">
                <div className="font-mono text-sm font-semibold text-ink">{r.le ?? "?"}/{r.he ?? "?"}</div>
                <div className="text-[11px] text-ink-dim">
                  {r.lenFt != null ? `${n(r.lenFt)} ft` : ""}{r.lenFt != null && r.surf ? " · " : ""}{r.surf ?? ""}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
