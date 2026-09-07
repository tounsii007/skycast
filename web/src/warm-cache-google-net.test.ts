/**
 * RATSCHE: Der Warmer glaubt keinem User-Agent. Er prueft das NETZ.
 *
 * WARUM ES DIESE DATEI GIBT. Bis zum 05.09.2026 entschied die "Googlebot-Pfade"-Leg in
 * scripts/warm-cache.mjs so:
 *
 *     if (line.indexOf("Googlebot") < 0) return;
 *
 * Ein Teilstring-Vergleich auf der ganzen Logzeile. Damit setzte JEDER, der eine beliebige URL mit
 * "Googlebot" im User-Agent anfragte, diese URL auf unsere Warm-Liste. Gemessen an diesem Tag: der
 * Warmer holte 1.017-mal Pfade wie /docker-compose.yml, /config/.env und /config.php.bak nach —
 * die Sonden eines Zugangsdaten-Scanners, der sich als `Google-Extended` ausgab, jede ein voller
 * 197-KB-Render. Schlimmer als die verschenkte Leistung: die Sonden verdraengen die ECHTEN
 * Googlebot-Pfade aus demselben 800er-Budget.
 *
 * Es ist derselbe Fehlertyp, den nginx am 02.09.2026 abgelegt hat — am 21.08. trugen 1.833 von
 * 9.972 "Googlebot"-Anfragen eine gefaelschte Kennung. Eine Ausnahme am User-Agent ist an jeden
 * vergeben, der ihn abschreibt. Diese Datei haelt fest, dass sie hier am Netz haengt.
 */
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ipToBig, loadGoogleNets, makeGoogleNetCheck, isWarmablePath } from "../scripts/warm-cache.mjs";

/** Eine Netzliste im Format, das deploy/google-ranges.sh erzeugt (nginx-`geo`-Zeilen). */
function writeNets(lines: string[]): string {
  const dir = mkdtempSync(join(tmpdir(), "wv-nets-"));
  const file = join(dir, "google-nets.map");
  writeFileSync(file, "# Erzeugt von deploy/google-ranges.sh\n" + lines.join("\n") + "\n");
  return file;
}

describe("Adressen einlesen", () => {
  it("versteht IPv4 und IPv6, inklusive Kurzform und eingebettetem IPv4", () => {
    // BigInt(...) statt 66n: die tsconfig zielt auf ES2017, BigInt-LITERALE gibt es erst ab
    // ES2020. 66.249.64.1 = 66*2^24 + 249*2^16 + 64*2^8 + 1 = 1_123_631_105.
    expect(ipToBig("66.249.64.1")).toEqual({ v: 4, n: BigInt(1_123_631_105) });
    expect(ipToBig("2001:4860::1")?.v).toBe(6);
    expect(ipToBig("::ffff:192.178.4.2")?.v).toBe(6);
    expect(ipToBig("2001:4860:0:0:0:0:0:1")!.n).toBe(ipToBig("2001:4860::1")!.n);
  });

  it("weist Unsinn zurueck, statt ihn zu erraten", () => {
    for (const bad of ["", "keine-adresse", "999.1.1.1", "1.2.3", "1.2.3.4.5"]) {
      expect(ipToBig(bad), bad).toBeNull();
    }
  });
});

describe("die Netzpruefung", () => {
  it("laesst Googles veroeffentlichte Bereiche durch und sonst nichts", () => {
    const loaded = loadGoogleNets(writeNets([
      "66.249.64.0/19 1;  # common-crawlers",
      "192.178.4.0/24 1;  # common-crawlers",
      "2001:4860::/32 1;  # special-crawlers",
    ]));
    expect(loaded, "die Liste liess sich nicht lesen").not.toBeNull();
    const ok = makeGoogleNetCheck(loaded);

    // drin — echte Googlebot-Adressen aus den Logs
    for (const ip of ["66.249.64.229", "66.249.70.110", "192.178.4.2", "2001:4860::1234"]) {
      expect(ok(ip), `${ip} muesste als Google gelten`).toBe(true);
    }
    // draussen — und zwar GENAU die Faelle, die den Fehler ausgemacht haben:
    //   35.241.180.194  Google-CLOUD-Maschine eines Kunden, gab sich als Google-Extended aus
    //   94.154.46.248   Omegatech, der Zugangsdaten-Scanner mit gefaelschtem Googlebot
    //   192.178.5.1     ein Nachbar-/24 des echten Bereichs (Randfall der Maskenrechnung)
    for (const ip of ["35.241.180.194", "94.154.46.248", "192.178.5.1", "66.249.96.1", "2001:4861::1"]) {
      expect(ok(ip), `${ip} darf NICHT als Google gelten`).toBe(false);
    }
  });

  it("rechnet die Maske an der Bereichsgrenze richtig", () => {
    const ok = makeGoogleNetCheck(loadGoogleNets(writeNets(["10.0.0.0/31 1;", "2001:db8::/127 1;"])));
    expect(ok("10.0.0.0")).toBe(true);
    expect(ok("10.0.0.1")).toBe(true);
    expect(ok("10.0.0.2")).toBe(false);
    expect(ok("2001:db8::")).toBe(true);
    expect(ok("2001:db8::1")).toBe(true);
    expect(ok("2001:db8::2")).toBe(false);
  });

  it("FAELLT AUS statt aufzumachen, wenn die Liste fehlt", () => {
    // Das ist die wichtigste Zusicherung der Datei. `null` heisst fuer den Aufrufer: Leg abschalten.
    // Ein Rueckfall auf den User-Agent waere die Wiederherstellung genau der Luecke.
    expect(loadGoogleNets(join(tmpdir(), "gibt-es-nicht", "google-nets.map"))).toBeNull();
  });

  it("eine LEERE Liste zaehlt ebenfalls als Ausfall, nicht als 'niemand ist Google'", () => {
    // Sonst haette eine leergelaufene google-ranges.sh dieselbe Wirkung wie eine fehlende Datei,
    // nur ohne Warnung — die Leg liefe weiter und faende nie etwas.
    expect(loadGoogleNets(writeNets(["# nur ein Kommentar"]))).toBeNull();
  });
});

describe("welche Pfade ueberhaupt in Frage kommen", () => {
  it("Bauteile, Schnittstellen und Sitemaps gehoeren nicht in die Warm-Liste", () => {
    for (const u of ["/_next/static/x.js", "/api/geocode", "/og/a.png", "/sitemaps/cities-0.xml",
                     "/sitemap.xml", "/robots.txt", "/favicon.ico", "/style.css"]) {
      expect(isWarmablePath(u), u).toBe(false);
    }
  });

  it("echte Seiten schon", () => {
    for (const u of ["/weather/germany/berlin", "/de/climate/berlin", "/beach-weather/playa-kalki"]) {
      expect(isWarmablePath(u), u).toBe(true);
    }
  });
});
