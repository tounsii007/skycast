/**
 * RATSCHE: Der Einwohner-Boden steht an fuenf Stellen in zwei Sprachen — und muss ueberall
 * derselbe sein.
 *
 * WARUM ES DIESE DATEI GIBT. Am 07.09.2026 wurde der Boden von 2.000 auf 20.000 angehoben. Beim
 * Nachziehen fiel auf, dass die Zahl fuenfmal im Bestand steht:
 *
 *   web/src/lib/seo/place-format.ts       PRIMARY_CITY_MIN_POP   <- entscheidet, was die SEITE sagt
 *   api/.../service/SeoService.java       DEFAULT_SITEMAP_MIN_POP
 *   api/.../service/SeoService.java       @Value("...min-pop:N") <- entscheidet, was die SITEMAP anbietet
 *   api/src/main/resources/application.yml
 *   docker-compose.yml                    dreimal
 *
 * Die Seite und die Sitemap werden von VERSCHIEDENEN Zahlen entschieden. Zieht man nur eine
 * hoch, bewirbt die Sitemap weiter Orte, deren Seite inzwischen noindex traegt — genau der
 * Befund, den v1.25.51 bis v1.25.58 in vier Auslieferungen aufgeraeumt haben. Es ist derselbe
 * Fehlertyp wie ADMIN_SEATS: EINE Regel, zweimal geschrieben, in zwei Sprachen, ohne dass ein
 * Werkzeug die beiden je vergleicht.
 *
 * Diese Datei ist dieser Vergleich. Sie prueft nicht, welcher Wert richtig ist — sie prueft, dass
 * es nur EINEN gibt.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PRIMARY_CITY_MIN_POP } from "./lib/seo/place-format";

const ROOT = join(__dirname, "..", "..");
const read = (...p: string[]) => readFileSync(join(ROOT, ...p), "utf8");

const JAVA = read("api", "src", "main", "java", "com", "weathervio", "api", "service", "SeoService.java");
const YAML = read("api", "src", "main", "resources", "application.yml");
const COMPOSE = read("docker-compose.yml");

/** "20_000" / "20000" -> 20000. Java erlaubt den Unterstrich, die YAML nicht. */
const num = (s: string) => Number(s.replace(/_/g, ""));

describe("der Boden ist ueberall dieselbe Zahl", () => {
  it("die Java-Konstante stimmt mit PRIMARY_CITY_MIN_POP ueberein", () => {
    const m = /DEFAULT_SITEMAP_MIN_POP\s*=\s*([\d_]+)\s*;/.exec(JAVA);
    expect(m, "DEFAULT_SITEMAP_MIN_POP steht nicht mehr in SeoService.java").not.toBeNull();
    expect(
      num(m![1]),
      "die Sitemap wuerde Orte anbieten, die die Seite auf noindex setzt (oder umgekehrt)",
    ).toBe(PRIMARY_CITY_MIN_POP);
  });

  it("die Spring-Vorgabe im @Value ebenfalls — sie greift, wenn keine Umgebung gesetzt ist", () => {
    const m = /@Value\("\$\{skycast\.sitemap\.min-pop:(\d+)\}"\)/.exec(JAVA);
    expect(m, "das @Value fuer skycast.sitemap.min-pop fehlt").not.toBeNull();
    expect(num(m![1])).toBe(PRIMARY_CITY_MIN_POP);
  });

  it("application.yml ebenfalls", () => {
    const m = /min-pop:\s*\$\{SKYCAST_SITEMAP_MIN_POP:(\d+)\}/.exec(YAML);
    expect(m, "SKYCAST_SITEMAP_MIN_POP fehlt in application.yml").not.toBeNull();
    expect(num(m![1])).toBe(PRIMARY_CITY_MIN_POP);
  });

  it("und JEDE der drei Stellen in der docker-compose.yml", () => {
    const found = [...COMPOSE.matchAll(/\$\{SITEMAP_MIN_POP:-(\d+)\}/g)].map((m) => num(m[1]));
    expect(found.length, "SITEMAP_MIN_POP steht nicht mehr dreimal in der compose-Datei").toBe(3);
    expect(
      found,
      "ein Dienst bekaeme einen anderen Boden als seine Nachbarn — Sitemap und Waermer wuerden sich widersprechen",
    ).toEqual([PRIMARY_CITY_MIN_POP, PRIMARY_CITY_MIN_POP, PRIMARY_CITY_MIN_POP]);
  });
});

describe("die Umgebung darf den Boden heben, nie senken", () => {
  it("Java klemmt mit Math.max GEGEN DIE KONSTANTE, nicht gegen eine getippte Zahl", () => {
    // Stuende hier wieder ein Literal, waere die erste Zusicherung dieser Datei blind: die
    // Konstante koennte steigen und die Klemme auf dem alten Wert stehen bleiben.
    expect(JAVA).toMatch(/return\s+Math\.max\(\s*DEFAULT_SITEMAP_MIN_POP\s*,\s*minPopConfig\s*\)\s*;/);
  });

  it("und die TypeScript-Seite genauso", () => {
    const seo = read("web", "src", "lib", "db", "seo.ts");
    expect(seo).toMatch(/Math\.max\(\s*PRIMARY_CITY_MIN_POP\s*,/);
  });
});
