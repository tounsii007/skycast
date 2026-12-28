export const cities = [
  {id:2950159,name:'Berlin',slug:'berlin',countryCode:'DE',country:'Germany',lat:52.52,lon:13.405,pop:3426354,timezone:'Europe/Berlin',region:'berlin'},
  {id:2911298,name:'Hamburg',slug:'hamburg',countryCode:'DE',country:'Germany',lat:53.55,lon:10,pop:1841179,timezone:'Europe/Berlin',region:'hamburg'},
  {id:2867714,name:'Munich',slug:'munich',countryCode:'DE',country:'Germany',lat:48.137,lon:11.575,pop:1488202,timezone:'Europe/Berlin',region:'bavaria'},
  {id:2935022,name:'Dresden',slug:'dresden',countryCode:'DE',country:'Germany',lat:51.05,lon:13.74,pop:556780,timezone:'Europe/Berlin',region:'saxony'},
  {id:2925533,name:'Frankfurt am Main',slug:'frankfurt-am-main',countryCode:'DE',country:'Germany',lat:50.11,lon:8.68,pop:753056,timezone:'Europe/Berlin',region:'hesse'},
  {id:3083829,name:'Szczecin',slug:'szczecin',countryCode:'PL',country:'Poland',lat:53.43,lon:14.55,pop:398255,timezone:'Europe/Warsaw',region:'west-pomerania'},
  {id:2643743,name:'London',slug:'london',countryCode:'GB',country:'United Kingdom',lat:51.507,lon:-0.128,pop:8961989,timezone:'Europe/London',region:'england'},
  {id:2988507,name:'Paris',slug:'paris',countryCode:'FR',country:'France',lat:48.857,lon:2.35,pop:2148327,timezone:'Europe/Paris',region:'ile-de-france'},
  {id:1796236,name:'Shanghai',slug:'shanghai',countryCode:'CN',country:'China',lat:31.23,lon:121.47,pop:24870895,timezone:'Asia/Shanghai',region:'shanghai'},
];
export const slugForCountry = cc=>({DE:'germany',PL:'poland',GB:'united-kingdom',FR:'france',CN:'china'}[cc]??cc.toLowerCase());
export const geoPlace = c=>({id:c.id,name:c.name,latitude:c.lat,longitude:c.lon,country:c.country,countryCode:c.countryCode,admin1:c.region,timezone:c.timezone,population:c.pop,featureCode:'PPL',seoPath:`/weather/${slugForCountry(c.countryCode)}/${c.slug}`});
const berlinClock = new Intl.DateTimeFormat('sv-SE', {
 timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',
});
const berlinTime = epoch => berlinClock.format(epoch).replace(' ', 'T');
const day = offset => new Date(Date.parse(`${berlinTime(Date.now()).slice(0,10)}T12:00:00Z`)+offset*86400000).toISOString().slice(0,10);
function value(key,i=0){
 const wave=Math.sin(i/24*Math.PI*2);
 if(key.includes('temperature_2m_min'))return 7+i%3;
 if(key.includes('temperature_2m_max')||key==='apparent_temperature_max')return 17+i%4;
 if(key.includes('temperature'))return Math.round((13+5*wave)*10)/10;
 if(key.includes('weather_code'))return [2,3,61,2,0][Math.floor(i/24)%5];
 if(key.includes('sunrise'))return day(i)+'T07:20';
 if(key.includes('sunset'))return day(i)+'T16:35';
 if(key.includes('wind_direction'))return 240;
 if(key.includes('wind_gust'))return 24;
 if(key.includes('wind_speed'))return 12+i%7;
 if(key.includes('humidity'))return 64;
 if(key.includes('pressure'))return 1017;
 if(key==='is_day')return 1;
 if(key.includes('cloud_cover'))return 38;
 if(key.includes('visibility'))return 22000;
 if(key.includes('precipitation_probability'))return i%5===0?45:8;
 if(key.includes('precipitation')||key.includes('rain')||key.includes('showers'))return i%5===0?1.2:0;
 if(key.includes('uv_index'))return 3;
 if(key.includes('pm2_5'))return 6;
 if(key.includes('pm10'))return 11;
 if(key.includes('aqi'))return 24;
 if(key.includes('pollen'))return 0;
 if(key.includes('sunshine')||key.includes('daylight'))return 28000;
 if(key.includes('shortwave')||key.includes('radiation'))return 350;
 return 0;
}
const defaultCurrent='temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility';
const defaultDaily='weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant';
export function forecast(params,lat=52.52,lon=13.405){
 const currentFields=(params.get('current')||defaultCurrent).split(',');const hourlyFields=(params.get('hourly')||defaultCurrent).split(',');const dailyFields=(params.get('daily')||defaultDaily).split(',');
 const start=Math.floor(Date.now()/3600000)*3600000;const hourlyTimes=Array.from({length:384},(_,i)=>berlinTime(start+i*3600000));
 const current={time:hourlyTimes[0],interval:900,...Object.fromEntries(currentFields.map(k=>[k,value(k,0)]))};
 return {latitude:lat,longitude:lon,elevation:34,generationtime_ms:0.1,utc_offset_seconds:3600,timezone:'Europe/Berlin',timezone_abbreviation:'CET',current,current_units:{time:'iso8601',temperature_2m:'°C',wind_speed_10m:'km/h'},hourly:{time:hourlyTimes,...Object.fromEntries(hourlyFields.map(k=>[k,hourlyTimes.map((_,i)=>value(k,i))]))},daily:{time:Array.from({length:16},(_,i)=>day(i)),...Object.fromEntries(dailyFields.map(k=>[k,Array.from({length:16},(_,i)=>value(k,i))]))}};
}
export function controlledForecast(request, mode) {
 const now = Date.now();
 return {
  source: {name: 'WeatherAPI.com', url: 'https://www.weatherapi.com/', license: 'WeatherAPI.com', licenseUrl: 'https://www.weatherapi.com/terms'},
  checkedAt: new Date(now).toISOString(),
  validUntil: new Date(now + 55 * 60000).toISOString(),
  stale: false,
  current: request.current ? {temperatureC: 13, time: new Date(now).toISOString(), type: 'provider_current', condition: '1003'} : null,
  forecast: {
   timezone: request.timezone || 'Europe/Berlin',
   days: Array.from({length: mode === 'partial' ? 1 : Math.min(request.days, 3)}, (_, i) =>
    ({date: day(i), minC: value('temperature_2m_min', i), maxC: value('temperature_2m_max', i), condition: '1003'})),
   samples: [],
  },
 };
}
export function answer(url){
 const p=url.pathname,q=url.searchParams;
 if(p.startsWith('/api/v1/om/')){
  if(p.endsWith('/geocoding'))return {results:cities.map(geoPlace)};
  const lats=(q.get('latitude')||'52.52').split(',').map(Number),lons=(q.get('longitude')||'13.405').split(',').map(Number);
  const data=lats.map((lat,i)=>forecast(q,lat,lons[i]??lons[0]));return data.length===1?data[0]:data;
 }
 if(p==='/api/v1/geocode'){const term=(q.get('q')||'').toLowerCase();return cities.filter(c=>(c.name+' '+c.slug).toLowerCase().includes(term)).map(geoPlace)}
 if(p.includes('/warnings'))return {warnings:[],status:'ok',updatedAt:new Date().toISOString(),sources:[]};
 if(!p.startsWith('/api/v1/places/'))return null;
 const endpoint=p.slice('/api/v1/places/'.length),n=Number(q.get('n')||24),cc=q.get('country');
 const list=cities.filter(c=>!cc||c.countryCode===cc).sort((a,b)=>b.pop-a.pop).slice(0,n);
 if(['top-world','top-europe','top','nearby','in-view','in-region','primary-cities'].includes(endpoint))return list;
 if(['nearest','nearest-named'].includes(endpoint)){const lat=Number(q.get('lat')||52.52),lon=Number(q.get('lon')||13.405);return [...cities].sort((a,b)=>Math.hypot(a.lat-lat,a.lon-lon)-Math.hypot(b.lat-lat,b.lon-lon))[0]}
 if(endpoint==='resolve'){const segments=q.getAll('segments').flatMap(x=>x.split(','));return cities.find(c=>segments.at(-1)===c.slug&&(!segments[0]||segments.length===1||segments[0]===slugForCountry(c.countryCode)))??null}
 if(endpoint==='country-code'){const slug=q.get('slug')||q.get('country')||'';const c=cities.find(c=>slugForCountry(c.countryCode)===slug||c.countryCode.toLowerCase()===slug);return c?{cc:c.countryCode}:null}
 if(endpoint==='city-counts')return Object.fromEntries([...new Set(cities.map(c=>c.countryCode))].map(cc=>[cc,cities.filter(c=>c.countryCode===cc).length]));
 if(endpoint==='weather-countries')return [...new Map(cities.map(c=>[c.countryCode,{slug:slugForCountry(c.countryCode),name:c.country,cc:c.countryCode,lat:c.lat,lon:c.lon}])).values()];
 if(endpoint==='country-slugs')return [...new Set(cities.map(c=>slugForCountry(c.countryCode)))];
 if(endpoint==='resolve-place'){const c=cities.find(c=>c.slug===q.get('slug'));return c?{...c,isCountry:false}:null}
 if(endpoint==='region')return null;
 if(endpoint==='sitemap/count')return {count:cities.length,minPop:50000};
 if(endpoint==='region-name')return {name:q.get('region')||'Berlin'};
 if(endpoint==='regions')return [{slug:'berlin',name:'Berlin'}];
 return [];
}
