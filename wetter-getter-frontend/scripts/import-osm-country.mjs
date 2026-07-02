// Tiled OSM place import for a whole country bbox — nodes AND ways/relations (many
// German Ortsteile are mapped only as areas, not nodes). Idempotent (ON CONFLICT +
// slug/proximity dedup vs GeoNames).
//   node scripts/import-osm-country.mjs <cc> <S> <W> <N> <E> [tile]
import pg from "pg";
const [,, cc, S, W, N, E, TILE="0.8"] = process.argv;
const s=+S,w=+W,n=+N,e=+E,tile=+TILE;
const slugify=(x)=>x.normalize("NFKD").replace(/[̀-ͯ]/g,"").replace(/['’.]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const FC={suburb:"PPLX",quarter:"PPLX",neighbourhood:"PPLX",borough:"PPLX",city_block:"PPLX",village:"PPL",hamlet:"PPL",locality:"PPL",isolated_dwelling:"PPL",farm:"PPL"};
// Distinct negative id spaces so node/way/relation ids never collide (BIGINT is plenty).
const OFFSET={node:0n,way:1_000_000_000_000n,relation:2_000_000_000_000n};
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const p=new pg.Pool({host:"localhost",port:5432,database:"skycast",user:"skycast",password:"skycast",statement_timeout:0,max:4});
const COLS=["id","name","ascii_name","slug","country_code","feature_code","latitude","longitude","population"]; const NN=COLS.length;
async function overpass(S,W,N,E){
  // nwr = nodes + ways + relations; `out center` gives ways/relations a centroid.
  const ql=`[out:json][timeout:150];nwr["place"~"^(suburb|quarter|neighbourhood|borough|city_block|village|hamlet|locality|isolated_dwelling|farm)$"]["name"](${S},${W},${N},${E});out center;`;
  for(let a=0;a<5;a++){
    let res;
    try{
      // Hard client timeout: a hung mirror connection must FAIL (→ retry) instead of
      // blocking the whole queue forever.
      res=await fetch(process.env.OVERPASS_URL||"https://overpass-api.de/api/interpreter",{method:"POST",body:"data="+encodeURIComponent(ql),headers:{"Content-Type":"application/x-www-form-urlencoded","User-Agent":"WetterGetter.de/1.0"},signal:AbortSignal.timeout(200000)});
    }catch{ await sleep(4000*(a+1)); continue; }
    if(res.ok) return (await res.json()).elements||[];
    if(res.status===429||res.status===504){await sleep(4000*(a+1));continue;}
    throw new Error("overpass "+res.status);
  }
  throw new Error("overpass throttled");
}
let tiles=0, totalIns=0;
for(let la=s; la<n; la+=tile){
  for(let lo=w; lo<e; lo+=tile){
    const S2=la,N2=Math.min(la+tile,n),W2=lo,E2=Math.min(lo+tile,e);
    let els;
    try{ els=await overpass(S2,W2,N2,E2);}catch(err){console.log(`tile ${la.toFixed(1)},${lo.toFixed(1)} ERR ${err.message}`);await sleep(2000);continue;}
    const rows=[];
    for(const el of els){
      const t=el.tags||{};const name=t.name;if(!name)continue;
      const lat=el.lat??el.center?.lat, lon=el.lon??el.center?.lon;
      if(!Number.isFinite(lat)||!Number.isFinite(lon))continue;
      const id=(-(OFFSET[el.type]??0n)-BigInt(el.id)).toString();
      rows.push([id,name,null,slugify(name)||String(el.id),(t["addr:country"]||cc),FC[t.place]||"PPL",lat,lon,parseInt(t.population||"0",10)||0]);
    }
    let ins=0;
    for(let i=0;i<rows.length;i+=500){const b=rows.slice(i,i+500);const ph=b.map((_,j)=>"("+COLS.map((_,k)=>`$${j*NN+k+1}`).join(",")+")").join(",");const r=await p.query(`INSERT INTO places (${COLS.join(",")}) VALUES ${ph} ON CONFLICT (id) DO NOTHING`,b.flat());ins+=r.rowCount;}
    totalIns+=ins; tiles++;
    if(tiles%10===0) console.log(`… ${tiles} tiles, ${totalIns} inserted so far`);
    await sleep(1200);
  }
}
const bf=await p.query("UPDATE places SET ascii_name=f_unaccent(name) WHERE id<0 AND ascii_name IS NULL");
// Dedup: an OSM row loses to (a) a GeoNames row or (b) a HIGHER-priority OSM row
// (node beats way beats relation, i.e. id closer to 0) with the same slug nearby.
const del=await p.query(`DELETE FROM places o USING places g
  WHERE o.id<0 AND (g.id>0 OR (g.id<0 AND g.id>o.id)) AND g.slug=o.slug AND g.country_code=o.country_code
    AND abs(g.latitude-o.latitude)<0.03 AND abs(g.longitude-o.longitude)<0.03`);
console.log(`DONE ${cc}: ${tiles} tiles, inserted=${totalIns}, ascii_backfill=${bf.rowCount}, deduped=${del.rowCount}`);
await p.end();
