// Generates Flutter JSON assets from the WEATHERVIO web data sources:
//   - assets/travel_data.json : { CATEGORY: [ {name,country,countryCode,lat,lon,blurb?}, ... ] }
//   - assets/world_cities.json: [ [name, countryCode, lat, lon, pop], ... ]  (compact tuples)
// Run from anywhere: node tool/gen_assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The web app is the sibling package in this monorepo. Overridable for a checkout that
// keeps the two repos apart: WEATHERVIO_WEB_LIB=/path/to/web/src/lib node tool/<script>.mjs
const WEB_LIB =
  process.env.WEATHERVIO_WEB_LIB ??
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'src', 'lib');
const OUT = path.resolve('assets');
fs.mkdirSync(OUT, { recursive: true });

// ---- travel-data.ts → travel_data.json ----
{
  let src = fs.readFileSync(path.join(WEB_LIB, 'travel-data.ts'), 'utf8');
  src = src.replace(/export interface Destination[\s\S]*?\n}\n/, '');
  src = src.replace(/export const (\w+)\s*:\s*Destination\[\]\s*=/g, 'out.$1 =');
  src = src.replace(/^export /gm, '');
  const out = {};
  // eslint-disable-next-line no-new-func
  new Function('out', src)(out);
  const total = Object.values(out).reduce((n, a) => n + a.length, 0);
  fs.writeFileSync(path.join(OUT, 'travel_data.json'), JSON.stringify(out));
  console.log('travel_data.json:', Object.keys(out).length, 'categories,', total, 'destinations');
}

// ---- world-cities.ts → world_cities.json ----
{
  const w = fs.readFileSync(path.join(WEB_LIB, 'world-cities.ts'), 'utf8');
  const m = w.match(/const C\s*:[^=]*=\s*(\[[\s\S]*?\]);/);
  if (!m) throw new Error('world-cities tuple array not found');
  const tuples = JSON.parse(m[1]);
  fs.writeFileSync(path.join(OUT, 'world_cities.json'), JSON.stringify(tuples));
  console.log('world_cities.json:', tuples.length, 'cities');
}
