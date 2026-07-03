import type { AirQuality, ForecastResponse, HourForecast, DayForecast, CurrentWeather } from "./types";

// Deterministic pseudo-weather derived from (lat, lon, day-of-year). Used only as a
// last resort when both the weathervio backend and Open-Meteo are unreachable, so the
// premium UI always renders realistic-looking data during offline development.
function seeded(n: number): () => number {
  let s = Math.abs(Math.floor(n)) % 2147483647 || 1;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

const CODES = [0, 1, 2, 3, 45, 61, 63, 80, 95, 71];

export function mockForecast(lat: number, lon: number): ForecastResponse {
  const doy = Math.floor((Date.now() / 86400000) % 365);
  const rnd = seeded(lat * 100 + lon * 13 + doy);
  const hemisphereWarm = lat > 0 ? Math.cos(((doy - 172) / 365) * 2 * Math.PI) : Math.cos(((doy + 10) / 365) * 2 * Math.PI);
  const baseTemp = 14 + hemisphereWarm * 10 - Math.abs(lat) * 0.18 + rnd() * 6;
  const now = new Date();
  const hour = now.getHours();
  const code = CODES[Math.floor(rnd() * CODES.length)];
  const isDay = hour >= 6 && hour < 20;

  const current: CurrentWeather = {
    time: now.toISOString(),
    temperature: +(baseTemp + Math.sin((hour / 24) * Math.PI * 2) * 4).toFixed(1),
    apparentTemperature: +(baseTemp + 1 + rnd() * 2).toFixed(1),
    weatherCode: code,
    isDay,
    windSpeed: +(6 + rnd() * 22).toFixed(0),
    windDirection: Math.floor(rnd() * 360),
    windGusts: +(14 + rnd() * 26).toFixed(0),
    humidity: 40 + Math.floor(rnd() * 45),
    pressure: 1004 + Math.floor(rnd() * 24),
    precipitation: +(rnd() * 3).toFixed(1),
    cloudCover: Math.floor(rnd() * 100),
    uvIndex: +(isDay ? rnd() * 8 : 0).toFixed(1),
    visibility: +(6000 + rnd() * 18000).toFixed(0), // METERS (DTO contract): ~6–24 km
    dewPoint: +(baseTemp - 6 - rnd() * 4).toFixed(1),
  };

  const hourly: HourForecast[] = Array.from({ length: 24 }, (_, i) => {
    const h = (hour + i) % 24;
    const t = baseTemp + Math.sin((h / 24) * Math.PI * 2) * 5 + (seeded(lat + h + doy)() - 0.5) * 2;
    const d = h >= 6 && h < 20;
    const time = new Date(now.getTime() + i * 3600000);
    return {
      time: time.toISOString(),
      temperature: +t.toFixed(1),
      weatherCode: CODES[Math.floor(seeded(h + lon)() * CODES.length)],
      precipitationProbability: Math.floor(seeded(h + lat * 7)() * 70),
      precipitation: +(seeded(h + lat)() * 1.6).toFixed(1),
      isDay: d,
      windSpeed: +(6 + seeded(h)() * 20).toFixed(0),
      windGusts: +(12 + seeded(h + 2)() * 28).toFixed(0),
      pressure: 1004 + Math.floor(seeded(h + 3)() * 24),
      uvIndex: +(d ? seeded(h + 1)() * 8 : 0).toFixed(1),
      freezingLevel: Math.max(0, Math.round(1500 + baseTemp * 150)),
    };
  });

  const daily: DayForecast[] = Array.from({ length: 16 }, (_, i) => {
    const r = seeded(lat + lon + doy + i * 3);
    const mx = baseTemp + 3 + r() * 4;
    const mn = baseTemp - 4 - r() * 3;
    const date = new Date(now.getTime() + i * 86400000);
    const dl = 10 + Math.cos(((doy + i - 172) / 365) * 2 * Math.PI) * (lat > 0 ? -3 : 3) + 4;
    return {
      date: date.toISOString().slice(0, 10),
      weatherCode: CODES[Math.floor(r() * CODES.length)],
      tempMax: +mx.toFixed(1),
      tempMin: +mn.toFixed(1),
      precipitationProbability: Math.floor(r() * 80),
      precipitationSum: +(r() * 8).toFixed(1),
      sunrise: `${date.toISOString().slice(0, 10)}T0${5 + (i % 2)}:${12 + (i % 5)}`,
      sunset: `${date.toISOString().slice(0, 10)}T21:${(18 - (i % 6)).toString().padStart(2, "0")}`,
      uvIndexMax: +(3 + r() * 6).toFixed(1),
      windSpeedMax: +(12 + r() * 24).toFixed(0),
      daylightHours: +Math.max(6, dl + 6).toFixed(1),
      sunshineHours: +Math.max(1, (dl + 6) * (0.35 + r() * 0.5)).toFixed(1),
      snowfallSum: baseTemp < 2 ? +(r() * 6).toFixed(1) : 0,
    };
  });

  // Minutely nowcast: 8 × 15-min buckets, a plausible shower that fades in/out so the
  // card has something to render offline.
  const minutely = Array.from({ length: 8 }, (_, i) => {
    const r = seeded(lat + lon + doy + i * 5 + 11);
    const bell = Math.sin((i / 7) * Math.PI); // 0→1→0 over the window
    const p = bell > 0.35 ? +(r() * bell * 1.4).toFixed(2) : 0;
    return {
      time: new Date(now.getTime() + i * 900000).toISOString(),
      precipitation: p,
      precipitationProbability: Math.round(bell * 80),
    };
  });

  return {
    latitude: lat,
    longitude: lon,
    timezone: "auto",
    current,
    hourly,
    daily,
    minutely,
    modelComparison: {
      openMeteoTemp: current.temperature,
      metNoTemp: +(current.temperature + (rnd() - 0.5)).toFixed(1),
      consensusTemp: current.temperature,
      deltaC: +(rnd() * 0.8).toFixed(1),
      agreement: "tight",
    },
    sources: ["mock"],
  };
}

export function mockAir(lat: number, lon: number): AirQuality {
  const rnd = seeded(lat * 31 + lon * 7 + 3);
  const aqi = 20 + Math.floor(rnd() * 80);
  const cat = aqi <= 50 ? "Good" : aqi <= 100 ? "Moderate" : "Unhealthy for sensitive";
  return {
    aqi,
    category: cat,
    pm25: +(4 + rnd() * 18).toFixed(0),
    pm10: +(8 + rnd() * 30).toFixed(0),
    ozone: +(20 + rnd() * 60).toFixed(0),
    no2: +(5 + rnd() * 30).toFixed(0),
    so2: +(1 + rnd() * 10).toFixed(0),
    co: +(1 + rnd() * 4).toFixed(1),
    dust: +(rnd() * 20).toFixed(0),
    pollen: {
      grass: +(rnd() * 5).toFixed(1),
      birch: +(rnd() * 5).toFixed(1),
      mugwort: +(rnd() * 4).toFixed(1),
      ragweed: +(rnd() * 3).toFixed(1),
      alder: +(rnd() * 4).toFixed(1),
      olive: +(rnd() * 3).toFixed(1),
    },
    aqiTabs: {
      today: Array.from({ length: 24 }, (_, i) => ({ x: `2026-07-03T${String(i).padStart(2, "0")}:00`, v: 25 + Math.round(18 * Math.sin(i / 3.5) + rnd() * 8) })),
      yesterday: Array.from({ length: 24 }, (_, i) => ({ x: `2026-07-02T${String(i).padStart(2, "0")}:00`, v: 30 + Math.round(15 * Math.sin(i / 4) + rnd() * 8) })),
      week: Array.from({ length: 7 }, (_, d) => ({ x: `2026-06-${27 + d}`, v: 28 + Math.round(rnd() * 25) })),
      month: Array.from({ length: 30 }, (_, d) => ({ x: `2026-06-${(d % 30) + 1}`, v: 26 + Math.round(rnd() * 30) })),
    },
    pollenHours: Array.from({ length: 24 }, (_, i) => +(Math.max(0, 2.2 + 1.8 * Math.sin((i - 8) / 3.2) + (rnd() - 0.5))).toFixed(1)),
    pollenHistory: Array.from({ length: 7 }, (_, d) => +(Math.max(0.3, 2.5 + 1.5 * Math.sin(d / 1.7) + (rnd() - 0.5))).toFixed(1)),
    aqiForecast: Array.from({ length: 24 }, (_, i) => 20 + Math.floor(seeded(i + lat)() * 70)),
  };
}
