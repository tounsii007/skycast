import {chromium,webkit} from 'playwright';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const base=process.env.LOCAL_REVIEW_BASE ?? 'http://localhost:3005';
const version=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version;
assert.equal(new URL(base).hostname,'localhost');
const out=process.env.LOCAL_REVIEW_OUT ? pathToFileURL(path.resolve(process.env.LOCAL_REVIEW_OUT)+path.sep) : new URL('../../auswertung/optimization-2026-11-29/',import.meta.url);
await mkdir(out,{recursive:true});
const axe=await readFile(new URL('../node_modules/axe-core/axe.min.js',import.meta.url),'utf8');
const rows=[],issues=[];
const profiles=[{width:320,height:740},{width:390,height:844},{width:568,height:320},{width:768,height:1024},{width:1440,height:900},{width:1920,height:1080}];
const engines=process.env.LOCAL_REVIEW_ENGINE?[process.env.LOCAL_REVIEW_ENGINE]:['chrome','webkit'];
assert.ok(engines.every(engine=>['chrome','webkit'].includes(engine)));
const reviewWidth=Number(process.env.LOCAL_REVIEW_WIDTH||0);
assert.ok(!reviewWidth||profiles.some(profile=>profile.width===reviewWidth));
async function capture(page,name){await page.screenshot({path:fileURLToPath(new URL(`${name}.png`,out))});}
async function facts(page){return page.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,contentOpacity:Number(getComputedStyle(document.querySelector('[data-page-content]')).opacity),h1:[...document.querySelectorAll('h1')].map(x=>x.textContent),preview:document.body.innerText.includes('Beispieldaten'),version:document.body.innerText.match(/Weathervio v[\d.]+/)?.[0]}));}
async function ax(page,selector){await page.evaluate(axe);return page.evaluate(async selector=>{const result=await window.axe.run(selector?document.querySelector(selector):document,{runOnly:{type:'rule',values:['aria-required-children','aria-required-parent','aria-valid-attr-value','definition-list','dlitem']}});return result.violations.map(v=>({id:v.id,impact:v.impact,count:v.nodes.length,targets:v.nodes.map(n=>n.target)}));},selector);}
for(const engine of engines){
 const browser=engine==='chrome'?await chromium.launch({channel:'chrome',headless:true}):await webkit.launch({headless:true});
 try{
 for(const profile of (engine==='chrome'?profiles:[profiles[1],profiles[3]]).filter(profile=>!reviewWidth||profile.width===reviewWidth)){
  const theme=profile.width>=768?'dark':'light';
  const context=await browser.newContext({viewport:profile,locale:'de-DE',colorScheme:theme,hasTouch:profile.width<=768,isMobile:profile.width<=768,reducedMotion:'reduce'});
  let page;let errors=[];let cdp;
  await context.addCookies([{name:'weathervio.locale',value:'de',url:base}]);
  await context.addInitScript(({theme})=>{localStorage.setItem('weathervio.locale','de');localStorage.setItem('weathervio.theme',theme);localStorage.setItem('weathervio-consent','essential');localStorage.setItem('weathervio.install.dismissed','1');localStorage.setItem('weathervio.place',JSON.stringify({id:2950159,name:'Berlin',latitude:52.52,longitude:13.405,country:'Germany',countryCode:'DE',admin1:'Berlin',timezone:'Europe/Berlin',population:3426354}));},{theme});
  await context.route('**/*',async r=>{const request=r.request(),url=new URL(request.url());if(!['localhost','127.0.0.1'].includes(url.hostname))return r.abort();if(!['GET','HEAD'].includes(request.method())&&!['/api/briefs','/api/grid','/api/air-briefs'].includes(url.pathname))return r.fulfill({status:204});return r.continue();});
  async function freshPage(){
   // Observe errors only in the document under review. WebKit reports fetches
   // cancelled by full-page navigation as pageerror even when callers catch them.
   if(page)await page.close();
   page=await context.newPage();errors=[];cdp=undefined;
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error'&&/hydration|Minified React|Unhandled|TypeError|ReferenceError/i.test(m.text()))errors.push(m.text());});
   if(engine==='chrome'&&profile.width<=768){cdp=await context.newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});}
  }
  try{
   for(const route of ['/de','/de/weather-cities','/de/airport-weather/ber']){
    await freshPage();
    const label=`${engine}-${profile.width}x${profile.height}-${theme}-${route.split('/').at(-1)}`;
    console.log('Opening',label);
    const response=await page.goto(base+route,{waitUntil:'load',timeout:180000});
    assert.equal(response.status(),200,`HTTP failure on ${route}`);
    await page.waitForFunction(()=>window.__wvHydrated===true,null,{timeout:30000});
    await page.waitForTimeout(450);
    if(cdp)await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    const info=await facts(page),violations=await ax(page);
    const row={label,route,engine,profile,theme,status:response.status(),info,violations,errors:[...errors]};rows.push(row);
    assert.equal(row.status,200);assert.ok(info.scrollWidth<=info.width+1,JSON.stringify(info));assert.equal(info.contentOpacity,1,'Page content must remain readable before animation features arrive');assert.equal(violations.length,0,JSON.stringify(violations));assert.equal(info.lang,'de');assert.equal(info.version,`Weathervio v${version}`);assert.equal(errors.length,0,errors.join('\n'));
    await capture(page,label);
    if(route==='/de'&&[320,568,1440].includes(profile.width)&&engine==='chrome'){
     await page.locator('header [aria-haspopup="menu"]').click();await page.getByRole('menuitem',{name:/Sprache/}).click();
     const menu=page.getByRole('menu'),selected=page.getByRole('menuitemradio',{checked:true});
     await selected.waitFor();await page.waitForTimeout(100);await selected.focus();
     const before=await selected.innerText();await page.keyboard.press('ArrowDown');assert.notEqual(await page.evaluate(()=>document.activeElement.textContent),before);
     await page.keyboard.press('End');assert.equal(await page.getByRole('menuitemradio').last().evaluate(e=>e===document.activeElement),true);
     await page.keyboard.press('Home');assert.equal(await page.getByRole('menuitem').first().evaluate(e=>e===document.activeElement),true);
     assert.equal((await ax(page,'[role="menu"]')).length,0);
     const box=await menu.boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=profile.width+1&&box.y+box.height<=profile.height+1);
     await capture(page,`${label}-languages`);await page.keyboard.press('Escape');await page.keyboard.press('Escape');
     await page.locator('[data-open-search]:visible').first().click();await page.getByRole('combobox').fill('Frankfurt');
     await page.getByRole('option').first().waitFor({timeout:30000});
     assert.equal(await page.locator('[role="listbox"] button:not([role="option"])').count(),0);
     const favorite=page.getByRole('button',{name:/Favorit.*Frankfurt|Frankfurt.*Favorit/});await favorite.focus();await page.keyboard.press('Enter');
     assert.equal(await page.getByRole('dialog').isVisible(),true);assert.equal((await ax(page,'[role="dialog"]')).length,0);
     await capture(page,`${label}-search`);await page.keyboard.press('Escape');
     row.controls='keyboard, menu bounds, search roles, favorite Enter passed';
    }
    if(route==='/de/weather-cities'){
     row.popular=await page.locator('a[href*="/weather/"]').evaluateAll(links=>links.map(x=>x.getAttribute('href')));
     assert.ok(row.popular.length>0);assert.ok(row.popular.every(x=>x.startsWith('/de/')),JSON.stringify(row.popular));
    }
    row.errors=[...errors];assert.equal(errors.length,0,errors.join('\n'));
   }
   if(engine==='chrome'&&profile.width===1440){
    for(const route of ['/weather/china/shanghai','/de/weather/china/shanghai']){
     await freshPage();
     const response=await page.goto(base+route,{waitUntil:'load',timeout:180000});await page.waitForFunction(()=>window.__wvHydrated===true);await page.waitForTimeout(450);
     const info=await facts(page);assert.equal(response.status(),200);assert.equal(info.lang,route.startsWith('/de/')?'de':'en');
     rows.push({label:`locale-${info.lang}`,route,status:response.status(),info,errors:[...errors]});assert.equal(errors.length,0,errors.join('\n'));await capture(page,`locale-${info.lang}`);
    }
   }
  }catch(error){issues.push({engine,profile,error:error.stack});console.error(error.message,errors);await capture(page,`${engine}-${profile.width}-failure`).catch(()=>{});}
  finally{await context.close();await writeFile(new URL('browser-review.json',out),JSON.stringify({base,version,rows,issues},null,2));}
 }
 }finally{await browser.close();}
}
console.log(JSON.stringify({checked:rows.length,issues}));if(issues.length)process.exitCode=1;
