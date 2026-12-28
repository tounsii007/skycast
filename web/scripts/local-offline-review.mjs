import http from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const out=new URL('../../auswertung/optimization-2026-11-29/',import.meta.url);await mkdir(out,{recursive:true});
const worker=await readFile(new URL('../public/sw.js',import.meta.url));
const server=http.createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/sw.js'){res.writeHead(200,{'content-type':'application/javascript','cache-control':'no-store'});return res.end(worker);}
 if(path.endsWith('.svg')){res.writeHead(200,{'content-type':'image/svg+xml'});return res.end('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" rx="8" fill="#2377b9"/></svg>');}
 if(path.endsWith('.js')){res.writeHead(200,{'content-type':'application/javascript'});return res.end('/* local cache test asset */');}
 res.writeHead(200,{'content-type':'text/html','cache-control':'public, max-age=0'});res.end(`<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local SW fixture</title></head><body><h1>${path==='/'?'London home':path==='/de/weather/germany/berlin'?'Saved Berlin':'Local worker harness'}</h1></body></html>`);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`;assert.equal(new URL(base).hostname,'127.0.0.1');
const browser=await chromium.launch({channel:'chrome',headless:true});const context=await browser.newContext({viewport:{width:390,height:844}});const page=await context.newPage();
const results={origin:base,scope:'Actual public/sw.js in isolated local browser origin; self-contained HTML fixtures, not production or Next development assets',checks:{}};
try{
 await page.goto(base+'/harness');
 await page.evaluate(async()=>{for(const name of ['maplibre-other-cache','weathervio-unrelated-feature','weathervio-runtime-old']){const c=await caches.open(name);await c.put('/sentinel',new Response('keep'));}await navigator.serviceWorker.register('/sw.js?v=local-57');await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));});
 let keys=await page.evaluate(()=>caches.keys());assert.ok(keys.includes('maplibre-other-cache'));assert.ok(keys.includes('weathervio-unrelated-feature'));assert.ok(!keys.includes('weathervio-runtime-old'));results.checks.namespaceIsolation=true;
 await page.goto(base+'/de/weather/germany/berlin');
 await page.waitForFunction(async()=>!!await(await caches.open('weathervio-pages-local-57')).match('/de/weather/germany/berlin'));
 await page.evaluate(async()=>{await fetch('/_next/static/local.js');for(let i=0;i<82;i++)await fetch(`/flags/local-${i}.svg`);});
 await page.waitForFunction(async()=>!!await(await caches.open('weathervio-media-local-57')).match('/flags/local-81.svg'));
 const counts=await page.evaluate(async()=>Object.fromEntries(await Promise.all((await caches.keys()).map(async name=>[name,(await(await caches.open(name)).keys()).length]))));
 assert.ok(counts['weathervio-media-local-57']>0&&counts['weathervio-media-local-57']<=64);assert.equal(counts['weathervio-runtime-local-57'],1);results.checks.mediaCapAndAssetIsolation=counts;
 await context.setOffline(true);
 const saved=await page.goto(base+'/de/weather/germany/berlin');assert.equal(saved.status(),200);assert.equal(saved.headers()['x-weathervio-offline'],'cached');assert.equal(await page.locator('h1').innerText(),'Saved Berlin');
 const timing=await page.evaluate(()=>performance.getEntriesByType('navigation')[0].serverTiming.map(x=>x.name));assert.ok(timing.includes('wv-offline'));results.checks.savedRoute={status:saved.status(),offlineHeader:saved.headers()['x-weathervio-offline'],timing};
 const unknown=await page.goto(base+'/de/weather/china/shanghai');assert.equal(unknown.status(),503);assert.equal(unknown.headers()['x-weathervio-offline'],'unavailable');assert.equal(await page.locator('html').getAttribute('lang'),'de');
 assert.ok((await page.locator('body').innerText()).includes('Du bist offline'));assert.ok(!(await page.locator('body').innerText()).includes('London home'));assert.ok(!(await page.locator('body').innerText()).includes('Saved Berlin'));
 await page.screenshot({path:fileURLToPath(new URL('offline-mobile.png',out))});
 await page.setViewportSize({width:568,height:320});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.getByRole('button',{name:'Neu laden'}).scrollIntoViewIfNeeded();await page.screenshot({path:fileURLToPath(new URL('offline-landscape.png',out))});results.checks.unknownRoute={status:unknown.status(),lang:'de',otherCityContent:false,responsive:true};
 await page.goto(base+'/ar/weather/unknown');assert.equal(await page.locator('html').getAttribute('dir'),'rtl');results.checks.arabicRtl=true;
 console.log(JSON.stringify(results));
}catch(e){results.error=e.stack;console.error(e);process.exitCode=1;}
finally{await writeFile(new URL('offline-browser-review.json',out),JSON.stringify(results,null,2));await context.close();await browser.close();await new Promise(resolve=>server.close(resolve));}
