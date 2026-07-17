import http from "k6/http";
import { check } from "k6";
import { SharedArray } from "k6/data";
import exec from "k6/execution";
const POOL = new SharedArray("urls", () => open("./cold_final.txt").split("\n").filter(Boolean));
const B = "https://localhost:8080";
export const options = { insecureSkipTLSVerify:true,
  scenarios:{ crawl:{ executor:"constant-vus", vus:Number(__ENV.VUS||4), duration:__ENV.DUR||"25s" } },
  summaryTrendStats:["avg","med","p(90)","p(95)","p(99)","max"] };
export default function(){
  const url = POOL[exec.scenario.iterationInTest % POOL.length];  // global unique index → immer KALT
  const r = http.get(B+url, { timeout:"30s" });
  check(r,{"200":x=>x.status===200,"not 429":x=>x.status!==429,"not 5xx":x=>x.status<500,"has body":x=>x.body&&x.body.length>500});
}
