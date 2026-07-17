import http from "k6/http";
import { check, sleep } from "k6";
const PAGES=["/de","/en","/de/weather/germany/berlin","/de/weather/france/paris","/de/countries","/de/best-weather/germany"];
const ASSETS=["/_next/static/chunks/0-9ee9z183ok3.js","/_next/static/chunks/016_0v05svxuv.js","/_next/static/chunks/01yya6s9q4_k1.js","/_next/static/chunks/05-c3ty_6dwfk.js","/_next/static/chunks/053xloa95ud31.js","/_next/static/chunks/0cz1d0mv5g_q7.js"];
const B="https://localhost:8080";
const pick=a=>a[Math.floor(Math.random()*a.length)];
export const options={ insecureSkipTLSVerify:true, scenarios:{ s:{ executor:"ramping-vus", startVUs:0, stages:[{duration:"10s",target:Number(__ENV.PEAK||100)},{duration:"25s",target:Number(__ENV.PEAK||100)},{duration:"8s",target:0}] } },
  thresholds:{ http_req_failed:["rate<0.05"], http_req_duration:["p(95)<3000"] } };
export default function(){
  // 1 HTML-Seite ...
  const p=http.get(B+pick(PAGES)); check(p,{"page 200":r=>r.status===200});
  // ... + parallel ihre statischen Assets (wie ein Browser)
  const reqs=ASSETS.map(a=>["GET",B+a]); const res=http.batch(reqs);
  res.forEach(r=>check(r,{"asset 200":x=>x.status===200}));
  sleep(0.5+Math.random()*2);
}
