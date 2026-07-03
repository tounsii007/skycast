import { MapPin } from "lucide-react";
import type { Dict } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { CityRef } from "@/lib/types";
import { ShareButton } from "@/components/ui/ShareButton";

// Premium hero for the air-quality dashboard: deep-navy gradient panorama,
// drifting air particles (pure CSS, no JS) and a soft AQI-tinted glow. The glow
// hue follows the current AQI so the whole page "breathes" the air state.
const PARTICLES = [
  { left: "8%", bottom: "18%", size: 5, dur: "11s", dx: "60px", dy: "-90px", op: 0.35, delay: "0s" },
  { left: "22%", bottom: "8%", size: 3, dur: "9s", dx: "40px", dy: "-70px", op: 0.5, delay: "1.2s" },
  { left: "38%", bottom: "26%", size: 4, dur: "13s", dx: "-50px", dy: "-60px", op: 0.4, delay: "2.4s" },
  { left: "55%", bottom: "12%", size: 6, dur: "10s", dx: "35px", dy: "-80px", op: 0.3, delay: "0.8s" },
  { left: "68%", bottom: "30%", size: 3, dur: "12s", dx: "-45px", dy: "-75px", op: 0.5, delay: "3s" },
  { left: "79%", bottom: "10%", size: 4, dur: "8.5s", dx: "55px", dy: "-65px", op: 0.45, delay: "1.8s" },
  { left: "90%", bottom: "22%", size: 5, dur: "11.5s", dx: "-35px", dy: "-85px", op: 0.35, delay: "0.4s" },
];

export function AirHero({
  city,
  dict,
  locale,
  aqiColor,
  updated,
}: {
  city: CityRef;
  dict: Dict;
  locale: Locale;
  aqiColor: string;
  updated: string;
}) {
  return (
    <div className="relative mb-4 overflow-hidden rounded-2xl border border-white/[0.06] hero-panel p-6 shadow-glass sm:p-7">
      {/* AQI-tinted ambience */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full blur-3xl"
        style={{ background: `${aqiColor}2e` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
        style={{ background: `linear-gradient(to top, ${aqiColor}14, transparent)` }}
      />
      {/* skyline silhouette */}
      <svg aria-hidden viewBox="0 0 640 80" preserveAspectRatio="xMaxYMax meet" className="pointer-events-none absolute bottom-0 right-0 h-[52%] w-auto max-w-[62%] opacity-[0.22]">
        <path
          d="M0 80 V64 h18 v-18 h10 v18 h14 V38 h8 l4 -10 4 10 h8 v42 h20 V52 h24 v-22 h12 v-8 h6 v8 h12 v22 h18 v28 h26 V30 h10 l3 -12 3 12 h10 v50 h24 V58 h20 v-26 h14 v26 h16 v22 h30 V44 h12 v-20 h8 v20 h12 v36 h24 v-30 h22 v30 h20 V40 h10 l4 -14 4 14 h10 v40 h22 V60 h26 v20 Z"
          fill="currentColor"
          className="text-slate-100"
        />
      </svg>
      {/* drifting air particles */}
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          aria-hidden
          className="air-particle"
          style={{
            left: p.left, bottom: p.bottom, width: p.size, height: p.size,
            animationDelay: p.delay,
            ["--p-dur" as string]: p.dur,
            ["--p-dx" as string]: p.dx,
            ["--p-dy" as string]: p.dy,
            ["--p-op" as string]: String(p.op),
          }}
        />
      ))}

      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {dict.cards.airQuality} · {city.name}
            <MapPin className="h-5 w-5 shrink-0 text-ink-muted" />
          </h1>
          <p className="mt-1.5 text-[15px] text-ink-muted">{dict.pages.airSub}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: aqiColor }} />
            {dict.pollenPage.lastUpdate}: {updated}
          </span>
          <ShareButton label={dict.pollenPage.share} copiedLabel={dict.widgetsPage.copied} title={`${dict.cards.airQuality} · ${city.name}`} />
        </div>
      </div>
    </div>
  );
}
