import pg from "pg";const p=new pg.Pool({host:"localhost",port:5432,database:"skycast",user:"skycast",password:"skycast"});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let prev="",stable=0;
for(let i=0;i<40;i++){
  const {rows}=await p.query("select country_code cc, count(*) c from places where id<0 and country_code in ('AT','CH') group by country_code");
  const s=rows.map(r=>`${r.cc}:${r.c}`).sort().join(" ");
  if(s===prev){if(++stable>=4){console.log("AT/CH DONE:",s);break;}}else{stable=0;if(i%2===0)console.log(`t+${i*20}s: ${s}`);}
  prev=s;await sleep(20000);
}
await p.end();
