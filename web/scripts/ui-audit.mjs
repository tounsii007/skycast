#!/usr/bin/env node
/**
 * UI-Audit — die Messlatte hinter der Ansichts-Durchsicht vom 31.08.2026.
 *
 * Fährt jede Ansicht in beiden Farbmodi und beiden Breiten an und misst, statt zu schätzen:
 *
 *  1. KONTRAST   — jeder sichtbare Textknoten, Vordergrund UND Hintergrund mit Alpha-Kompositing
 *                  über die Ahnenkette gerechnet (die Glasflächen sind halbtransparent, ein
 *                  naives getComputedStyle().backgroundColor liefert dort "rgba(0,0,0,0)").
 *  2. ZIELGRÖSSE — jedes Bedienelement gegen WCAG 2.2 (24x24 CSS-px), inklusive der Ausnahme
 *                  für Links im Fließtext.
 *  3. ÜBERSCHRIFTEN — Sprünge in der Gliederung (h1 → h3).
 *  4. QUERLAUF   — waagerechtes Scrollen bei 375 px.
 *  5. LEISTE     — verdeckt die untere Navigationsleiste den letzten Inhalt?
 *  6. LADEZEIT   — wann steht sichtbarer Inhalt im Hauptbereich (nicht: wann steht die URL)?
 *
 * Aufruf (Dev-Server muss laufen):
 *   node scripts/ui-audit.mjs                     # alle Ansichten, beide Modi
 *   node scripts/ui-audit.mjs --routes=/,/climate # Auswahl
 *   node scripts/ui-audit.mjs --base=http://localhost:3000 --out=audit.json
 *
 * Der Bericht landet als JSON neben der Konsolenausgabe, damit sich zwei Läufe
 * (vorher/nachher) mit `--baseline=<datei>` vergleichen lassen.
 */
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/);
    return m ? [m[1], m[2] ?? "1"] : [a, "1"];
  }),
);

const BASE = args.base ?? "http://localhost:3000";
const OUT = resolve(args.out ?? "../auswertung/ui-audit-daten/ui-audit.json");
const THEMES = (args.themes ?? "light,dark").split(",");
const ONLY_DESKTOP = !!args.desktop;

/** Die vierzehn durchgeklickten Ansichten plus die, die dieselben Vorlagen teilen. */
const DEFAULT_ROUTES = [
  "/",
  "/weather-map",
  "/weather-map-forecast",
  "/weather-copilot",
  "/travel-weather",
  "/hourly-weather",
  "/long-range-forecast",
  "/weather-history",
  "/climate",
  "/severe-weather",
  "/air-quality",
  "/mountains",
  "/beach-weather",
  "/ski-weather",
];

const ROUTES = args.routes ? args.routes.split(",") : DEFAULT_ROUTES;

/* --------------------------------------------------------------------------
   Die Messfunktion. Läuft IM Browser (page.evaluate), darf also nichts aus
   diesem Modul schließen — alles Nötige steht hier drin.
   -------------------------------------------------------------------------- */
