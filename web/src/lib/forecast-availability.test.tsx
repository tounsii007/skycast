import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { forecastDaysLabel, forecastHeading, forecastSourceFromHeaders, cityForecastMeta } from "./forecast-availability";
import { ForecastAvailability } from "@/components/weather/ForecastAvailability";
import { mapRawForecast, type RawForecast } from "./open-meteo";
import type { DayPoint } from "./types";

const daily = (n: number): DayPoint[] => Array.from({length:n},(_,i)=>({date:`2026-11-${23+i}`,weatherCode:0,tempMax:5,tempMin:0,
  precipitationProbability:0,precipitationSum:0,sunrise:'',sunset:'',uvIndexMax:0,windSpeedMax:0,windGustsMax:0}));

describe('available forecast horizon', () => {
  it('uses the actual provider window in headings and metadata', () => {
    const f={daily:daily(10)};
    expect(forecastHeading(f,'de','Vorhersage')).toBe('Vorhersage · 10 Tage');
    expect(cityForecastMeta(f,'en','Weather in Berlin','Current conditions').title).toBe('Weather in Berlin · 10 days');
    expect(cityForecastMeta(null,'de','Wetter in Berlin','Aktuell').title).toBe('Wetter in Berlin');
    expect(forecastDaysLabel({daily:daily(1)},'en')).toBe('1 day');
    expect(forecastDaysLabel(f,'ar')).toContain('10');
  });

  it('keeps the source and limitation visible for a shortened fallback', () => {
    const html=renderToStaticMarkup(<ForecastAvailability forecast={{source:'metno',daily:daily(10)}} lang="de" />);
    expect(html).toContain('MET Norway');expect(html).toContain('10 Tage');
    expect(html).toContain('Datenquelle');expect(html).not.toContain('16');
    expect(forecastSourceFromHeaders(new Headers({'x-forecast-source':'metno'}))).toBe('metno');
    expect(forecastSourceFromHeaders(new Headers({'x-forecast-source':'invented'}))).toBeUndefined();
  });

  it("labels examples without attributing them to a live provider", () => {
    const html = renderToStaticMarkup(<ForecastAvailability forecast={{ example: true, daily: daily(7) }} lang="de" />);
    expect(html).toContain("Beispieldaten");
    expect(html).not.toContain("Datenquelle");
  });

  it('retains explicit provider identity during raw mapping', () => {
    const raw={latitude:52,longitude:13,timezone:'Europe/Berlin',_source:'metno',current:{temperature_2m:1},hourly:{time:['2026-11-23T08:00'],temperature_2m:[1]}} as RawForecast;
    expect(mapRawForecast(raw).source).toBe('metno');
  });

  it('keeps the original age of cached forecast data', () => {
    const provenance = { status: 'stale', checkedAt: '2026-11-23T08:00:00Z' } as const;
    const raw = { current: { temperature_2m: 1 }, hourly: { time: ['2026-11-23T08:00'] }, _meta: provenance } as RawForecast;
    expect(mapRawForecast(raw).provenance).toEqual(provenance);
  });
});
