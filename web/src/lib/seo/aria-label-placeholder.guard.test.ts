import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ps, EN_PAGE_STRINGS } from "./i18n-seo-pages";

/**
 * EIN ETIKETT DARF KEINEN PLATZHALTER VORLESEN.
 *
 * Gefunden am 04.10.2026 auf den Gipfelseiten: `<section aria-label={p("outlookHeading")}>` rief
 * die Vorlage OHNE ihre Variable auf, waehrend die Ueberschrift zwei Zeilen darunter
 * `p("outlookHeading", { days })` nahm. Der zugaengliche Name des Abschnitts war damit woertlich
 * „{days}-day outlook" — auf 1.550 Gipfelseiten in 34 Sprachen. Behoben in v1.36.93; dort steht
 * jetzt `aria-labelledby`, und MountainPage.test.tsx haelt die Regel FUER DIE BERGE fest.
 *
 * Dieser Waechter zieht sie ueber ALLE Vertikalen, denn der Fehler ist nicht bergspezifisch: er
 * entsteht, sobald ein Etikett und seine Ueberschrift zwei getrennte Aufrufe derselben Vorlage
 * sind. Zwei Tore, weil zwei verschiedene Dinge schiefgehen koennen:
 *
 *  1. DRIFT (bundle-unabhaengig): das Etikett ruft `ACC("key")` ohne Variablen, waehrend
 *     dieselbe Datei `ACC("key", { … })` an anderer Stelle MIT Variablen aufruft. Das braucht
 *     kein Woerterbuch — die Datei widerspricht sich selbst. Dieses Tor faengt jedes
 *     String-Bundle der App (`ps`, `beachStrings`, `hubStrings`, …), weil es nur die Form des
 *     Aufrufs liest.
 *
 *  2. WOERTERBUCH: fuer die `ps`-gestuetzten Zugriffe wird der Schluessel wirklich aufgeloest
 *     und das Ergebnis auf `{…}` geprueft. Das faengt den Fall, den Tor 1 NICHT sehen kann —
 *     eine Vorlage mit Platzhalter, die in dieser Datei NIRGENDS mit Variablen aufgerufen wird.
 *     Tor 1 haelt sie fuer unverdaechtig, weil es keinen Widerspruch gibt; es ist trotzdem ein
 *     Platzhalter im Etikett.
 *
 * Beide Tore lesen auch `ariaLabel=` — HoverTip und ScrubOverlay reichen diese Eigenschaft
 * unveraendert an ihr `aria-label` weiter (chart-tooltip.tsx), ein Etikett ist es also genauso.
 *
 * KOMMENTARE WERDEN ENTFERNT, bevor gesucht wird. Ohne das meldet der Waechter BeachView.tsx,
 * wo der Prosa-Kommentar `aria-label={t("h1")}` ZITIERT, um zu begruenden, warum die Karte
 * heute gar kein Etikett mehr traegt — ein behobener Fehler, der sich als offener meldet.
 */

const ROOT = "src";

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".tsx") && !e.name.includes(".test.")) out.push(p);
  }
  return out;
}

/** Entfernt Kommentare, ERHAELT aber die Zeilenzaehlung: der Waechter nennt Datei UND Zeile, und
 *  eine Fundstelle, die man an der gemeldeten Zeile nicht findet, ist keine Fundstelle. Jeder
 *  entfernte Block wird darum durch genau so viele Zeilenumbrueche ersetzt, wie er trug, und eine
 *  `//`-Zeile wird geleert statt gestrichen. */
function stripComments(src: string): string {
  const blank = (m: string) => m.replace(/[^\n]/g, " ");
  return src
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, blank) // JSX-Kommentar
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .split(/\r?\n/)
    .map((l) => (l.trim().startsWith("//") ? "" : l))
    .join("\n");
}

