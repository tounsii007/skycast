// Misst die Hoehe der Modellzelle je kuratiertem Strand und schreibt sie als Momentaufnahme,
// gegen die `web/src/lib/seo/beach-coords.guard.test.ts` OHNE Netz pruefen kann.
//
// Warum es das gibt: am 18.09.2026 lagen 91 der 2.405 kuratierten „Straende" im Landesinneren —
// Tenerife auf 2.502 m, dem Gipfel des Teide. Die Strandseite zeigte 7 Grad Luft neben 24,6 Grad
// Wasser, und der Badekomfort-Wert verrechnete beides. Alle 91 sind korrigiert; diese Datei
// haelt den Zustand fest, damit der naechste Eintrag nicht wieder unbemerkt im Gebirge landet.
//
// Aufruf aus dem Repo-Wurzelverzeichnis:  node scripts/beach-elevation-snapshot.mjs
//
// ACHTUNG Drosselung: Open-Meteo begrenzt pro Minute UND pro Stunde. 2.405 Punkte sind 25
// Bloecke; der Lauf wartet zwischen den Bloecken und nach einer Drosselung eine Minute. Laeuft
// er ins Stundenlimit, bricht er mit Fehlermeldung ab — dann in der naechsten Stunde erneut.
// (Und nicht mit `| tail` aufrufen: die Pipe verschluckt den Fehlercode, ein gescheiterter Lauf
//  sieht dann erfolgreich aus.)

import { readFileSync, writeFileSync } from "node:fs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const src = readFileSync("web/src/lib/travel-data.ts", "utf8");
const m = src.match(/export const BEACHES[^=]*=\s*\[([\s\S]*?)\n\];/);
const rows = [...m[1].matchAll(/\{\s*name:\s*"([^"]+)",\s*country:\s*"([^"]+)",\s*countryCode:\s*"([^"]+)",\s*lat:\s*(-?[\d.]+),\s*lon:\s*(-?[\d.]+)/g)]
  .map((r) => ({ name: r[1], lat: +r[4], lon: +r[5] }));

const snap = {};
for (let i = 0; i < rows.length; i += 100) {
  const s = rows.slice(i, i + 100);
  for (let t = 0; ; t++) {
    const j = await (await fetch(
      `https://api.open-meteo.com/v1/forecast?current=temperature_2m&timezone=auto&forecast_days=1&latitude=${s.map((r) => r.lat).join(",")}&longitude=${s.map((r) => r.lon).join(",")}`,
    )).json();
    if (!Array.isArray(j)) {
      if (t < 6) { await sleep(65000); continue; }
      throw new Error(`Abbruch: ${JSON.stringify(j).slice(0, 140)}`);
    }
    j.forEach((e, k) => {
      if (typeof e.elevation !== "number") throw new Error(`ohne Hoehe: ${s[k].name}`);
      snap[s[k].name] = Math.round(e.elevation);
    });
    break;
  }
  process.stdout.write(`${Object.keys(snap).length} `);
  await sleep(8000);
}
if (Object.keys(snap).length !== rows.length) throw new Error(`nur ${Object.keys(snap).length} von ${rows.length}`);
writeFileSync("web/src/lib/seo/beach-elevation.snapshot.json", JSON.stringify(snap, null, 0) + "\n", "utf8");
const over = Object.entries(snap).filter(([, v]) => v >= 60);
console.log(`\ngeschrieben: ${Object.keys(snap).length} Eintraege; ab 60 m: ${over.length}`);
if (over.length) console.log(over.map(([k, v]) => `${k} ${v}m`).join(", "));
