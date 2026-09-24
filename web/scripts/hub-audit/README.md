# Hub-Responsiv-Pruefung (Tier 3)

Misst die Sammel- und Verzeichnisseiten — Strand, Ski, Veranstaltungen, Outdoor, Surf, Gipfel,
Flughaefen, Nachrichten, Vergleich, Klimarisiko, Rekorde, beste Reisezeit, Laenderatlas,
Staedteverzeichnis und die fuenf Regional-Hubs — auf **zehn Geraetebreiten** und in drei
Sprachen (en, de als Laengen-Test, ar als RTL-Test).

```bash
npm run hub:audit                 # rendern, Stylesheet bauen, messen
node scripts/hub-audit/measure.mjs beach 320,360,390   # nur eine Seite, nur schmale Breiten
```

## Wie sie arbeitet

1. `render.harness.tsx` rendert jede Ansicht zu **dem HTML, das der Server ausliefert** — mit
   den echten Requisiten der Seiten (`beachSeeds()`, `buildEventCards()`, …) und den **echten
   uebersetzten Strings** (`tFor(lang)`). Gemockt wird nur, was ausserhalb der Ansicht liegt:
   Router, Locale-Kontext, Ortskontext, Anzeigenplaetze — letztere mit ihren echten
   Sichtbarkeits-, Hoechstbreiten- und Hoehenklassen aus `lib/ads/adConfig`.
2. `build-css.mjs` baut **die echte `globals.css`** (Theme, `@utility chip`, `suggest-row`,
   `hub-grid`) ueber Tailwind, mit dem gerenderten HTML als zusaetzlicher Klassenquelle.
3. `measure.mjs` laedt jede Seite in Chromium, in der **Seitenhuelle der App** (Seitenleiste ab
   `lg`, Navigationsschiene `md`–`lg`, `main` mit `px-4 sm:px-6`, Deckel 1.640 px), und
   vermisst jedes Element.

## Was sie meldet

| Befund | Bedeutung |
| --- | --- |
| `overflow` | Element ragt ueber den Viewport, waehrend sein Elternteil noch passt **und kein Vorfahr abschneidet** — das ist der waagerechte Ueberlauf. |
| `cut` | Beschriftung ragt ueber einen `overflow-hidden`-Vorfahr hinaus: unsichtbar, ohne dass die Seite rollt. |
| `clipped` | `truncate` oder `line-clamp` greift wirklich — ein Name wird gekuerzt. Mit der Breite, die er hat, und der, die er braeuchte. |
| `tiny` | Ziel kleiner als 24x24 px (WCAG 2.2 AA, 2.5.8). |
| `small` | Fliesstext unter 11 px. |

**Nicht `scrollWidth`:** `body` traegt `overflow-x: hidden`, also rollt die Seite nie
waagerecht — sie schneidet ab. `documentElement.scrollWidth` bleibt deshalb gleich
`clientWidth`, auch wenn eine Karte 1.670 px breit ist und ihre rechten 1.300 px unsichtbar
sind. Derselbe Befund steht in `e2e/viewport.spec.ts`, und aus demselben Grund misst diese
Pruefung das **einzelne Element**.

Ausgabe: `.hub-audit/report.json` (nicht versioniert) und ein Bericht auf der Konsole.
