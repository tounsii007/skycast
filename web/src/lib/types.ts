// Shared domain types for WEATHERVIO.

export type WeatherKind =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "thunder";

export interface GeoPlace {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  countryCode: string;
  admin1?: string;
  /** Finer admin levels (Open-Meteo admin2–4: county/Kreis, district,
   *  municipality) — used to disambiguate same-name places in search results. */
  admin2?: string;
  admin3?: string;
  admin4?: string;
  timezone: string;
  population?: number;
  featureCode?: string;
  /** Canonical /weather/<country>/<city> path of the nearest named place in the store, filled in
   *  by the /api/place enrichment in location-context. Lets any client surface deep-link the
   *  visitor's OWN location into a per-city page — swap "/weather/" for "/heat-stress/",
   *  "/fire-weather/", … — without shipping the slug + exonym rules to the browser. Absent until
   *  the enrichment lands (and for places the store does not cover). */
  seoPath?: string;
}

export interface CurrentWeather {
  time: string;
  temperature: number; // °C
  apparentTemperature: number; // °C
  weatherCode: number;
  isDay: boolean;
  windSpeed: number; // km/h
  windDirection: number; // deg
  windGusts: number; // km/h
  humidity: number; // %
  pressure: number; // hPa
  precipitation: number; // mm
  cloudCover: number; // %
  uvIndex: number;
  visibility: number; // m
}

export interface HourPoint {
  time: string;
  temperature: number;
  weatherCode: number;
  precipitationProbability: number | null;
  isDay: boolean;
  windSpeed: number;
  /** Wind direction (° from). Optional: Open-Meteo hourly provides it; the met.no
   *  fallback + some DTO paths may omit it, so consumers guard with Number.isFinite. */
  windDirection?: number;
  apparentTemperature: number;
  windGusts: number;
  humidity: number;
  precipitation: number;
  uvIndex: number;
  cloudCover: number;
  /** Sea-level pressure (hPa). Optional: present from both providers' hourly, but
   *  older test fixtures may omit it — consumers must guard. Enables a barometric trend. */
  pressure?: number;
  /** Visibility (m). Optional — Open-Meteo provides it; the met.no fallback does not
   *  (→ 0/absent), so consumers must guard. Enables a day visibility range. */
  visibility?: number;
}

export interface DayPoint {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationProbability: number | null;
  precipitationSum: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  windSpeedMax: number;
  /** Daily peak GUST (km/h). 0 when the provider omits it (e.g. met.no fallback). */
  windGustsMax: number;
}

/** One 15-minute radar-nowcast bucket (Open-Meteo minutely_15). Drives the
 *  near-term "next 2 hours" precip timeline. */
export interface NowcastPoint {
  time: string;
  /** Precipitation in this 15-min bucket, mm. */
  precipitation: number;
  /** Precipitation probability, %. */
  precipitationProbability: number | null;
}

export interface Forecast {
  example?: true;
  /** The server served saved data because it could not refresh this forecast. */
  cacheFallback?: true;
  source?: import("./forecast-availability").ForecastSource;
  provenance?: import("./data-provenance").DataProvenance;
  latitude: number;
  longitude: number;
  timezone: string;
  current: CurrentWeather;
  hourly: HourPoint[];
  daily: DayPoint[];
  /** Next ~2h at 15-min resolution (radar-nowcast). Absent where Open-Meteo has no
   *  minutely coverage or on the MET Norway fallback — the card hides itself then. */
  nowcast?: NowcastPoint[];
  /** Spread (°C) of the blended models' temperature at the current hour — a confidence signal
   *  (small = models agree). Absent when unknown (fewer than two models, MET Norway fallback);
   *  0 means the models agree exactly. On the Weathervio-backend path: the Open-Meteo vs
   *  MET Norway difference instead (lib/weathervio-api). */
  tempSpread?: number;
  /** Spread (km/h) of the blended models' wind speed at the current hour — confidence signal. */
  windSpread?: number;
  /** Spread (mm) of the blended models' hourly precipitation at the current hour — confidence signal. */
  precipSpread?: number;
  /** Open-Meteo ids of the models behind the spreads ("ecmwf_ifs025", …). Absent without spreads. */
  spreadModels?: string[];
}

export interface AirQuality {
  provenance?: import("./data-provenance").DataProvenance;
  availability?: { aqi: boolean; pollen: boolean };
  /** Naive Ortszeit der Quelle ("2026-12-28T14:00", ohne Offset) — verbatim anzeigen,
   *  nie durch Date/Intl schieben, sonst wandert die Stunde in eine andere Zone. */
  time: string;
  /** IANA-Zone, in der `time` steht (Open-Meteo `timezone=auto`). Fehlt auf Pfaden ohne
   *  Zonenangabe (z. B. Backend); AirQualityExtended traegt sie ueber `current` mit. */
  timezone?: string;
  /** UTC-Offset der Quelle in Sekunden zum Messzeitpunkt (Open-Meteo `utc_offset_seconds`). */
  utcOffsetSeconds?: number;
  aqi: number; // US AQI
  /**
   * Europaeischer Luftguete-Index (EAQI, 0–100+). `null`, wenn die Quelle ihn nicht fuehrt —
   * der WEATHERVIO-Backendpfad tut das nicht. Welcher der beiden Indizes ANGEZEIGT wird,
   * entscheidet der Ort, nicht die Verfuegbarkeit: siehe lib/weather/aqi-standard.
   */
  euAqi: number | null;
  pm25: number;
  pm10: number;
  ozone: number;
  no2: number;
  so2: number;
  co: number;
  dust: number;
  pollen: {
    alder?: number;
    birch?: number;
    grass?: number;
    mugwort?: number;
    olive?: number;
    ragweed?: number;
  };
}

export type UnitSystem = "metric" | "imperial";

export interface Units {
  system: UnitSystem;
  temp: "°C" | "°F";
  // `speed`/`distance` are LABELS, not identifiers: a Cyrillic locale renders the
  // metric speed as "км/ч", Danish as "km/t". The unit SYSTEM stays in `system` —
  // branch on that, never on the label text. See METRIC_UNIT_LABELS in lib/units.
  speed: string;
  distance: string;
}

/** BigDataCloud reverse-geocode response (the subset we read), via /api/revgeo. */
export interface RevGeoResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryCode?: string;
  countryName?: string;
}