function browserAudit() {
  const parse = (c) => {
    if (!c) return null;
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(",").map((s) => parseFloat(s.trim()));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (fg, bg) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  });
  const lum = (c) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => {
    const l1 = lum(a);
    const l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  /** Liegt eine absolut positionierte SCHWESTER-Fläche (ein Verlaufs-Schleier) unter
   *  dem Text? Die Hero-Bänder der Hub-Seiten arbeiten so: eine `absolute inset-0
   *  bg-gradient-to-t from-black/85`-Ebene unter dem Textblock. Die Ahnenkette allein
   *  sieht davon nichts — deshalb meldete der erste Lauf die weiße H1 auf
   *  /beach-weather als 1,11:1, obwohl sie auf schwarzem Verlauf steht. */
  function overlayScrim(el) {
    const r = el.getBoundingClientRect();
    let n = el.parentElement;
    let depth = 0;
    while (n && n.nodeType === 1 && depth++ < 6) {
      for (const sib of n.children) {
        if (sib === el || sib.contains(el)) continue;
        const cs = getComputedStyle(sib);
        if (cs.position !== "absolute" && cs.position !== "fixed") continue;
        const hasPaint =
          (parse(cs.backgroundColor)?.a ?? 0) > 0 || (cs.backgroundImage && cs.backgroundImage !== "none");
        if (!hasPaint) continue;
        const sr = sib.getBoundingClientRect();
        if (sr.left <= r.left && sr.right >= r.right && sr.top <= r.top && sr.bottom >= r.bottom) return true;
      }
      n = n.parentElement;
    }
    return false;
  }

  /** Effektive Hintergrundfarbe: die Ahnenkette hinauf komponiert, bis eine
   *  deckende Fläche kommt. Meldet mit, ob unterwegs ein Verlauf/Bild lag —
   *  dort ist die Zahl eine Näherung und wird als "unsicher" markiert. */
  function effBg(el) {
    const stack = [];
    let n = el;
    let img = overlayScrim(el);
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      const bc = parse(cs.backgroundColor);
      const hasImg = cs.backgroundImage && cs.backgroundImage !== "none";
      if (hasImg) img = true;
      if (bc && bc.a > 0) {
        stack.push(bc);
        if (bc.a >= 0.999) break;
      }
      n = n.parentElement;
    }
    const rootBg = parse(getComputedStyle(document.documentElement).backgroundColor) ?? {
      r: 255, g: 255, b: 255, a: 1,
    };
    const bodyBg = parse(getComputedStyle(document.body).backgroundColor);
    let cur = bodyBg && bodyBg.a > 0 ? over(bodyBg, rootBg) : rootBg;
    for (let i = stack.length - 1; i >= 0; i--) cur = over(stack[i], cur);
    return { bg: cur, img };
  }

  const chainOpacity = (el) => {
    let o = 1;
    let n = el;
    while (n && n.nodeType === 1) {
      o *= parseFloat(getComputedStyle(n).opacity);
      n = n.parentElement;
    }
    return o;
  };

  function visible(el) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
    if (chainOpacity(el) < 0.05) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    if (el.closest("[aria-hidden='true']")) return false;
    if (el.closest(".sr-only")) return false;
    return true;
  }

  const ownText = (el) => {
    let s = "";
    for (const n of el.childNodes) if (n.nodeType === 3) s += n.nodeValue;
    return s.trim();
  };

  const short = (el) => {
    const cls = el.className && el.className.baseVal !== undefined ? el.className.baseVal : String(el.className ?? "");
    return `${el.tagName.toLowerCase()}${cls ? "." + cls.trim().split(/\s+/).slice(0, 4).join(".") : ""}`;
  };

  /* --- 1. Kontrast ------------------------------------------------------- */
  // Zwei Töpfe. `contrast` sind die Fälle, in denen der Untergrund EINDEUTIG bestimmbar
  // ist — die zählen. `contrastApprox` sind die, bei denen ein Verlauf oder ein
  // Schleier-Overlay im Spiel ist: dort kann kein DOM-Verfahren die Zahl richtig
  // berechnen (die weiße H1 der Hub-Hero steht auf `from-black/85` und käme rechnerisch
  // als 1,11:1 heraus, ist aber tadellos lesbar). Die kommen in einen eigenen Topf und
  // brauchen einen Blick, keine Zahl.
  const contrast = [];
  const contrastApprox = [];
  for (const el of document.querySelectorAll("body *")) {
    const txt = ownText(el);
    if (!txt || !visible(el)) continue;
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);
    const fw = parseInt(cs.fontWeight) || 400;
    const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
    const need = large ? 3 : 4.5;
    let fg = parse(cs.color);
    if (!fg) continue;
    const op = chainOpacity(el);
    if (op < 1) fg = { ...fg, a: fg.a * op };
    const { bg, img } = effBg(el);
    const comp = fg.a < 1 ? over(fg, bg) : fg;
    const cr = ratio(comp, bg);
    if (cr < need) {
      (img ? contrastApprox : contrast).push({
        text: txt.slice(0, 44),
        sel: short(el),
        fs: Math.round(fs * 10) / 10,
        ratio: Math.round(cr * 100) / 100,
        need,
        color: cs.color,
        bg: `rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`,
        approx: img,
      });
    }
  }

  /* --- 2. Zielgrößen (WCAG 2.2 · 2.5.8) ---------------------------------- */
  const targets = [];
  const SEL = 'a[href],button,input:not([type="hidden"]),select,textarea,[role="button"],[role="tab"],[role="option"],[role="switch"]';
  for (const el of document.querySelectorAll(SEL)) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    // Ausnahme "inline": ein Link mitten im Fließtext ist von der Regel ausgenommen.
    const p = el.parentElement;
    const inlineInProse =
      el.tagName === "A" && p && getComputedStyle(el).display.startsWith("inline") &&
      ownText(p).length > 0;
    if (inlineInProse) continue;
    if (r.width < 23.5 || r.height < 23.5) {
      targets.push({
        sel: short(el),
        text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 36),
        w: Math.round(r.width),
        h: Math.round(r.height),
      });
    }
  }

  /* --- 3. Überschriften-Gliederung --------------------------------------- */
  const hs = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")]
    .filter(visible)
    .map((h) => ({ lvl: +h.tagName[1], t: (h.textContent || "").trim().slice(0, 48) }));
  const headingJumps = [];
  let prev = 0;
  for (const h of hs) {
    if (prev && h.lvl > prev + 1) headingJumps.push({ from: prev, to: h.lvl, t: h.t });
    prev = h.lvl;
  }

  /* --- 4. Querlauf -------------------------------------------------------- */
  const doc = document.documentElement;
  const overflowX = doc ? doc.scrollWidth - doc.clientWidth : 0;

  /* --- 5. Verdeckt die untere Leiste Inhalt? ------------------------------ */
  const bar = document.querySelector("nav[class*='fixed'][class*='bottom-']");
  let bottomBar = null;
  if (bar && visible(bar)) {
    const br = bar.getBoundingClientRect();
    const cs = getComputedStyle(bar);
    const main = document.getElementById("main-content");
    const mr = main?.getBoundingClientRect();
    // Wie viel freier Raum bleibt unter dem letzten Inhalt, wenn ganz nach unten gescrollt ist?
    const gapAtEnd = mr && doc ? doc.scrollHeight - (window.scrollY + mr.bottom) : null;
    bottomBar = {
      height: Math.round(br.height),
      top: Math.round(br.top),
      reservedBelowMain: gapAtEnd == null ? null : Math.round(gapAtEnd),
      backdropFilter: cs.backdropFilter,
      background: cs.backgroundColor,
      // Beschriftungen, die abgeschnitten sind (scrollWidth > clientWidth).
      clippedLabels: [...bar.querySelectorAll("span")]
        .filter((s) => s.scrollWidth > s.clientWidth + 1)
        .map((s) => ({ t: (s.textContent || "").trim(), w: Math.round(s.clientWidth), need: Math.round(s.scrollWidth) })),
    };
  }

  /* --- 6. Reihenfolge: wo steht der erste Messwert? ----------------------- */
  const firstData = (() => {
    const main = document.getElementById("main-content");
    if (!main) return null;
    // Erste Kachel mit einer Zahl+Einheit — als grober, aber stabiler Stellvertreter
    // für "der erste echte Messwert".
    const el = [...main.querySelectorAll("*")].find(
      (n) => visible(n) && /^-?\d+([.,]\d+)?\s?(°|%|km\/h|mm|hPa|m\/s)/.test(ownText(n)),
    );
    return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : null;
  })();

  return { contrast, contrastApprox, targets, headingJumps, overflowX, bottomBar, firstData, headings: hs.length };
}

