export type WeatherResult = {
  source: { name: string; url: string; license: string | null; licenseUrl: string | null; changes: string };
  checkedAt: string;
  validUntil: string;
  stale: boolean;
  current: { temperatureC: number | null; time: string; type: string; condition: string | null } | null;
  forecast: {
    timezone: string | null;
    days: { date: string; minC: number | null; maxC: number | null; condition: string | null }[];
    samples: { time: string; temperatureC: number | null; condition: string | null }[];
  };
};
