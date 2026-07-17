import http from "k6/http";
import { check, sleep } from "k6";
const B="https://localhost:8080";
const HOT=["/de","/de/weather/germany/berlin","/de/weather/france/paris","/de/weather/japan/tokyo","/de/countries","/de/best-weather/germany"];
const pick=a=>a[Math.floor(Math.random()*a.length)];
export const options={ insecureSkipTLSVerify:true,
  scenarios:{ s:{ executor:"ramping-vus", startVUs:0,
    stages:[{duration:"10s",target:Number(__ENV.PEAK||500)},{duration:"22s",target:Number(__ENV.PEAK||500)},{duration:"5s",target:0}] } },
  summaryTrendStats:["avg","med","p(90)","p(95)","p(99)","max"] };
export default function(){
  // ein realer Nutzer besucht MEHRERE gecachte Seiten pro Session mit Denkzeit
  const r=http.get(B+pick(HOT)); check(r,{"200":x=>x.status===200,"body>500":x=>x.body&&x.body.length>500});
  sleep(1+Math.random()*2); // Denkzeit 1-3s
}
