import {tstr} from '@/lib/i18n-server';
import {viewIntro} from './view-seo';

const LABEL_KEYS: Record<string,string> = {
  'air-quality':'nav.airQuality', aviation:'nav.flight', climate:'nav.climate',
  'climate-risk':'nav.climateRisk', 'flood-risk':'page.floodRiskTitle',
  hourly:'nav.hourly', longrange:'nav.longrange', pollen:'nav.pollen',
  pro:'page.proTitle', 'river-weather':'page.riverWeatherTitle', severe:'nav.severe',
  travel:'nav.travel', copilot:'nav.ai', history:'nav.trends', map:'nav.map', outlook:'nav.outlook',
};

/** Use the page's native copy, with a short line that fits the social card. */
export function viewSocialCopy(view: string, lang: string, title: string) {
  const eyebrow = LABEL_KEYS[view] ? tstr(lang,LABEL_KEYS[view]) : title;
  const labels = view === 'pro'
    ? ['pro.sec.solar','pro.sec.wind','pro.sec.aviation'].map(key=>tstr(lang,key))
    : viewIntro(view,lang)?.groups.map(group=>group.label) ?? [];
  const parts: string[]=[];
  for(const label of labels){
    if(parts.length && [...parts,label].join(' · ').length>46)break;
    parts.push(label);
    if(parts.length===3)break;
  }
  return {eyebrow,subtitle:parts.join(' · ')};
}
