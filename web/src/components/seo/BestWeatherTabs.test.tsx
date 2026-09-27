// @vitest-environment jsdom
/**
 * Der Umschalter darf zwei Dinge nicht tun: Ortslinks aus dem HTML nehmen und einen Reiter
 * anbieten, hinter dem nichts steht.
 *
 * Das erste ist der Grund, warum die inaktiven Listen per Klasse verborgen und nicht
 * ausgehaengt werden — 15 Ortslinks tragen die interne Verlinkung dieser Seite. Ein
 * `{aktiv === p && …}` waere die naheliegende Schreibweise und genau der Fehler.
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Link from "next/link";
import { afterEach, describe, expect, it } from "vitest";
import { BestWeatherTabs } from "@/components/seo/BestWeatherTabs";
import { GROUP_LABEL, SCOPE_LABELS } from "@/components/seo/BestWeatherRanking";

afterEach(cleanup);

// `Link` statt `<a>`: dasselbe Bauteil, das die echte Rangliste benutzt — und der Lint-Regel
// `no-html-link-for-pages` ist ein roher Anker auf eine Seitenroute zu Recht ein Fehler.
const TAFELN = {
  world: (
    <section aria-label="Best weather worldwide today">
      <Link href="/weather/japan/tokyo">Tokyo</Link>
    </section>
  ),
  europe: (
    <section aria-label="Best weather in Europe today">
      <Link href="/weather/germany/berlin">Berlin</Link>
    </section>
  ),
  nearby: (
    <section aria-label="Best weather nearby today">
      <Link href="/weather/germany/marburg">Marburg</Link>
    </section>
  ),
};

function aufbauen(pools: Array<"world" | "europe" | "nearby">) {
  return render(
    <BestWeatherTabs
      pools={pools}
      labels={SCOPE_LABELS.en}
      ariaLabel={GROUP_LABEL.en}
      world={TAFELN.world}
      europe={TAFELN.europe}
      nearby={TAFELN.nearby}
    />
  );
}

/** Die Huelle, die eine Tafel traegt — daran haengt `max-xl:hidden`. */
function huelle(container: HTMLElement, label: string): HTMLElement {
  const sec = container.querySelector(`section[aria-label="${label}"]`);
  expect(sec, `Abschnitt "${label}" ist gar nicht im DOM`).toBeTruthy();
  return sec!.parentElement as HTMLElement;
}

describe("BestWeatherTabs", () => {
  it("laesst alle drei Listen im DOM und verbirgt die inaktiven nur per Klasse", () => {
    const { container } = aufbauen(["world", "europe", "nearby"]);
    expect(container.querySelectorAll("a[href^='/weather/']")).toHaveLength(3);
    expect(huelle(container, "Best weather worldwide today").className).not.toContain("max-xl:hidden");
    expect(huelle(container, "Best weather in Europe today").className).toContain("max-xl:hidden");
    expect(huelle(container, "Best weather nearby today").className).toContain("max-xl:hidden");
  });

  it("schaltet auf Klick um, ohne eine Liste auszuhaengen", () => {
    const { container } = aufbauen(["world", "europe", "nearby"]);
    fireEvent.click(screen.getByRole("tab", { name: SCOPE_LABELS.en.nearby }));
    expect(huelle(container, "Best weather nearby today").className).not.toContain("max-xl:hidden");
    expect(huelle(container, "Best weather worldwide today").className).toContain("max-xl:hidden");
    // und weiterhin alle drei Ziele im HTML
    expect(container.querySelectorAll("a[href^='/weather/']")).toHaveLength(3);
  });

  it("traegt die Reitergruppe nur unterhalb von xl", () => {
    const { container } = aufbauen(["world", "europe", "nearby"]);
    const liste = screen.getByRole("tablist");
    expect(liste).toHaveAccessibleName(GROUP_LABEL.en);
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    // Ab xl stehen die drei nebeneinander — dann darf es keine Reitergruppe geben.
    expect(liste.parentElement?.className).toContain("xl:hidden");
    expect(container.querySelector(".grid")?.className).toContain("xl:grid-cols-3");
  });

  it("bietet keinen Umschalter fuer eine einzige Liste", () => {
    const { container } = aufbauen(["world"]);
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(huelle(container, "Best weather worldwide today").className).not.toContain("max-xl:hidden");
  });

  it("zeigt nichts, wenn keine Liste etwas hat", () => {
    const { container } = aufbauen([]);
    expect(container.textContent).toBe("");
  });

  it("hat Kurzlabel und Gruppenname in JEDER Seitensprache", async () => {
    // Die Falle, die das Haus schon mehrfach getroffen hat: das App-Woerterbuch kennt 30
    // Sprachen, diese Seite 34 — ja, zh, ko und vi fallen still auf Englisch zurueck.
    const { TITLES_LANGS } = await import("@/components/seo/BestWeatherRanking");
    for (const lang of TITLES_LANGS) {
      for (const pool of ["world", "europe", "nearby"] as const) {
        expect(SCOPE_LABELS[lang]?.[pool], `SCOPE_LABELS fehlt ${lang}.${pool}`).toBeTruthy();
      }
      expect(GROUP_LABEL[lang], `GROUP_LABEL fehlt ${lang}`).toBeTruthy();
    }
  });
});
