// Import OSM place nodes (districts/quarters/villages that GeoNames lacks) into the
// Postgres `places` table so they're searchable. Usage:
//   node scripts/import-osm-places.mjs <cc> <S> <W> <N> <E>
// id = -(osm node id) → never collides with positive GeoNames ids. Idempotent.
import pg from "pg";
const [,, cc="DE", S, W, N, E] = process.argv;
const slugify=(s)=>s.normalize("NFKD").replace(/[̀-ͯ]/g,"").replace(/['’.]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const FC={suburb:"PPLX",quarter:"PPLX",neighbourhood:"PPLX",borough:"PPLX",city_block:"PPLX",village:"PPL",hamlet:"PPL",locality:"PPL",isolated_dwelling:"PPL",farm:"PPL",town:"PPL"};
const ql=`[out:json][timeout:120];node["place"~"^(suburb|quarter|neighbourhood|borough|city_block|village|hamlet|locality)$"]["name"](${S},${W},${N},${E});out;`;
const res=await fetch("https://overpass-api.de/api/interpreter",{method:"POST",body:"data="+encodeURIComponent(ql),headers:{"Content-Type":"application/x-www-form-urlencoded","User-Agent":"WetterGetter.de/1.0 (city district import)"}});
if(!res.ok){console.error("overpass",res.status);process.exit(1);}
const data=await res.json();
const els=data.elements||[];
const rows=[];
for(const e of els){
  const t=e.tags||{}; const name=t.name; if(!name) continue;
  if(!Number.isFinite(e.lat)||!Number.isFinite(e.lon)) continue;
  const fc=FC[t.place]||"PPL";
  const pop=parseInt(t.population||"0",10)||0;
  rows.push([-e.id,name,null,slugify(name)||String(e.id),cc,fc,e.lat,e.lon,pop]);
}
console.log(`osm nodes=${els.length} usable=${rows.length}`);
const p=new pg.Pool({host:"localhost",port:5432,database:"skycast",user:"skycast",password:"skycast",statement_timeout:0});
const COLS=["id","name","ascii_name","slug","country_code","feature_code","latitude","longitude","population"]; const NN=COLS.length;
let ins=0;
for(let i=0;i<rows.length;i+=500){
  const b=rows.slice(i,i+500);
  const ph=b.map((_,j)=>"("+COLS.map((_,k)=>`$${j*NN+k+1}`).join(",")+")").join(",");
  const r=await p.query(`INSERT INTO places (${COLS.join(",")}) VALUES ${ph} ON CONFLICT (id) DO NOTHING`,b.flat());
  ins+=r.rowCount;
}
// Dedup: drop an OSM row (id<0) if a GeoNames row (id>0) shares its slug within ~3km.
const del=await p.query(`DELETE FROM places o USING places g WHERE o.id<0 AND g.id>0 AND g.slug=o.slug AND g.country_code=o.country_code AND abs(g.latitude-o.latitude)<0.03 AND abs(g.longitude-o.longitude)<0.03`);
console.log(`inserted=${ins} deduped=${del.rowCount}`);
await p.end();
