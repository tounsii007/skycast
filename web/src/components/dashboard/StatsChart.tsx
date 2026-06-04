"use client";

import { useState } from "react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { toSpeed, toTemp } from "@/lib/units";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";

type Tab = "temp" | "precip" | "wind";

export function StatsChart() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const [tab, setTab] = useState<Tab>("temp");

  if (loading || !forecast) {
    return <GlassCard className="h-[260px] skeleton" sheen={false}><span /></GlassCard>;
  }

  const days = forecast.daily;
  const labels = days.map((d) =>
    new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(new Date(d.date)),
  );

  const W = 560;
  const H = 170;
  const padX = 16;
  const padY = 18;
  const innerW = W - padX * 2;
  const innerH = H - padY * 2;
  const x = (i: number) => padX + (i / (days.length - 1 || 1)) * innerW;

  const tabs: { id: Tab; label: string }[] = [
    { id: "temp", label: "Temperature" },
    { id: "precip", label: "Precipitation" },
    { id: "wind", label: "Wind" },
  ];

  return (
    <GlassCard>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardLabel>Weather statistics · 10 days</CardLabel>
        <div className="flex gap-1 rounded-2xl bg-white/[0.04] p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-3 py-1 text-xs font-medium transition ${
                tab === t.id ? "bg-brand/20 text-brand" : "text-ink-dim hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={padX} x2={W - padX} y1={padY + g * innerH} y2={padY + g * innerH} stroke="rgba(148,168,214,0.08)" strokeWidth="1" />
        ))}

        {tab === "temp" &&
          (() => {
            const maxV = days.map((d) => toTemp(d.tempMax, units));
            const minV = days.map((d) => toTemp(d.tempMin, units));
            const all = [...maxV, ...minV];
            const lo = Math.min(...all);
            const hi = Math.max(...all);
            const sp = hi - lo || 1;
            const y = (v: number) => padY + (1 - (v - lo) / sp) * innerH;
            const lineMax = maxV.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
            const lineMin = minV.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
            const area = `${lineMax} L${x(days.length - 1)},${y(minV[minV.length - 1])} ${minV
              .map((v, i) => `L${x(days.length - 1 - i)},${y(minV[minV.length - 1 - i])}`)
              .join(" ")} Z`;
            return (
              <g>
                <defs>
                  <linearGradient id="tband" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff9f43" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#4cc9ff" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <path d={area} fill="url(#tband)" />
                <path d={lineMax} fill="none" stroke="#ff9f43" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                <path d={lineMin} fill="none" stroke="#4cc9ff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                {maxV.map((v, i) => (
                  <text key={`hi${i}`} x={x(i)} y={y(v) - 7} textAnchor="middle" fontSize="9" fill="#ffb877">{Math.round(v)}°</text>
                ))}
                {minV.map((v, i) => (
                  <text key={`lo${i}`} x={x(i)} y={y(v) + 13} textAnchor="middle" fontSize="9" fill="#7cc4ff">{Math.round(v)}°</text>
                ))}
                {/* Text labels so the two series are distinguishable without relying on color (a11y). */}
                <text x={x(0) + 2} y={y(maxV[0]) - 7} textAnchor="start" fontSize="9" fontWeight="600" fill="#ffb877">High</text>
                <text x={x(0) + 2} y={y(minV[0]) + 13} textAnchor="start" fontSize="9" fontWeight="600" fill="#7cc4ff">Low</text>
              </g>
            );
          })()}

        {tab === "precip" &&
          (() => {
            const vals = days.map((d) => d.precipitationProbability);
            const bw = innerW / days.length - 8;
            return (
              <g>
                {vals.map((v, i) => {
                  const h = (v / 100) * innerH;
                  return (
                    <g key={i}>
                      <rect x={x(i) - bw / 2} y={padY + innerH - h} width={bw} height={h} rx="3" fill="url(#pbar)" />
                      <text x={x(i)} y={padY + innerH - h - 4} textAnchor="middle" fontSize="9" fill="#7cc4ff">{v}%</text>
                    </g>
                  );
                })}
                <defs>
                  <linearGradient id="pbar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4cc9ff" />
                    <stop offset="100%" stopColor="#4cc9ff" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
              </g>
            );
          })()}

        {tab === "wind" &&
          (() => {
            const vals = days.map((d) => toSpeed(d.windSpeedMax, units));
            const hi = Math.max(...vals) || 1;
            const y = (v: number) => padY + (1 - v / hi) * innerH;
            const line = vals.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
            return (
              <g>
                <path d={`${line} L${x(vals.length - 1)},${padY + innerH} L${x(0)},${padY + innerH} Z`} fill="#8b7bff" fillOpacity="0.12" />
                <path d={line} fill="none" stroke="#8b7bff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                {vals.map((v, i) => (
                  <circle key={i} cx={x(i)} cy={y(v)} r="2.5" fill="#8b7bff" />
                ))}
              </g>
            );
          })()}

        {labels.map((l, i) => (
          <text key={i} x={x(i)} y={H - 3} textAnchor="middle" fontSize="9" fill="rgba(108,119,148,0.9)">{l}</text>
        ))}
      </svg>
    </GlassCard>
  );
}
