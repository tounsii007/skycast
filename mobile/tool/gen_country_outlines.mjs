// Fetches world-atlas countries-110m TopoJSON, decodes it (no topojson-client
// dependency), and writes assets/country_outlines.json keyed by ISO alpha-2:
//   { "DE": [ [[lon,lat], ...], ... ], ... }   // list of rings (outer + holes)
// Run: node tool/gen_country_outlines.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The web app is the sibling package in this monorepo. Overridable for a checkout that
// keeps the two repos apart: WEATHERVIO_WEB_LIB=/path/to/web/src/lib node tool/<script>.mjs
const WEB_LIB =
  process.env.WEATHERVIO_WEB_LIB ??
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'src', 'lib');
const ISO_SRC = path.join(WEB_LIB, 'geo', 'iso-a2-to-num.ts');
const CDN = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

function loadIsoToNum() {
  let src = fs.readFileSync(ISO_SRC, 'utf8');
  src = src.replace(/^\s*\/\/.*$/gm, '');
  src = src.replace(/export const \w+\s*:[^=]*=/, 'out.X =');
  src = src.replace(/^export /gm, '');
  const out = {};
  // eslint-disable-next-line no-new-func
  new Function('out', src + '\nreturn out;')(out);
  return out.X;
}

function arcPoints(topo, i) {
  const reverse = i < 0;
  const arc = topo.arcs[reverse ? ~i : i];
  const { scale, translate } = topo.transform;
  let x = 0, y = 0;
  const pts = [];
  for (const [dx, dy] of arc) {
    x += dx; y += dy;
    pts.push([
      Math.round((x * scale[0] + translate[0]) * 100) / 100,
      Math.round((y * scale[1] + translate[1]) * 100) / 100,
    ]);
  }
  if (reverse) pts.reverse();
  return pts;
}

function ring(topo, arcIdx) {
  let r = [];
  for (const ai of arcIdx) {
    const pts = arcPoints(topo, ai);
    if (r.length) pts.shift();
    r = r.concat(pts);
  }
  return r;
}

function ringsOf(topo, geom) {
  const out = [];
  if (geom.type === 'Polygon') {
    for (const rr of geom.arcs) out.push(ring(topo, rr));
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of geom.arcs) for (const rr of poly) out.push(ring(topo, rr));
  }
  return out;
}

const isoToNum = loadIsoToNum();
const numToIso = {};
for (const [a2, num] of Object.entries(isoToNum)) {
  numToIso[num] = a2;
  numToIso[String(parseInt(num, 10))] = a2; // also un-padded
}

const res = await fetch(CDN);
if (!res.ok) throw new Error(`fetch failed: ${res.status}`);
const topo = await res.json();
const geoms = topo.objects.countries.geometries;

const out = {};
let matched = 0;
for (const g of geoms) {
  const id = String(g.id);
  const a2 = numToIso[id] ?? numToIso[id.padStart(3, '0')];
  if (!a2) continue;
  out[a2] = ringsOf(topo, g);
  matched++;
}

const OUT = path.resolve('assets/country_outlines.json');
fs.writeFileSync(OUT, JSON.stringify(out));
const kb = Math.round(fs.statSync(OUT).size / 1024);
console.log(`countries matched: ${matched}; asset: ${kb} KB`);
