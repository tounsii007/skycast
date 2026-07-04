// Types mirror the weathervio Spring Boot DTOs (com.weathervio.api.dto.*) so the
// frontend consumes an identical contract whether data comes from the live backend
// (BACKEND_URL) or the Open-Meteo fallback that reshapes upstream into these shapes.

export type WeatherKind =
  | "clear"
  | "cloudy"
  | "rain"
  | "storm"
  | "snow"
  | "fog";

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  isDay: boolean;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  humidity: number;
  pressure: number;
  precipitation: number;
  cloudCover: number;
  uvIndex: number;
  visibility: number; // METERS (backend DTO contract); converted to km at display time
  dewPoint: number;
}

export interface HourForecast {
  time: string;
  temperature: number;
  weatherCode: number;
  precipitationProbability: number;
  /** Amount in mm (market standard next to the probability). */
  precipitation: number;
  isDay: boolean;
  windSpeed: number;
  windGusts: number;
  pressure: number;
  uvIndex: number;
  /** Freezing level height in m (snow line ≈ this − 300 m). */
  freezingLevel: number;
}

export interface DayForecast {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationProbability: number;
  precipitationSum: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  windSpeedMax: number;
  daylightHours: number;
  /** Actual sunshine duration in hours (≠ daylight). */
  sunshineHours: number;
  /** Snowfall sum in cm. */
  snowfallSum: number;
}

/** One 15-minute bucket of the radar-nowcast (Open-Meteo minutely_15, radar-derived
 *  where available). Drives the "rain in the next 2h" MinuteCast-style card. */
export interface NowcastPoint {
  time: string;
  /** Precipitation in this 15-min bucket, mm. */
  precipitation: number;
  /** Precipitation probability, %. */
  precipitationProbability: number;
}

// ── Detailed hourly & minute view ──────────────────────────────────────────────────────
// Dedicated, fully-typed objects for the "Stündlich & Minuten" view. Unlike the shared
// HourForecast (24 h, lean), these carry EVERY hourly field Open-Meteo returns so the view
// can present the complete picture.
export interface DetailedHour {
  /** ISO local timestamp (wall-clock, aligned to the location's timezone). */
  time: string;
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  isDay: boolean;
  /** Precipitation amount in mm. */
  precipitation: number;
  precipitationProbability: number;
  windSpeed: number;
  windGusts: number;
  windDirection: number;
  pressure: number;
  humidity: number;
  dewPoint: number;
  cloudCover: number;
  /** Visibility in METERS (converted to km at display time). */
  visibility: number;
  uvIndex: number;
  /** Freezing-level height in m (snow line ≈ this − 300 m). */
  freezingLevel: number;
}

export interface DetailedMinute {
  time: string;
  /** Precipitation in this 15-min bucket, mm. */
  precipitation: number;
  precipitationProbability: number;
}

export interface HourlyMinutelyResponse {
  timezone: string;
  /** Next ~48 h, hour by hour, starting at the current hour. */
  hours: DetailedHour[];
  /** Next ~2 h at 15-min resolution (radar nowcast); empty where unavailable. */
  minutes: DetailedMinute[];
}

export interface ModelComparison {
  openMeteoTemp: number | null;
  metNoTemp: number | null;
  consensusTemp: number | null;
  deltaC: number | null;
  agreement: "tight" | "moderate" | "diverging" | "single-source";
}

export interface ForecastResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: CurrentWeather;
  hourly: HourForecast[];
  daily: DayForecast[];
  /** Next ~2h at 15-min resolution (radar-nowcast). Optional: the backend DTO and
   *  regions without minutely coverage omit it, and the UI hides the card then. */
  minutely?: NowcastPoint[];
  modelComparison: ModelComparison;
  sources: string[];
}

export interface AirQuality {
  aqi: number;
  category: string;
  pm25: number;
  pm10: number;
  ozone: number;
  no2: number;
  so2: number;
  co: number;
  dust: number;
  pollen: Record<string, number>;
  pollenHours: number[];
  pollenHistory: number[];
  aqiTabs: {
    today: { x: string; v: number }[];
    yesterday: { x: string; v: number }[];
    week: { x: string; v: number }[];
    month: { x: string; v: number }[];
  };
  aqiForecast: number[];
}

export interface WeatherAlert {
  id: string;
  severity: "advisory" | "watch" | "warning" | "extreme";
  icon: string;
  title: string;
  detail: string;
  /** "DWD" for official warnings (via Bright Sky), undefined for derived advisories. */
  source?: string;
  onset?: string;
  expires?: string;
}

export interface GeoPlace {
  id: number;
  name: string;
  slug: string;
  latitude: number;
  longitude: number;
  country: string;
  countryCode: string;
  admin1: string;
  timezone: string;
  population: number | null;
  featureCode: string;
  /** City this district/village belongs to (nearest prominent place), e.g. Wieseck → Gießen. */
  parent?: string | null;
  /** Canonical country slug from the countries table ("germany") — URL scheme for the long tail. */
  countrySlug?: string | null;
}

export interface CityRef {
  slug: string;
  name: string;
  country: string;
  countryCode: string;
  countrySlug: string;
  lat: number;
  lon: number;
  image: string | null;
  population?: number;
  /** City this district/village belongs to — shown as "Name · Parent". */
  parent?: string | null;
  /** Exact street at the detected GPS point — shown instead of the district when present. */
  address?: string | null;
  /** Whether this place is substantial enough to index (see lib/seo/pageQuality). */
  indexable?: boolean;
}
