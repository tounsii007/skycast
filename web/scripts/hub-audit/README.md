# Hub-Responsiv-Pruefung (Tier 3)

Misst die Sammel- und Verzeichnisseiten — Strand, Ski, Veranstaltungen, Outdoor, Surf, Gipfel,
Flughaefen, Nachrichten, Vergleich, Klimarisiko, Rekorde, beste Reisezeit, Laenderatlas,
Staedteverzeichnis und die fuenf Regional-Hubs — auf **zehn Geraetebreiten** und in fuenf
Sprachen — jede fuer einen anderen Bruch: `en` der Grundfall, `de` die Komposita, `ar` rechts
nach links, `fi` das laengste EINZELNE Wort (der Fall, den eine Umbruchregel nicht loest, weil
`break-words` die Mindestbreite eines Flex-Kindes nicht anfasst), `ja` Schrift ohne
Wortzwischenraeume. Mehr ueber `HUB_AUDIT_LANGS=ru,el,he`.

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
3. `measure.mjs` laedt jede Seite in Chromium — **unter 640 px mit grobem Zeiger**
   (`isMobile`/`hasTouch`), denn daran haengt eine ganze Schicht CSS, die ein schmales
   Desktop-Fenster nie einschaltet: `pointer-coarse:min-h-11` am Mehr-Knopf, die 44-px-Mindest-
   groesse jedes Chips unter `@media (hover: none)`, und jede `hover:`-Regel, die dort nicht
   greift — in der **Seitenhuelle der App** (Seitenleiste ab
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

## Barrierefreiheit

`a11y.mjs` laesst axe-core auf jeder Seite laufen, bei 390 px und 1.280 px, **in beiden
Themen** — hell und dunkel teilen sich keine einzige Farbe, und eine Kontrastregel, die nur im
Dunkeln laeuft, hat die Haelfte der Besucher nicht geprueft.

Beide Skripte frieren vorher **Uebergaenge und Animationen** ein. Ohne das misst man
Zwischenbilder: ein Themenwechsel laesst die Brotkrumenfarbe ueber ~150 ms laufen, und axe las
mitten darin — 161 gemeldete Kontrastverstoesse mit Farben, die es in keinem der beiden Themen
gibt. `animate-rise` animiert Deckkraft UND Verschiebung, also gilt dasselbe fuer jede Geometrie.

## Tastatur

`focus.mjs` geht mit **echten Tabulatordruecken** durch jede Seite und vergleicht den
berechneten Stil des fokussierten Zieles mit seinem Ausgangsstil. Ein Hub ist eine Wand aus
Verweisen — der Laenderatlas hat rund 250 Kacheln —, und wer mit der Tastatur hindurchgeht,
braucht auf jedem Ziel eine sichtbare Markierung (WCAG 2.4.7). axe prueft das nicht.

Echte Tastendruecke, kein `element.focus()`: `:focus-visible` haengt an der zuletzt benutzten
Eingabeart, und die setzt nur eine echte Taste. Mit `focus()` meldete die Probe Ringregeln als
fehlend, die es gibt. Gruppiert nach Klassensignatur — eine Seite hat 250 Kacheln, aber drei
Sorten von Zielen.

Derselbe Lauf zaehlt die **Ueberschriftenfolge** am ausgelieferten HTML. axe kennt nur den
SPRUNG (h1 → h3); die andere Art, eine Gliederung zu verlieren, ist die FLACHE Seite — der
Strand-Hub trug 180 `h2`, weil jede Laenderkarte ihren Namen zur `h2` machte, auf derselben
Ebene wie „Nach Region erkunden". Das meldet keine Regel, und es liest sich fuer einen
Screenreader wie fuer einen Crawler als Liste ohne Struktur. Gemeldet wird: mehr oder weniger
als eine `h1`, ein Sprung, oder mehr als zwoelf gleichrangige `h1`/`h2`.

## Reservierte Hoehen

`intrinsic.mjs` prueft die acht Listen mit `content-visibility: auto`. Daneben steht
`contain-intrinsic-size` und sagt, wie hoch eine uebersprungene Kachel WAERE; ist die Zahl zu
klein, steht die Rollleiste falsch und die Seite ruckt beim Hineinrollen nach.

**Der Fallstrick:** eine uebersprungene Kachel ist genau so hoch, wie man sie dort reserviert
hat. Wer im Normalzustand misst, misst seine eigene Zahl und bekommt sie bestaetigt — egal
welche er eingetragen hat. Die Probe schaltet `content-visibility` deshalb ab.

Eine Zahl gilt fuer alle Breiten (`contain-intrinsic-size` kennt keine Media-Query), gewaehlt
wird der Median der Telefonbreiten. Auf dem Schreibtisch wird damit zu viel reserviert — die
harmlose Richtung.

Nicht geprueft: Glas ueber dem animierten Wetterhintergrund und ueber den hellen
Temperaturkarten — der schwierigste Kontrastfall der App, mit eigenem Test
(`src/test/contrast.test.ts`). Im Browser und
nicht in jsdom, weil genau die Regeln, die auf diesen Seiten brechen koennen, in jsdom blind
sind: Kontrast (Glas ueber einem animierten Hintergrund), Zielgroesse, ueberlappende
Bedienelemente. `src/components/seo/explore-sections.a11y.test.tsx` sagt das selbst und
verweist auf einen Browser-Lauf — der steht jetzt hier.

Drei Regeln sind abgeschaltet (`region`, `landmark-one-main`, `bypass`): sie verlangen die
Huelle der ganzen Seite (main-Landmarke, Sprungmarke, Navigation), und die gehoert nicht zur
Ansicht. Sie gehoeren in einen Lauf gegen die laufende App.

Ausgabe: `.hub-audit/report.json`, `.hub-audit/a11y.json` (beide nicht versioniert) und ein
Bericht auf der Konsole.
