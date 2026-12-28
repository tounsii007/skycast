# Absatz-Iteration 7 — Südafrika (225) und Nigeria (212)

**13.10.2026 · v1.41.47 · `lib/seo/en-admin-copy.ts`**

Der afrikanische Block war mit **22,4 %** der zweitdünnste nach Asien.

    ZA   20 Kacheln (16-33° O, 22-35° S)   2.233 Ortszeilen    9 Slugs   1 ohne Region
    NG   12 Kacheln (2-15° O, 4-14° N)     1.328 Ortszeilen   37 Slugs   0 ohne Region

Beide treffen die amtliche Zahl: Südafrika **9 Provinzen**, Nigeria **36 Staaten + das
Hauptstadtterritorium**.

## Südafrika: der Artikel passt nicht für alle neun

Hier steht der **ganze Satzteil** in der Tabelle, nicht nur der Name. Fünf der neun Namen sind
beschreibend und tragen im Englischen ihren Artikel vor dem Namen, vier sind Eigennamen:

    the Eastern Cape province          the province of Limpopo
    the Western Cape province          the province of Gauteng
    the Northern Cape province         the province of Mpumalanga
    the North West province            the province of KwaZulu-Natal
    the Free State province

Eine Vorlage `the province of {X}` ergäbe „the province of **the** Eastern Cape", eine Vorlage
`the {X} province` ergäbe „the **Limpopo** province". **Jede einzelne Regel ist für die eine
Hälfte falsch** — dieselbe Klasse wie „a {state}" → „a Arizona", die seit der ersten US-Kampagne
ausgeliefert war und die kein Wächter sah. Der Wächter prüft hier beide Hälften getrennt.

## Nigeria: 29 Slugs tragen ihr Ebenenwort im Namen

**29** der 36 Staats-Slugs tragen ein `-state`-Suffix, **sieben** nicht (`borno-state` neben
`bauchi`, `lagos`, `sokoto`, `delta`). Durchgereicht ergäbe das „the Nigerian state of Borno
**State**".

**Lagos ist Staat und Stadt** und schweigt für diese Stadt — es ist der größte Ort des Landes.
Ikorodu im Staat bekommt die Zeile.

**Und einen Fehler habe ich mir dabei selbst eingebaut und wieder ausgebaut:** für das
Hauptstadtterritorium hatte ich `bare: "Abuja"` gesetzt — damit hätte die Tautologie-Prüfung Abuja
stumm geschaltet. Abuja **liegt** aber im Territorium, es ist nicht dasselbe; „Abuja lies in the
Federal Capital Territory" ist eine Auskunft. Der Wächter verlangt jetzt ausdrücklich, dass Abuja
seinen Satz behält.

## Wächter

Sieben Zusicherungen, alle 46 Slugs einzeln. Vier Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| eine Artikelvorlage für alle neun ZA-Namen | fällt |
| ZA-Artikel doppelt („the province of the Eastern Cape") | fällt |
| NG-`-state`-Suffix durchgereicht | fällt |
| FCT schaltet Abuja stumm | fällt |

## Stand der Reihe

    IN 2.688 / 36   CN 1.696 / 31   ID 425 / 38   PH 427 / 17
    IR   321 / 31   PK   313 /  7   UA 283 / 27   MY 278 / 16
    TH   237 / 77   ZA   225 /  9   NG 212 / 37
    ---------------------------------------------------------
    7.105 Stadt-URLs, 326 Einheiten, elf Länder (v1.41.41-.47)

**28,6 %** aller 24.843 Stadt-URLs. Gemessen und bereit, aber noch nicht eingebaut: Tansania
(147 Seiten, 31 Regionen) und Äthiopien (208, 12 Regionen + 2 Städte — dort sind die Slug-Suffixe
besonders unregelmäßig und die Verwaltungsgliederung ist 2020-2023 mehrfach geändert worden, das
braucht eine eigene Prüfung). Vietnam bleibt offen, bis die Ebenenfrage am gezeichneten Text
entschieden ist.
