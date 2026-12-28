// EIN NACKTER STADTPFAD IST NIE KANONISCH — der Waechter dazu.
//
// Begruendung und Messung stehen an `bareCityPathRobots` (lib/seo/robots). Kurz: `/weather/<ort>`
// ohne Land loest den bevoelkerungsreichsten Ort dieses Namens auf, sein Canonical zeigt immer auf
// die zweistufige Adresse — und fuenf von sechzehn gemessenen antworteten trotzdem `index`, weil
// die Entscheidung allein an der Einwohnerzahl hing.
//
// Dieser Waechter prueft ZWEI Dinge, und das zweite ist das wichtigere: dass die Regel an JEDER
// Stelle gefragt wird, die ein `robots` fuer eine Stadtseite setzt. Eine Regel, die je Aufrufstelle
// zu setzen ist, wird bei der naechsten vergessen — das ist mir heute an der Tautologie-Pruefung
// in fuenf Laendern passiert ([[regel-je-zweig-wird-vergessen]]). Hier sind es fuenf Stellen in
// zwei Routenbaeumen, und der Test zaehlt sie.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { bareCityPathRobots } from "./robots";

const EN = resolve(process.cwd(), "src/app/(en)/weather/[...slug]/page.tsx");
const INTL = resolve(process.cwd(), "src/app/(intl)/[lang]/weather/[...slug]/page.tsx");

describe("ein nackter Stadtpfad ist nie indexierbar", () => {
  it("noindext EIN Segment und laesst zwei oder mehr durch", () => {
    expect(bareCityPathRobots(["germany"])).toEqual({ index: false, follow: true });
    expect(bareCityPathRobots(["brazil"])).toEqual({ index: false, follow: true });
    // Zwei Segmente sind die kanonische Form — die Entscheidung gehoert dort der Wertpruefung.
    expect(bareCityPathRobots(["germany", "berlin"])).toBeUndefined();
    expect(bareCityPathRobots(["india", "rajasthan", "rajgarh"])).toBeUndefined();
    // Leer kann nicht vorkommen (die Route braucht ein Segment), und soll nichts behaupten.
    expect(bareCityPathRobots([])).toBeUndefined();
  });

  it("gibt `follow` zurueck, nicht nofollow", () => {
    // Die Seite rendert echte Links auf echte Orte — die soll der Crawler weiterverfolgen.
    // Ein `nofollow` hier waere eine Sackgasse in einem sonst verbundenen Graphen.
    const r = bareCityPathRobots(["france"]) as { index: boolean; follow: boolean };
    expect(r.follow).toBe(true);
    expect(r.index).toBe(false);
  });

  // ── Die Verdrahtung: JEDE robots-Stelle der beiden Wetterbaeume fragt die Regel ──────────
  it("wird an JEDER robots-Stelle beider Routenbaeume gefragt", () => {
    const bad: string[] = [];
    let stellen = 0;
    for (const [name, file] of [["(en)", EN], ["(intl)", INTL]] as const) {
      const src = readFileSync(file, "utf8");
      // Jede Zuweisung eines `robots` aus der Wertpruefung.
      const alle = [...src.matchAll(/const robots = ([^;]*?primaryCityRobots\()/g)];
      expect(alle.length, `${name}: keine robots-Stelle gefunden — der Schnitt prueft nichts`).toBeGreaterThan(0);
      for (const m of alle) {
        stellen++;
        if (!m[1].includes("bareCityPathRobots(")) {
          const zeile = src.slice(0, m.index).split("\n").length;
          bad.push(`${name}:${zeile} setzt robots ohne die Regel — „${m[0].slice(0, 70)}…"`);
        }
      }
      // Und der Import muss da sein, sonst waere die Zeile oben ein Tippfehler.
      expect(src, `${name}: Import fehlt`).toMatch(/import \{[^}]*\bbareCityPathRobots\b[^}]*\} from "@\/lib\/seo\/robots";/);
    }
    // Fuenf Stellen: drei im englischen Baum (Variante, Stadt, Rueckfall), zwei im intl-Baum.
    expect(stellen, `${stellen} robots-Stellen gefunden`).toBe(5);
    expect(bad).toEqual([]);
  });

  it("bekommt die ORTSSEGMENTE, nicht den rohen Slug", () => {
    // `/weather/berlin/tomorrow` muss greifen: `parse()` trennt die Variante ab, und erst dann
    // ist „ein Segment" die richtige Frage. Beide Baeume leiten das gleich ab — der englische
    // ueber `citySegs`, der intl-Baum ueber `segs = variant ? citySegs : slug`. Waere an einer
    // Stelle der rohe Slug uebergeben, ginge der Variantenfall still durch.
    const en = readFileSync(EN, "utf8");
    const intl = readFileSync(INTL, "utf8");
    for (const m of en.matchAll(/bareCityPathRobots\(([^)]*)\)/g)) {
      expect(m[1].trim(), `(en): bareCityPathRobots(${m[1]})`).toBe("citySegs");
    }
    for (const m of intl.matchAll(/bareCityPathRobots\(([^)]*)\)/g)) {
      expect(m[1].trim(), `(intl): bareCityPathRobots(${m[1]})`).toBe("segs");
    }
    // Und die Ableitung selbst, damit „segs" nicht eines Tages der rohe Slug ist.
    expect(intl).toContain("const segs = variant ? citySegs : slug;");
    expect(en).toMatch(/if \(slug\.length >= 2 && isForecastVariant\(last\)\) return \{ variant: last, citySegs: slug\.slice\(0, -1\) \};/);
  });
});
