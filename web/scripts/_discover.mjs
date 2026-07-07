import { chromium } from "playwright";
const BASE = "http://localhost:3333";
const b = await chromium.launch();
const ctx = await b.newContext({ locale: "de-DE" });
await ctx.addInitScript(() => {
  localStorage.setItem("skycast.locale","de");
  localStorage.setItem("skycast.consent","essential");
  localStorage.setItem("skycast.place",'{"id":2873759,"name":"Marburg","latitude":50.80904,"longitude":8.77069,"country":"Deutschland","countryCode":"DE","admin1":"Hessen","timezone":"Europe/Berlin"}');
});
const p = await ctx.newPage();
await p.goto(BASE + "/de", { waitUntil:"domcontentloaded", timeout:180000 });
await p.waitForTimeout(3500);
console.log("landed at:", p.url());
const links = await p.evaluate(() => {
  const set = new Set();
  document.querySelectorAll("a[href]").forEach(a=>{
    const h=a.getAttribute("href");
    if(h && h.startsWith("/") && !h.startsWith("//")) set.add(h.split("#")[0].split("?")[0]);
  });
  return [...set].sort();
});
console.log("INTERNAL LINKS ("+links.length+"):\n"+links.join("\n"));
await b.close();
