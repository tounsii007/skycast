// @vitest-environment jsdom
// DER LAENDERHINWEIS WIRD WIRKLICH GEZEICHNET — der Bausteintest dazu.
//
// Warum er noetig ist: die Route selbst laesst sich hier nicht pruefen. `/weather/nigeria` faellt
// lokal in `placeStoreOutage()` und antwortet 500, bevor der Nicht-gefunden-Zweig erreicht wird
// (am lokalen Entwicklungsserver am 13.10.2026 nachgemessen) — und ein Entwicklungsserver laeuft
// in diesem Worktree ueberhaupt nur mit `--webpack`, weil Turbopack den Symlink `node_modules`
// ablehnt. Was hier also geprueft wird, ist die Zeichnung; die Verdrahtung prueft
// `lib/seo/country-slug-hint.guard.test.ts`, und der gezeichnete Pfad braucht ein Deployment.
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { NotFoundView } from "./NotFoundView";

describe("NotFoundView mit Laenderhinweis", () => {
  // Je Test im EIGENEN Container gefragt: ohne automatisches Aufraeumen stapeln sich die
  // Zeichnungen im selben jsdom-Dokument, und `screen` zaehlt dann 14 Verweise statt 4.
  const links = (ui: React.ReactElement) =>
    [...render(ui).container.querySelectorAll("a")].map((a) => a.getAttribute("href"));

  it("zeichnet den Verweis auf /country/<slug> mit dem Landesnamen", () => {
    const { container } = render(<NotFoundView countryHint={{ slug: "nigeria", name: "Nigeria" }} />);
    const link = [...container.querySelectorAll("a")].find((a) => a.textContent?.trim() === "Nigeria");
    expect(link, "kein Verweis mit dem Landesnamen").toBeTruthy();
    expect(link!.getAttribute("href")).toBe("/country/nigeria");
  });

  it("stellt ihn VOR die allgemeinen Ausgaenge", () => {
    // Der Hinweis beantwortet die Frage des Besuchers; die vier anderen sind Ausgaenge.
    const hrefs = links(<NotFoundView countryHint={{ slug: "bangladesh", name: "Bangladesh" }} />);
    expect(hrefs[0]).toBe("/country/bangladesh");
    expect(hrefs.length).toBe(5);
  });

  it("ohne Hinweis bleibt die Seite wie vorher", () => {
    const hrefs = links(<NotFoundView />);
    expect(hrefs.length).toBe(4);
    expect(hrefs.some((h) => h?.startsWith("/country/"))).toBe(false);
  });
});
