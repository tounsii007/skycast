import Image from "next/image";
import { capWikimediaWidth } from "@/lib/img";
import Link from "next/link";
import { Wind, Droplets } from "lucide-react";
import type { ForecastResponse, CityRef } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { ROUTE } from "@/i18n/config";
import { codeToKind, codeToLabel, fmtHour } from "@/lib/weather";
import { regionName } from "@/lib/utils";
import { SKIN } from "@/lib/skins";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { WeatherAmbience } from "./WeatherAmbience";
import { FavoriteStar } from "./FavoriteStar";
import { Temp } from "@/components/ui/Temp";

export function CityCard({
  city,
  forecast,
  dict,
  locale,
}: {
  city: CityRef;
  forecast: ForecastResponse;
  dict: Dict;
  locale: Locale;
}) {
  const { current } = forecast;
  const kind = codeToKind(current.weatherCode);
  const skin = SKIN[kind];
  const label = codeToLabel(current.weatherCode, locale, current.isDay);
  const hours = forecast.hourly.slice(0, 4);
  const href = `/${locale}/${ROUTE[locale].weather}/${city.countrySlug}/${city.slug}`;

  return (
    <Link href={href} className="group relative block overflow-hidden rounded-2xl border border-white/10 shadow-glass transition duration-300 hover:-translate-y-1 hover:border-cyan/30 hover:shadow-glow">
      {city.image ? (
        <Image
          src={capWikimediaWidth(city.image, 800)}
          alt={city.country ? `${city.name}, ${city.country}` : city.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          unoptimized={city.image.includes("wikimedia")}
        />
      ) : (
        <div aria-hidden className="absolute inset-0" style={{ background: skin.bg }} />
      )}
      <div className="absolute inset-0" style={{ background: skin.overlay }} />
      <WeatherAmbience kind={kind} density={0.5} />

      <div className="relative z-10 flex h-full flex-col justify-between p-4">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-white drop-shadow">{city.name}</div>
            <div className="truncate text-xs text-white/70">{city.countryCode ? regionName(city.countryCode, locale) : city.country}</div>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <FavoriteStar slug={city.slug} />
            <WeatherIcon code={current.weatherCode} isDay={current.isDay} className="h-10 w-10 drop-shadow" />
          </div>
        </div>

        <div className="mt-3">
          <Temp c={current.temperature} className="text-4xl font-bold leading-none text-white drop-shadow" />
          <div className="mt-0.5 text-xs font-medium text-white/90">{label}</div>
          <div className="text-[11px] text-white/60">{dict.common.feelsLike} <Temp c={current.apparentTemperature} /></div>
        </div>

        {/* Mini hourly */}
        <div className="mt-3 flex items-center justify-between rounded-xl bg-black/25 px-2.5 py-2 backdrop-blur-sm">
          {hours.map((h, i) => (
            <div key={i} className="flex flex-col items-center gap-0.5">
              <span className="text-[9px] text-white/60">{i === 0 ? dict.common.now : fmtHour(h.time, locale)}</span>
              <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="h-4 w-4" animate={false} />
              <span className="text-[11px] font-medium text-white"><Temp c={h.temperature} /></span>
            </div>
          ))}
        </div>

        <div className="mt-2 flex items-center gap-3 text-[11px] text-white/75">
          <span className="flex items-center gap-1"><Wind className="h-3 w-3" /> {Math.round(current.windSpeed)} km/h</span>
          <span className="flex items-center gap-1"><Droplets className="h-3 w-3 text-cyan" /> {hours[0]?.precipitationProbability ?? 0}%</span>
        </div>
      </div>
    </Link>
  );
}