/* -------------------------------------------------------------------------- */

async function run() {
  const browser = await chromium.launch();
  const report = { base: BASE, at: new Date().toISOString(), runs: [] };

  const viewports = ONLY_DESKTOP
    ? [{ name: "desktop", width: 1366, height: 850 }]
    : [
        { name: "desktop", width: 1366, height: 850 },
        { name: "mobile", width: 375, height: 812 },
      ];

  for (const theme of THEMES) {
    for (const vp of viewports) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        locale: "de-DE",
        deviceScaleFactor: 1,
      });
      await ctx.addInitScript(`try{localStorage.setItem("weathervio.theme",${JSON.stringify(theme)})}catch(e){}`);
      const page = await ctx.newPage();

      for (const route of ROUTES) {
        const url = BASE + route;
        const t0 = Date.now();
        let firstPaintMs = null;
        try {
          await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90_000 });
          // Wann steht sichtbarer Inhalt im Hauptbereich? Das ist die Zahl, die der
          // Nutzer als "Ladezeit" erlebt — nicht der URL-Wechsel.
          await page
            .waitForFunction(
              () => {
                const m = document.getElementById("main-content");
                if (!m) return false;
                const cs = getComputedStyle(m.firstElementChild ?? m);
                if (parseFloat(cs.opacity) < 0.9) return false;
                return (m.innerText || "").trim().length > 40;
              },
              { timeout: 45_000 },
            )
            .catch(() => {});
          firstPaintMs = Date.now() - t0;
          await page.waitForTimeout(1200); // Daten-Fetches nachrücken lassen
          // Laufende Einblend-Animationen abwarten: `animate-rise` startet bei opacity 0,
          // und mitten hinein gemessen meldete der erste Lauf ink-soft-Text mit 1,09:1.
          await page
            .waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"), { timeout: 8000 })
            .catch(() => {});
          // Ein Seitenwechsel MITTEN im evaluate (eine Weiterleitung, ein später Fetch)
          // reißt den Kontext weg — einmal wiederholen statt den ganzen Lauf zu verlieren.
          let res;
          try {
            res = await page.evaluate(browserAudit);
          } catch {
            await page.waitForTimeout(800);
            res = await page.evaluate(browserAudit);
          }
          report.runs.push({ route, theme, viewport: vp.name, firstPaintMs, ...res });
          const worst = res.contrast.length ? Math.min(...res.contrast.map((c) => c.ratio)) : null;
          console.log(
            `${theme.padEnd(5)} ${vp.name.padEnd(7)} ${route.padEnd(24)} ` +
              `Kontrast ${String(res.contrast.length).padStart(3)}${worst != null ? ` (min ${worst})` : ""}` +
              ` [~${String(res.contrastApprox.length).padStart(2)}]` +
              ` · Ziele ${String(res.targets.length).padStart(3)}` +
              ` · h-Sprünge ${res.headingJumps.length}` +
              ` · x-Overflow ${res.overflowX}` +
              ` · ${firstPaintMs} ms`,
          );
        } catch (err) {
          console.log(`${theme} ${vp.name} ${route} FEHLER ${String(err).slice(0, 120)}`);
          report.runs.push({ route, theme, viewport: vp.name, error: String(err).slice(0, 300) });
        }
      }
      await ctx.close();
    }
  }

  await browser.close();
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(report, null, 1));
  console.log(`\nBericht: ${OUT}`);

  // Zusammenfassung über alle Läufe: eindeutige Kontrastfälle (Farbe × Größe × Auswahl).
  const uniq = new Map();
  for (const r of report.runs) {
    for (const c of r.contrast ?? []) {
      const k = `${r.theme}|${c.color}|${c.fs}|${c.sel}`;
      const prev = uniq.get(k);
      if (!prev || prev.ratio > c.ratio) uniq.set(k, { ...c, theme: r.theme, route: r.route });
    }
  }
  const list = [...uniq.values()].sort((a, b) => a.ratio - b.ratio);
  console.log(`\nEindeutige Kontrastfälle: ${list.length}`);
  for (const c of list.slice(0, 40)) {
    console.log(
      `  ${String(c.ratio).padStart(5)} : ${c.theme.padEnd(5)} ${String(c.fs).padStart(4)}px ` +
        `${c.route.padEnd(22)} ${c.sel.slice(0, 48).padEnd(48)} "${c.text.slice(0, 24)}"`,
    );
  }

  const tgt = new Map();
  for (const r of report.runs) for (const t of r.targets ?? []) {
    const k = `${t.sel}|${t.w}x${t.h}`;
    tgt.set(k, { ...t, route: r.route, viewport: r.viewport, n: (tgt.get(k)?.n ?? 0) + 1 });
  }
  console.log(`\nEindeutige zu kleine Ziele: ${tgt.size}`);
  for (const t of [...tgt.values()].sort((a, b) => a.w * a.h - b.w * b.h).slice(0, 25)) {
    console.log(`  ${t.w}x${t.h} ${t.route.padEnd(22)} ${t.sel.slice(0, 56).padEnd(56)} "${t.text.slice(0, 20)}"`);
  }

  if (args.baseline) {
    try {
      const b = JSON.parse(readFileSync(resolve(args.baseline), "utf8"));
      const sum = (rep) => rep.runs.reduce((a, r) => a + (r.contrast?.length ?? 0), 0);
      console.log(`\nVergleich Kontrastfälle: ${sum(b)} → ${sum(report)}`);
    } catch (e) {
      console.log(`Baseline nicht lesbar: ${e}`);
    }
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
