// Die Consent-Mode-Vorgaben muessen das ERSTE Kind von <body> sein.
//
// WARUM. Der AdSense-Loader ist `<script async src>`, und React 19 hebt genau das in den
// <head> — gemessen am 11.10.2026 in der ausgelieferten HTML von /de/weather/germany/berlin
// steht er bei Byte 2.638, waehrend </head> erst bei 11.575 endet. Ein INLINE-Skript wird
// nicht gehoben; es bleibt, wo der Baum es rendert. Das Consent-Skript stand damit bei Byte
// 13.997 — 11,4 KB HINTER dem Loader-Tag.
//
// Schliessen laesst sich das Rennen mit React/Next nicht (die Begruendung steht an
// ConsentDefaults in RootDocument.tsx). Verkuerzen schon: als erstes Kind von <body> liest der
// Parser 11,6 KB statt 14,0 KB bis dahin. Dieser Waechter haelt die Reihenfolge fest, weil sie
// sonst beim naechsten Einfuegen irgendeines Bauteils lautlos wieder verrutscht — und niemand
// es merken wuerde: der Defekt ist ein RENNEN, das meistens gutgeht.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { stripComments } from "@/lib/api/strip-comments";

const FILE = resolve(process.cwd(), "src/components/shell/RootDocument.tsx");

describe("Consent-Vorgaben stehen ganz vorn", () => {
  const src = stripComments(readFileSync(FILE, "utf8"));
  // Das <body> des DOKUMENTS, nicht ein Vorkommen im Fliesstext: die oeffnende Markierung.
  const bodyAt = src.indexOf("<body");
  const bodyOpenEnd = src.indexOf(">", bodyAt);

  it("der Waechter liest ueberhaupt die richtige Datei", () => {
    expect(bodyAt, "kein <body> in RootDocument gefunden").toBeGreaterThan(0);
    expect(src, "ConsentDefaults fehlt — wurde es umbenannt?").toContain("<ConsentDefaults />");
    expect(src, "das Consent-Skript selbst fehlt").toContain("CONSENT_DEFAULT_SCRIPT");
  });

  it("<ConsentDefaults /> ist das erste Element im <body>", () => {
    const after = src.slice(bodyOpenEnd + 1);
    // Das erste JSX-Element nach <body> — egal ob Bauteil oder nacktes Tag.
    const firstTag = after.match(/<([A-Za-z][\w.]*)/);
    expect(firstTag, "nach <body> steht gar kein Element").not.toBeNull();
    expect(
      firstTag![1],
      `erstes Element nach <body> ist <${firstTag?.[1]}>, erwartet ConsentDefaults — ` +
        "jedes Byte davor ist Parse-Zeit, in der der async geladene AdSense-Loader das Rennen gewinnen kann",
    ).toBe("ConsentDefaults");
  });

  it("steht vor allem, was ebenfalls frueh laufen will", () => {
    const pos = (needle: string) => src.indexOf(needle);
    const consent = pos("<ConsentDefaults />");
    for (const later of ["<IconSprite />", "<ResourceHints />", "THEME_NO_FLASH_SCRIPT }}"]) {
      const p = pos(later);
      if (p < 0) continue; // umbenannt oder entfernt — das prueft ein anderer Test
      expect(p, `${later} steht vor den Consent-Vorgaben`).toBeGreaterThan(consent);
    }
  });

  // ── Was sich NICHT aendern darf ──────────────────────────────────────────────────────────
  it("die Vorgaben verweigern weiterhin ALLES", () => {
    const script = readFileSync(FILE, "utf8");
    for (const key of ["ad_storage", "ad_user_data", "ad_personalization", "analytics_storage"]) {
      expect(script, `${key} steht nicht mehr auf 'denied'`).toContain(`${key}:'denied'`);
    }
    expect(script, "wait_for_update fehlt — ohne das kann die CMP nicht mehr nachtragen").toContain("wait_for_update:500");
  });

  it("nichts liest eine eigene Zustimmung mehr aus dem Browserspeicher", () => {
    // Der eigene Banner wurde entfernt: nur die zertifizierte CMP darf zustimmen. Ein
    // zurueckgelassener localStorage-Zugriff haette einem Besucher von vor Monaten
    // ad_storage GRANTED gegeben, bevor die CMP ein Wort gesagt hat.
    const script = readFileSync(FILE, "utf8");
    const code = stripComments(script);
    expect(code).not.toMatch(/localStorage[^\n]*consent/i);
    expect(code).not.toMatch(/consent[^\n]*localStorage/i);
  });
});
