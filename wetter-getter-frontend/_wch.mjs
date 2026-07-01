import pg from "pg";const p=new pg.Pool({host:"localhost",port:5432,database:"skycast",user:"skycast",password:"skycast"});
import {readFileSync} from "node:fs";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<30;i++){
  let done=false; try{done=readFileSync("/tmp/osm-ch.log","utf8").includes("DONE CH");}catch{}
  if(done){console.log("CH finished");break;}
  const {rows}=await p.query("select count(*) c from places where id<0 and country_code='CH'");
  console.log(`t+${i*20}s CH:${rows[0].c}`);
  await sleep(20000);
}
await p.end();
