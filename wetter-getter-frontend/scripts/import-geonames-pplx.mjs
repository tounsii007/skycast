// Additively import GeoNames PPLX (city districts) WORLDWIDE from allCountries.txt —
// the original DB load excluded PPLX, so districts of non-European cities were missing.
//   node scripts/import-geonames-pplx.mjs <path-to-allCountries.txt>
import pg from "pg";
import { createInterface } from "node:readline";
import { createReadStream } from "node:fs";
const slugify=(s)=>s.normalize("NFKD").replace(/[̀-ͯ]/g,"").replace(/['’.]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const p=new pg.Pool({host:"localhost",port:5432,database:"skycast",user:"skycast",password:"skycast",statement_timeout:0});
const COLS=["id","name","ascii_name","slug","country_code","admin1_code","admin2_code","feature_code","latitude","longitude","population","elevation","timezone"];
const NN=COLS.length;
let parsed=0, ins=0, batch=[];
async function flush(){
  if(!batch.length) return;
  const b=batch; batch=[];
  const ph=b.map((_,j)=>"("+COLS.map((_,k)=>`$${j*NN+k+1}`).join(",")+")").join(",");
  const r=await p.query(`INSERT INTO places (${COLS.join(",")}) VALUES ${ph} ON CONFLICT (id) DO NOTHING`,b.flat());
  ins+=r.rowCount;
}
const rl=createInterface({input:createReadStream(process.argv[2],"utf8"),crlfDelay:Infinity});
for await (const line of rl){
  const f=line.split("\t");
  if(f[6]!=="P"||f[7]!=="PPLX") continue;
  const id=+f[0], name=f[1], lat=+f[4], lon=+f[5], cc=f[8];
  if(!id||!name||!cc||!Number.isFinite(lat)||!Number.isFinite(lon)) continue;
  const slug=slugify(name)||slugify(f[2]||"")||String(id);
  const elev=parseInt(f[15]||f[16]||"",10);
  batch.push([id,name,f[2]||null,slug,cc,f[10]?`${cc}.${f[10]}`:null,f[11]||null,"PPLX",lat,lon,Number(f[14])||0,Number.isFinite(elev)?elev:null,f[17]||null]);
  parsed++;
  if(batch.length>=800) await flush();
  if(parsed%50000===0) console.log(`… ${parsed} parsed, ${ins} inserted`);
}
await flush();
const rg=await p.query("UPDATE places p SET region_slug=r.slug FROM regions r WHERE p.region_slug IS NULL AND r.code=p.admin1_code AND p.feature_code='PPLX'");
console.log(`DONE worldwide PPLX: parsed=${parsed} inserted=${ins} region_slug=${rg.rowCount}`);
await p.end();