/** `aria-label={ACC("key"` / `ariaLabel={ACC("key"` — mit der Angabe, ob ein Variablen-Objekt folgt. */
const ARIA = /(aria-label|ariaLabel)\s*=\s*\{\s*(\w+)\(\s*"([^"]+)"\s*(,\s*\{)?/g;
/** Jeder Aufruf der Form `ACC("key"` — ebenso mit dieser Angabe. */
const CALL = /\b(\w+)\(\s*"([^"]+)"\s*(,\s*\{)?/g;
/** `const p = (k: string, vars?…) => ps(lang, `summit.${k}`, vars)` — oder ohne Praefix. */
const SCOPE = /const\s+(\w+)\s*=\s*\(\s*k\s*:\s*string[^=]*=>\s*ps\(\s*\w+\s*,\s*(`([^`]*)`|k)\s*(?:,|\))/g;

type Site = { file: string; line: number; attr: string; acc: string; key: string; hasVars: boolean };

/** Alle Etiketten-Aufrufstellen einer Quelle, plus die Schluessel, die die Datei interpoliert. */
function parse(src: string, file: string) {
  const code = stripComments(src);
  const lineOf = (i: number) => code.slice(0, i).split("\n").length;

  const scopes = new Map<string, string>();
  for (const m of code.matchAll(SCOPE)) scopes.set(m[1], m[2] === "k" ? "{k}" : m[3].replace(/\$\{k\}/, "{k}"));

  const interpolated = new Set<string>();
  for (const m of code.matchAll(CALL)) if (m[3]) interpolated.add(`${m[1]}\u0000${m[2]}`);

  const sites: Site[] = [];
  for (const m of code.matchAll(ARIA)) {
    sites.push({ file, line: lineOf(m.index!), attr: m[1], acc: m[2], key: m[3], hasVars: !!m[4] });
  }
  return { sites, interpolated, scopes };
}

const FILES = walk(ROOT).map((f) => f.replace(/\\/g, "/"));
const PARSED = FILES.map((f) => ({ f, ...parse(readFileSync(f, "utf8"), f) }));

// ── Selbstbefund: beide Tore an einer erfundenen Quelle, die den Fehler von v1.36.93 traegt ──
// Ohne das ist eine runde Null nicht von einem Waechter zu unterscheiden, der nichts liest.
describe("der Waechter selbst", () => {
  const FAKE = [
    'const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `summit.${k}`, vars);',
    '<section aria-label={p("outlookHeading")}>',
    '  <h2>{p("outlookHeading", { days: 7 })}</h2>',
    "</section>",
  ].join("\n");

  it("sieht die Driftstelle in einer Quelle, die sie traegt", () => {
    const { sites, interpolated } = parse(FAKE, "probe.tsx");
    expect(sites).toHaveLength(1);
    expect(sites[0].hasVars).toBe(false);
    expect(interpolated.has("p\u0000outlookHeading")).toBe(true);
  });

  it("loest den Schluessel ueber das echte Praefix auf", () => {
    const { sites, scopes } = parse(FAKE, "probe.tsx");
    const full = scopes.get(sites[0].acc)!.replace("{k}", sites[0].key);
    expect(full).toBe("summit.outlookHeading");
    expect(ps("en", full)).toContain("{days}");
  });

  it("liest die Quellen der App ueberhaupt", () => {
    expect(FILES.length).toBeGreaterThan(300);
    expect(PARSED.reduce((n, p) => n + p.sites.length, 0)).toBeGreaterThan(100);
  });

  it("zaehlt ein zitiertes Etikett aus einem Kommentar NICHT mit", () => {
    const quoted = '{/* Diese Karte trug `aria-label={t("h1")}` — denselben Namen wie der Hero. */}\n<section>';
    expect(parse(quoted, "probe.tsx").sites).toHaveLength(0);
  });
});

// ── Tor 1: Drift innerhalb einer Datei ──────────────────────────────────────────────────────
describe("Tor 1 — ein Etikett ruft eine Vorlage, die dieselbe Datei interpoliert", () => {
  it("findet keine Stelle", () => {
    const drift = PARSED.flatMap(({ sites, interpolated }) =>
      sites
        .filter((s) => !s.hasVars && interpolated.has(`${s.acc}\u0000${s.key}`))
        .map((s) => `${s.file}:${s.line}  ${s.attr}={${s.acc}("${s.key}")} — dieselbe Datei ruft ${s.acc}("${s.key}", { … })`),
    );
    expect(drift).toEqual([]);
  });
});

// ── Tor 2: der aufgeloeste englische Text ───────────────────────────────────────────────────

/** Die Schluessel, die eine Aufrufstelle treffen KANN.
 *
 *  Meist genau einer: `summit.${k}` mit k = "outlookHeading" ist `summit.outlookHeading`.
 *  Manche Zugriffe tragen aber ein Praefix, das erst zur Laufzeit feststeht — RiverFlood baut
 *  `${kp}.${k}` mit kp = "flood" | "river". Statisch ist das nicht ein Schluessel, sondern eine
 *  Familie, und BEIDE Haelften muessen sauber sein. Darum wird der Platzhalter im Praefix zu
 *  `[^.]+` und im Woerterbuch nachgesehen, welche Schluessel die Form erfuellen; eine Nachlese
 *  im echten Bestand statt einer geratenen Variablenbelegung.
 *
 *  Ein Praefix, fuer das das Woerterbuch gar nichts hergibt, liefert eine leere Liste — und die
 *  faellt unten auf, statt still durchzulaufen. */
function candidateKeys(template: string, key: string): string[] {
  const full = template.replace("{k}", key);
  if (!full.includes("${")) return [full];
  // ERST am Platzhalter trennen, DANN die festen Stuecke maskieren. Umgekehrt maskiert der
  // Schritt das `$` des Platzhalters mit und die Ersetzung laeuft auf einen Backslash auf, der
  // als `\[` wieder im Muster steht — ein Muster, das nie trifft und wie „nichts gefunden"
  // aussieht.
  const literal = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`^${full.split(/\$\{[^}]*\}/g).map(literal).join("[^.]+")}$`);
  return Object.keys(EN_PAGE_STRINGS).filter((k) => re.test(k));
}

const PLACEHOLDER = /\{[a-zA-Z][\w.]*\}/;

describe("Tor 2 — der aufgeloeste Etikettentext", () => {
  const resolvable = PARSED.flatMap(({ sites, scopes }) =>
    sites
      .filter((s) => !s.hasVars && scopes.has(s.acc))
      .map((s) => ({ s, keys: candidateKeys(scopes.get(s.acc)!, s.key) })),
  );

  it("traegt keinen unausgefuellten Platzhalter", () => {
    const leaks = resolvable.flatMap(({ s, keys }) =>
      keys
        .filter((k) => PLACEHOLDER.test(ps("en", k)))
        .map((k) => `${s.file}:${s.line}  ${s.attr}={${s.acc}("${s.key}")} → ${k} = "${ps("en", k)}"`),
    );
    expect(leaks).toEqual([]);
  });

  /** Ein Praefix mit Laufzeitanteil, zu dem das Woerterbuch keinen einzigen Schluessel hergibt,
   *  ist eine Stelle, die dieses Tor NICHT geprueft hat — und das soll nicht wie ein Bestehen
   *  aussehen. (Vgl. die Lehre aus den Korpus-Sonden: eine Null ohne Meldung ist ein Befund
   *  ueber die Sonde, nicht ueber den Bestand.) */
  it("hat zu jeder aufloesbaren Stelle mindestens einen Schluessel im Woerterbuch", () => {
    const blind = resolvable
      .filter(({ keys }) => keys.length === 0)
      .map(({ s }) => `${s.file}:${s.line}  ${s.attr}={${s.acc}("${s.key}")} — kein Schluessel passt`);
    expect(blind).toEqual([]);
  });
});

// ── Tor 4: eine Landmarke schreibt ihre Ueberschrift nicht ab ───────────────────────────────
/**
 * Die Bauform selbst, app-weit verboten. Am 04.10.2026 standen 131 Abschnitte so da:
 * `<section aria-label={X}>` mit einem `<h2>{X}</h2>` als erstem Kind — zwei Quellen fuer einen
 * Namen. Keiner leckte in dem Moment einen Platzhalter; dass einer es tun WUERDE, war nur eine
 * Frage der Zeit, und auf den Gipfelseiten war die Zeit schon um (v1.36.93). Alle 131 zeigen
 * jetzt mit `aria-labelledby` auf ihre eigene Ueberschrift.
 *
 * Dieses Tor ist der Grund, warum das nicht zurueckkommt: es liest nur die FORM, braucht kein
 * Woerterbuch und trifft `<section>`, `<aside>`, `<motion.section>` und jedes `<div role=…>`.
 */
const LANDMARK = /<(section|aside|motion\.section|motion\.aside|div)\b/g;

/** Balancierter `{…}`-Ausdruck ab der oeffnenden Klammer. */
function braced(s: string, i: number): string | null {
  let d = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "{") d++;
    else if (s[j] === "}") { d--; if (!d) return s.slice(i + 1, j); }
  }
  return null;
}

function duplicatedNames(src: string, file: string): string[] {
  const code = stripComments(src);
  const out: string[] = [];
  for (const m of code.matchAll(LANDMARK)) {
    const gt = code.indexOf(">", m.index!);
    if (gt < 0) continue;
    const open = code.slice(m.index!, gt + 1);
    const al = /aria-label=\{/.exec(open);
    if (!al) continue;
    if (m[1] === "div" && !/role="(region|complementary|navigation|search|form|main)"/.test(open)) continue;
    const label = braced(open, al.index + "aria-label=".length);
    if (label == null) continue;
    const after = code.slice(gt + 1, gt + 1 + 500);
    const h = /<h([1-6])\b[^>]*>\s*\{/.exec(after);
    if (!h) continue;
    const head = braced(code, gt + 1 + h.index! + h[0].length - 1);
    if (head == null || head.trim() !== label.trim()) continue;
    out.push(`${file}:${code.slice(0, m.index!).split("\n").length}  aria-label={${label.trim()}} neben <h${h[1]}> mit demselben Ausdruck → aria-labelledby`);
  }
  return out;
}

describe("Tor 4 — die Landmarke zeigt auf ihre Ueberschrift, statt sie abzuschreiben", () => {
  it("findet keinen Abschnitt, der seinen eigenen Namen zweimal fuehrt", () => {
    const hits = FILES.flatMap((f) => duplicatedNames(readFileSync(f, "utf8"), f));
    expect(hits).toEqual([]);
  });

  it("wuerde die alte Bauform erkennen", () => {
    const alt = '<section className="glass" aria-label={p("nowHeading")}>\n  <h2 className="x">{p("nowHeading")}</h2>\n</section>';
    expect(duplicatedNames(alt, "probe.tsx")).toHaveLength(1);
    // und das Behobene NICHT
    const neu = '<section aria-labelledby="x-now">\n  <h2 id="x-now">{p("nowHeading")}</h2>\n</section>';
    expect(duplicatedNames(neu, "probe.tsx")).toEqual([]);
  });
});

// ── Tor 5: der Verweis trifft ein Ziel, und das Ziel ist eindeutig ──────────────────────────
/**
 * `aria-labelledby` auf eine id, die es nicht gibt, ist schlimmer als kein Etikett: die Landmarke
 * bleibt namenlos UND sieht im Quelltext benannt aus. Und zwei Elemente mit derselben id sind
 * ungueltiges HTML — der Verweis loest dann auf das ERSTE auf, der zweite Abschnitt traegt also
 * den Namen des ersten, ohne dass irgendwo etwas rot wird. Genau deshalb bekamen
 * BestWeatherRanking (`pool`) und ClimateRiskProfile (`group.titleKey`) Kennungen je Instanz:
 * beide stehen mehrfach in EINEM Seitenbaum.
 *
 * Geprueft wird nur, was statisch entscheidbar ist — Zeichenketten-Kennungen. Berechnete
 * Kennungen (`{headingDomId}`, Vorlagen mit `${…}`) pruefen ihre Render-Tests.
 */
describe("Tor 5 — jede Zeichenketten-Kennung trifft genau ein Ziel", () => {
  const perFile = FILES.map((f) => {
    const code = stripComments(readFileSync(f, "utf8"));
    return {
      file: f,
      refs: [...code.matchAll(/aria-labelledby="([^"]+)"/g)].map((m) => m[1]),
      ids: [...code.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]),
    };
  });

  it("hat zu jedem Verweis ein Ziel in derselben Datei", () => {
    const dangling = perFile.flatMap(({ file, refs, ids }) =>
      refs.filter((r) => !ids.includes(r)).map((r) => `${file}  aria-labelledby="${r}" ohne id="${r}"`),
    );
    expect(dangling).toEqual([]);
  });

  it("vergibt keine Kennung zweimal in derselben Datei", () => {
    const dupes = perFile.flatMap(({ file, ids }) => {
      const seen = new Set<string>(), bad = new Set<string>();
      for (const i of ids) (seen.has(i) ? bad : seen).add(i);
      return [...bad].map((i) => `${file}  id="${i}" zweimal`);
    });
    expect(dupes).toEqual([]);
  });

  it("prueft ueberhaupt etwas — sonst waere die leere Liste oben ein Selbstbefund", () => {
    expect(perFile.reduce((n, p) => n + p.refs.length, 0)).toBeGreaterThan(120);
  });
});
