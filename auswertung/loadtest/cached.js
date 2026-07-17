import http from "k6/http";
import { check } from "k6";
const B="https://localhost:8080";
const SINGLE=["/de/weather/germany/berlin"];
const HOT=["/de","/de/weather/germany/berlin","/de/weather/france/paris","/de/weather/japan/tokyo","/de/countries","/de/best-weather/germany"];
const API=["/api/forecast?lat=52.52&lon=13.40","/api/forecast?lat=48.85&lon=2.35","/api/air?lat=52.52&lon=13.40","/api/brief?lat=35.68&lon=139.69"];
const SET = __ENV.SET==="single"?SINGLE : __ENV.SET==="api"?API : HOT;
const pick=a=>a[Math.floor(Math.random()*a.length)];
export const options={ insecureSkipTLSVerify:true,
  scenarios:{ s:{ executor:"ramping-vus", startVUs:0,
    stages:[{duration:"8s",target:Number(__ENV.PEAK||300)},{duration:"18s",target:Number(__ENV.PEAK||300)},{duration:"4s",target:0}] } },
  summaryTrendStats:["avg","med","p(90)","p(95)","p(99)","max"] };
export default function(){ const r=http.get(B+pick(SET)); check(r,{"200":x=>x.status===200,"body>500":x=>x.body&&x.body.length>500}); }
