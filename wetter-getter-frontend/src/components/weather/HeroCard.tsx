import Image from "next/image";
import { MapPin } from "lucide-react";
import type { ForecastResponse, CityRef } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { codeToKind, codeToLabel } from "@/lib/weather";
import { regionName } from "@/lib/utils";
import { capWikimediaWidth } from "@/lib/img";
import { SKIN } from "@/lib/skins";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { WeatherAmbience } from "./WeatherAmbience";
import { MetricsGrid } from "./MetricsGrid";
import { Temp } from "@/components/ui/Temp";

export function HeroCard({
  city,
  forecast,
  dict,
  locale,
  badge,
}: {
  city: CityRef;
  forecast: ForecastResponse;
  dict: Dict;
  locale: Locale;
  badge?: string;
}) {
  const { current } = forecast;
  const kind = codeToKind(current.weatherCode);
  const skin = SKIN[kind];
  const label = codeToLabel(current.weatherCode, locale, current.isDay);
  // Country name ALWAYS localized to the UI language (Switzerland → Schweiz / Suisse).
  const country = city.countryCode ? regionName(city.countryCode, locale) : city.country;

  return (
    <section className="animate-fade-up">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 shadow-glass">
        {/* City photo fills the whole panel edge-to-edge (cover crops as needed).
            Places without an own/parent photo get a weather-mood gradient instead
            — never a misleading capital or stock photo. */}
        {city.image ? (
          <Image
            src={capWikimediaWidth(city.image)}
            alt={city.country ? `${city.name}, ${city.country}` : city.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover"
            unoptimized={city.image.includes("wikimedia")}
          />
        ) : (
          <div aria-hidden className="absolute inset-0" style={{ background: skin.bg }} />
        )}
        <div className="absolute inset-0" style={{ background: skin.overlay }} />
        <div
          className="absolute inset-0"
          style={{ background: `radial-gradient(600px 260px at 78% 12%, ${skin.glow}, transparent 65%)` }}
        />
        <WeatherAmbience kind={kind} />

        {/* Content */}
        <div className="relative z-10 flex min-h-[320px] flex-col justify-between p-5 sm:min-h-[400px] sm:p-7">
          <div className="flex items-start justify-between">
            <div>
              {badge && (
                <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-primary/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                  {badge}
                </span>
              )}
              <h1 className="flex items-center gap-1.5 text-xl font-semibold text-white drop-shadow sm:text-2xl">
                {/* Street-precise when detected ("Neue Kasseler Straße · Marburg"); else the
                    district and the city it belongs to ("Wehrda · Marburg"). */}
                {city.address ? `${city.address} · ${city.parent ?? city.name}` : city.parent ? `${city.name} · ${city.parent}` : city.name}
                {country ? `, ${country}` : ""}
                <MapPin className="h-4 w-4 text-white/70" />
              </h1>
              <div className="mt-2 flex items-end gap-3">
                <Temp c={current.temperature} className="text-[68px] font-bold leading-none text-white drop-shadow sm:text-[86px]" />
                <div className="pb-2">
                  <div className="text-lg font-medium text-white/95">{label}</div>
                  <div className="text-sm text-white/70">
                    {dict.common.feelsLike} <Temp c={current.apparentTemperature} />
                  </div>
                </div>
              </div>
            </div>
            <WeatherIcon code={current.weatherCode} isDay={current.isDay} className="h-20 w-20 drop-shadow-2xl sm:h-24 sm:w-24" />
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="mt-3">
        <MetricsGrid
          current={current}
          dict={dict}
          locale={locale}
          pressureDelta={
            forecast.hourly[3]?.pressure && forecast.hourly[0]?.pressure
              ? forecast.hourly[3].pressure - forecast.hourly[0].pressure
              : undefined
          }
        />
      </div>
    </section>
  );
}
