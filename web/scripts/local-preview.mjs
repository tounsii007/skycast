import http from 'node:http';
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {answer,controlledForecast} from './local-preview-data.mjs';
const web=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// The on-demand city routes load the full place index. Next restarts the dev
// server near its default heap limit, interrupting a multi-route local review.
const inheritedOptions=process.env.NODE_OPTIONS||'';
const nodeOptions=/--max[-_]old[-_]space[-_]size(?:=|\s)/.test(inheritedOptions)?inheritedOptions:`${inheritedOptions} --max-old-space-size=6144`.trim();
const port=Number(process.env.LOCAL_PREVIEW_PORT||3005),dataPort=Number(process.env.LOCAL_PREVIEW_DATA_PORT||3006);
const forecastModeFile = process.env.LOCAL_PREVIEW_FORECAST_MODE_FILE;
const controlledFixtures = new Map();
let activeFixtureRun = '';
const readForecastMode = async () => (
 forecastModeFile ? await readFile(forecastModeFile, 'utf8').catch(() => '') : ''
).trim().split(/\r?\n/, 2);
const server=http.createServer(async (req,res)=>{
 const url = new URL(req.url, 'http://127.0.0.1');
 if (req.method === 'POST' && url.pathname === '/api/v1/controlled-weather/forecast') {
   try {
     let raw = '';
     for await (const chunk of req) {
       raw += chunk.toString();
       if (raw.length > 4096) throw new Error('fixture request too large');
     }
     const request = JSON.parse(raw);
     const [mode, run = ''] = await readForecastMode();
     if (run !== activeFixtureRun) {
       controlledFixtures.clear();
       activeFixtureRun = run;
     }
     const key = `${request.lat},${request.lon}`;
     let result = null;
     if (mode === 'offline') {
       const saved = controlledFixtures.get(key);
       if (saved) result = {...saved, stale: true};
     } else {
       result = controlledForecast(request, mode);
       if (!request.cacheOnly) controlledFixtures.set(key, result);
     }
     res.writeHead(result ? 200 : 204, {'content-type': 'application/json', 'cache-control': 'no-store'});
     res.end(result ? JSON.stringify(result) : undefined);
   } catch {
     res.writeHead(400, {'cache-control': 'no-store'});
     res.end();
   }
   return;
 }
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return}
 const primary = url.pathname === '/api/v1/om/forecast';
 const backup = url.pathname === '/api/v1/ext/met-no';
 const forecastMode = primary || backup ? (await readForecastMode())[0] : '';
 if (forecastMode === 'offline' || (forecastMode === 'partial' && backup)) {
   res.writeHead(503, {'content-type': 'application/json', 'cache-control': 'no-store'});
   res.end(JSON.stringify({error: 'Forecast unavailable in local test fixture'}));
   return;
 }
 let body=answer(url);
 if (forecastMode === 'partial' && primary && body?.daily?.time) {
   body = {...body, daily: {...body.daily, time: body.daily.time.slice(0, 1)}};
 }
 res.writeHead(body==null?404:200,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(body??{error:'Not part of the local sample dataset'}));
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(dataPort,'127.0.0.1',resolve)});
const nextMode = process.env.LOCAL_PREVIEW_BUILT === '1' ? ['start'] : ['dev', '--webpack'];
const child=spawn(process.execPath,[path.join(web,'node_modules/next/dist/bin/next'),...nextMode,'--hostname','127.0.0.1','--port',String(port)],{cwd:web,stdio:'inherit',windowsHide:true,env:{...process.env,NODE_OPTIONS:nodeOptions,AUDIT_DISTDIR:process.env.AUDIT_DISTDIR||'.next-local-preview',NO_WEBPACK_FS_CACHE:'1',LOCAL_PREVIEW:'1',NEXT_PUBLIC_LOCAL_PREVIEW:'1',NEXT_PUBLIC_SITE_URL:`http://localhost:${port}`,WEATHERVIO_BACKEND_ORIGIN:`http://127.0.0.1:${dataPort}`,SKYCAST_INTERNAL_API_TOKEN:'local-preview-only',NEXT_TELEMETRY_DISABLED:'1',SKIP_DETAIL_PRERENDER:'1',REDIS_URL:'',NEXT_PUBLIC_WEATHERVIO_API:'',OPEN_METEO_API_KEY:''}});
console.log(`Local sample preview: http://localhost:${port}/de — sample data only, no production connection`);
const close=()=>{child.kill();server.close()};process.on('SIGINT',close);process.on('SIGTERM',close);child.on('exit',code=>{server.close();process.exitCode=code??0});
