import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const out = new URL('../../auswertung/optimization-2026-11-29/', import.meta.url);
await mkdir(out, {recursive:true});
const browser = await chromium.launch({channel:'chrome',headless:true});
try {
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'de-DE'});
 const page=await context.newPage(); const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>['localhost','127.0.0.1'].includes(new URL(r.request().url()).hostname)?r.continue():r.abort());
 const response=await page.goto('http://localhost:3005/de',{timeout:180000,waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__wvHydrated===true,{},{timeout:60000});
 await page.screenshot({path:new URL('first-mobile.png',out).pathname.replace(/^\/([A-Z]:)/,'$1')});
 const result={status:response.status(),errors,title:await page.title(),text:(await page.locator('body').innerText()).slice(0,5000)};
 await writeFile(new URL('smoke.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
} finally {await browser.close();}
