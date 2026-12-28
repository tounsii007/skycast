import {describe,it,expect} from 'vitest';
import {LOCALES} from '@/lib/i18n';
import {tstr} from '@/lib/i18n-server';
import {localizedViewMetadata} from './app-view-meta';
import {weatherRecordsHubMetadata} from '@/components/seo/WeatherRecordsHub';

const views=[
  ['air-quality','page.airQualityTitle'],['aviation','page.flightTitle'],
  ['climate','page.climateTitle'],['climate-risk','nav.climateRisk'],
  ['flood-risk','page.floodRiskTitle'],['hourly','page.hourlyTitle'],
  ['longrange','page.longrangeTitle'],['pollen','page.pollenTitle'],
  ['pro','page.proTitle'],['river-weather','page.riverWeatherTitle'],
  ['severe','page.severeTitle'],['travel','page.travelTitle'],
  ['copilot','page.copilotTitle'],['history','page.historyTitle'],
  ['map','page.mapTitle'],['outlook','page.outlookTitle'],
  ['outlook','nav.outlook'], // per-country forecast map uses the same native copy
] as const;

describe('published social metadata',()=>{
  it.each(LOCALES.map(l=>l.code))('%s never forwards an English-only feature line into a localized image',lang=>{
    for(const [view,titleKey]of views){
      const meta=localizedViewMetadata({view,lang,path:'/'+view,titleKey,descKey:'page.mapDesc',isTranslated:()=>true,ogEyebrow:'English-only kicker',ogSubtitle:'English-only feature line'});
      const images=meta.openGraph!.images as Array<{url:string}>;
      const params=new URL(images[0].url).searchParams;
      expect(params.get('title')).toBe(tstr(lang,titleKey));
      if(!lang.startsWith('en')){
        expect(params.get('eyebrow')).not.toBe('English-only kicker');
        expect(params.get('subtitle')).not.toBe('English-only feature line');
        expect(params.get('subtitle')?.trim()).toBeTruthy();
        expect(params.get('subtitle')).not.toMatch(/(?:page|nav|pro)\.[a-z]/);
      }
    }
  });
  it.each(LOCALES.map(l=>l.code))('%s supplies a native weather-records description to search and social tags',lang=>{
    const meta=weatherRecordsHubMetadata(lang);
    expect(meta.description?.trim()).toBeTruthy();
    expect(meta.description!.length).toBeLessThanOrEqual(160);
    expect(meta.openGraph!.description).toBe(meta.description);
    expect(meta.twitter!.description).toBe(meta.description);
    if(!lang.startsWith('en'))expect(meta.description).not.toBe(weatherRecordsHubMetadata('en').description);
  });
});
