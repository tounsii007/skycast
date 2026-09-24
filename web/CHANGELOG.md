# Changelog

All notable changes to the Weathervio web app (`web/`).

Generated from git history by `scripts/generate-changelog.mjs` — do not edit
by hand; re-run `npm run changelog` after landing commits. The version in each
heading is the `(vX.Y.Z)` marker every commit subject carries (see
`src/lib/version.ts` for the bump convention). Sections appear in commit order
(newest first); the monorepo hosts more than one version series, so a foreign
series occasionally interleaves where a shared file was touched.

## v1.34.71 — 2026-09-24

- Changed: origin/main (Tier-1-Runde) in die Tier-2-Runde (1a88f63)

## v1.34.67 — 2026-09-24

- Added: **climate, solar:** Iteration 14 - die Monatswerte sprechen, und der Waechter wird gruen (d0d7bd2)
- Fixed: **severe:** Iteration 3 - "Sehr hoc…" auf der Stufenleiter (9113398)

## v1.34.66 — 2026-09-24

- Added: **climate-risk:** Iteration 13 - die Waermestreifen sprechen nicht mehr nur in Farbe (4a1a5c7)
- Added: **severe:** Iteration 2 - ab wann es ernst wird, nicht nur wann es am schlimmsten ist (3e97960)

## v1.34.65 — 2026-09-24

- Added: **airport:** Iteration 12 - die Flugkategorie bekommt einen Verlauf (d643137)
- Added: **severe:** Iteration 1 - die Zutaten der Gewitterlage stehen jetzt da (376d8ab)

## v1.34.64 — 2026-09-24

- Added: **beach:** Iteration 11 - das Wasser sagt endlich, ob man reinkann (2d700f8)
- Fixed: **climate:** Iteration 3 - die Monatsachse des Bandes war auf dem Telefon unlesbar (6c3cab7)

## v1.34.63 — 2026-09-24

- Added: **ski:** Iteration 10 - die Neuschnee-Balken unterscheiden endlich Hauch von Powder (d9b23d9)
- Added: **climate:** Iteration 2 - ein Klimajahr ist auch nass oder trocken (5501ccb)

## v1.34.62 — 2026-09-24

- Added: **summit:** Iteration 9 - der Querschnitt bekommt Zahlen, der Ausblick seine Summe (0976070)
- Added: **climate:** Iteration 1 - das Monatsband zeigt endlich die Spanne (b2d265a)

## v1.34.61 — 2026-09-24

- Added: **surf:** Iteration 8 - der Spot-Ausblick liest dieselbe Regel wie seine eigene Kopfzeile (46502ea)
- Fixed: **history:** Iteration 4 - der Umschalter passte auf dem Telefon nicht in die Kopfzeile (f24ae70)

## v1.34.60 — 2026-09-24

- Added: **besttime:** Iteration 7 - die Regenreihe wird bewertet, und nennt ihre zwei Monate (68f2f74)
- Added: **history:** Iteration 3 - die Sonnenstunden je Tag und der Streifen zum Vorlesen (f953f74)

## v1.34.59 — 2026-09-24

- Added: **fire:** Iteration 6 - die Wochenreihe spricht, und nennt ihre zwei Lesarten (50320be)
- Added: **history:** Iteration 2 - drei geholte Reihen, die nie jemand gesehen hat (a804271)

## v1.34.58 — 2026-09-24

- Added: **confidence:** Iteration 5 - der Kegel spricht, und die Vorhersage sagt, wie weit sie traegt (ea947fd)
- Added: **history:** Iteration 1 - der Rueckblick nennt seine Kennzahlen (c2a23cc)

## v1.34.70 — 2026-09-24

- Docs: **changelog:** Changelog nach der Tier-1-Runde neu erzeugt (a150cb7)

## v1.34.57 — 2026-09-24

- Added: **air-history:** Iteration 4 - der schlimmste Fall der Pruefung spricht jetzt (a28def0)
- Fixed: **longrange:** Iteration 4 - 3 % und 100 % Regen fuer denselben Tag (2ea07ad)

## v1.34.56 — 2026-09-24

- Added: **hydro:** Iteration 3 - drei stumme Kurven, und jeder Prognosetag bekommt seine Stufe (af3ce76)
- Added: **longrange:** Iteration 3 - wie weit der Kegel ueberhaupt tragbar ist (3842105)

## v1.34.69 — 2026-09-24

- Added: **travel:** Iteration 1 - UV und gefuehlte Temperatur stehen auf der Karte (0b30087)

## v1.34.55 — 2026-09-24

- Added: **nowcast:** Iteration 2 - beide Reihen sprechen, und die trockenste Strecke wird genannt (d037904)
- Added: **longrange:** Iteration 2 - der Wettercode wird gezeichnet und der Verlauf vorgelesen (eff85ee)

## v1.34.68 — 2026-09-24

- Added: **pro:** Iteration 1 - die Kurven des Boards sagen jetzt, WANN (d7a9db4)

## v1.34.54 — 2026-09-24

- Added: **longrange:** Iteration 1 - die Langfristprognose nennt ihre Abschnitte (0a7b473)
- Added: **solar:** Iteration 1 - die drei Kurven sprechen, und die Woche wird bewertet (ecac4e9)

## v1.34.53 — 2026-09-24

- Docs: **changelog:** Changelog nach den Flugwetter-Iterationen neu erzeugt (3b4c166)

## v1.34.52 — 2026-09-24

- Added: **flugwetter:** Iteration 12 - bei Rueckenwind schlaegt die Karte die andere Richtung vor (8ef0e98)

## v1.34.51 — 2026-09-24

- Fixed: **flugwetter:** Iteration 11 - Kachelnamen und Bodenzeile brechen um statt abzuschneiden (13a82c0)

## v1.34.50 — 2026-09-24

- Fixed: **flugwetter:** Iteration 10 - "0 ft Nullgradgrenze" bei +15 Grad am Boden (08590c5)

## v1.34.49 — 2026-09-24

- Added: **flugwetter:** Iteration 9 - der Boden steht am Fuss der Hoehensaeule (e327262)

## v1.34.48 — 2026-09-24

- Added: **flugwetter:** Iteration 8 - die Nullgradgrenze liegt jetzt IN der Hoehensaeule (2793980)

## v1.34.47 — 2026-09-24

- Added: **flugwetter:** Iteration 7 - die Wolkenschichten zeigen ihre Gruppe, nicht nur ihre Laenge (8f5094b)

## v1.34.46 — 2026-09-24

- Fixed: **flugwetter:** Iteration 6 - die QNH-Kurve war seitenverkehrt beschriftet (253e13c)

## v1.34.45 — 2026-09-24

- Added: **flugwetter:** Iteration 5 - Seitenwindspitze und Grenzfenster stehen als Satz da (ed3f2fd)

## v1.34.44 — 2026-09-24

- Added: **flugwetter:** Iteration 4 - Seitenwind der gewaehlten Piste ueber 24 h (d69a474)

## v1.34.43 — 2026-09-24

- Added: **flugwetter:** Iteration 3 - der Kategorieverlauf wird vorgelesen (2ba9f4b)

## v1.34.42 — 2026-09-24

- Added: **flugwetter:** Iteration 2 - die Zeitleiste sagt, wann die Kategorie kippt (80245c1)

## v1.34.41 — 2026-09-24

- Added: **flugwetter:** Iteration 1 - Decke und Sicht zeigen alle drei Kategoriegrenzen (4016a00)

## v1.34.40 — 2026-09-24

- Fixed: **l10n:** kroatische Anfuehrungszeichen im Adblock-Hinweis schliessen falsch (2249c99)

## v1.34.39 — 2026-09-24

- Docs: **changelog:** Changelog nach dem Merge neu erzeugt (f9e6b7f)

## 2026-09-24 (pre-versioning) — 2026-09-24

- Changed: origin/main (Adblock-Hinweis in 34 Sprachen) in die Ansichten-Modernisierung (cebff97)
- Changed: origin/main (Sprachdurchsicht, Ops, SEO) in die Ansichten-Modernisierung (6110d41)

## v1.34.38 — 2026-09-24

- Docs: **changelog:** Changelog neu erzeugt (243063e)

## v1.34.37 — 2026-09-24

- Added: **mountain, farming:** Iterationen 14-16 - Wind, Schneehoehe und Verdunstung tragen ihre Bewertung (9922075)

## v1.34.36 — 2026-09-24

- Added: **farming:** Iteration 12+13 - die Tagesspanne in 6 cm, und der Bewaesserungshinweis an seiner Karte (75bd702)

## v1.34.35 — 2026-09-24

- Added: **farming, mountain:** Iterationen 9-11 - Regen- und Schneestunden auf der Achse, Profile sprechen (ad3b338)

## v1.34.34 — 2026-09-24

- Fixed: **ui:** Responsiv - die Stundenbalken bekommen auf 320 px ein Drittel mehr Breite (0cbf006)

## v1.34.33 — 2026-09-24

- Added: **mountain:** Iteration 5+6 - der Abstand zur eigenen Hoehe, und die Leiter spricht (6dbc779)

## v1.34.32 — 2026-09-24

- Added: **mountain:** Iteration 3+4 - der Wind auf Hoehe wird bewertet, die Woche zeigt Boee und Tagestief (1068051)

## v1.34.31 — 2026-09-24

- Added: **mountain:** Iteration 2 - die Nullgradgrenze im Tagesverlauf (d7a6369)

## v1.34.30 — 2026-09-24

- Fixed: **mountain:** Iteration 1 - die Hoehenleiter misst die Temperatur, mit der Null in der Mitte (04ee194)

## v1.34.29 — 2026-09-24

- Added: **farming:** Iteration 7+8 - die heutige Bilanz im Kopf, die Woche als Satz (75c0664)

## v1.34.28 — 2026-09-24

- Added: **farming:** Iteration 6 - die Tagesbilanz steht da, und die Frostnacht im Wochenblick (be1a4c1)

## v1.34.27 — 2026-09-24

- Added: **farming:** Iteration 4+5 - Froststunden mit Uhrzeit, und der Kopf bewertet (68ea49f)

## v1.34.26 — 2026-09-24

- Fixed: **farming:** Iteration 3 - der Balken misst jetzt seinen eigenen Wert (5842c7b)

## v1.34.25 — 2026-09-24

- Added: **farming:** Iteration 1+2 - die Stundenreihe und ein echtes Spritzfenster (f073f0d)

## v1.34.24 — 2026-09-24

- Docs: **changelog:** Changelog neu erzeugt (f20bc09)

## v1.34.23 — 2026-09-24

- Fixed: **surf:** Zeitbereich ueber numRange, nicht von Hand (c30d7f8)

## v1.34.22 — 2026-09-24

- Added: **surf:** Iteration 3 - der Wochenausblick stuft ein, statt nur zu messen (df39e67)

## v1.34.21 — 2026-09-24

- Added: **surf:** Iteration 2 - die Guetestufe faerbt die Karte, der Duenungsanteil wird sichtbar (f74766e)

## v1.34.20 — 2026-09-24

- Added: **surf:** Iteration 1 - der Tagesverlauf, den es schon gab (c7956bb)

## v1.34.19 — 2026-09-24

- Docs: **changelog:** Changelog neu erzeugt (75c9a56)

## v1.34.18 — 2026-09-24

- Added: **soaring:** Iteration 3 - die Flugniveaus werden bewertet, die Scherung genannt (a49b74d)

## v1.34.17 — 2026-09-24

- Added: **soaring:** Iteration 2 - der Kopf bewertet, und der Deckel wird genannt (0a6d14d)

## v1.34.16 — 2026-09-24

- Added: **soaring:** Iteration 1 - aus der Kurve wird eine Flugplanung (3a6e6dd)

## v1.34.15 — 2026-09-24

- Added: **wind:** Iteration 4 - Schwellen im Wochenbild, und der Sturmtag wird genannt (2743844)

## v1.34.14 — 2026-09-24

- Added: **wind:** Iteration 3 - die Leistungskurve bekommt diesen Ort und ihre Schwellen (1be997c)

## v1.34.13 — 2026-09-24

- Added: **wind:** Iteration 2 - das Hoehenprofil zeigt den Ertrag, nicht nur den Wind (8fd432d)
- Fixed: **l10n:** das Wort ueber jeder Anzeige fehlte in acht Sprachen (5f0ca53)

## v1.34.12 — 2026-09-24

- Added: **wind:** Iteration 1 - der Ertragsverlauf, den es schon gab (1e7cca7)
- Added: **l10n:** Adblock-Hinweis in allen 34 Sprachen statt in 17 (802f3f3)

## v1.34.11 — 2026-09-24

- Docs: **changelog:** Changelog nach dem Merge neu erzeugt (1e132cc)

## v1.34.10 — 2026-09-24

- Maintenance: **ts:** .next-base-Typen in tsconfig, wie schon .next-audit (54fb02e)

## v1.34.9 — 2026-09-23

- Docs: **changelog:** Changelog neu erzeugt (9adaab3)

## v1.34.8 — 2026-09-23

- Added: **heat:** Iteration 5 - der Ausblick sagt auch, wie lange es anhaelt (223e47a)

## v1.34.7 — 2026-09-23

- Added: **heat:** Iteration 4 - "Was das heisst" beantwortet drei Fragen einzeln (4d37419)

## v1.34.6 — 2026-09-23

- Added: **heat:** Iteration 3 - Spitze und Entspannung, die zwei Angaben des Tages (5f3a748)

## v1.34.5 — 2026-09-23

- Fixed: **heat:** Iteration 2 - eine Leiter fuer Stunden und Tage (2c03ded)

## v1.34.4 — 2026-09-23

- Fixed: **heat:** Iteration 1 - das Diagramm widersprach der Kachel darueber (be474e3)

## v1.34.3 — 2026-09-23

- Docs: **changelog:** Changelog neu erzeugt (59072e5)

## v1.34.2 — 2026-09-23

- Fixed: **ui:** Breite Iteration 5 - Spalten nach Spaltenbreite, und ein Waechter dafuer (a6ee75b)

## v1.34.1 — 2026-09-23

- Fixed: **ui:** Breite Iteration 4 - die letzten gedeckelten Bloecke, und die FAQ-Antworten (15f549b)

## v1.34.0 — 2026-09-23

- Added: **ui:** Breite Iteration 2+3 - Unterzeile voll, Fliesstext zweispaltig (8d3b3cb)

## v1.33.99 — 2026-09-23

- Fixed: **ui:** Breite Iteration 1 - Saisonkalender und Grenzwerttabelle nutzen die Karte (39076ae)

## v1.33.98 — 2026-09-23

- Docs: **changelog:** Changelog neu erzeugt (7af3d16)

## v1.33.97 — 2026-09-23

- Fixed: **uv:** die Bandleiter folgt der Skala, nicht der Schreibrichtung (d8dc10d)

## v1.33.96 — 2026-09-23

- Added: **uv:** Iteration 5 - die Woche bekommt ihre Schwellen und den Klarhimmel-Deckel (9c162d1)

## v1.33.95 — 2026-09-23

- Added: **uv:** Iteration 4 - Zeit bis Sonnenbrand, je Hauttyp (7e36f72)

## v1.33.94 — 2026-09-23

- Added: **uv:** Iteration 3 - die Tageskurve zeigt Wolkenabschlag, Schutzfenster und den Jetzt-Punkt (7a66979)

## v1.33.93 — 2026-09-23

- Added: **uv:** Iteration 2 - die WHO-Skala zeigt ihre Baender, und die Namen stehen richtig (27e073f)

## v1.33.92 — 2026-09-23

- Fixed: **uv:** Iteration 1 - abends steht die Tagesspitze da, und sie sagt es auch (88e30e8)

## v1.33.91 — 2026-09-23

- Docs: **changelog:** Changelog neu erzeugt (424ab22)

## v1.33.90 — 2026-09-23

- Added: **pollen:** Iteration 7 - jede Stunde nennt, wer sie treibt (9f23bd1)

## v1.33.89 — 2026-09-23

- Added: **pollen:** Iteration 6 - der Hub bekommt die Ampelkacheln und dieselbe Ordnung (268557b)

## v1.33.88 — 2026-09-23

- Added: **pollen:** Iteration 5 - der stille Tag, und eine Leiste, die die Koerner zeigt (5fcd4f6)

## v1.33.87 — 2026-09-23

- Added: **pollen:** Iteration 4 - jede Ampelkachel rechnet selbst und sagt auch WANN (323c6d2)

## v1.33.86 — 2026-09-23

- Added: **pollen:** Iteration 3 - der Ausblick sagt, was MEIN Allergen macht (4a38099)

## v1.33.85 — 2026-09-23

- Added: **pollen:** Iteration 2 - die sechs Arten nach Belastung, mit Messbalken und Tagesmaximum (2a82f7f)

## v1.33.83 — 2026-09-23

- Added: **ads:** Adblock-Hinweis fragt, statt nur zu schliessen - zwei benannte Wege (cd32ce7)
- Docs: **changelog:** Changelog neu erzeugt (02d2738)

## v1.33.84 — 2026-09-23

- Fixed: **pollen:** Iteration 1 - Zeitfenster auf der Achse, und Regen in acht Tagen ist keine Entlastung (bf14e5b)

## v1.33.82 — 2026-09-23

- Added: **ui:** Luftqualitaet Iteration 7 - Gliederung und ein Ausgang ohne Messwert (c15d439)
- Docs: **seo:** der Soft-404 ist dokumentiertes Next-Verhalten - Waechter statt Umbau (4e63ce1)

## v1.33.81 — 2026-09-23

- Added: **ui:** Luftqualitaet Iteration 6 - der Treiber steht ueber der Wand, nicht darunter (5206443)
- Fixed: **api:** eine mittelgrosse Stadt behaelt ihren eigenen Slug gegen einen fremden Alias (v1.33.81, api 1.3.6) (5985ff6)

## v1.33.80 — 2026-09-23

- Added: **ui:** Luftqualitaet Iteration 5 - der Hub spricht dieselbe Sprache wie die Ortsseite (835994f)
- Fixed: **seo:** best-time-Laenderhubs zaehlen den ganzen Bestand, nicht den Anzeige-Ausschnitt (45ee98d)

## v1.33.79 — 2026-09-23

- Added: **ui:** Luftqualitaet Iteration 4 - Schwellen im Verlauf, die aktuelle Stunde markiert (20c7be3)
- Docs: **ops:** Timer-Kommentar korrigiert - es gibt auf diesem Host kein Tagestief (9111f7e)

## v1.33.78 — 2026-09-23

- Added: **ui:** Luftqualitaet Iteration 3 - "Was das heisst" beantwortet drei Fragen einzeln (2fc5edc)
- Fixed: **ops:** Nachtrags-Sperre an jeden fail2ban-Start haengen, nicht nur an Boot und Timer (33d2596)

## v1.33.77 — 2026-09-23

- Added: **ui:** Luftqualitaet Iteration 2 - Schadstoffe nach Belastung, Messbalken statt Segmente (ef1f881)
- Fixed: **l10n:** Sprachdurchsicht Welle B - SEO-Seiten bg, tr, fi, ca, et, pl, fa, ru, ar, lt (18f14a9)

## v1.33.76 — 2026-09-23

- Added: **ui:** Luftqualitaet Iteration 1 - Tendenz, Spitzenstunde, Baenderskala (02777f1)
- Changed: **ops:** Nebendomain-Sonden sichtbar machen, Scanner-Netze sperren, Sperren nachtragen (23e3a6e)

## v1.33.75 — 2026-09-23

- Maintenance: **dev:** .next-base gehoert ignoriert wie .next-audit (333448e)
- Changed: **ops:** Alibaba-Flotte, Amzn-SearchBot und AionBot gesperrt (da472eb)

## v1.33.74 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 13 - die letzten eigenen Symbolkacheln auf IconTile (f68c820)

## v1.33.73 — 2026-09-22

- Fixed: **l10n:** Sprachdurchsicht Welle B - SEO-Seiten el, ro, ko, zh, uk (51c92c1)

## v1.33.72 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 12 - Detailseiten mit dem gemeinsamen Kopf (5a1ed15)

## v1.33.71 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 11 - Reisezeit, Laender, Vergleich, Staedte; h1 wieder vor dem Symbol (a820d6e)

## v1.33.70 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 10 - Berge, Strand, Ski, Surf und die Lupe in jedem Suchfeld (4d288fc)

## v1.33.69 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 9 - Hochwasser und ein Hinweiskasten fuer alle Ansichten (b74aa07)

## v1.33.68 — 2026-09-22

- Fixed: **l10n:** Sprachdurchsicht Welle B - SEO-Seiten it, sk, sv, hu, hr, da (90e4fe7)

## v1.33.67 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 8 - Luftqualitaet, Pollen, Hitzestress, UV (db48033)

## v1.33.66 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 7 - Unwetter und Landeswarnungen (b0f4fc8)

## v1.33.65 — 2026-09-22

- Fixed: **l10n:** Sprachdurchsicht Welle B - SEO-Seiten cs, es, nb (9f26876)

## v1.33.64 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 6 - Klima und Klimarisiko (b9147ba)

## v1.33.63 — 2026-09-22

- Fixed: **l10n:** Sprachdurchsicht Welle B - SEO-Seiten pt, nl (8da6f4b)

## v1.33.62 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 5 - Wetterrueckblick wie "Heute": eine Karte, Kacheln, Lucide statt Emoji (9b150a5)

## v1.33.61 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 4 - Profi-Wetter als schlichte Glaskarten mit der Symbolkachel (a5f4752)

## v1.33.60 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 3 - Langfristprognose (d607b2d)

## v1.33.59 — 2026-09-22

- Fixed: **l10n:** Sprachdurchsicht Welle 4 - Bedienoberflaeche vi, ar, lv, fa, is, lt + Windrose in der Landessprache (8093be7)

## v1.33.58 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 2 - Stuendliche Vorhersage und der Abstandsrhythmus der Wetterseite (5b5e125)

## v1.33.57 — 2026-09-22

- Fixed: **l10n:** Sprachdurchsicht Welle 3 - Bedienoberflaeche el, ro, ko, zh, uk, bg, tr, ru, ca, sl, fi, et, pl (0f22dac)

## v1.33.56 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 1 - Regen-Nowcast mit Theme-Farben und der Symbolkachel des Menues (dc27de4)

## v1.33.55 — 2026-09-22

- Added: **ui:** Nebenansichten Iteration 0 - ein Seitenkopf wie auf der Wetterseite, Menue-Symbol, einheitliche Karten (a9a4847)

## v1.33.54 — 2026-09-22

- Fixed: **l10n:** Sprachdurchsicht Welle 2 - Bedienoberflaeche nl, es, it, sk, sv, nb, hu, hr, da (ecd2b3f)

## v1.33.53 — 2026-09-22

- Fixed: **l10n:** Sprachdurchsicht Welle 1 - Zeichenfehler aller Sprachen, pt und cs (ff1846b)

## v1.33.52 — 2026-09-22

- Fixed: **seo:** 132 doppelte Ortsseiten - eine Adresse je Ort, 301 auf die bleibende Seite (26d300c)

## v1.33.51 — 2026-09-21

- Fixed: **api:** HttpClient schlaeft nicht mehr 33 Minuten auf ein Retry-After (v1.33.51, api 1.3.5) (54edb93)

## 2026-09-21 (pre-versioning) — 2026-09-21

- Docs: **env:** Stellschrauben der Ortsbild-Suche in web/.env.example (284ad9c)

## v1.33.50 — 2026-09-21

- Added: **ops:** hero-prefill.py - Ortsbilder fuer Hauptstaedte und Metropolen gezielt vorab fuellen (6cdfa0f)

## v1.33.49 — 2026-09-21

- Added: **hero:** Bildsuchen nur fuer Menschen und grosse Orte - das Budget gehoert den Metropolen (e92167b)

## v1.33.48 — 2026-09-21

- Fixed: **hero:** kuratierte Bilder auch unter den Schluesseln der Produktions-Ortsdatenbank (15f428b)

## v1.33.47 — 2026-09-21

- Fixed: **ops:** Seiten-500 und Neustarts - Swap-Stuerme, leerer DB-Pool, doppelte Caches (3f90694)

## v1.33.46 — 2026-09-21

- Fixed: **best-weather:** Laendername in Titel und Kopfleiste uebersetzt, Leerzustand als Karte (228cf4d)

## v1.33.45 — 2026-09-21

- Added: **views:** ein Kartenabstand in allen Ansichten - 16 px (f14ca3a)

## v1.33.44 — 2026-09-21

- Added: **views:** Beschriftungen in Karten ohne Grossbuchstaben (0ddef0e)

## v1.33.43 — 2026-09-21

- Added: **views:** Detailseiten und helles Thema - Haarlinien, Pro-Einleitung, Widget (2bdd0fc)

## v1.33.42 — 2026-09-21

- Added: **views:** sekundaere Ansichten auf die Kartenform der Hauptseiten (5450a68)

## v1.33.41 — 2026-09-21

- Added: **layout:** ein Kartenabstand - 16 px auf Uebersicht und Ortsseite (7e06665)

## v1.33.40 — 2026-09-21

- Added: **cards:** Unterkacheln und Kopfzeilen der Karten angeglichen (2d4f806)

## v1.33.39 — 2026-09-21

- Added: **cards:** eine Kartenfamilie auf Uebersicht und Ortsseite (ff5da17)

## v1.33.38 — 2026-09-21

- Added: **overview:** Modell-Pille aus dem Hero entfernt (47d63cf)

## v1.33.37 — 2026-09-21

- Fixed: **i18n:** zweiter Leser fuer img.photoCredit und warn.advisory - 13 Werte korrigiert (60d11d2)

## v1.33.36 — 2026-09-21

- Changed: **days:** Tageslisten teilen Balken, Detailkachel und Hitzeregel (3ba62bf)

## v1.33.35 — 2026-09-21

- Fixed: **maps:** CARTO-Schluessel serverseitig anhaengen - alle Karten trugen "API KEY REQUIRED" (83f5d32)

## v1.33.34 — 2026-09-21

- Added: **hero:** kuratierte Ortsbilder fuer acht Orte; Uhr der Ortsseite in Ortszeit (1d3a5fb)

## v1.33.33 — 2026-09-21

- Fixed: **city:** die Ortsseite holt das Foto nach, statt 30 min auf dem Verlauf zu stehen (1937c5f)

## v1.33.32 — 2026-09-21

- Fixed: **hero:** Weltsonde ueber alle Hauptstaedte und Grossstaedte - falsche Motive raus (f79c84a)

## v1.33.31 — 2026-09-21

- Fixed: **overview:** die Uebersicht fror beim ersten Besuch eines Ortes auf dem Verlauf ein (6a71bfb)

## v1.33.30 — 2026-09-21

- Added: **hero:** die Ortszeit laeuft, und zwar zur vollen Minute (678032f)

## v1.33.29 — 2026-09-21

- Fixed: **hero:** Wettersymbol oben neben der Temperatur statt mittig in der Spalte (5160f7d)

## v1.33.28 — 2026-09-21

- Added: **city:** Bewoelkung auch auf der Ortsseite im Hero; Glasleiste nach Hero-Breite (f5723f7)

## v1.33.27 — 2026-09-21

- Added: **overview:** Bewoelkung im Hero, Taupunkt weg, Quellenangabe klein und rechts (1b324cc)

## v1.33.26 — 2026-09-21

- Fixed: **overview:** das Ortsbild fehlte auf der Uebersicht, sobald der Ortsspeicher fehlte (7d343e0)

## v1.33.25 — 2026-09-21

- Docs: **adr:** das Leitbild der Enzyklopaedie, Changelog neu erzeugt (765fed2)

## v1.33.24 — 2026-09-21

- Added: **images:** das Leitbild der Enzyklopaedie als erste Quelle (8842710)

## v1.33.23 — 2026-09-21

- Fixed: **images:** "city" als Suchwort ist zu weit (a302355)

## v1.33.22 — 2026-09-21

- Fixed: **images:** Sonde ueber 47 Orte aller Kontinente, fuenf Befunde (fe12e40)

## v1.33.21 — 2026-09-21

- Maintenance: Changelog neu erzeugt (20a0bbf)

## v1.33.20 — 2026-09-21

- Fixed: **images:** Commons sagt selbst, dass es ein Kupferstich ist (b35b93b)

## v1.33.19 — 2026-09-21

- Docs: **adr:** die drei neuen Qualitaetsregeln, Changelog neu erzeugt (f1db403)

## v1.33.18 — 2026-09-21

- Fixed: **images:** eine Stichprobe ueber zwoelf Staedte, drei Befunde (d87cbea)

## v1.33.17 — 2026-09-21

- Fixed: **images:** welches Foto ein Ort bekommt, hing an der Sprache des ERSTEN Besuchers (b5153a2)

## v1.33.16 — 2026-09-21

- Maintenance: Changelog neu erzeugt (96fde83)

## v1.33.15 — 2026-09-21

- Fixed: **images:** Nuernberg bekam einen Sonnenuntergang in Vermont (0e9c9d4)

## v1.33.14 — 2026-09-21

- Maintenance: Zeilenenden auf LF zurueck (94fdc38)

## v1.33.13 — 2026-09-21

- Docs: **adr:** 0008 nachgezogen; ja-Warnstufe entamtlicht (799edf4)

## v1.33.12 — 2026-09-21

- Fixed: **layout:** drei sichtbare Stunden bei 320 px, 36 px Ueberlauf bei 1024 (4542cb2)

## v1.33.11 — 2026-09-21

- Fixed: **images:** ein leerer Nachpruefungslauf loeschte das vorhandene Foto (c665d29)

## v1.33.10 — 2026-09-21

- Fixed: **overview:** die Startseite war auf dem Telefon 1.670 px breit (e193f5c)

## v1.33.9 — 2026-09-21

- Fixed: **a11y:** vier Bereiche hiessen gleich, einer hiess falsch (917b949)

## v1.33.8 — 2026-09-21

- Fixed: **images:** die Bildsuche fragte fuer Kairo nach einem Dorf (46f5d8e)

## v1.33.7 — 2026-09-21

- Maintenance: Changelog neu erzeugt (164fc2c)

## v1.33.6 — 2026-09-21

- Tests: **e2e:** die Suite fragte nach Seiten, die es seit dem URL-Umzug nicht gibt (b411e44)

## v1.33.5 — 2026-09-21

- Fixed: **theme:** die Farbwahl erreichte nur eines von zwei theme-color-Etiketten (71b89c9)

## v1.33.4 — 2026-09-21

- Maintenance: Changelog neu erzeugt (b9206c3)
- Fixed: **images:** die Aufloesung wurde am Vorschaubild gemessen, nicht am Original (456a4c3)

## v1.33.3 — 2026-09-21

- Docs: **adr:** 0008 - der Wetter-Hero und die Ortsbilder (1a362af)

## v1.33.2 — 2026-09-21

- Fixed: **hero:** §33-Schriftgroessen und §25-Trefferflaechen (549d8dc)

## v1.33.1 — 2026-09-21

- Fixed: **hero:** ein Symbolsatz in beiden Stundenleisten (§34) (5484335)

## v1.33.0 — 2026-09-21

- Fixed: **images:** der Hero von Kairo war eine Referendumsgrafik (f0f7852)

## v1.32.2 — 2026-09-20

- Fixed: **hero:** Phasen 11, 14 und 15 - gemessen statt behauptet (0a5105a)

## 2026-09-20 (pre-versioning) — 2026-09-20

- Fixed: **hero:** die Ortsseite warf bei JEDEM Aufruf - und der Statuscode sagte 200 (v1.32.1a) (e42f68b)
- Maintenance: Version 1.28.27 - 1.28.26 war parallel belegt. (7e84a6d)
- Changed: Merge remote-tracking branch 'origin/main' into claude/japanese-localization-review-484733 (684d46e)
- Fixed: **l10n:** japanische Durchsicht, Iteration 5 - sechs Stadtklima-Befunde, einstimmig; und die Zahlenbereiche bleiben liegen (c3b2344)
- Maintenance: Version 1.28.24 (japanische Durchsicht, Iteration 4). (bae5994)
- Changed: Merge remote-tracking branch 'origin/main' into claude/japanese-localization-review-484733 (ccc40e1)
- Fixed: **l10n:** japanische Durchsicht, Iteration 4 - vier Zeichenklassen auf null, und die zweite Extraktionsluecke (2fcdc0a)
- Maintenance: Version auf 1.28.23 nach dem Merge. (e23ad79)
- Changed: Merge remote-tracking branch 'origin/main' into claude/french-localization-review-b895b3 (6b89a41)
- Maintenance: Version auf 1.28.22 nach dem Merge (die parallelen Sitzungen hatten 1.28.19 bis 1.28.21 belegt). (0107981)
- Changed: Merge remote-tracking branch 'origin/main' into claude/french-localization-review-b895b3 (1faca6a)
- Fixed: **l10n/fr:** das Prozentzeichen kam aus dem Code und kannte die Sprache nicht. (a52e58d)
- Maintenance: Version auf 1.28.22 - 1.28.20 und 1.28.21 waren von den parallelen Sitzungen (b9c94526, 39b91bf3) schon belegt. (958f6a0)
- Changed: Merge remote-tracking branch 'origin/main' into claude/infallible-edison-1e0926 (a6f3c19)
- Changed: Merge remote-tracking branch 'origin/main' into claude/infallible-edison-1e0926 (d69aa10)
- Changed: Merge origin/main (zweiter Durchlauf) — Version auf 1.28.20, Shell-Slice wieder schluesselweise (061f8a7)
- Maintenance: Version auf 1.28.19 - 1.28.18 war von der parallelen Franzoesisch-Sitzung (91bf1056) belegt. (b9c9452)
- Changed: Merge remote-tracking branch 'origin/main' into claude/japanese-localization-review-484733 (16e06d7)
- Changed: Merge remote-tracking branch 'origin/main' into claude/japanese-localization-review-484733 (cf6a6fe)
- Fixed: **l10n:** japanische Durchsicht, Iteration 3 - 55 von 87 Befunden, plus drei Klassen bis zum Rest von null (cf6dbf0)
- Fixed: **l10n/fr:** die beiden Blurb-Tabellen sagen dasselbe auf Englisch und etwas anderes auf Franzoesisch - die Haelfte davon, die kein Geschmack ist. (821b34d)
- Fixed: **l10n:** die Flaeche, die kein Prueflauf je gelesen hat - 34 Korrekturen in Werten, die in ARRAYS standen (ac27ae4)
- Changed: Merge origin/main in die englische Durchsicht — drei Konflikte von Hand, zwei davon generiert (9eba27d)
- Changed: Merge remote-tracking branch 'origin/main' into claude/french-localization-review-b895b3 (af24f3d)
- Fixed: **l10n:** japanische Durchsicht, Iteration 2 - 45 von 79 Befunden, die zwei Gegenleser tragen; der Register-Durchgang bleibt liegen, weil er halb waere (e789361)
- Fixed: **i18n:** Englische Lokalisierung, Durchgang 5 und 6 — der Apostroph, und die Tabellen, die der Waechter gar nicht geoeffnet hatte (d0138ec)
- Fixed: **l10n/fr:** das UI-Woerterbuch gegen die englische Vorlage gelesen, die Windrose auf Franzoesisch. (20ab542)
- Fixed: **l10n/de:** Durchgang 3 - vier Spitznamen in geraden Anfuehrungszeichen, drei Ostsee-Orte im Baltikum, und der Waechter bekommt eine eigene Frist. (f7367cf)
- Changed: Merge remote-tracking branch 'origin/main' into claude/german-localization-review-28f25e (75c74cd)
- Fixed: **l10n/de:** Durchgang 2 - drei veraltete Exonyme, englische Wortstellung in vier Seitentiteln und eine Klammer, die ihrem eigenen Satz widersprach. (5f7a39b)
- Changed: Merge remote-tracking branch 'origin/main' into claude/french-localization-review-b895b3 (cea6886)
- Fixed: **l10n/fr:** das Wort VOR dem Platzhalter verschmilzt im Franzoesischen mit dem Namen, der hineinfaellt. (b45e64d)
- Maintenance: Version auf 1.28.15 - 1.28.14 war von der parallelen Franzoesisch-Sitzung (b5fcec81) schon belegt. (2707f5d)
- Changed: Merge remote-tracking branch 'origin/main' into claude/japanese-localization-review-484733 (c0158be)
- Fixed: **i18n:** Englische Lokalisierung, Durchgang 4 — eine Schreibung je Wort, und ein Waechter dafuer (37d1966)
- Changed: Merge remote-tracking branch 'origin/main' into claude/german-localization-review-28f25e (2b36462)
- Fixed: **l10n/de:** Durchgang 1 der deutschen Durchsicht - falsche Fachbegriffe, Lehnuebersetzungen und drei Typografie-Klassen, die der Waechter nicht sehen konnte. (ab7d627)
- Fixed: **i18n:** Englische Lokalisierung, Durchgang 3 — die lange Prosa spricht wieder eine Variante (e736793)
- Fixed: **i18n:** Englische Lokalisierung, Durchgang 2 — die SEO-Ansichtstexte (8956ebe)
- Fixed: **l10n/fr:** zwei Apostroph- und zwei Leerzeichen-Formen im franzoesischen Korpus auf die Hausform. (b5fcec8)
- Fixed: **i18n:** Englische Lokalisierung, Durchgang 1 — das UI-Woerterbuch spricht wieder britisches Englisch (e2ecb76)

## v1.32.1 — 2026-09-20

- Fixed: **geocode:** eine Wiederholung, die wirklich wiederholt - und §42-Reihenfolge (6ad66dd)

## v1.32.0 — 2026-09-20

- Added: **hero:** dauerhafte Ortsbilder-Ablage in der Java-api + schlankere Navigationsleiste (61fb280)

## v1.31.1 — 2026-09-20

- Added: **hero:** §29 - das Niederschlagsmodul, und zwar nur wenn es etwas zu sehen gibt (51c7b70)

## v1.31.0 — 2026-09-20

- Added: **hero:** Phase 9 - Stundenleiste, Heute-Karte und Warnungen, auf beiden Flaechen (556f7ea)

## v1.30.0 — 2026-09-20

- Added: **hero:** die Uebersicht traegt denselben Hero wie die Ortsseite (470e353)

## v1.29.3 — 2026-09-20

- Fixed: **hero:** drei Waechter des Hauses hatten recht (v1.29.3, Nachtrag) (cf40bd3)
- Fixed: **hero:** drei Umbruchbefunde bei 320 px (9c95d57)

## v1.29.2 — 2026-09-20

- Added: **hero:** der Hero steht auf der Ortsseite - und vier Befunde aus dem Livelauf (ab5a6bb)

## v1.29.1 — 2026-09-20

- Added: **hero:** Bildaufloesung - Anbieter, Budget, Ablage, Same-Origin-Proxy (e155a1b)

## v1.29.0 — 2026-09-20

- Added: **hero:** Fundament des Wetter-Hero - Themen, Kontrast-Waechter, Bildbewertung (57a40fb)

## v1.28.29 — 2026-09-20

- Fixed: **l10n:** japanische Zahlenbereiche - die Wellenlinie, und der Code, der sie bisher umging (02e2502)

## v1.28.28 — 2026-09-20

- Fixed: **l10n:** zh-Wortlautbefunde aus dem Strich-Durchlauf - zwei von vier angenommen (1c909d4)

## v1.28.26 — 2026-09-20

- Fixed: **l10n:** Lunda Norte — der Tippfehler steckt in der QUELLE, nicht im Schluessel (f93da5c)

## v1.28.25 — 2026-09-20

- Fixed: **l10n:** cn/taizhou trug den Namen der falschen Stadt — 台州 → 泰州 (e7d76b9)

## v1.28.21 — 2026-09-20

- Fixed: **l10n/zh:** das 破折号 eng gesetzt — die 15 Titel und die 35 Stellen, die der Assembler nie sieht (39b91bf)

## v1.28.20 — 2026-09-20

- Fixed: **l10n/legal:** ko/vi/zh versprachen ein Cookie-Banner, wo die Quelle Widerruf und lokale Wahlmoeglichkeiten zusagt (fa2751e)

## v1.28.18 — 2026-09-20

- Fixed: **l10n/fr:** auch die Laender-Ranglisten verschmelzen jetzt, und die schweren franzoesischen Tests bekommen ihre eigene Frist (v1.28.18). (91bf105)
- Fixed: **l10n/ja:** der vierte U+2015-Strich und die Waechterluecke, die ihn durchliess (d1e5bf1)

## v1.28.14 — 2026-09-20

- Fixed: **l10n:** japanische Durchsicht, Iteration 1 - 25 von 42 Befunden, die zwei Muttersprachler unabhaengig tragen, plus die Saetze, die erst der CODE zusammenbaut (56ae013)

## 2026-09-19 (pre-versioning) — 2026-09-19

- Maintenance: Versionsstand nachziehen - ddafd45a hat budget.txt entfernt, ohne die Version mitzunehmen. (ed4eb54)
- Maintenance: budget.txt entfernen - eine Messdatei aus dem Scratchpad, die in 30955b51 mitgerutscht ist. (ddafd45)
- Added: **seo:** Aufgabe 2 - die Sitemap von 266.540 auf rund 49.000 URLs, und die Regel „kein noindex in einer Sitemap" als Pruefung statt als Vorsatz. (e5d5c3c)
- Fixed: **seo:** AdSense-Zweitpruefung, Aufgaben 1, 3, 4 und 5 - ein Ortsname je Seite, kein METAR-Versprechen, kein Strich ohne Erklaerung, kein alter Build beim Wiederkehrer. (30955b5)
- Added: **seo:** Die vier letzten offenen Punkte - drei duenne Verteilerseiten, der fehlende dritte Absatz auf /about, der Betreff-Platzhalter und ein Test, der teuer war ohne scharf zu sein. (ff8a5a7)

## v1.28.8 — 2026-09-19

- Added: **seo:** Die vier EINSTIEGSSEITEN tragen jetzt auch eigene Messwerte - sie waren die letzte unbehandelte Stufe. Nach dem Deploy von v1.28.8 live nachgemessen: /de/beach-weather 105 Woerter Fliesstext und NULL Messwerte ueber 5.956 Woertern Namen, /de/ski-weather 86, /de/mountains 186, /de/surf-spots 145 - also genau das Muster, das eine Ebene tiefer schon behoben war, nur in der Hauptnavigation. CollectionHubLive holt zwoelf gestreute Eintraege in EINEM gebuendelten Abruf und setzt Absatz und Chipreihe darueber; /beach-weather 2.405 Straende zu messen waeren 13 Anfragen je Fenster fuer ein Dutzend sichtbarer Zeilen. (59ff6bd)
- Fixed: **l10n:** Gegenlesung der Hub-Texte, Teil 2 - der ARTIKEL vor einem variablen Substantiv. Spanisch "procede de abedul" braucht "del abedul", italienisch "dalla betulla", portugiesisch "da bétula", katalanisch "del bedoll" - aber {type} wechselt zwischen sechs Pflanzen mit verschiedenem Genus (el abedul, la ambrosía, las gramíneas) und {pollutant} zwischen sechs Schadstoffen. Ein fester Artikel waere bei der Haelfte falsch, also dieselbe Loesung wie beim AQI-Band: Apposition statt Rektion. Zweite Klasse: das Verb bei {active} = 1. "2 des 6 allergènes ... sont" ist richtig, "1 des 6 allergènes ... sont" nicht; franzoesisch, italienisch und rumaenisch bekommen eine nominale Fuegung. Nicht betroffen und deshalb NICHT angefasst: spanisch, portugiesisch und katalanisch ("hay", "há", "hi ha" sind unveraenderlich), nordisch ("er"/"finns" gelten fuer jede Zahl), lettisch und litauisch ("ir", "yra"). Dazu zwei Kleinigkeiten aus dem Lesen: chinesisch stand "空气良", eine Tabellenzelle statt eines Satzes (jetzt "空气质量：良"), und vietnamesisch fehlte die Einstufung ("hôm nay Tốt" -\> "hôm nay ở mức Tốt"). Von 16 maschinellen Verdachtsstellen waren 14 FEHLALARME, jeder einzeln geprueft statt repariert: {range} ist eine Zeitspanne und kein Zaehler, "ir"/"yra" sind unveraenderlich, "— {verdict}" ist eine Praepositionalphrase - und das ungarische "a(z)" sah nach einer sichtbaren Kruecke aus, ist aber die etablierte Konvention bei variablem Anlaut und steht 370-mal im Bestand (519f02f)

## v1.28.7 — 2026-09-19

- Fixed: **l10n:** Gegenlesung der Hub-Texte, Teil 1 - das AQI-Band ist ein ADJEKTIV, das mit "Luftqualitaet" uebereinstimmt, und der Satz machte "die Luft" zum Subjekt. Spanisch "El aire ... es Buena" (aire m., Buena f.), franzoesisch "L'air ... est Bonne", portugiesisch "O ar ... está Boa", katalanisch "L'aire ... és Bona", polnisch "Powietrze ... jest Dobra" (n. gegen f.), russisch "Воздух ... Хорошее" (m. gegen n.), griechisch "Ο αέρας ... Καλή" (m. gegen f.); deutsch und niederlaendisch trugen "nur" das grossgeschriebene Adjektiv mitten im Satz. In 26 Sprachen steht das Band jetzt als Etikett hinter dem Doppelpunkt - dort ist jede Form richtig, und der Satz bleibt auch dann heil, wenn eine Bandbezeichnung spaeter geaendert wird. Zweite Klasse: im Slawischen regiert das Zahlwort auch das VERB ("są 2", aber "jest 5"), und {active} laeuft von 0 bis 6 - geschrieben war durchweg der Singular, also bei 2, 3 und 4 falsch; pl/cs/sk/sl/hr bekommen eine nominale Fuegung ohne Kopula. Dritte Klasse: Orts- und Gattungsname in regierter Stellung, die die aelteren Dateien noch trugen, weil sie VOR dem Fund vom 19.09. entstanden (pl "w {city}", el "σε {city}" ohne Artikel, pl/hr "od {type}"). Dazu ein echter SACHfehler aus dem Kontext-Durchgang ueber alle fuenf Seitentypen: wetOne sagte "Regenwahrscheinlichkeit", der Wert ist aber precipProbMax - auf /beach-weather eine harmlose Verkuerzung, auf /ski-weather neben "Corvatsch -1°" schlicht falsch; 30 Sprachen auf den genauen Begriff gezogen (ja/ko waren schon richtig, fi ebenfalls, vi bleibt mangels gaengigem Begriff bei "mưa"). Neuer Waechter hub-copy.inflection.guard mit drei von Hand geprueften Ausnahmen samt Begruendung und einer Pruefung, dass die Ausnahmeliste nicht veraltet (0c3621b)

## v1.28.6 — 2026-09-19

- Fixed: **data:** KORREKTUR einer eigenen Messung - "2.405 Straende, null ab 60 m" aus v1.28.5 war falsch. Das Pruefskript zaehlte ein Fehlerobjekt der Schnittstelle als EINE Zeile (\`Array.isArray(j) ? j : \[j\]\`), und weil Open-Meteo pro Minute drosselt, hat es bei 25 Bloecken zeitweise 25 statt 2.405 Orte gemessen und dann pflichtschuldig "null Befunde" gemeldet. Dieselbe Bauform hatte schon der erste Durchgang, mit dem ich die urspruenglichen "91" ermittelt habe - auch diese Zahl war zu klein. Die jetzt erzeugte Momentaufnahme misst mit Fehlererkennung, Abgleich der Zeilenzahl und Wiederholung nach Drosselung: 2.405 Straende, davon 229 ab 60 m. Die 91 korrigierten Faelle sind davon NICHT betroffen - alle 28 Stichproben liegen unter 60 m, jede Ersatzkoordinate war vor dem Setzen einzeln bestaetigt. Der Rest ist zum grossen Teil KEIN Fehler: "Sand Harbor (Tahoe)" liegt auf 1.906 m, weil der Lake Tahoe dort liegt, und auf kleinen Vulkaninseln (Komoren, Taveuni, Sokotra, Lofoten) traegt die ~11 km breite Gitterzelle die Inselmittelhoehe, was kein Verschieben aendert. Deshalb eine RATSCHE statt einer Schwelle: beach-coords.guard pinnt die 229 als bekannt, laesst die Liste schrumpfen, aber nicht wachsen - ein neu aufgenommener Strand ab 60 m faellt auf, ein korrigierter muss aus der Liste heraus. Dazu prueft sie, dass JEDER Strand des Datensatzes in der Momentaufnahme steht, und als Selbstprobe, dass ihr eigenes Muster ueberhaupt noch Straende findet - denn genau daran ist die vorige Messung gescheitert (fcecfda)

## v1.28.5 — 2026-09-19

- Fixed: **data:** Die restlichen 72 kuratierten "Straende" lagen im Landesinneren - damit sind alle 91 Faelle korrigiert. Ischia stand auf 688 m, Thassos auf 652, Nusa Penida auf 484; Margarita Island trug glatt 11.0/-64.0, also einen Inselschwerpunkt und keine Koordinate. Die Strandseite zeigte dort die Lufttemperatur des Hinterlands neben der Wassertemperatur der Kueste, und der Badekomfort-Wert verrechnet beides - auf Tenerife waren das im ersten Durchgang 7 Grad Luft gegen 24,6 Grad Wasser. Wo der Blurb den Strand benennt, ist genau der genommen: Kelingking, Anse Lazio, Whitehaven, Cloud 9, Myrtos, Sarakiniko, Source d'Argent, Seven Mile Beach, Ramla Bay, La Cinta, Lopes Mendes. VERFAHREN: jeder Vorschlag wurde VOR dem Setzen per Hoehenabfrage geprueft, nicht danach. Runde 1 bestaetigte 55 von 72 unter 40 m; fuer die harten 17 kam Runde 2 mit je zwei Alternativen derselben Insel, 16 davon landen bei 0 bis 8 m. Drei meiner Erstvorschlaege waren SCHLECHTER als der Bestand und sind verworfen worden (Mljet 190-\>219 m, Elba 66-\>491 m, Dhermi 177-\>250 m) - die Zweitvorschlaege liegen bei 8, 0 und 0 m. Einzige Restspanne ist Ios mit 44 m gegen vorher 153; mehr gibt die Insel nicht her, ihre Gitterzelle traegt die Inselmittelhoehe. Nachmessung ueber den ganzen Datensatz: 2.405 Straende, NULL ab 60 m. Das Messwerkzeug liegt jetzt im Repo (scripts/beach-elevation-snapshot.mjs) statt im Scratchpad, weil die Ratsche dagegen noch aussteht: sie braucht eine netzfreie Momentaufnahme aller 2.405 Hoehen, und der Erzeuger ist ins STUNDENLIMIT der Schnittstelle gelaufen (63f0825)

## v1.28.4 — 2026-09-18

- Fixed: **l10n:** Gegenlesung der neuen Sammel-Hub-Texte - 280 Zeilen in 14 Sprachen umgeschrieben, weil der Ortsname in einer REGIERTEN Stellung stand. localizedCity() antwortet den Nominativ, und meine Vorlagen setzten ihn hinter Praepositionen und in Kasusendungen: polnisch "trafi do {warm}" wird zu "do Berlin" statt "do Berlina", finnisch "{name} UV-indeksi" zu "Valletta UV-indeksi" statt "Valletan", ungarisch "{name} helyen", lettisch "pie {name}", griechisch "στο {name}" mit falschem Artikel bei femininen Namen. Oslo und Palermo TARNEN den Fehler, weil sie in diesen Sprachen unflektierbar sind - Berlin, Madryt und Rzym sind es nicht, und genau die stehen auf den Seiten. Der Name steht jetzt durchgehend im Nominativ: als Subjekt, als Apposition oder hinter Doppelpunkt/Gedankenstrich - dieselbe Disziplin, mit der schon {region} entschaerft wurde, und dieselbe, die weekday-placeholder.guard fuer Wochentage durchsetzt. Zweiter Befund: die Laengeneinheit stand lateinisch in jeder Schrift ("4.806 m" mitten im russischen Satz), waehrend dieselben Vorlagen ihre Kilometer laengst richtig schrieben; sie ist jetzt Teil der Sprache (м, μ, م, متر) und nicht mehr des Formatierers. Beide Pruefungen bleiben als WAECHTER: collection-facts.inflection.guard (fand 51 Stellen in 14 Sprachen) und .typography.guard mit einer SELBSTPROBE davor - denn der erste Durchgang meldete "keine Befunde" und hatte gar keine Zusicherung, der Einbau der expect-Zeile war stillschweigend fehlgeschlagen. Dabei fiel ein zweiter Werkzeugfehler auf: mein Sprachblock-Muster verschluckte das fuehrende Zeilenende und traf nur JEDE ZWEITE Sprache, weshalb Deutsch, Arabisch, Bulgarisch und Japanisch nach dem ersten Lauf ohne Einheit dastanden (f4b2745)

## v1.28.3 — 2026-09-18

- Added: **seo:** /best-weather/\<land\> trug 119 Woerter Fliesstext - und zwar dieselben 119 auf Deutschland, Spanien und Frankreich. Dabei ist das die Seite mit den besten Voraussetzungen der ganzen Website: sie holt die Messwerte ihrer Staedte ohnehin, um sie zu ranken. Der neue Absatz kostet deshalb KEINEN zusaetzlichen Abruf - collectionProse nimmt die Briefs, die die Rangliste schon hat, und spricht aus, was in ihnen steht: wo es am waermsten ist, wie weit Nord und Sued auseinanderliegen, wer trocken bleibt, wo der UV-Wert steht. Dafuer ist der Absatz-Teil aus collectionLive herausgeloest, damit ihn auch Seiten nutzen koennen, die ihre Werte schon haben. Eine Einordnung dazu korrigiert: /best-weather selbst (159 Woerter, null Prosa) ist KEIN duenner Inhalt, sondern ein absichtlicher Weiterleitungs-Rumpf mit noindex - die frueher gemessene Null war die richtige Zahl an der falschen Stelle. Dazu acht Faelle in collection-facts.test.ts gegen erfundene, aber realistische Werte, weil diese Seite am Java-Ortsspeicher haengt und auf dem Entwicklungsrechner ihre Rangliste gar nicht rendert - die Rechnung dahinter ist trotzdem pruefbar: dass der Spannungssatz beide Enden mit Namen nennt, dass er unter 4 K schweigt und der schwaechere Satz eintritt, dass eine Seeseite die WASSER-Temperatur fuehrt und nie beide nebeneinander, dass vier Nachbarlaender verschiedene Formulierungen bekommen und dieselbe Seite ihre behaelt, und dass der Motor ohne Daten schweigt statt zu erfinden (3df0406)

## v1.28.2 — 2026-09-18

- Added: **seo:** Die acht duennen Ansichts-Hubs tragen jetzt Messwerte und einen eigenen Absatz - vorher trugen von sechzehn geprueften Hubs VIERZEHN keine einzige Zahl im gecrawlten HTML, und der Text beschrieb, was die STADTSEITE zeigt ("Sie umfasst die naechsten 48 Stunden in Ein-Stunden-Schritten..."). ViewHubLive stellt zwoelf Staedte MIT ihrem aktuellen Wert ueber FAQ und Beschreibung, verlinkt jede in genau diese Ansicht und formuliert darueber einen Absatz aus eben diesen Zahlen - "Zwischen Havanna mit 29° und Moskau mit 12° liegen heute 17°" steht auf keiner Stadtseite und kann dort auch nicht stehen. Je Ansicht eine andere Staedtemenge, also andere Saetze: /hourly-weather spannt Oslo gegen Bangkok, /travel-weather Moskau gegen Sydney, /flood-risk Dakar gegen Johannesburg. Drei Fehler dabei gefunden und behoben, alle drei still: (1) der Block haing an topWorldCities, und faellt der Java-Ortsspeicher aus, ist die Liste LEER - der Block verschwand wortlos, waehrend das Verweis-Raster daneben unverdaechtig 24 Staedte zeigte, weil das sich aus der kuratierten Reserve fuellt, die keine Koordinaten traegt; jetzt mit Rueckfall auf travel-data. (2) Zwoelf aufeinanderfolgende Eintraege der kuratierten Liste sind zwoelf europaeische Staedte - "von Edinburgh im Norden bis Genf im Sueden, 1.082 km" ist auf einer Weltansicht eine armselige Spanne, also Abtastung mit Schrittweite. (3) Die Schrittweite 17 auf 119 Staedten traf genau SIEBEN Indizes, weil 119 = 7 x 17 - sie wird jetzt hochgezaehlt, bis sie teilerfremd ist. Dazu city.count in 34 Sprachen und revalidate 86400 -\> 1800 auf allen sechzehn Routen (d8db39c)

## v1.28.1 — 2026-09-18

- Added: **seo:** Derselbe Motor auf Ski, Gipfel und Surfspots - und damit tragen alle vier Sammel-Vertikalen eigene Texte statt einer Schablone mit getauschtem Ländernamen. Die Laender- und Kontinent-Hubs von /ski-weather, /mountains und /surf-spots holen ihre Eintragswerte jetzt gebuendelt (eine Anfrage je Seite, Schluessel sind die Koordinaten - also teilen sich alle 34 Sprachfassungen denselben Abruf) und formulieren daraus denselben variierenden Absatz wie die Strand-Hubs. Was dabei herauskommt, steht auf keiner Detailseite: /de/mountains/country/italy sagt "Stromboli meldet 21°, Mont Blanc nur -7° - 28° Unterschied", /de/ski-weather/country/switzerland nennt Savognin mit 11° gegen Corvatsch mit -1° und meldet St. Moritz mit 100 % Regenwahrscheinlichkeit als Ausnahme, /de/surf-spots/country/portugal spannt Jardim do Mar mit 25° Wasser gegen Supertubos mit 16°. Gipfel fuettern zusaetzlich den Hoehen-Fakt aus ihrem eigenen Saatgut ("Den hoechsten Punkt dieser Seite traegt Mont Blanc mit 4.806 m"). Dazu tragen die Listen selbst endlich Messwerte im gecrawlten HTML - Italien 66 Gradzeichen, Schweiz 49, vorher null. Plumbing: lat/lon durch die vier Saatgut-Typen (PlaceSeed, ResortSeed, PeakSeed, SurfSeed), SurfRegionHub von synchron auf async, revalidate 86400 -\> 1800 auf allen zwoelf Routen, weil ueber dem statischen Verzeichnis jetzt Messwerte stehen (27dbb92)

## v1.28.0 — 2026-09-18

- Added: **seo:** Die Laender-Hubs trugen auf JEDEM Land dieselben Saetze - Spanien 187 Woerter Fliesstext, Griechenland 187, Oesterreich 144, Schweiz 144, Portugal 118, Frankreich 118. Gleiche Zahl heisst byte-gleiche Prosa mit getauschtem Ländernamen, und wer /country/greece oeffnete, erfuhr nichts ueber Griechenland. Diese Iteration baut den Motor dagegen und setzt ihn auf die Strand-Hubs: seo/collection-facts.ts rechnet aus den Eintraegen DIESER Seite Fakten mit Aussagekraft (Nord-Sued-Spanne mit den Namen der beiden Enden, waermstes Wasser, Spanne zwischen waermstem und kaeltestem Ort, trockene gegen nasse, UV-Spitze, staerkster Wind), waehlt hoechstens einen je Familie und ordnet sie mit einem Startwert aus dem Seitenschluessel - Spanien bekommt eine andere Auswahl UND eine andere Formulierung als Griechenland, und beide behalten ihre ueber jeden Abruf hinweg. Die Vorlagen stehen in 34 Sprachen; die wertgetriebenen Saetze nennen ORTE statt Gattungen und sind deshalb ueber alle vier Vertikalen teilbar, ohne ein Substantiv ungebeugt in eine fremde Kasusform zu zwingen. Zwei Fallen dabei selbst gebaut und wieder ausgebaut: "… Straende in {region}" erzeugt "in Niederlande" und "in Türkei" (franzoesisch "en Espagne" richtig, "en Portugal" falsch) - der Ländername steht jetzt als Apposition vor dem Doppelpunkt; und im Slawischen regiert das Zahlwort den Kasus ("3 plaże", aber "5 plaż"), weshalb dort jede zaehlende Vorlage eine nominale Fuegung ist. Dazu traegt die Liste endlich die Werte, die ihr eigener Vorspann seit je verspricht: getMarineSparse holt die Wassertemperatur fuer bis zu 200 Koordinaten in EINER Anfrage (die Meeres-Schnittstelle kann Mehrpunkt-Abrufe - die erste Fassung hatte das Gegenteil angenommen und den Fakt deshalb weggelassen). 65 Messwerte im gecrawlten HTML von /beach-weather/country/spain statt null. Waechter: collection-facts.coverage prueft 34 Sprachen auf Vollstaendigkeit, erhaltene Platzhalter, mindestens zwei Formulierungen fuer die immer feuernden Saetze und fremde Schrift im Satz - Letzteres fand sofort ein koreanisches Zeichen mitten im chinesischen (7040a22)

## v1.27.12 — 2026-09-18

- Fixed: **l10n:** Zwei deutsche FAQ-Antworten der Hubs /beach-weather und /ski-weather waren halb von "Sie" auf "du" umgestellt worden und standen seither grammatisch falsch live: "so siehst du auf einen Blick, welcher Strand die besten Bedingungen hat, und OEFFNEN ihn" und "sodass du Pisten- und Tiefschnee-Bedingungen einschaetzen KOENNEN". Beide Male blieb die Sie-Verbform stehen, nachdem das Subjekt getauscht war - die englische Vorlage sagt "so you can ... then open any one", und genau diese Doppelstruktur ueberlebt eine Anrede-Umstellung nicht. Gefunden nicht von einem Leser, sondern beim Nachmessen der Hub-Seiten: ein Muster ueber die deutschen Zeichenketten, das " du " gegen eine folgende Plural-/Infinitivform stellt, findet die Klasse in Sekunden und meldete genau diese zwei (der dritte Treffer, "sodass du planen kannst", ist richtig). Beide Seiten stehen in der Hauptnavigation (d7376d6)

## v1.27.11 — 2026-09-18

- Fixed: **seo:** Zwei Punkte der AdSense-Liste standen nur halb - der 24-Stunden-Verlauf fehlte auf /air-quality, und "Flughaefen in deiner Naehe" war eine Namensliste unter einer Reihe voller Messwerte. Beim Nachmessen gegen die urspruengliche Vorgabe blieben genau diese zwei Luecken: der Luft-Hub zeigte Momentanwert, sechs Schadstoffe und den treibenden Schadstoff, aber nicht den Verlauf - und der Momentanwert allein sagt nicht, ob die Luft sich gerade bessert oder ob die Spitze erst kommt. Er traegt jetzt dieselbe Stundenleiste wie die Ortsseite (HourlyBarStrip, gerechnet und beschriftet in hub-place-block, weil der Block ein Client ist und keine Schwelle im Browser-Bundle tragen soll). Der Standort-Block des Flughafen-Hubs zeigte Name und Abstand, zwei Zentimeter unter Kacheln mit Sicht, Wind, Bewoelkung und Flugkategorie; er zeigt jetzt dieselben Kacheln, plus den Abstand. Damit Hub und Hub nicht auseinanderlaufen, ist der Kachelbau aus AirportHubBoard nach lib/seo/airport-tiles.ts gezogen - eine zweite Ableitung der Flugkategorie waere genau die Drift, die den Hub einen Platz anders bewerten laesst als die Seite dahinter - und die Darstellung in AirportTileGrid, eine Komponente ohne Hooks und ohne Direktive, die Server- und Client-Seite teilen. Die Route /api/hubs/nearby liefert die Kacheln nur auf live=1 und dann mit kurzer Zwischenspeicherung (900 s statt einem Tag): eine Flugkategorie kippt binnen einer Stunde von VFR auf IFR. Das Praefix der Ziel-URLs wird aus lang ABGELEITET und nicht aus der Anfrage uebernommen. Gemessen auf 360 px: kein waagerechter Ueberlauf; Frankfurt zeigt FRA/HHN/GHF mit 12/103/106 km (ff76fc8)

## v1.27.10 — 2026-09-18

- Fixed: **l10n:** Muttersprachler-Gegenlesung der neuen Texte in 34 Sprachen - zwei Tore, 435 geaenderte Zeilen. Verfahren wie in der Hausregel: zwoelf KALTLESER je Sprachfamilie bekamen nur den fertigen Anzeigetext, ohne Vorlage, ohne Zweck, ohne Befund (~410 Erstbefunde), danach zwoelf unabhaengige GEGENLESER mit Vorlage UND einem erzeugten Glossar der Etiketten, die auf denselben Seiten schon stehen. Der zweite Leser hat 69 Vorschlaege VERWORFEN und rund 40 abgeaendert - franzoesisch ist "lac d'air froid" der Fachterminus, islaendisch meint "kuldapollur" das Hoehenkaeltetief statt des Kaltluftsees im Tal, und das arabisch vorgeschlagene Tamyiz waere beim realen Wert 6 grammatisch umgekippt; Daenisch und Finnisch gingen ohne eine Verwerfung durch, Katalanisch mit 9 von 18. Vier Klassen fand vorher ein Skript: die Prosa ZITIERT Etiketten der Seite und nannte die "Modell-Uebereinstimmung" in 16 Sprachen anders als die Startseite (dazu vier AQI-Baender, ja stand 「良」 statt 「良好」); ps("aqi.usAqi") lautet in ALLEN Sprachen woertlich "US AQI", waehrend der Fliesstext 33 Eigenuebersetzungen erfunden hatte ("IQA américain", "ABD HKİ"); die Saisonnotiz nannte Pflanzen anders als die Kachel darueber, bulgarisch sogar "елха" (Tanne) statt "елша" (Erle) und arabisch "الجار" (Nachbar) statt der Erle; und ein estnisches "torми-" trug zwei kyrillische Buchstaben mitten im Wort. Acht Sprachen meldeten unabhaengig denselben unlogischen Satz - "berechnet die Koordinaten des Flugplatzes aus den Modellen" -, das war ein Fehler der englischen VORLAGE und ist dort behoben; dazu die portugiesische Rechtschreibung auf die Norm des Bestands gebracht (2318d1e)

## v1.27.9 — 2026-09-18

- Fixed: **ui:** Oben stand Prosa, wo Messwerte hingehoeren - und auf 375 px lief die Kachelzeile ineinander (Nutzerbefunde 18.09.). Die beiden Einleitungsabsaetze des Flughafen-Hubs standen direkt unter der H1 und schoben die Live-Reihe unter die Falz: wer die Seite auf dem Handy oeffnete, sah zwei Absaetze Text und keine einzige Zahl. Sie stehen jetzt am Fuss der Ansicht, dort, wo diese Website ihre Fliesstexte ohnehin fuehrt (erst die Antwort, dann die FAQ, dann die Erklaerung); dasselbe fuer den Saisonkalender auf /pollen und den Grenzwert-Kasten auf /air-quality. In der Flughafen-Kachel steht das Etikett jetzt UEBER dem Wert statt daneben: zwei Spalten teilen sich auf 375 px rund 150 px, und "Wolkenuntergrenze" neben "Unbegrenzt" passte dort nicht. Gemessen auf 360 px: kein waagerechter Ueberlauf mehr auf keiner der drei Seiten (77e65df)

## v1.27.8 — 2026-09-18

- Fixed: **seo:** Zwei neue Vorhersage-Aufrufstellen holten ohne Zeitzone - der Waechter forecast-tz-wiring hat sie gemeldet, und zwar zu Recht: faellt Open-Meteo aus, antwortet MET Norway, und dessen Produkt traegt keine Zone. Der Mapper raet sie dann aus dem Laengengrad, was die Tagesbuckets um bis zu einen vollen Tag verschiebt (Kiritimati liegt bei -157° und ist UTC+14). Die Live-Reihe des Flughafen-Hubs und der Ortsblock der Hubs /pollen und /air-quality loesen die Zone jetzt ueber timezoneForCoords auf, bevor sie holen - beim Ortsblock ist das nicht kosmetisch, denn "ab 09:00 waescht Regen die Pollen aus der Luft" ist eine ORTSZEIT. Beide stehen nun in der Waechterliste, damit die naechste Aufrufstelle wieder auffaellt (7c9a6d4)

## v1.27.7 — 2026-09-18

- Added: **seo:** /about hatte 258 Woerter und keinen Menschen dahinter, /contact 74 - beides zu duenn fuer eine Website mit 300.000 erzeugten Unterseiten. /about bekommt vier Bloecke, SSR und in der Sprache der URL (der AboutView darueber ist ein Client und rendert im SSR Englisch): wer dahintersteht (Name aus SITE\_OPERATOR, also aus derselben Quelle wie das Impressum - kein zweiter Name, der auseinanderlaufen koennte), die Datenquellen einzeln und verlinkt (Open-Meteo, MET Norway, DWD ICON, ECMWF/ERA5, Copernicus CAMS) mit je einem Satz, was daraus kommt, wie die Modelle kombiniert werden und wie die "Modell-Uebereinstimmung" der Startseite entsteht (zwei Absaetze fuer das staerkste Alleinstellungsmerkmal, das nirgends erklaert stand), und wo die Vorhersage schwach ist - Sommergewitter, Talnebel, Schneefallgrenze, Pollen ausserhalb Europas - mit dem Vorrang amtlicher Warnungen. /contact ist nach ANLIEGEN gegliedert: Datenfehler melden (mit vorbereitetem Betreff und den drei Angaben, die eine Meldung brauchbar machen), Widget und Datenzugang, Presse und Datenanfragen; die Antwortzeit ist von "wenige Werktage" auf 48 Stunden konkretisiert. 34 Sprachen; dabei die Anrede an die Rechtsseiten angeglichen (de/es/pt/nl/ro/el/hu/bg/hr/sl/lt/lv/et/ca/tr/fa siezen dort - der Kasten "Schreiben Sie uns" stand sonst direkt ueber "Schreib uns") (2dfcbc2)

## v1.27.6 — 2026-09-18

- Added: **seo:** Die Hubs /pollen und /air-quality beschrieben, was eine ANDERE Seite zeigt - woertlich stand auf /de/pollen "Drei Dinge zum Pruefen: Welcher Pollen ist hoch / Heutige Risikostufe / Die naechsten Tage", und keines dieser drei Dinge war auf der Seite; /de/air-quality versprach "Sie fuehrt mit dem Gesamtindex, dann dem treibenden Schadstoff" und zeigte weder das eine noch das andere. Rund 200 bzw. 217 Woerter, kein einziger Messwert. Jetzt traegt jeder Hub den Ortsblock der Stadtseite selbst: Allergiker-Ampel, Kacheln, 4-Tage-Ausblick und alle sechs Allergene - bzw. US-AQI, Europaeischer AQI, sechs Schadstoffe mit Tagesspitze und der treibende Schadstoff -, jeweils mit einer Fliesstext-Zeile darueber, die dieselben Zahlen ausspricht (fuer Pruefer, Snippet und Screenreader). Dazu je ein Absatz, den keine Ortsseite hat: der Saisonkalender der sechs gemessenen Allergene (Erle ab Januar bis Ambrosia im Oktober, mit Nord-Sued- und Hoehenversatz) und WHO-Richtwert gegen EU-Grenzwert (PM2,5 5 gegen 25 µg/m³, ab 2030 10) mit der Begruendung, warum "gut" nach EAQI nicht "gesund" heisst. Schliesslich die crawlbaren Staedtelisten mit Live-Plaketten, die die Ortsseiten laengst rendern. Gerechnet und uebersetzt wird serverseitig (/api/hubs/place + hub-place-block), der Client zeichnet nur - kein Wort und keine Schwelle im Browser-Bundle, und Hub und Ortsseite koennen nicht auseinanderlaufen. Neue Prosa in 34 Sprachen, Waechter in hub-copy.coverage.test.ts; Franzoesisch mit geschuetztem Leerzeichen, Nordeuropa mit Halbgeviertstrich, Japanisch mit doppeltem Gedankenstrich (typography.guard gruen). revalidate 1800 auf allen vier Routen, weil ueber dem statischen Text jetzt Messwerte stehen (f8aa648)

## v1.27.5 — 2026-09-18

- Added: **seo:** Die schwaechste Seite der Website trug 78 Woerter und keinen einzigen Messwert - /airport-weather war eine nackte Laenderliste ("Afghanistan 33 · Aegypten 26 · … · Deutschland 120"), ohne Einleitung, ohne Erklaerung, ohne Zahl, und stand so in der Hauptnavigation. Jetzt von oben: zwei erklaerende Absaetze (Sicht, Wolkenuntergrenze, Seitenwind, Vereisung; wen es betrifft; woher die Daten kommen) in 34 Sprachen, die sechs meistgesuchten Flughaefen der Seitensprache mit LIVEN Werten (Flugkategorie, Sicht, Wind, Bewoelkung, Wolkenuntergrenze - dieselbe Ableitung wie die Flughafenseite selbst), die Flughaefen am Standort des Besuchers (HubNearby kennt jetzt kind=airport und filtert auf indexierbare Plaetze, damit der Block nicht auf noindex-Seiten zeigt), und erst danach das Verzeichnis - aufklappbar, weil 238 Laenderchips ein Nachschlagewerk sind und kein Seitenanfang. FAQ mit vier Fragen inkl. FAQPage-LD: die beiden, die die Flughafenseiten schon in 34 Sprachen beantworten (Kategorien, METAR/TAF), plus Wolkenuntergrenze und Seitenwindkomponente. revalidate 86400 -\> 1800, weil ueber dem statischen Datensatz jetzt Messwerte stehen (bab37b8)

## 2026-09-18 (pre-versioning) — 2026-09-18

- Tests: **sitemap:** Ratsche - jede Sitemap-Kategorie muss das Index-Tor benennen, das sie spiegelt - eine neue Kategorie ohne Eintrag laesst den Test fehlschlagen; dazu bleibt der Retired-Filter gepinnt. Grund: Sitemap und Seite beantworten dieselbe Frage zweimal, und jedes Auseinanderlaufen bewirbt noindex-Seiten (17.09. Zweitorte 12 von 20, 18.09. Pollen 8 von 20) (6240a67)

## v1.27.0 — 2026-09-18

- Fixed: **seo:** Sieben weitere Datensperren nahmen bei Upstream-Aussetzern den Index-Platz - Solar, Regen-Nowcast, UV, Hitzestress, Waldbrand, Landwirtschaft und Hochwasser entscheiden ihre Indexierbarkeit an der gerade geholten Messung; ein Fehlschlag schrieb noindex fuer 30 Minuten in den ISR-Eintrag. Live 18.09. nach dem Deploy: 11 von 80 Solar-Stichproben noindex (Calgary, Guadalajara, Dewas), Luftqualitaet und Regen dank v1.26.98/v1.27.0 bereits 0. withLastGood in last-good.ts (neben lastGoodJson der Ranglisten): letzte VOLLSTAENDIGE Messung 6 h im KV-Cache, bei Fehlschlag wird sie geliefert; nie gemessene Orte bleiben null (ed77de5)

## v1.27.2 — 2026-09-18

- Fixed: **seo:** Stunden- und Klima-Copy versprach drei Dinge, die die Seite nicht zeigt - in 34 Sprachen (039d3d5)

## v1.27.1 — 2026-09-18

- Fixed: **seo:** Widget-Seite Meta-Beschreibung auf 156 Zeichen - live gemessen 161, also einen ueber dem Snippet-Budget (09f3f47)

## 2026-09-17 (pre-versioning) — 2026-09-17

- Fixed: **seo:** Prognose-Ausfall nahm Stadtseiten den Index-Platz - primaryCityRobots entscheidet an hasForecastData(fc); fallen beide Quellen (Open-Meteo, MET Norway) aus, schrieb der Fehlschlag noindex in den ISR-Eintrag fuer das ganze Fenster. Live-Audit 17.09.: 31 von 340 Stichproben aus den cities-Chunks noindex, darunter Aix-en-Provence (140k), Tyler und Deerfield Beach. getForecastCached spiegelt jede vollstaendige Prognose 6 h in den KV-Cache und liefert sie bei Fehlschlag; unvollstaendige werden nie gespiegelt (7122bb0)
- Fixed: **seo:** Ausfall der Luftdaten nahm ganzen Familien den Index-Platz - /air-quality und /pollen entscheiden ihre Indexierbarkeit an hasAirQualityData(ext); ein Fehlschlag der einzigen Quelle (Open-Meteo, rate-limitet leicht) schrieb noindex in den ISR-Eintrag und hielt es 30 Minuten. Live gemessen 17.09. im Minutenabstand: 79 von 80 Stichproben noindex, wenig spaeter 4 von 12. getAirExtCached spiegelt jede gute Messung in den geteilten KV-Cache (6 h) und liefert sie bei Fehlschlag aus; nur ein Ort ohne je gemessene Daten bleibt null (echte fehlende Abdeckung) (c3c95cd)
- Fixed: **radar:** Finnischer Titel ohne Radar versprach weiter 'sadetutka' - \_noradar-Titel jetzt 'sadeennuste' wie die gepruefte H1 ohne Radar; Test verbietet 'tutka' ohne Radar (cda07b6)
- Added: **radar:** Regenradar auf lizenzsichere amtliche Quellen umgestellt, Radar-Titel nur bei echter Abdeckung - RainViewer verbietet kommerzielle Nutzung; Stadt-Radar (rain-nowcast) und /weather-map zeigen jetzt DWD (CC BY 4.0), NOAA/NWS MRMS (gemeinfrei), ECCC/MSC GeoMet und FMI (CC BY 4.0) als WMS-Kacheln ueber den eigenen Proxy. Neue Registry lib/radar: Abdeckung aus den Abdeckungsmasken der Dienste selbst abgeleitet (DWD/FMI graue Maske, MSC RADAR\_COVERAGE\_RRAI.INV, um eine Zelle erodiert; NOAA Umriss Lower 48), Laenderkennung entscheidet Grenzfaelle Richtung nationalem Dienst (Berlin/Muenchen dwd, Chicago noaa, Toronto msc, Helsinki fmi, Paris/London/Istanbul/Dubai/Tokio keins). /api/radar?provider= liest schichtbezogene GetCapabilities (DWD 18 KB statt 863 KB), nur beobachtete Zeiten (DWD: \<= neueste REFERENCE\_TIME), max. 13 Bilder ~10 min ueber 2 h, 60 s Prozess-Cache. /api/tiles/radar/\<provider\>/\<zeit\>/\<z\>/\<x\>/\<y\>.png prueft Anbieter, 3-h-Fenster + Schrittraster, Zoom 1..9 und Kachel im Radarkasten, GetMap mit expliziter TIME, graue Keine-Abdeckung-Maske (DWD/FMI) entfernt, immutable; bei Fehler transparente Kachel fuer 60 s. Stadtseite: ohne Anbieter kein Radarblock; metaTitle/metaDesc/H1 sagen nur mit Radar "Regenradar", sonst die frueheren geprueften Texte unter nowcast.\*\_noradar (byte-genau aus 1228151b, Suffixform wird geclampt); nowcast.breadcrumb wieder neutral (Chip-Label aller Staedte). radarIntro ohne "alle 10 Minuten" (Intervalle 2-6 min) in 34 Sprachen, zweiter Leser: 34x OK. /weather-map: gemeinsame Zeitleiste ueber alle vier Dienste, je Dienst Doppelpuffer-Quellen mit bounds/maxzoom/Quellenvermerk, Legende = Farbskala des Dienstes im Bild (mm/h bzw. dBZ), ausserhalb keine Radarebene und keine Legende. lib/rainviewer, RainViewer-Kachel-Allowlist und -Attribution entfernt; Waechter gegen Rueckkehr. (8171814)
- Changed: Merge branch 'worktree-agent-a99d7037defdf2e2c' into radar-official-sources (418818a)
- Changed: Merge branch 'worktree-agent-ac3ac043439aeac85' into radar-official-sources (f2b9da6)

## v1.26.99 — 2026-09-17

- Fixed: **seo:** 37 chinesische Meta-Beschreibungen verlaengert + Ski-Vorlage entzerrt - Bing 'zu kurz' (zh war mit 32-66 Zeichen die kuerzeste Sprache); jetzt 80-129. Entwurf, zwei Gegenleser, Abgleich, beide bestaetigt; Impressum bleibt (Gegenleser: die angehaengte Aufzaehlung haette Haftung und Datenschutz unter TMG Paragraf 5 gestellt). Fakten korrigiert: Leit-Index ist der US-AQI (EAQI nur als Zusatz), 24-Stunden-Verlauf ist die NAECHSTE Tageshaelfte, die Stundentabelle hat keine Windrichtung, Unwetterquellen auch ECCC/MetService/BoM/WMO SWIC, Laenderliste zeigt Tageshoechst-/Tiefstwert, METAR ist modellgerechnet (kein 'Beobachtung'). SKI: composeMetaDesc laesst der Vorlage nach einem eigenen Einleitungssatz nur ~48 Zeichen - selbst gemessen ueber alle 115 zh-Leads (78-97 endeten auf '…'). Neuer optionaler Schluessel metaDescLead (kurze Fassung, '未来7天新雪' statt des falschen '本周新雪') fuer Seiten MIT Lead, die lange metaDesc fuer die ~431 ohne; SkiView waehlt, andere Sprachen unveraendert. Mobile-Spiegel fuer 12 Schluessel (9afc809)

## v1.26.97 — 2026-09-17

- Fixed: **seo:** 27 japanische Meta-Beschreibungen verlaengert - Bing 'zu kurz' (43-69 Zeichen); jetzt 91-130 mit belegten Seiteninhalten. Entwurf, zwei Gegenleser, Abgleich, beide 27/27 bestaetigt. Fakten korrigiert statt uebernommen: Bodentemperatur nur bis 54 cm (Feuchte 81), 'Frostgrenze' wie auf der Seite, MeteoAlarm als Sammelplattform statt nationaler Dienst, Pollen 'Birke' und 5 Stufen ab 'keine', Solar zeigt Spitzenleistung statt Uhrzeit, Laenderliste zeigt Hoechst-/Tiefstwert statt aktueller Temperatur. Impressum (Rechtstext) und die erzeugte climate-city-locales bleiben unveraendert; event-meta .ts direkt + ja.json. Mobile-Spiegel fuer 8 geteilte Schluessel (7f455ce)

## v1.26.96 — 2026-09-17

- Fixed: **seo:** 26 koreanische Meta-Beschreibungen verlaengert - Bing 'zu kurz' (41-69 Zeichen, Bing zaehlt Zeichen); jetzt 95-133 mit echten Seiteninhalten (Hubs, page.\*Desc-Untertitel, Surf-/Ski-/Event-/News-Vorlagen). Entwurf, zwei Gegenleser (Fakten gegen Seitencode: z. B. kein Windrichtungs-Stundenwert, keine Duenung im Pro-Board, naechste statt vergangene 24 h), Abgleich, beide 26/26 bestaetigt; Impressum unveraendert. event-meta: .ts direkt + ko.json (Generator nicht neu gelaufen: die .ts ist den JSON-Quellen anderer Sprachen voraus). Mobile-Spiegel strings\_generated.dart fuer die 10 geteilten Schluessel (6783eab)

## v1.26.94 — 2026-09-17

- Tests: Einbett-Widget in die Zeitzonen-Aufruferliste - forecast-tz-wiring meldete /embed/weather als undeklarierten getForecastDirect-Aufrufer (seit v1.26.94 rot auf main); die Route reicht city.timezone durch (f5bf6d9)
- Added: **seo:** kostenloses Wetter-Widget zum Einbetten als Backlink-Quelle - Bing Webmaster 17.09.: 1 verweisende Domain. /embed/weather ist ein Route-Handler (kein Seitenrahmen, keine Werbung, kein Skript) mit Aktuell + bis 5 Tagen in 34 Sprachen, °C/°F, hell/dunkel, noindex, und einem gefolgten Link auf die Stadtseite (Sprachversion nur wenn indexierbar). Nur /embed/\* ist framebar: next.config nimmt den Pfad aus der globalen Regel (eigene CSP frame-ancestors \*, ohne X-Frame-Options), nginx-map ebenso; Ruckfall resolveCityServer wie die Stadtseite. Generator /weather-widget (EN, Sitemap core, Link von /about) mit Vorschau und iframe-Code; Tests fuer Escaping, Parameter, Header beider Schichten (f30a0d4)

## v1.26.95 — 2026-09-17

- Fixed: **seo:** Regions-Hub-Beschreibung laenger und zutreffend in 31 Sprachen - Bing meldete 84-99 Zeichen (17 Sprachen), und 'Vorhersage fuer jede Stadt der Region' stimmte nicht: der Hub listet bis zu 80 Staedte mit aktueller Temperatur. Neuer EN-Text + 30 Uebersetzungen (Entwurf, zwei unabhaengige Gegenleser, Abgleich, beide bestaetigt 30/30; Rahmen vor dem Doppelpunkt unveraendert, da er mit ungebeugten Namen funktioniert). EN-Seite las eine handkopierte Zeichenkette statt des Woerterbuchs; beide Metadaten jetzt ueber fitMetaDesc (lange Regionsnamen). Ratsche: \>=100 (CJK 70) mit 'Sud, Haiti', \<=160 mit langem Namen (cf9c804)

## v1.26.93 — 2026-09-17

- Fixed: **seo:** Flaggen ohne leeres alt - Bing Webmaster zaehlt alt="" als fehlendes ALT-Attribut (19 Seiten, bis zu 60 Flaggen je Seite, 17.09.). Dekorative Flaggen tragen jetzt den ISO-Code als alt und bleiben aria-hidden, Screenreader hoeren also weiterhin nichts doppelt; Waechter flag-alt.guard und Flag-Test angepasst (d6f2681)

## v1.26.92 — 2026-09-17

- Fixed: **sitemap:** Zweitort-Chunk bewarb noindex-Seiten - shadowed-cities listete gleichnamige Zweitorte ab 10.000 Einwohnern, die Seite indexiert sie aber erst ab dem Stadt-Boden 20.000 (seit v1.25.67). Live-Audit 17.09.: 12 von 20 Stichproben noindex (Richmond TX, Dover NJ, Takahama ...). Sitemap fragt jetzt max(SHADOWED\_TWIN\_MIN\_POP, PRIMARY\_CITY\_MIN\_POP) ab; Ratsche gegen primaryCityRobots (61d50ca)

## v1.26.91 — 2026-09-17

- Maintenance: **release:** Regenradar auf amtlichen Quellen (DWD, NOAA/NWS, ECCC/MSC, FMI) statt RainViewer, Radar-Titel in 34 Sprachen nur bei echter Abdeckung, /weather-map umgestellt (a1d8433)

## v1.26.90 — 2026-09-16

- Fixed: **seo:** Flughafen-Detailseiten nur noch fuer buchbare Flughaefen ab 1.800 m Bahn plus kuratierte Drehkreuze im Suchbestand - 8.839 Sitemap-URLs (309k hreflang-Alternativen) brachten seit Start 1 Klick und 134 Impressionen. isIndexableAirport: 3.552 statt 8.601 Seiten; Rest noindex,follow, aus der Sitemap, keine Links von Stadt-, Land- und Nachbarflughafen-Leisten; Verzeichnis bleibt vollstaendig, nicht indexierbare Eintraege rel=nofollow. Bekannte Datenluecke: Flughaefen ohne Bahnlaenge (z. B. Nizza) (1228151)

## 2026-09-16 (pre-versioning) — 2026-09-16

- Added: **seo:** Regenradar-Karte auf den Stadt-Nowcast-Seiten - die Suche "Regenradar \<Stadt\>" bekommt eine echte, auf die Stadt zentrierte RainViewer-Schleife (letzte ~2 h, 10-min-Bilder, Abspielen/Pause, Zeitregler, Zeitstempel, Stadtmarker, Legende Universal Blue, Quellenzeile RainViewer + OSM/CARTO), direkt unter der Jetzt-Kachel in allen 34 Sprachen. Server rendert nur die Huelle (Ueberschrift, Satz, Rahmen mit fester Hoehe); maplibre-gl + CSS liegen hinter einem dynamischen import(), der erst 300 px vor dem Viewport feuert - kein maplibre im Start-JS, kein CLS. Kein Autoplay bei prefers-reduced-motion, Karte folgt dem Theme live, Quelle maxzoom 7 (Grenze der freien API). Neue Schluessel nowcast.radar\* (EN/DE + 32 Sprachen, Muttersprachler-Pruefung offen); Tests fuer Huelle, Lazy-Import und Reduced-Motion (7ae03f7)
- Added: **seo:** Regen-Nowcast-Stadtseiten zielen auf "Regenradar \<Stadt\>" - Titel, H1, Meta-Description und Brotkrume (zugleich Chip-Label) in 34 Sprachen auf den muttersprachlichen Radar-Suchbegriff umgestellt (de Regenradar, en Rain Radar, nl Regenradar statt Marke Buienradar, fr Radar de pluie, es Radar de lluvia, it Radar pioggia, pl Radar opadów, fi Sadetutka, ja 雨雲レーダー, ko 비구름 레이더, zh 天气雷达 ...). "Nowcast" sucht niemand; einzige Klicks kamen ueber fi "sadetutka \<stadt\>". Stadtname ungebeugt (Bindestrich-/Doppelpunkt-Apposition), Kopf bis zur Stadt ueberlebt den Titel-Clamp. Zweites Tor: 4 Leser, 15 Aenderungen uebernommen (ro Radar meteo/ploaie, ca per a El -\> Stadt vorn, lt mieste {city} raus, fa-H1 Ezafe, sv/da/nb Titelnomen, nl buienverwachting, bg/el Artikel, zh-Chip 降雨雷达). Hub-Titel unveraendert (kein Radar auf dem Hub); Invariant-Budget nowcast 69 -\> 58 (1725588)

## v1.26.89 — 2026-09-16

- Fixed: **seo:** Fuenf Seitenfamilien ohne Nachfrage aus dem Suchbestand genommen - Windenergie (12.061 Sitemap-URLs, 1 Impression seit Start), Segelflug/Prognosesicherheit/Luftqualitaets-Verlauf (5.913 URLs, 17 Impressionen) und Bergwetter je Stadt (12.061 URLs, 276 Impressionen, 1 Klick): noindex,follow fuer Stadt- und Hubseiten, keine Sitemap-Kategorien mehr (Chunks 404), keine Links aus Cluster/Nachbar-/Weltleisten. Prognose-Varianten (/tomorrow, /hourly ...) in der Sitemap erst ab 500k statt 50k Einwohnern (96k-URL-Kategorie, 658 Impressionen); Seiten-Gate unveraendert. Zentrale Liste lib/seo/retired-views.ts, Nutzerentscheid 16.09. (3dbf2d6)

## v1.26.88 — 2026-09-16

- Performance: **cache:** ISR-Eintraege in Redis 3,3x kleiner - Rohbytes + brotli (Fenster 4 MB) statt base64-JSON + gzip; der Seiteninhalt steht in HTML, RSC und Segmenten mehrfach, das 32-KB-gzip-Fenster sah die Wiederholungen nicht. /de/weather/germany/munich 373 -\> 112 KB. 1 GB Redis fasste nur ~2.000-2.500 Seiten, Googlebot traf fast nur kalte Renders (p50 0,16 -\> 0,48 s). Alte gzip-/JSON-Eintraege bleiben lesbar (30107a7)

## v1.26.87 — 2026-09-16

- Fixed: **seo:** Weltleisten verlinkten Alias-Staedte als noindex-Seiten - WorldViewStrip (15 Ansichten, 34 Sprachen) und SeoWorldStrip zogen aus CITIES inklusive "Bali (Denpasar)" und "Lisbon (Sintra)"; deren Slugs (/fire-weather/indonesia/bali-denpasar, /weather/portugal/lisbon-sintra) sind live noindex. Neue alias-freie LINKABLE\_CITIES, Waechter erweitert (a8628aa)

## v1.26.86 — 2026-09-16

- Fixed: **seo:** Interne Links fuehrten Googlebot in den noindex-Schwanz - GSC 16.09.: 60.721 Seiten "durch noindex ausgeschlossen", 169 von 180 Beispielen Sprachversionen, zuletzt gecrawlt 14./15.09.; seit 25.08. Position ~14 -\> 60-75. Zwei Lecks: (1) Vergleichsseiten verlinkten jeden Vorschlag in der laenderpraefixierten Form (mali\_bamako-vs-france\_paris), die die Zielseite per Konstruktion noindext - jetzt loest der Server je Vorschlag den indexierten Slug auf, ohne indexierbares Paar keine Pille; (2) 20 Ansichten (Nachbar-/Landesleisten, Mehr-fuer-Cluster, Stadtseiten-Chips, Empfehlungen) filterten mit der ENGLISCHEN Schwelle (50k/300k) und verlinkten die Sprachversion, die unter 500k noindex ist (/de/outdoor-weather/germany/munich -\> 8 noindex-Nachbarn) - jetzt citySecondaryIndexableLang/cityMicroNicheIndexableLang, Werbe-Gate der Mikro-Nischen ebenso. Waechter localized-link-gate.guard (b5d8892)

## v1.26.85 — 2026-09-16

- Fixed: **ui:** Live-Rundgang ueber 97 Ansichten in 7 Breiten - Ueberbreiten, Ueberschneidungen, Platzhalter und Tippflaechen behoben (7d7301c)

## v1.26.84 — 2026-09-16

- Fixed: **a11y:** Lese-Schleier fuer das dunkle Thema - der feste Wetterhimmel ist oben hell (Schnee #aebfde, klar #7cb4f5, Wolken), Text darueber fiel unter AA: Brotkrumen 1,02 : 1, Zeilen in den 0,70-Glaskarten bis 2,9 : 1, Seitenleiste bei Schnee kaum lesbar. Playwright-Messung auf der Stadtseite (3 Breiten, 8 Lagen Tag/Nacht, 7 Scrolltiefen, Pixel hinter echtem Text): 1.883 himmelbedingte AA-Ausfaelle -\> 444, keiner mehr unter 4,23 und keiner mehr in Glas. Schleier je Lage ueber Wolken/Sonne/Nebel, unter der Vignette, im hellen Thema aus; Kontrast-Ratsche in WeatherBackground.test.tsx (c4255cd)

## v1.26.83 — 2026-09-16

- Fixed: **weather:** Aktuelle Werte der Stadtseite waren best\_match allein neben gemischten Stunden und Tagen - Temperatur, gefuehlt, Feuchte, Wind, Boeen, Richtung, Druck und Bewoelkung jetzt aus der Mischung der aktuellen Stunde (minutengenau interpoliert), Niederschlag (15-min-Summe) und is\_day bleiben; /api/brief holt dafuer zwei Stunden (forecast\_hours=2) und entfernt sie wieder (5cb13cd)

## v1.26.82 — 2026-09-16

- Fixed: **weather:** Stufenzeile der Prognosesicherheits-Karte im hellen und dunklen Thema lesbar - hell -800 statt -600 (2,75-4,34 -\> \>=4,54 : 1), dunkel emerald/amber-300 und rose-200, weil die Karte ohne Glas direkt ueber dem Wetterhimmel liegt; Kontrast-Ratsche im Karten-Test (79e0eab)

## v1.26.81 — 2026-09-16

- Fixed: **dashboard:** Modell-Pille im hellen Thema lesbar und auf schmalen Telefonen ohne Umbruch mitten im Ausdruck - Web und App (1693624)

## v1.26.80 — 2026-09-16

- Fixed: **weather:** Prognosesicherheits-Karte erschien auf keiner Stadtseite - Modell-Streuung jetzt aus den Stundenwerten der aktuellen Stunde, robuste Regel nach der schwaechsten Groesse, vier Modelle ohne best\_match, Konsens-Einsicht von der Stadtseite genommen (03afd58)

## v1.26.79 — 2026-09-16

- Fixed: **l10n:** nl-Badge "Modelovereenkomst" las sich als Mustervertrag - jetzt "Modelvergelijking" in Web und App, Zwei-Tore-Pruefung mit Gegencheck, Kurzform wegen Badge-Breite (ec86390)

## v1.26.78 — 2026-09-16

- Fixed: **l10n:** Tiefes Anfuehrungszeichen mit Schreibmaschinen-Zeichen geschlossen - 16 Stellen in lv/is/bg/cs/hr/sl/nl/da auf das Hauspaar gesetzt, neuer Waechter in typography.guard (a8485b7)

## v1.26.77 — 2026-09-16

- Added: **l10n:** Prognosesicherheits-Karte der Stadtseite in allen 34 Sprachen - Ausgangstext faktengeprueft, Zwei-Tore-Pruefung, Modellliste per Intl.ListFormat (63fad04)

## v1.26.76 — 2026-09-16

- Tests: **l10n:** Waechter gegen doppelt maskierte Leerzeichen-Escapes - zwei oder mehr Backslashes vor u00a0/u202f/u2009 in web/src/lib (4e09dd4)

## v1.26.75 — 2026-09-16

- Fixed: **l10n:** Solar-Kachel "Performance ratio" in allen 34 Sprachen - Fachbegriff je Sprache per Zwei-Tore-Pruefung, Fussnote/Hub angeglichen, Kachelreihe 2+1 auf dem Handy (b4f6cd5)

## v1.26.74 — 2026-09-16

- Fixed: **l10n:** Doppelt maskierte geschuetzte Leerzeichen - 45 Ski-Leads (uk/el/tr, Zahl vor Einheit) und fr farming.faqA2Site zeigten den Escape-Text statt des Zeichens (243f9f8)

## v1.26.73 — 2026-09-16

- Fixed: **l10n:** Buchstabenleiste im Alphabet der Seite, Ortsnamen mit Zusatz ausserhalb der Lateinschrift, strittige ar/fa-Namen, Gebirgssatz fuer den hoechsten Gipfel (a4c1704)

## v1.26.72 — 2026-09-16

- Fixed: **l10n:** Typografie-Waechter liest jetzt auch Sprach-Arrays (de: \[ { q, a } \]) - 162 Gedankenstriche, 16 franzoesische geschuetzte Leerzeichen, 2 deutsche Anfuehrungszeichen in pro-faq, climate-risk-hub-l10n und view-seo (505a895)

## v1.26.71 — 2026-09-16

- Added: **home:** Staedte-Raster der Startseite nur auf Desktop und kuratiert - Westeuropa, USA, Japan, Kanada, Dubai, Rio, Mexiko-Stadt statt Schanghai/Kinshasa/Lahore (c1feb58)

## v1.26.70 — 2026-09-16

- Fixed: **ui:** Kategorie-Streifen der Wetter-Einsichten war nie sichtbar - .glass-Rahmen schlug border-s-4 (7180a52)

## v1.26.69 — 2026-09-16

- Fixed: **insights:** Regenkarte erst ab 50 % und nie mit 0 mm, Trockenfenster nicht ueber die Nacht, Nachtminimum bis zum Morgengrauen (8c52a13)

## v1.26.68 — 2026-09-15

- Added: **l10n:** Wetter-Einsichten der Stadtseite in allen 34 Sprachen - Zahl/Uhr/Datum je Seitensprache, {period}/{since} als Daten, Zwei-Tore-Pruefung (f532446)

## v1.26.67 — 2026-09-15

- Fixed: **l10n:** Ortsnamen auf /ar und /fa - acht Darstellungswege ueber die vorhandenen Namenstabellen, 91 ar/fa-Exonyme per Zwei-Tore-Pruefung (6eb3f95)

## v1.26.66 — 2026-09-15

- Fixed: **ui:** Runde 3 ueber Haupt- und Spezialansichten - englische Bloecke, ja/ko/vi/zh-Texte, Solar-Kacheln, Oktoberfest, AQI-Kopf, RTL (6f83b31)

## v1.26.65 — 2026-09-15

- Fixed: **ui:** Nebenansichten dunkel + Arabisch - RTL-Spiegelung, InfoTip-Ueberbreite, AQI-Kontrast, Tagesstreifen, Sparkline-Rand (658633e)

## v1.26.64 — 2026-09-15

- Fixed: **ui:** sin/cos-Bitdrift Node/Browser machte die Flughafen-Hydration-Warnung - Trig-SVGs gerundet, Monatskoepfe umbrechend (e04828f)

## v1.26.63 — 2026-09-15

- Fixed: **ui:** UX-Rundgang ueber 68 Ansichten - Ueberlaeufe, Touch, Konsolenfehler, 0°-Geistertag, aeltere Dashboard-Elemente (64de7c3)

## v1.26.62 — 2026-09-15

- Added: **ski:** Hoehenprofil kompakt, Schneegrenze lesbar, Stationen im Bild (b72acaf)

## v1.26.61 — 2026-09-15

- Added: **deploy:** Preflight vergleicht die Server-.env mit den Compose-Defaults, nur Namen, nie Werte (34be1f9)

## v1.26.60 — 2026-09-15

- Added: **seo, deploy:** api meldet ihre Version und ihren Sitemap-Boden, die Sitemap verweigert sich bei abweichenden Boeden (v1.26.60, api 1.3.2) (0ba3eac)

## v1.26.59 — 2026-09-15

- Added: **deploy:** Sitemap-Waechter prueft die Live-Sitemap gegen die Seiten, mit Alarm je Familie (6057731)

## v1.26.58 — 2026-09-15

- Fixed: **deploy:** api wird mitgebaut, wenn ihr laufendes Image hinter dem Checkout liegt; Images tragen ihren Commit, Deploy-Tests laufen in CI (a7121d6)

## v1.26.57 — 2026-09-14

- Added: **theme:** Design folgt automatisch dem Dunkelmodus von Browser, Handy oder Windows (abdfab0)

## v1.26.56 — 2026-09-14

- Added: **longrange, severe:** Konfidenzkegel mit echten 35 Tagen und verstaendlicher Darstellung, Unwetter-Karten ohne Null-Werte (de80ffd)

## v1.26.55 — 2026-09-14

- Added: **nowcast:** Regen-Nowcast modernisiert - Statuskarten mit Icons und Anzeigen, Kapsel-Diagramme, klarer Trocken-Zustand (02199a9)

## v1.26.54 — 2026-09-14

- Fixed: **archive:** eigener Schalter und 30-s-Budget fuer den ERA5-Archivabruf, Reiseabruf mit eigenem Web-Schalter (v1.26.54, api 1.3.1) (8168f8f)

## v1.26.53 — 2026-09-14

- Added: **compare:** Top-Vergleiche statt Kontinent-Bloecken, Urlaubsvergleiche nur Top-Paare, 3 bis 6 je nach Breite (bdc9810)

## v1.26.52 — 2026-09-14

- Fixed: **ui:** Mond, Sterne, Schnee und Wind in den Wetter-Icons auf hellen Karten sichtbar (69afbf9)

## v1.26.51 — 2026-09-14

- Performance: **besttime:** Wind/Sonne-Abruf mit Lastabwurf, damit er den Open-Meteo-Schutzschalter nie oeffnet (4115005)

## v1.26.50 — 2026-09-14

- Fixed: **copilot:** Mobile und Kanon auf die geprueften Web-Formulierungen nachgezogen (131e5ef)

## v1.26.49 — 2026-09-14

- Fixed: **compare:** Suchliste der Ortsauswahl wird nicht mehr von der Kennzahl-Karte verdeckt (c244519)

## v1.26.48 — 2026-09-13

- Added: **besttime:** Monat fuer Monat mit Hoch/Tief, Regentagen, Wind, Sonne und Luftfeuchte (f743ee7)

## v1.26.47 — 2026-09-13

- Added: **seo:** IndexNow bekommt einen Aufrufer — deploy/indexnow-push.py mit Tageslimit (c9c91eb)

## v1.26.46 — 2026-09-13

- Performance: **crawler:** ExaSearchBot gesperrt, 403 und Disallow (17056fd)

## v1.26.45 — 2026-09-13

- Fixed: **seo:** kurze Hub-Descriptions in 31 Sprachen ausgebaut, zu lange satzgenau auf 160 gekuerzt (177ca43)

## v1.26.44 — 2026-09-13

- Fixed: **seo:** unveroeffentlichte Sprachpraefixe (/th, /hi, /id …) liefern echten 404 statt Soft-404 (3364c30)

## v1.26.43 — 2026-09-13

- Fixed: **seo:** zh/ja/ko-Meta-Descriptions ausgebaut — Bing-Warnung „zu kurz" auf 209 Seiten (6aca9e6)

## v1.26.42 — 2026-09-13

- Fixed: **i18n:** Laender-Warnungsseite zeigt Warnungstitel in der Seitensprache statt Meteoalarm-Englisch (a1459a7)

## v1.26.41 — 2026-09-13

- Fixed: **warnings:** eindeutige Warnungs-IDs, wenn eine CAP-Warnung mehrere Gebiete abdeckt (85ced0c)

## v1.26.40 — 2026-09-12

- Fixed: **ux:** Wörterbuch-Cache nach Deploy, Event-Datumssätze in 13 Sprachen, Gipfelleiste, Kacheln, Tippziele (79c2bf1)

## v1.26.39 — 2026-09-12

- Fixed: **ux:** 4.031 verborgene Eintraege wieder erreichbar — Verzeichnisreihen mit Mehr-Knopf; Mindestschrift 10 px (cac6601)

## v1.26.38 — 2026-09-12

- Performance: **ui:** Mehr-Knopf und Strand-Abzeichen aus dem Sprite — /beach-weather 1.257 -\> 1.124 KB (23a4aaf)

## v1.26.37 — 2026-09-12

- Performance: **hubs:** Hover-Pfeil als CSS, Event-Karte mit einer Farbvariable — /beach-weather -164 KB, /event-weather -134 KB (6aa7807)

## v1.26.36 — 2026-09-12

- Performance: **hubs:** Gipfel- und News-Karten als kompakte Daten — /mountains -52 %, /weather-news -44 %; Warmer erst nach dem Purge (f2d4550)

## v1.26.35 — 2026-09-12

- Performance: Flagge und Medaillon als Utility, /mountains 1,82 MB; Cache-Vorwaermskript nach Deploy (bacbfc5)

## v1.26.34 — 2026-09-12

- Performance: **hubs:** hundertfach wiederholte Klassen und Icons verdichtet — Hub-HTML bis -35 % (5967125)

## v1.26.33 — 2026-09-12

- Fixed: **mobile:** Kacheln, Mehr-Menue und Reisekarten kompakter; Inseln in der Suche (dd9b5d2)

## v1.26.32 — 2026-09-12

- Fixed: **ux:** 404 bleibt stehen, Live-Werte auf Luft-/Pollen-/UV-Hub, Sonnenzeiten nicht dreifach (f56a464)

## v1.26.31 — 2026-09-12

- Fixed: **search:** Ortssuche findet gemeinte Staedte, Fokus sofort, CSP fuer Google-CMP (524d181)

## v1.26.30 — 2026-09-11

- Fixed: **weather:** grosse Ansichten, Iteration 3 — leere Kacheln, Luecken, Chips im Dunkelmodus (00ba468)

## v1.26.29 — 2026-09-11

- Fixed: **weather:** grosse Ansichten, Iteration 2 — Zeilenlaenge, 16-Tage-Zeilen, Link-Karten (c2931fd)

## v1.26.28 — 2026-09-11

- Fixed: **weather:** grosse Ansichten, Iteration 1 — Diagramm vor Hydration, Copilot-Raster, kein Layout-Sprung (03ca836)

## v1.26.27 — 2026-09-11

- Maintenance: **l10n:** tote Event-Schluessel entfernt, hr-Wortstellung (14acc8f)

## v1.26.26 — 2026-09-11

- Fixed: **l10n:** Copilot ortsneutral, Monatsnamen beugungsfrei in 12 Sprachen (d6bafa1)

## v1.26.25 — 2026-09-11

- Fixed: **l10n:** 40 Befunde des zweiten Tors zur Welle 4 (61e6cae)

## v1.26.24 — 2026-09-11

- Fixed: **l10n:** Wetter-News-Leads und Klimawandel-Seiten beugungsfrei in 16 Sprachen (a68b14c)

## v1.26.23 — 2026-09-11

- Fixed: **l10n:** 103 Befunde des zweiten Tors zur Welle 3 (22b26be)

## v1.26.22 — 2026-09-11

- Fixed: **map:** sichtbarer Titel auf /weather-map, Tablet-Anordnung ohne Ueberlappung (904ec80)

## v1.26.21 — 2026-09-11

- Fixed: **map:** Bedienelemente der Wetterkarte verkleinert und entflochten (c6e3fe7)

## v1.26.20 — 2026-09-11

- Fixed: **l10n:** Laender-, Regions-, Orts- und Eventnamen beugungsfrei in 48 Dateien (55eeed4)

## v1.26.19 — 2026-09-11

- Added: **copilot:** Ratgeber-Spalte unter /weather-copilot entfernt; Abstand vor dem View-Intro (139e1b7)

## v1.26.18 — 2026-09-11

- Fixed: **l10n:** Ortsnamen in 36 weiteren Sprachdateien beugungsfrei in 14 Sprachen (e7d3826)

## v1.26.17 — 2026-09-11

- Added: **compare:** Europa-Vorschlaege auf 6 westeuropaeische, Sachtext vor die FAQ (9847ffb)

## v1.26.16 — 2026-09-11

- Added: **outlook:** aufklappbare Liste aller Laender unter /weather-map-forecast entfernt (fc35e4a)

## v1.26.15 — 2026-09-11

- Fixed: **l10n:** 688 Vorlagen der sekundaeren Ansichten beugungsfrei in 14 Sprachen (efd4569)

## v1.26.14 — 2026-09-11

- Fixed: **l10n:** 242 Satzvorlagen der Wetter-Varianten beugungsfrei in 13 Sprachen (7d395b6)

## v1.26.13 — 2026-09-11

- Tests: **news:** 9 rote WeatherNewsView-Tests an title.absolute angepasst (c2c5196)

## v1.26.12 — 2026-09-11

- Fixed: **l10n:** Varianten-Titel in 9 weiteren Sprachen beugungsfrei, fa Ozon (5a1064a)

## v1.26.11 — 2026-09-11

- Added: **views:** Fliesstext ans Ende vor die FAQ, Titel grammatisch in allen Sprachen, Tagesliste betitelt (d6a929c)

## v1.26.10 — 2026-09-11

- Fixed: **ui:** Aufklapper schliessen mit 'Weniger anzeigen' statt 'Schliessen' (e70d765)

## v1.26.9 — 2026-09-11

- Fixed: **ui:** Tagesliste zeigt das Datum in einer Zeile, Karte ohne Leerstreifen (1a7b56f)

## v1.26.8 — 2026-09-11

- Added: **ui:** Kennwert-Karten Runde 2 — Morgen-Ansicht im selben Stil, Symbol im Label, nichts abgeschnitten (b1d674f)

## v1.26.7 — 2026-09-11

- Added: **14-days:** Sonnenzeiten aufklappbar, Wind 6 Tage, Kennwert-Karten modern (17401dc)

## v1.26.6 — 2026-09-11

- Fixed: **ui:** Kennwert-Kacheln der Stadtseiten brechen um statt das Datum abzuschneiden (ed3d252)

## v1.26.5 — 2026-09-11

- Added: **charts:** Min/Max mit Uhrzeit auf allen Kurven, Profi-Temperatur 6 Stunden, Gradtage modern (fac4368)

## v1.26.4 — 2026-09-11

- Fixed: **views:** Audit sekundaere Ansichten — Hochwasser-Skala, Weltweit-Leisten, Ozon, doppelte IDs (bf6d107)

## v1.26.3 — 2026-09-11

- Fixed: **l10n:** Menue-Ueberschriften nach Zweitpruefung korrigiert (c7afac4)

## v1.26.2 — 2026-09-11

- Fixed: **l10n,ui:** "Hitzestress ist derzeit kein:" in 34 Sprachen, Brotkruemel ueber Wolken lesbar (271c7f3)

## v1.26.1 — 2026-09-11

- Fixed: **ui:** Event-Hub lief am Telefon seitlich ueber, Suche ohne Lupe, weiss auf Cyan (556b52e)

## v1.26.0 — 2026-09-11

- Added: **pro:** Themenkarten von Profi-Wetter mit Symbol statt Textkasten (e34c817)

## v1.25.99 — 2026-09-11

- Added: **ui:** eine Standortkarte fuer alle Ansichts-Hubs (040c2bb)

## v1.25.98 — 2026-09-11

- Fixed: **ui:** englischer Abschnitt auf 33 Sprachseiten entfernt, Strand-/Ski-Kopfkarte lesbar (7abbf8e)

## v1.25.97 — 2026-09-11

- Added: **nav:** Tablet-Navigationsleiste statt breiter unterer Leiste (0b1768f)

## v1.25.96 — 2026-09-11

- Added: **nav:** Desktop-Seitenleiste zeigt nur die wichtigen Punkte, Rest hinter "Mehr" (209d4e9)

## v1.25.95 — 2026-09-11

- Added: **nav:** Einstellungsmenue im selben Symbolstil (c607162)

## v1.25.94 — 2026-09-11

- Added: **nav:** Wetter-Motive statt Allerwelts-Symbole, aktive Pille in der unteren Leiste (7b24e03)

## v1.25.93 — 2026-09-11

- Added: **nav:** einheitliches Symbolsystem — eine Farbe pro Abschnitt, NavIcon-Kacheln (cd709aa)

## v1.25.92 — 2026-09-11

- Added: **nav:** Menue in fuenf benannte Abschnitte gegliedert, Mehr-Sheet als kompakte Zeilen (38c7ca7)

## v1.25.91 — 2026-09-11

- Added: **nav:** Profi-Menue entruempelt — 10 Spezialpunkte raus, Seiten bleiben (a150a2c)

## v1.25.90 — 2026-09-11

- Fixed: **ui:** Wetterstatistik - Tagesschrift scharf und lesbar, Reiter auf jeder Breite (a916bd3)

## v1.25.89 — 2026-09-11

- Added: **ui:** Wetterstatistik zeigt 4 Tage, 24-Stunden-Kurve traegt Min./Max. (405dd5d)

## v1.25.88 — 2026-09-11

- Maintenance: liegengebliebene Arbeit anderer Sitzungen uebernommen (0cc675a)

## v1.25.87 — 2026-09-10

- Added: **seo:** 89 suedamerikanische Staedte tragen ein Stadtportraet in 34 Sprachen (f3a17cd)

## v1.25.86 — 2026-09-10

- Added: **seo:** 44 tunesische Staedte tragen ein Stadtportraet in 34 Sprachen (00aa4ab)

## v1.25.85 — 2026-09-10

- Added: **seo:** 60 nordafrikanische Grossstaedte tragen ein Stadtportraet in 34 Sprachen (822368b)

## v1.25.84 — 2026-09-10

- Added: **seo:** 94 kanadische Staedte tragen ein Stadtportraet in 34 Sprachen (97d6381)

## v1.25.83 — 2026-09-10

- Added: **seo:** 88 weitere westeuropaeische Staedte tragen ein Stadtportraet in 34 Sprachen (ce14563)

## v1.25.82 — 2026-09-09

- Added: **seo:** 47 weitere US-Staedte tragen ein Stadtportraet in 34 Sprachen (c0a7a15)

## v1.25.81 — 2026-09-09

- Added: **seo:** 88 westeuropaeische Staedte tragen ein Stadtportraet in 34 Sprachen (bfa7a4b)

## v1.25.80 — 2026-09-09

- Added: **seo:** 50 grosse US-Staedte bekommen ein Stadtportraet in 34 Sprachen (5e12d02)

## v1.25.79 — 2026-09-09

- Fixed: **seo:** Social-Titel zahlen keine Markensteuer — und die Zahl von gestern war zu gut (45f727c)

## v1.25.78 — 2026-09-09

- Added: **seo:** 90 westeuropaeische Mittelstaedte tragen ein Stadtportraet in 34 Sprachen (826fa1c)

## v1.25.77 — 2026-09-08

- Fixed: **seo:** /weather-news/weather war ein Soft-404 auf 34 Adressen (018a238)

## v1.25.76 — 2026-09-08

- Fixed: **seo:** 6.076 weather-news-Titel bekommen ihre uebersetzte Haelfte zurueck (a309903)

## v1.25.75 — 2026-09-08

- Added: **seo:** Hongkong heisst wieder Hongkong (9eecbdd)

## v1.25.74 — 2026-09-08

- Added: **seo:** 52 europaeische Grossstaedte tragen ein Stadtportraet in 34 Sprachen (effc049)

## v1.25.73 — 2026-09-08

- Tests: **seo:** die Umleitungs-Ratsche sah zwei Dateien, gebraucht wird sie in vier (12bc075)

## v1.25.72 — 2026-09-08

- Fixed: **news:** die Regions-Chips im Hub sprechen die Sprache des Lesers (b704e19)

## v1.25.71 — 2026-09-08

- Added: **news:** /weather-news bekommt Länderkarten, Flaggen und eine Rangfolge (cad2bd3)

## v1.25.70 — 2026-09-07

- Performance: **crawler:** Yandex' Such-Crawler in die Suchmaschinen-Whitelist (0e7a5cb)

## v1.25.69 — 2026-09-07

- Performance: **crawler:** SeznamBot in die Suchmaschinen-Whitelist (5aa29e5)

## v1.25.68 — 2026-09-07

- Docs: **seo:** der Boden-Beleg nannte 90 Tage, gemessen war ein Monat (fba6e46)

## v1.25.67 — 2026-09-07

- Added: **seo:** der Einwohner-Boden steigt von 2.000 auf 20.000 (3d34484)

## v1.25.66 — 2026-09-07

- Fixed: **seo:** die Verwaltungssitz-Ausnahme galt fuer neun Ansichten, gedacht war sie fuer eine (11731dd)

## v1.25.65 — 2026-09-07

- Added: **seo:** Seznam-Token aus der Laufzeit-Umgebung, nicht mehr fest verdrahtet (8b63b14)

## v1.25.64 — 2026-09-07

- Fixed: **seo:** Seznam-Token nach siteVerification(), der Build brach am doppelten Schluessel (168c900)

## v1.25.63 — 2026-09-07

- Added: **seo:** Seznam-Eigentumsnachweis als Meta-Tag in ROOT\_METADATA (fa70469)

## v1.25.62 — 2026-09-07

- Added: **seo:** Seznam-Eigentumsnachweis am Edge, beide ausgegebenen Schluessel (7c69407)

## v1.25.61 — 2026-09-07

- Added: **seo:** Yandex-Eigentumsnachweis am Edge, YandexBot wieder frei (b3f6051)

## v1.25.60 — 2026-09-07

- Performance: **crawler:** die Index-Crawler wieder auf 403, ihre Such-Agenten bleiben offen (6f64e39)

## v1.25.59 — 2026-09-07

- Fixed: **seo:** 80 lokalisierte Routen standen ausserhalb von ISR, weil ihnen der Schalter fehlte (2577f22)

## v1.25.58 — 2026-09-06

- Fixed: **seo:** neun noindex-Seiten standen in der Sitemap, weil zwei Programme verschiedene Zeilen meinten (d3e1cf6)

## v1.25.57 — 2026-09-06

- Fixed: **seo:** die kuratierten Vergleichspaare laufen durch dieselbe Live-Sperre (2e17e57)

## v1.25.56 — 2026-09-06

- Fixed: **seo:** die neun Sekundaer-Vertikalen folgen ihrem 50k-Boden (2267912)

## v1.25.55 — 2026-09-06

- Fixed: **seo:** faq, outdoor, weather-history und long-range folgen dem 50k-Boden (1cf3065)

## v1.25.54 — 2026-09-06

- Fixed: **seo:** Prognose-Varianten folgen ihrem eigenen 50k-Boden (171d574)

## v1.25.53 — 2026-09-06

- Fixed: **seo:** /surf-weather listet gemessene Seegang-Abdeckung statt Strandnaehe (94cad98)

## v1.25.52 — 2026-09-06

- Added: **seo:** 68 deutsche Staedte tragen ein Stadtportraet, und die Chargen 07-09 werden endlich geladen (36566c2)

## v1.25.51 — 2026-09-06

- Fixed: **seo:** die Sitemap fuehrt nur noch URLs, die auf sich selbst zurueckfuehren (52f8459)

## v1.25.50 — 2026-09-06

- Added: **seo:** elf deutsche Grossstaedte tragen ein Stadtportraet in 34 Sprachen (8e3c6fd)

## v1.25.49 — 2026-09-06

- Added: **seo:** 96 weitere Grossstaedte tragen ein Stadtportraet in 34 Sprachen (ac8e1cb)

## v1.25.48 — 2026-09-06

- Added: **seo:** 96 Millionenstaedte Ostasiens und Suedasiens tragen ein Stadtportraet (81841c9)

## v1.25.47 — 2026-09-06

- Added: **seo:** 90 weitere Hauptstaedte tragen ein Stadtportraet in 34 Sprachen (5ad8f3b)

## v1.25.46 — 2026-09-06

- Added: **seo:** 92 nordamerikanische, europaeische und asiatische Grossstaedte tragen ein Stadtportraet (16a69d5)

## v1.25.45 — 2026-09-05

- Added: **seo:** 66 Inseln und Urlaubsziele tragen ein Stadtportraet in 34 Sprachen (b3efaf8)

## v1.25.43 — 2026-09-05

- Added: **seo:** 87 weitere Hauptstaedte und Millionenstaedte tragen ein Stadtportraet in 34 Sprachen (a0a1cf3)
- Fixed: **warmer:** wer "Googlebot" in seinen User-Agent schrieb, fuellte unsere Warm-Liste (3d6b9c7)

## v1.25.42 — 2026-09-05

- Changed: **edge:** sieben Drosseln antworteten 503, und Kartenkacheln zaehlten als Seitenrender (7ba5c26)

## v1.25.41 — 2026-09-05

- Added: **seo:** 70 Hauptstaedte und Metropolen tragen ein handgeschriebenes Stadtportraet in 34 Sprachen (c53646d)

## v1.25.40 — 2026-09-05

- Added: **seo:** jedes Land klappt seine eigenen Straende auf (e474833)

## v1.25.39 — 2026-09-05

- Added: **seo:** die Hubs zeigen sechs Karten und legen den Rest hinter einen Knopf (d9976bc)

## v1.25.38 — 2026-09-05

- Added: **seo:** das lastmod stand auf dem 26.08., waehrend 54 Commits die Seiten umgebaut haben (b92ab79)

## v1.25.37 — 2026-09-05

- Added: **ui:** jede Vorschlagsreihe zeigt drei bis fuenf Chips — nicht sieben Zeilen (5b1d135)

## v1.25.36 — 2026-09-05

- Changed: **edge:** zwei cache-control-Zeilen auf jeder Flagge, weil add\_header nichts ersetzt (0a4dc4c)

## v1.25.35 — 2026-09-05

- Changed: **edge:** der Deckel lag ueber der Last, und Flaggen zaehlten als Renderings (674bc96)

## v1.25.34 — 2026-09-05

- Added: **seo:** die Stadtseite endet nicht mehr mit dem, womit sie anfing (73c6ddd)

## v1.25.33 — 2026-09-05

- Added: **ui:** auch die aufklappbaren ZEILEN gehoeren zur Familie (ffffa6f)

## v1.25.32 — 2026-09-05

- Added: **ui:** die drei Umbruch-Regeln gelten fuer jede Ueberschrift, nicht fuer eine (cbf095b)

## v1.25.31 — 2026-09-05

- Added: **ui:** die \<details\>-Familie bekommt eine einzige Bauart (89e2996)

## v1.25.30 — 2026-09-05

- Added: **ui:** ein Ausklapper fuer die ganze App, und drei Sachen daneben (71e9c75)

## v1.25.29 — 2026-09-05

- Added: **seo:** die FAQ steht zugeklappt, und ihr Umschalter ist einer (8a94bbe)

## v1.25.28 — 2026-09-05

- Added: **seo:** die Stadtseite sagt nichts mehr zweimal (01bb6d3)

## v1.25.27 — 2026-09-05

- Added: **hourly:** die Stundentabelle beginnt bei fuenf Zeilen und waechst in Fuenferschritten (60ed99b)

## v1.25.26 — 2026-09-05

- Added: **travel:** die Ergebnisliste kommt in Reihen, und drei Bloecke raeumen ab (25a7a53)

## v1.25.25 — 2026-09-05

- Added: **travel:** die Kategorienleiste beginnt mit "Beste Staedte heute" und passt aufs Telefon (a4a763f)

## v1.25.24 — 2026-09-05

- Added: **travel:** eine Zeile je Kategorie, und der Reise-Explorer wird schlanker (d2955f7)

## v1.25.23 — 2026-09-05

- Fixed: **seo:** die 33 uebersetzten Startseiten stellen ihre 32 Stadtlinks wieder ins Dokument (c2c93da)

## v1.25.22 — 2026-09-05

- Fixed: **dashboard:** die Kacheln waren nur fuers dunkle Thema gebaut (11cfd22)

## v1.25.21 — 2026-09-04

- Added: **seo:** die Stadtseite bekommt dieselbe Kur wie die Uebersicht (3bc6b56)

## v1.25.20 — 2026-09-04

- Added: **overview:** drei Karten werden bedingt, eine oeffnet nach dem Ort (5257d4c)

## v1.25.19 — 2026-09-04

- Added: **dashboard:** die Tagesliste zeigt drei Tage ab MORGEN und heisst danach (df94f1d)

## v1.25.18 — 2026-09-04

- Performance: **seo:** der Solstitium-Monatsname wird gemerkt — 5,4 s Test werden 0,6 s (c65ac67)

## v1.25.17 — 2026-09-04

- Added: **overview:** vier Diagramme raus, Wind und Feuchte in eine Karte (748ae88)

## v1.25.16 — 2026-09-04

- Added: **dashboard:** die Chip-Streifen nutzen die Breite, die da ist — aber nie mehr als eine Zeile (7f827fb)

## v1.25.15 — 2026-09-04

- Added: **seo:** die Fusszeile zeigt die wichtigsten Orte statt eines Zufallsausschnitts (d949385)

## v1.25.14 — 2026-09-04

- Added: **ui:** drei Vorschlaege je Liste, und die Hub-Kachelkarte verlaesst die Startseite (4c93a83)

## v1.25.13 — 2026-09-04

- Added: **ui:** drei Tage statt sechzehn, und die Reiseziel-Rangliste verlaesst die Startseite (79a2cd8)

## v1.25.12 — 2026-09-04

- Added: **ui:** die Uebersicht sagt jetzt zuerst, was man wissen muss (0436d21)

## v1.25.11 — 2026-09-04

- Tests: **ui:** die kompakte Entwarnung festnageln — und vier Befunde, die keine waren (116a0a0)

## v1.25.10 — 2026-09-04

- Fixed: **ui:** die Seitenspalte begruesste den Leser mit 363 px "nichts zu melden" (fdb35c1)

## v1.25.9 — 2026-09-04

- Fixed: **seo:** die LD-Bauer loesen keine Ortsnamen mehr selbst auf (4a85398)

## v1.25.8 — 2026-09-04

- Fixed: **l10n:** fuenf Bausteine, die ohne Sprache still auf Englisch zurueckfallen (f56dd59)

## v1.25.7 — 2026-09-04

- Fixed: **seo:** der Ortsknoten sagte etwas anderes als der Navigationspfad daneben (ddcf0fe)

## v1.25.6 — 2026-09-04

- Fixed: **seo:** die strukturierten Daten nannten den Flughafen anders als die Seite (5164699)

## v1.25.5 — 2026-09-03

- Fixed: **l10n:** acht weitere Sprachen, wieder je zwei Gegenleser (d7b3b1e)

## v1.25.4 — 2026-09-03

- Fixed: **l10n:** 22 Formulierungen, die je zwei Muttersprachler unabhaengig bestaetigt haben (17134e5)

## v1.25.3 — 2026-09-03

- Fixed: **l10n:** die Klammer um den Regionsnamen hat nie ein Uebersetzer gesehen (8e3efbc)

## v1.25.2 — 2026-09-03

- Fixed: **test:** die Zusicherung buchstabierte die Quelle der map aus, die sie gar nicht bewachen sollte (4dca482)

## v1.25.1 — 2026-09-03

- Fixed: **seo:** eine tschechische Konjunktion halbierte romanische Wendungen (c5a7f9a)

## v1.25.0 — 2026-09-03

- Fixed: **l10n:** der deutsche Titel stand in englischer Wortstellung — die Ueberschrift daneben nicht (29f4250)

## v1.24.99 — 2026-09-03

- Changed: **edge:** 64 von Googles 1.085 Praefixen fielen in den Deckel, den ich gerade geschaerft habe (ff7c09d)

## v1.24.98 — 2026-09-03

- Added: **seo:** vier Ansichten hatten dasselbe Problem noch — und die Langfrist war eine Waise (a2ebee6)

## v1.24.97 — 2026-09-03

- Changed: **edge:** 70 % der Renderzeit kamen aus drei Praefixen, die nur gedrosselt waren (3b464f4)

## v1.24.96 — 2026-09-03

- Added: **seo:** 29 Sprachen bekommen den langen Titel, den fuenf schon hatten (26e2c15)

## v1.24.95 — 2026-09-03

- Fixed: **seo:** vier Kuerzer-Regeln, die fuer lateinische Prosa geschrieben waren (da9150a)

## v1.24.94 — 2026-09-03

- Fixed: **seo:** der Kuerzer konnte den Ort immer schuetzen — nur fuetterte ihn niemand (cb31abe)

## v1.24.93 — 2026-09-03

- Added: **seo:** jede Vertikale zeigte drei Chips, wo die Stadtseite sechzehn hat (a5feb54)

## v1.24.92 — 2026-09-03

- Fixed: **seo:** neun Layouts nahmen ihren Stadtseiten die Marke — und der Deckel mass die falsche Groesse (bf8a93f)

## v1.24.91 — 2026-09-03

- Fixed: **seo:** drei lokalisierte Ansichten warfen die halbe SERP-Zeile weg (0c01732)

## v1.24.90 — 2026-09-03

- Added: **airports:** Venedig und Lyon — die Bahnlage folgt bei beiden dem Wetter (16abfec)

## v1.24.89 — 2026-09-03

- Added: **airports:** vier grosse europaeische Flughaefen bekommen ihren Wetterabsatz (a1b7595)

## v1.24.88 — 2026-09-03

- Added: **theme:** der erste Besuch ist hell, nicht dunkel (bf892a8)

## v1.24.87 — 2026-09-03

- Fixed: **airports:** der Flughafen hiess „Munich", auch auf Deutsch — 63 Namen uebersetzt (e3ac4bb)

## v1.24.86 — 2026-09-03

- Fixed: **l10n:** Athen lag in Georgia — Exonyme gehören einem Land, nicht einer Schreibweise (3a815f6)

## v1.24.85 — 2026-09-03

- Changed: **edge:** Ahrefs nahm 91 % der Renderzeit — Deckel bei 10 r/min (afe130e)

## v1.24.84 — 2026-09-03

- Changed: **logs:** Tageslogs werden aufgehoben statt geloescht — gepackt, sonst traegt die Platte es nicht (c38c29f)

## v1.24.83 — 2026-09-03

- Changed: **edge:** der Crawler-Waechter lud nginx im Minutentakt neu (6d22def)

## v1.24.82 — 2026-09-03

- Fixed: **l10n:** 49 halbbreite Klammern in japanischer und chinesischer Prosa (75b622a)

## v1.24.81 — 2026-09-02

- Added: **airports:** 21 nachgetragene Grossflughaefen — 124 Profile in 34 Sprachen (e2d8aef)

## v1.24.80 — 2026-09-02

- Fixed: **seo:** 3.772 Ganzland-Beschreibungen liefen am Clamp vorbei (b5358f3)

## v1.24.79 — 2026-09-02

- Fixed: **test:** die HTML-Bremse ist bewusst aus — der Test zaehlte den Kommentar (986105f)

## v1.24.78 — 2026-09-02

- Added: **seo:** die Stadtseite verlinkt ihre Flughaefen — Chicago hatte O'Hare nicht (ee4b8d8)

## v1.24.77 — 2026-09-02

- Fixed: **seo:** der Titel-Clamp lief auf 10.601 Ganzland-Titeln nie (40114a8)

## v1.24.76 — 2026-09-02

- Changed: **edge:** Google bekommt keine Zone mehr zu sehen — auch nicht die, die nie gebunden haben (3fd7ffc)

## v1.24.75 — 2026-09-02

- Added: **airports:** alle 103 Flughafenprofile jetzt in 34 Sprachen — Tranche 4 (584748a)

## v1.24.74 — 2026-09-02

- Changed: **edge:** fuenf KI-Crawler bekommen eine Bremse statt einer Tuer (723b000)

## v1.24.73 — 2026-09-02

- Changed: **edge:** 180 MB Zustand jede Minute, um 300 Schluessel zu beobachten (0033dfc)

## v1.24.72 — 2026-09-02

- Changed: **edge:** die Crawler-Map im Repo haette den naechsten Deploy blockiert (fb4e585)

## v1.24.71 — 2026-09-02

- Changed: **edge:** die Notbremse traf 615 Besucher, der neue Deckel misst Dauer statt Rate (bbd1285)

## v1.24.70 — 2026-09-02

- Docs: **cache:** 592x zu gross fuer das, was zwei Ansichten daraus lesen (5fc8164)

## v1.24.69 — 2026-09-02

- Performance: **ui:** eine Chip-Klasse statt 182 Zeichen — 625 KB Rohbytes weniger auf der schwersten Seite (dc5333b)

## v1.24.68 — 2026-09-02

- Fixed: **l10n:** vier tuerkische Apostrophe, die im eigenen Satz widerlegt werden (77b1421)

## v1.24.67 — 2026-09-02

- Added: **airports:** 50 weitere Flughafenprofile in 33 Sprachen — 544 Beanstandungen aus der Gegenpruefung (0b5e91b)

## v1.24.66 — 2026-09-02

- Fixed: **airports:** das Regions-Etikett fehlte genau dort, wo man die Zwillinge nebeneinander sieht (a301cb8)

## v1.24.65 — 2026-09-02

- Fixed: **seo:** 100 % der spanischen Flughafentitel wurden abgeschnitten — und 16 Sprachen konnten es nicht merken (c8a6299)

## v1.24.64 — 2026-09-02

- Fixed: **airports:** zwei Seiten hiessen „Flughafen Austin" — jetzt sagt jede, welcher (150f9d1)

## v1.24.63 — 2026-09-02

- Added: **obs+warm:** welche Sprache fuer welchen Link und welche Ansicht — und die kalte Haelfte waermen (3973e18)

## v1.24.62 — 2026-09-02

- Fixed: **airports:** 214 Flughaefen holten ihr Wetter am falschen Punkt — und 96 Umzuege leiteten nie um (9b5b0ab)

## v1.24.61 — 2026-09-02

- Fixed: **l10n:** „40 C" — der Waechter prueft das fehlende Leerzeichen, nicht das fehlende Zeichen (5cf0d88)

## v1.24.60 — 2026-09-02

- Added: **airports:** die 30 groessten Flughaefen erklaeren ihr Wetter in 33 Sprachen (3494d62)

## v1.24.59 — 2026-09-02

- Fixed: **airports:** „Sea–Cuxhaven" — das Gattungswort sass auch am ANFANG (d83c25b)

## v1.24.58 — 2026-09-02

- Fixed: **og:** die Nachrichten-Karte hiess auf allen 34 Sprachen „Weather news" (a07154a)

## v1.24.57 — 2026-09-02

- Fixed: **og:** der Alt-Text der Outdoor-Karte war auf 33 Sprachen englisch (c7fb3b3)

## v1.24.56 — 2026-09-02

- Docs: **cache:** der Reflex war Aufraeumen, die Messung sagt das Gegenteil (963d99d)

## 2026-09-02 (pre-versioning) — 2026-09-02

- Maintenance: **version:** 1.24.55 — 1.24.54 war parallel doppelt vergeben (42854a5)

## v1.24.54 — 2026-09-02

- Fixed: **og:** die Teilen-Karte sagte „Germany" auf der deutschen Seite (5f84446)
- Fixed: **resolve:** die Wiederholung verdreifachte die Last, die sie ueberleben sollte (cb8b5a8)

## v1.24.53 — 2026-09-02

- Changed: **edge:** Deckel auf gleichzeitige Renderings — die Rate war nie das Problem (ac15e36)

## v1.24.52 — 2026-09-02

- Fixed: **airports:** „Alessandria Air" war der Rest von „Alessandria Airport" (ba749f2)

## v1.24.51 — 2026-09-02

- Fixed: **seo:** elf Sprachen stellen den Flughafen im Titel nach vorn — 64 auf 26 Zeichen (6bf04db)

## v1.24.50 — 2026-09-02

- Fixed: **seo,perf:** 8.606 lettische Flughafenseiten trugen denselben Titel (0b1fd30)

## v1.24.49 — 2026-09-02

- Added: **airports:** 103 Flughaefen bekommen einen Absatz ueber IHR Wetter (93ea2f3)

## v1.24.48 — 2026-09-02

- Changed: **edge:** burst 20 war kleiner als ein einziger Seitenaufruf (be65e28)

## v1.24.47 — 2026-09-02

- Changed: **edge:** der eigene Warmer hielt ein Drittel der Notbremse und verdraengte Crawler (ff4a205)

## v1.24.46 — 2026-09-02

- Fixed: **airports:** Chicago O'Hare lag auf /kord und hiess „Chicago" — 90 URLs umgezogen (41d70f4)

## v1.24.45 — 2026-09-01

- Fixed: **airports:** 41 Namen brachen am Apostroph ab — Kinshasa hiess „djili" (0fa9e00)

## v1.24.44 — 2026-09-01

- Fixed: **airports:** QIZ ist eine Airbase, kein Flughafen — und mit ihr 702 weitere (92478b2)

## v1.24.43 — 2026-09-01

- Fixed: **seo:** den IndexNow-Schluessel auch dort ausliefern, wo die Uebermittler ihn suchen (ab25725)

## v1.24.42 — 2026-09-01

- Tests: **a11y:** pruefen, ob der alt-Text wirklich im DOM ankommt — nicht nur im Quelltext (f601981)

## v1.24.41 — 2026-09-01

- Fixed: **analytics:** unsere eigenen CWV-Zahlen beschrieben den Crawler, nicht die Besucher (bec5c71)

## v1.24.40 — 2026-09-01

- Fixed: **seo:** der IndexNow-Schluessel war unkonfigurierbar — der 404 lag im Image (cfd79a5)

## v1.24.39 — 2026-09-01

- Changed: **flags:** die Flagge sagt das Land — auf einem Chip, der nur die Stadt zeigt (1a5f5d7)

## v1.24.38 — 2026-09-01

- Fixed: **resolve:** die groesste Route der Site loeste ohne Retry auf (54aacfd)

## v1.24.37 — 2026-09-01

- Fixed: **seo:** eine Nachbarschaft in Tokio verdeckte eine ganze Praefektur (09541e4)

## v1.24.35 — 2026-09-01

- Fixed: **seo:** ein fehlgeschlagener Abruf ist keine duenne Seite (d40145b)
- Changed: **db:** Postgres 1 -\> 2 Kerne festschreiben; live gesetzt, Wirkung ungemessen (f414e65)

## v1.24.34 — 2026-09-01

- Fixed: **seo:** der Titel-Clamp lief auf der Vorlage, nicht auf dem fertigen Titel (58babcc)

## v1.24.33 — 2026-09-01

- Fixed: **seo:** der Spitzname einer Grossstadt schlug den Namen einer Hauptstadt (84aef3e)

## v1.24.32 — 2026-09-01

- Fixed: **seo:** die Startseite teilte sich ohne Bild — als einzige Seite der Site (bbb4279)

## v1.24.31 — 2026-09-01

- Changed: **edge:** Notbremse 25r/s -\> 8r/s, sie lag ueber dem, was sie bremsen sollte (7fac847)

## v1.24.30 — 2026-09-01

- Changed: **edge:** globale Notbremse fuer HTML — 211.209 Adressen in 8,5 Stunden (af3b0b8)

## v1.24.29 — 2026-09-01

- Changed: **db:** JDBC-Pool 24 -\> 40, nachdem 27.132 IPs in einer Stunde 4.072 Fehlerseiten erzeugt haben (9ebf839)

## v1.24.28 — 2026-08-31

- Fixed: **tools:** der Sitemap-Prüfer las nur den \<head\> und meldete 28 Seiten falsch (cef22fb)

## v1.24.27 — 2026-08-31

- Performance: **seo:** /beach-weather von 2,97 MB auf 1,91 MB — unter das 2-MB-Crawl-Limit (a1691fc)

## v1.24.26 — 2026-08-31

- Fixed: **seo:** eine kanonische URL muss auf die Seite zurueckfuehren, die sie nennt (8cea11d)

## v1.24.25 — 2026-08-31

- Changed: **sitemap:** ein Filter am Ausgang statt 98 Einzelfixes — und ein Messwerkzeug fuer den Rest (5fb3f12)

## v1.24.24 — 2026-08-31

- Fixed: **seo:** dreissig Laender hatten zwei Slugs — ab jetzt einen, der andere 301t (bb17ca5)

## v1.24.23 — 2026-08-31

- Fixed: **seo:** die fuenf "H1 fehlt"-Seiten hatten eine H1 — sie stand hinter einem Inline-SVG (e845b86)

## v1.24.22 — 2026-08-31

- Fixed: **outlook:** die meistverlinkte Seite der Site hat sich selbst aus dem Index geschrieben (405b582)

## v1.24.21 — 2026-08-31

- Fixed: **alerts:** die zwei Gewitterwarnungen waren nicht übersetzt, sondern zweimal gerechnet (3d7d766)

## v1.24.20 — 2026-08-31

- Added: **topbar:** fünf Knöpfe werden ein Menü — und die Kopfleiste 40 px flacher (e026895)

## v1.24.19 — 2026-08-31

- Fixed: **regions:** 57 Region-Hubs waren unerreichbar, weil das LAND umgeschrieben wird (c17dbc3)

## v1.24.18 — 2026-08-31

- Fixed: **views:** die letzten drei Doppelungen, und „in deiner Nähe" auch am Strand (d86cd16)

## v1.24.17 — 2026-08-31

- Changed: **views:** der Glas-Weichzeichner war app-weit tot, 747 Kontrastfehler → 0 (e162777)

## v1.24.16 — 2026-08-31

- Fixed: **search:** „Marb" in Marburg fand alles ausser Marburg (3d2424d)

## v1.24.15 — 2026-08-31

- Changed: **ram:** 384M von postgres an die zwei Frontends, Heap 1152 -\> 1344 (3d2707a)

## v1.24.14 — 2026-08-31

- Maintenance: **ahrefs:** der Ahrefs-Key war nur zur Laufzeit setzbar — also gar nicht (a26b193)

## v1.24.13 — 2026-08-30

- Changed: **warmer:** 2.500 Requests in drei Minuten, dann vierzehn Minuten Stille (67f2129)

## v1.24.12 — 2026-08-30

- Fixed: **l10n:** zehn Sprachen standen noch auf 15 — mein Sweep zaehlte Woerter statt Ziffern (13979c2)

## v1.24.11 — 2026-08-30

- Changed: **l10n:** 152 Horizont-Angaben auf 16 nachgezogen + der Waechter, der gefehlt hat (e25daa6)

## v1.24.10 — 2026-08-30

- Fixed: **forecast:** die Seite versprach 16 Tage und holte 15 (5ccd124)

## v1.24.9 — 2026-08-30

- Changed: **weathervio:** UV hatte drei Skalen und die Homepage-Titel keine Keywords (727f0b7)

## v1.24.8 — 2026-08-30

- Changed: **ahrefs:** auch die Drossel faellt — fuenfte Stelle, plus Ratsche gegen den Rueckfall (79a53d6)

## v1.24.7 — 2026-08-30

- Added: **analytics:** Ahrefs Web Analytics auf der gesamten oeffentlichen Flaeche (2207a30)

## v1.24.6 — 2026-08-30

- Changed: **ahrefs:** freigegeben — 403, robots.txt, IP-Bereiche und Drossel in einem Zug (51087ef)

## v1.24.5 — 2026-08-30

- Changed: **applebot:** gesperrt — 403 und Disallow, beide Haelften zugleich (b5d2f20)

## 2026-08-30 (pre-versioning) — 2026-08-30

- Changed: Merge origin/main — Waechter-Konflikt aufgeloest: ihre Logik, mein Zwischenspeicher (e6c81ee)
- Changed: Merge remote-tracking branch 'origin/main' into claude/ansichten-aufmerksamkeit-cbb7a1 (6be8e15)

## v1.24.4 — 2026-08-30

- Tests: **seo:** drei rote Tests — ein echter Befund und zwei Waechter, die an der Maschinenlast scheiterten (73a7a79)

## v1.24.3 — 2026-08-30

- Changed: **edge:** der Sitemap-Cache ignorierte die TTL, die er beachten sollte — und das Log verschweigt die Query (67fdc0b)

## v1.24.2 — 2026-08-30

- Performance: **slug:** slugify laeuft in EINEM Durchlauf statt 24 — und die Tabelle bleibt, wie sie war (9e73cf9)

## v1.24.1 — 2026-08-30

- Changed: **canonical:** jede ausgelieferte URL kommt aus dem aufgeloesten Ort, nicht aus dem Anfragepfad (b4f6ad2)

## v1.24.0 — 2026-08-30

- Fixed: **ski:** 29 Saetze aus v1.23.88 ersetzt — sieben davon waren falsch (be91e43)

## v1.23.99 — 2026-08-30

- Changed: **engines:** dritte Fassung der Saetze — 18 von 18 bestehen jetzt (8d642ed)

## v1.23.98 — 2026-08-30

- Maintenance: v1.23.98 — zwei Commits hatten beide 1.23.97 beansprucht (f27e253)

## v1.23.97 — 2026-08-30

- Changed: **ski:** 44 faktengepruefte Resorts — 71 auf 115 von 546 (0038f9a)
- Fixed: **routes:** 121 Regionen hatten keine Seite — eine aehnlich heissende Stadt hatte ihre URL (514e2af)

## v1.23.96 — 2026-08-30

- Docs: **climate:** der Kopf trug noch den Satz, der die load-Familie zu Fall gebracht hat (668ec07)

## v1.23.95 — 2026-08-30

- Fixed: **climate:** die load-Familie las eine Jahr-bis-heute-Zahl als Jahreswert (e163a8e)

## v1.23.94 — 2026-08-30

- Changed: **applebot:** 30r/m -\> 15r/m, und die Messung, die sagt warum das Google nicht mehr bringt (c00b173)

## v1.23.93 — 2026-08-29

- Fixed: **seo:** beide Fakten-Engines abgeschaltet — 15 von 21 Saetzen mit falscher Physik (2304bb6)

## v1.23.92 — 2026-08-29

- Fixed: **climate:** "100 % der Last" neben der Zahl der anderen Seite (92ba9f2)

## v1.23.91 — 2026-08-29

- Tests: **seo:** der Ski-Laengenwaechter prueft 4 von 34 Sprachen — und zwar die falschen (2227efa)

## v1.23.90 — 2026-08-29

- Changed: **dupes:** Fakten-Engines fuer /climate und /weather — Nr. 10 und 11 (0ecfdad)

## v1.23.89 — 2026-08-29

- Docs: **seo:** drei Kommentare, die in die falsche Richtung zeigten (6556420)

## v1.23.88 — 2026-08-29

- Changed: **ski:** 63 Resorts bekommen handgeschriebene Lead-Saetze in 34 Sprachen (998a93c)

## v1.23.87 — 2026-08-29

- Fixed: **l10n:** zwei FAQ-Antworten beschrieben Panels, die /climate nie rendert (51232b5)

## v1.23.86 — 2026-08-29

- Changed: **compare:** 59 Slugs trugen die halbe Flaeche — Register auf 229 verbreitert und gedeckelt (693a70c)

## v1.23.85 — 2026-08-29

- Changed: **dupes:** /uv-index bekommt eine Fakten-Engine — und die Ratsche ihre drei blinden Flecken (8ceb9ec)

## v1.23.84 — 2026-08-29

- Fixed: **seo:** drei Vertikalen erklaerten den ANGEFRAGTEN Slug zum Canonical, nicht den aufgeloesten Ort (27d5aed)

## v1.23.83 — 2026-08-29

- Changed: **dupes:** /solar-weather bekommt eine Fakten-Engine — die Form des Jahres statt noch einer Kennzahl (52027a0)

## v1.23.82 — 2026-08-29

- Changed: **dupes:** /mountain-weather bekommt eine Fakten-Engine — und eine Familie bleibt bewusst einseitig (9cf77d3)

## v1.23.81 — 2026-08-29

- Changed: **dupes:** /rain-nowcast bekommt eine Fakten-Engine — mit drei Wortlisten gegen die eigene Falle (df88378)

## v1.23.80 — 2026-08-29

- Changed: **dupes:** /heat-stress bekommt eine Fakten-Engine — und muss dabei zwei FAQ-Antworten ausweichen (ad360eb)

## v1.23.79 — 2026-08-29

- Changed: **dupes:** /fire-weather bekommt eine Fakten-Engine — 78 % der Seite standen wortgleich auf jeder anderen (98a6ccc)

## v1.23.78 — 2026-08-29

- Changed: **regionen:** null offen — alle 3.540 Regionen in allen neun Schriften (76f18e0)

## v1.23.77 — 2026-08-29

- Changed: **dupes:** /farming-weather bekommt eine Fakten-Engine — 79 % der Seite standen wortgleich auf jeder anderen (6379fc3)

## v1.23.76 — 2026-08-29

- Changed: **sitemap:** der taegliche lastmod galt fuer alle 128k Stadt-URLs — jetzt nur noch fuer die Top-Staedte (6e0e958)

## v1.23.75 — 2026-08-29

- Changed: **regionen:** 285 Regionen in neun Schriften — und "Department" faellt endlich weg (60d0b15)

## v1.23.74 — 2026-08-29

- Changed: **regionen:** Puerto Rico, Indonesien, Afghanistan, Dominikanische Republik (b6db90d)

## v1.23.73 — 2026-08-29

- Changed: **regionen:** Malta, Montenegro, Moldau, Aserbaidschan, Nordmazedonien (0d7dda8)

## v1.23.72 — 2026-08-29

- Changed: **regionen:** der arabische Block und Iran — alle Laender mit eigener Sprache fertig (862a4dc)

## v1.23.71 — 2026-08-29

- Performance: **guard:** der Site-Klausel-Waechter las den Locale-Korpus 16-mal — Timeout im Volllauf (40e694c)

## v1.23.70 — 2026-08-29

- Changed: **regionen:** Slowenien, Lettland, Bulgarien, Estland, Litauen, Island, Ungarn (ccd7982)

## v1.23.69 — 2026-08-29

- Fixed: **places:** ein abgelehnter Ortspfad antwortete 500 statt 404 (7372757)

## v1.23.68 — 2026-08-28

- Fixed: **event:** die Klimatologie fragte das ERA5-Archiv nach der Zukunft — 400 auf jeder umgerollten Event-Seite (03ccede)

## v1.23.67 — 2026-08-28

- Fixed: **climate:** /climate und /climate-risk hingen noch am blanken Store-Lookup — 404 trotz Fix (f4828ef)

## v1.23.66 — 2026-08-28

- Performance: **isr:** jedes Seiten-Byte wurde als Dezimalzahl in Redis gelegt — 10x zu gross, 279 ms pro Schreibvorgang (d7cd4d4)

## v1.23.65 — 2026-08-28

- Changed: **api:** die JVM als PID 1 hat die Healthcheck-Waisen nie geerntet — 52 Zombies (3439d82)

## v1.23.64 — 2026-08-28

- Changed: **sitemap:** CMIP6-Projektionen bis 2050 galten als "weekly", zwei Live-Prognosen als "monthly" (e671e87)

## v1.23.63 — 2026-08-28

- Changed: **compare:** die Sitemap bewarb 3.800–5.600 Seiten, die selbst noindex antworten (c8891be)

## v1.23.62 — 2026-08-28

- Changed: **news:** monatlich, Prioritaet 0.6 — fuer Seiten, die es nur gibt, solange das Ereignis laeuft (f909bcb)

## v1.23.61 — 2026-08-28

- Fixed: **sitemap:** nach jedem Deploy war news-0.xml eine Viertelstunde lang 503 (f89b6f1)

## v1.23.60 — 2026-08-28

- Changed: **regionen:** Thailand, Kenia und Kasachstan lueckenlos — 39 vollstaendige Laender (b0e990b)

## v1.23.59 — 2026-08-28

- Changed: **regionen:** acht weitere Laender lueckenlos — TN, HR, VN, CO, GT, PE, NG, DZ (4867511)

## v1.23.58 — 2026-08-28

- Changed: **home:** auf dem Handy stand die Uebersicht nie still — 71 gleichzeitige Animationen (c1bc406)

## v1.23.57 — 2026-08-28

- Changed: **regionen:** alle 28 Kernmaerkte vollstaendig — kein englischer Regionsname mehr in DE, TR, RU, JP, CN, KR, SE, NO, FI … (534def5)

## v1.23.56 — 2026-08-28

- Changed: **regionen:** Chargen 10 und 11 — noch 20.110 Staedte mit englischer Region (70a1c6e)

## v1.23.55 — 2026-08-28

- Changed: **regionen:** Chargen 8 und 9 — noch 24.164 Staedte mit englischer Region (5f52681)

## v1.23.54 — 2026-08-28

- Fixed: **botstats:** eine abgewiesene 429 zaehlte als ausgelieferte Seite (9096f20)

## v1.23.53 — 2026-08-28

- Changed: **regionen:** vier weitere Chargen — noch 29.518 statt 51.081 Staedte mit englischer Region (f1d7a82)

## v1.23.42 — 2026-08-28

- Changed: **crawl:** die drei Auswertungsskripte ins Repo — und warum eins davon nicht mitkommt (1730083)
- Fixed: **news:** der Cache-Treffer schrieb den last-good-Zeiger nicht mit — die News-Sitemap blieb leer (c57dccd)

## v1.23.51 — 2026-08-27

- Changed: **regionen:** 33.600 Stadtseiten trugen ihre Region auf Englisch im Navigationspfad (1aedfaf)

## v1.23.50 — 2026-08-27

- Changed: **hubs:** auf dem Handy standen zwei Spalten — 16 von 80 Staedtenamen waren abgeschnitten (2bbe7d0)

## v1.23.49 — 2026-08-27

- Docs: **gsc:** Runbook — welche Nicht-indexiert-Kategorie validiert werden darf und welche nie (e4fd60e)

## v1.23.48 — 2026-08-27

- Fixed: **resolve:** der Reise-Pool antwortete VOR dem Store — Amsterdam, Istanbul, Ankara, Hongkong standen auf noindex (1b033c6)

## v1.23.47 — 2026-08-27

- Changed: **proxy:** /en/\<pfad\> war eine zweite, indexierte Kopie der englischen Seite — jetzt 301 (5751679)

## v1.23.46 — 2026-08-27

- Fixed: **jsonld:** CJK-Beschreibungen fielen unter Googles 50-Zeichen-Boden fuer Dataset (4bcb8b4)

## v1.23.45 — 2026-08-27

- Fixed: **resolve:** die zurueckgezogene Dedup-Nummer im Slug 404te — /climate/brondbyvester-2 (1ce2ab8)

## v1.23.44 — 2026-08-27

- Fixed: **compare:** ein Ortsname ohne lateinische Buchstaben baute Links auf "-vs-…" — 500 statt 404 (fe2e6bf)

## v1.23.43 — 2026-08-27

- Changed: **country:** Regionen und Flughaefen standen in jeder Sprache auf Englisch (97a6c06)

## v1.23.41 — 2026-08-27

- Changed: **applebot:** 79 % des Bot-Verkehrs, und Googlebot brauchte doppelt so lange (3ddb8f3)

## v1.23.40 — 2026-08-27

- Changed: **news:** der Warmer las aus der Sitemap, in der die News-Seiten fehlten (b376ba5)

## v1.23.39 — 2026-08-27

- Changed: **sitemap:** zehn Chunks lieferten ein leeres urlset — 36.000 URLs, darunter jede Millionenstadt (81e8025)

## 2026-08-27 (pre-versioning) — 2026-08-27

- Changed: das Audit mass die Produktion, auch wenn man es auf localhost zeigte (20a966f)
- Changed: die elf Ortssaetze als Menge gepruefet — nicht jeder einzeln, sondern gegeneinander (7bb7961)
- Changed: heat-stress: die Skala lief von "keine" bis "extrem" — wohin HIER, sagte niemand (dd1b9d0)
- Changed: das Lineal zaehlte Hub-Texte mit — die stehen auf EINER URL, nicht auf 60.000 (b4b3830)
- Changed: ein Lineal fuer die Wiederholung, das keinen Deploy braucht — und eine Ratsche (e224094)
- Changed: "je hoeher der Duenungsanteil, desto sauberer" — und der Anteil fehlte (3999f28)
- Changed: soaring + river: der Absatz erklaerte den Begriff, die Seite kannte die Zahl (9871b1f)
- Changed: mountain-weather: die Hoehenstufen waren erklaert, aber nicht beziffert (c035251)
- Changed: die Wasserbilanz war definiert, aber nicht beziffert (5f28b01)
- Changed: rain-nowcast: die Antwort sagte "wo verfuegbar" und nie, ob hier (3cfb6db)
- Changed: die Antwort versprach "wo Satelliten hinreichen" und sagte nie, ob HIER (0c2eab7)
- Changed: heat-stress: die 35-Grad-Grenze stand da, wie nah dieser Ort ihr kommt nicht (a90cd49)
- Changed: wind-energy(3/3): die Standort-Saetze in allen 34 Sprachen, Einheiten nach Hausregel (2ce3f9e)

## v1.23.38 — 2026-08-27

- Changed: mountain-Regionen-Hubs: die Faustregel stand da, angewandt hat sie niemand (db0bb56)

## v1.23.37 — 2026-08-27

- Changed: ski-Regionen-Hubs: dieselbe Frage, dieselbe Luecke — und ein Helfer statt zweier (69cc767)

## v1.23.36 — 2026-08-27

- Changed: beach-Regionen-Hubs: "das haengt vom Breitengrad ab" — und nannte ihn nie (e4a5685)

## v1.23.35 — 2026-08-27

- Changed: gerendert nachgemessen: drei der elf Ortssaetze erschienen gar nicht (f6eacc5)

## v1.23.34 — 2026-08-27

- Changed: best-weather: "von der besten zur schlechtesten" — und wie weit das heute ist (12169af)

## v1.23.33 — 2026-08-27

- Changed: **block\_net:** die zwei Cloud-VMs der Tarnflotte fest gesperrt (1782bf7)

## v1.23.32 — 2026-08-27

- Changed: **dupes:** zehn Definitionsabsaetze beantworten jetzt die Frage fuer DIESEN Ort (14ee937)

## v1.23.31 — 2026-08-27

- Changed: **links:** die Nachbarn der Wetter-Seite waren die Stadtteile derselben Stadt (2d3adac)

## 2026-08-26 (pre-versioning) — 2026-08-26

- Changed: wind-energy(2/2): die 62 Woerter ohne Platzhalter beantworten jetzt die Frage fuer DIESEN Standort (3547f4c)
- Changed: wind-energy(1/2): eine Fakten-Engine fuer den Standort, statt 82 % Text von jeder anderen Seite (965e629)
- Changed: ein Lineal fuer alle Ansichten — 21 von 29 Familien wiederholen sich staerker als der Vergleich (a0cd62a)
- Changed: **6/n:** der Wetterzustand stand in der Tabelle und nie im Text (c66db87)
- Changed: **5/n:** die Methodik-Antwort war 62 Woerter ohne einen einzigen Platzhalter (5847d1b)
- Changed: **4/n:** die Fakten-Engine in allen 34 Sprachen, plus drei l10n-Fehler, die dabei sichtbar wurden (12419eb)
- Changed: **3/n:** eine Fakten-Engine auf den Klimanormalen statt der siebten Schablonenvariante (505ab8c)
- Changed: **2/n:** der Sieger stand viermal auf der Seite, die fuenfte Kernfrage war der Score noch einmal (ff075c5)
- Changed: **1/n:** die Europa-Liste auf jedem Paar der Erde, ein Seed fuer 30.000 Seiten, eine falsche Sonnenhoehe (0c4fe93)
- Changed: Merge remote-tracking branch 'origin/main' into claude/localization-quality-review-840aaa (e96aa8e)
- Changed: Apostroph geradegestellt, mobiler Spiegel nachgezogen, nl-Anrede vereinheitlicht (7a20bdc)
- Changed: Typografie nach den Regeln, die das Projekt selbst festhaelt (2308b00)
- Changed: **mobile:** den generierten Sprachspiegel wieder an die Web-Quelle angeglichen (1db76b4)
- Changed: Hausregeln auf der App-Flaeche durchgesetzt (b63948f)

## v1.23.30 — 2026-08-26

- Changed: **ko:** drei Stimmen fuer denselben Inhalt, jetzt eine (95e38c7)

## v1.23.29 — 2026-08-26

- Changed: **crawler:** Applebot ohne Deckel — und die Zeile, die ihn trotz entfernter Zone weiter drosselte (ead30e5)

## v1.23.28 — 2026-08-26

- Changed: **ja:** die Strand-Blurbs sprachen den Leser an, die Berg-Blurbs nicht (9b6e336)

## v1.23.27 — 2026-08-26

- Changed: **crawler:** Applebot durfte weiter nicht crawlen, obwohl die 403-Sperre seit einer Woche weg war (603ff81)

## v1.23.26 — 2026-08-26

- Changed: **pt,zh:** brasilianische Schreibungen in einer europaeischen Fassung, traditionelle Zeichen in einer vereinfachten (fc76113)

## v1.23.25 — 2026-08-26

- Changed: **en:** eine englische Fassung, und zwar die britische (b2322cf)

## v1.23.24 — 2026-08-26

- Changed: **bundle:** 52 KB gz Locale-Tabellen aus dem Client-Bundle geholt (0994875)

## v1.23.23 — 2026-08-26

- Changed: **7/7:** Endkontrolle, FAQ-Paritaetsgate, v1.23.23 (f1ec71c)

## v1.23.22 — 2026-08-26

- Changed: **surf:** jede Binnenstadt zeigte denselben 266-Woerter-Stumpf (292740f)

## v1.23.21 — 2026-08-26

- Changed: **tr:** der Apostroph zwischen Eigenname und Kasusendung (b8dea76)

## v1.23.20 — 2026-08-26

- Changed: die Einheit im Messfeld, der Abstand vor dem Prozent, der Zirkumflex im Tuerkischen (a43c4ae)

## v1.23.19 — 2026-08-26

- Changed: **hu,ko:** der Klammerartikel vor Namen, Zahlen umgestellt, Partikel vermieden (cf29d66)

## v1.23.18 — 2026-08-26

- Changed: **links:** die 100 Orte um Florenz waren alle Florenz — der Nachbar-Streifen blieb leer (a2c50c0)

## v1.23.17 — 2026-08-26

- Fixed: **ui:** "Ausgezeichnet" schnitt den Gauge-Ring, "Excellent" passte gerade noch (94e1f8c)

## v1.23.16 — 2026-08-26

- Changed: **sitemap:** die Content-Epoche stand 296 Commits lang still (e03d20c)

## v1.23.15 — 2026-08-26

- Changed: **ko:** der fehlende Schlusspunkt in der Event-Meta-Description (ac9985b)

## v1.23.14 — 2026-08-26

- Changed: gerade Anfuehrungszeichen um Beinamen, und Finnisch in die Regeltabelle (d52d226)

## v1.23.13 — 2026-08-26

- Changed: **fr:** das geschuetzte Leerzeichen ueberall, und der Waechter deckt jetzt beide Apps (af12a24)

## v1.23.12 — 2026-08-26

- Changed: ein Waechter fuer die Typografie, damit die Regeln nicht wieder wegdriften (df70655)

## v1.23.11 — 2026-08-26

- Changed: **vi:** fest eingetragener Ortsname statt Platzhalter (c6978bd)

## v1.23.10 — 2026-08-26

- Changed: die Assembler entschaerft — 3.212 gepruefte Werte lagen nur in der Ausgabe (3f309e7)

## v1.23.9 — 2026-08-26

- Changed: die QUELLEN der Assembler, nicht nur ihre Ausgabe (5aa7203)

## v1.23.8 — 2026-08-26

- Changed: **mobile:** der Store-Eintrag und die App-Tabelle nach denselben Hausregeln (97534a0)

## v1.23.7 — 2026-08-26

- Changed: Gedankenstrich, Zitierweise, Homoglyphen — die Hausregeln app-weit (c21fa94)

## v1.23.6 — 2026-08-26

- Changed: Vertipper und Namensformen, die nur ueber die Wortnachbarschaft auffallen (d5662a5)

## v1.23.5 — 2026-08-26

- Changed: **hu:** der bestimmte Artikel vor Namens-Platzhaltern (6448ce1)

## v1.23.4 — 2026-08-26

- Changed: Merge origin/main und zwei Korrekturen am eigenen Sweep (53cbc85)

## v1.23.3 — 2026-08-25

- Changed: **places:** Rom hiess auf Tschechisch "Rome", auf Litauisch und in acht weiteren Sprachen auch (bb762a4)

## v1.23.2 — 2026-08-25

- Changed: **news:** die italienische Nebelseite schrieb "Rome" statt "Roma" (beaf3c1)

## v1.23.1 — 2026-08-25

- Changed: Merge origin/main: die arabische Muttersprachler-Pruefung dazu (5018a5a)

## 2026-08-25 (pre-versioning) — 2026-08-25

- Changed: Chargendrift ueber die gesamte wc-locales-Flaeche behoben (daa870c)
- Changed: Merge origin/main into weather-news UV/pollen work (f87a1fe)
- Changed: **news:** die 11 UV-/Pollen-Topics auf Griechisch, Tuerkisch, Arabisch und Persisch (7b7bd2f)
- Changed: Merge origin/main into the UV/pollen locale-gap work (8a030bd)
- Changed: **news:** die 11 UV-/Pollen-Topics auf Arabisch, Persisch, Griechisch, Türkisch, Vietnamesisch, Japanisch, Koreanisch und Chinesisch (e6719c9)
- Changed: Merge origin/main into weather-news UV/pollen work (ee41ce7)
- Changed: **news:** die 11 UV-/Pollen-Topics auf Finnisch, Ungarisch, Estnisch, Lettisch und Litauisch (e69b916)
- Changed: Merge origin/main into weather-news UV/pollen work (e027c46)
- Changed: **news:** die 11 UV-/Pollen-Topics in den acht slawischen Sprachen (6fe217d)
- Changed: Merge origin/main into the SEO route-structure iteration (2313358)
- Changed: Merge origin/main into weather-news UV/pollen work (aa1dd75)
- Changed: Merge origin/main into weather-news UV/pollen work (4941789)
- Changed: **news:** die 11 UV-/Pollen-Topics in den sechs romanischen Sprachen (e50189c)
- Changed: Merge remote-tracking branch 'origin/main' into claude/focused-bardeen-2b5l8k (f91a874)
- Changed: Merge origin/main into weather-news UV/pollen work (8bde374)
- Changed: **news:** die 11 neuen UV-/Pollen-Topics auf Deutsch, Niederlaendisch und in den vier nordischen Sprachen (011f2de)
- Changed: warmNight I1: tropical nights for Japan, South Korea, Greece, Türkiye, Portugal, France (9df8a49)
- Changed: FAQ I6: ar, fa, ja, zh, ko, vi — per-metric FAQ now complete in 34 languages (dc02ef2)

## v1.23.0 — 2026-08-25

- Changed: **ar:** die gesamte arabische Flaeche muttersprachlich geprueft (1324e93)

## v1.22.99 — 2026-08-25

- Tests: **news:** check-wc-locales sah nur die zwei Schriftpaare, die uns schon einmal erwischt hatten (42ae4f1)

## v1.22.98 — 2026-08-25

- Tests: **news:** die UV-x-Land- und Pollen-x-Land-Matrix als Daten festgenagelt (0d7ee00)

## v1.22.97 — 2026-08-25

- Maintenance: **version:** v1.22.97 — el/tr/ar/fa fuer die neuen UV-/Pollen-Topics (de8c7f2)

## v1.22.96 — 2026-08-25

- Maintenance: **version:** v1.22.96 — main hatte parallel 1.22.95 vergeben (b08d12d)

## v1.22.95 — 2026-08-25

- Maintenance: **version:** v1.22.95 — fi/hu/et/lv/lt fuer die neuen UV-/Pollen-Topics (c064159)

## v1.22.94 — 2026-08-25

- Performance: **edge:** 33 von 34 Sprachflächen erreichten den Edge-Cache nie (6d0739a)

## v1.22.93 — 2026-08-25

- Added: **news:** Thailands Schwüle — zwei Feuchteklimata auf einer Karte (d24317f)
- Maintenance: **version:** v1.22.93 — slawische Sprachen fuer die neuen UV-/Pollen-Topics (5037947)

## v1.22.92 — 2026-08-25

- Maintenance: **version:** v1.22.92 — main hatte 1.22.91 parallel vergeben, deshalb neu gebumpt nach dem Merge (ba21ef4)

## v1.22.91 — 2026-08-25

- Changed: **routes:** die letzten drei Vertikalen ohne Elternseite — PENDING\_HUB ist leer (410b869)
- Added: **news:** Japans Schwüle-Blurb sagt jetzt, WARUM — statt „im klebrigen japanischen Sommer" (2da8ece)

## v1.22.90 — 2026-08-25

- Added: **news:** Schwüle auf den Philippinen — habagat, amihan und ein Taupunkt, der sich kaum rührt (54b4303)

## v1.22.89 — 2026-08-25

- Added: **news:** Nebel fuer Peru und Namibia — die garua und der Benguela-Nebel, in 34 Sprachen (b986724)

## v1.22.88 — 2026-08-25

- Added: **news:** Indiens Trockenheit — was die Metrik in den Monsunmonaten wirklich misst (861eebc)

## v1.22.87 — 2026-08-25

- Maintenance: **version:** v1.22.87 — Kollision mit dem parallelen Airport-Hub-Commit aufgeloest (93a1666)

## v1.22.86 — 2026-08-25

- Maintenance: **version:** v1.22.86 — romanische Sprachen fuer die neuen UV-/Pollen-Topics (92d795a)
- Changed: **airports:** 8.606 Flughafenseiten hatten keinen Index über sich (25df410)

## v1.22.85 — 2026-08-25

- Added: **news:** Chiles Trockenheit — das Land, das sein Regengefälle am weitesten spannt (4aec2e3)

## v1.22.84 — 2026-08-25

- Maintenance: **version:** v1.22.84 after merging main's fog topics (a0cc609)

## v1.22.83 — 2026-08-25

- Changed: Merge origin/main again (574f2f4)
- Added: **news:** Nebel fuer Indien und die Emirate — die Inversion ueber der Gangesebene und der Golf-Taunebel, in 34 Sprachen (f6284d2)

## v1.22.80 — 2026-08-25

- Changed: Merge origin/main into claude/focused-bardeen-2b5l8k (9b9eb07)
- Added: **news:** Kapstadts Day Zero als Dürre-Ranking — Südafrika in 34 Sprachen (87e0491)

## v1.22.82 — 2026-08-25

- Added: **news:** Marokkos Trockenheit — ein Winterfenster, das über den Sommer entscheidet (b2ee5cb)

## v1.22.81 — 2026-08-25

- Maintenance: **version:** v1.22.81 — de/nl/da/nb/sv/is fuer die neuen UV-/Pollen-Topics (e245443)

## v1.22.74 — 2026-08-25

- Changed: Metric expansion: wind chill, sea temperature and frost for nine countries (e8c996f)
- Changed: der Footer, der 450 kB Sprachtabellen auf jede Seite zog — und die 376 News-URLs, die niemand indexieren durfte (b82b7c1)

## v1.22.79 — 2026-08-25

- Added: **news:** Feuerwetter fuer Chile — der Puelche, der die Anden hinabfaellt, in 34 Sprachen (8b10fa8)

## v1.22.78 — 2026-08-25

- Added: **news:** UV fuer Peru, Pollen fuer Ungarn/Polen/Skandinavien — und vier Blurbs, die nur der Laendername unterschied (65f3728)

## v1.22.77 — 2026-08-25

- Changed: **routes:** sechs Elternpfade, die 404en, während ihre Kinder indexiert sind (9904d29)

## v1.22.76 — 2026-08-25

- Changed: **news:** der Hub, auf dem 200 Chips "Argentinien" hiessen (83dedd8)

## v1.22.75 — 2026-08-25

- Fixed: **isr,seo:** /climate und /climate-risk rendern seit dem 429-Fix dynamisch — und der Ort, der "Sachsen" heisst (cc98e5e)

## v1.22.73 — 2026-08-25

- Changed: warmNight I2: tropical nights for the Gulf and the Middle East (0f3b0c4)

## v1.22.72 — 2026-08-25

- Changed: Merge origin/main into claude/focused-bardeen-2b5l8k (267ca7e)

## v1.22.69 — 2026-08-25

- Changed: **news:** FAQ auf Griechisch, Finnisch, Ungarisch, Estnisch, Lettisch, Litauisch, Türkisch (4383701)

## v1.22.68 — 2026-08-25

- Changed: **news:** FAQ in acht slawischen Sprachen (da45d3b)

## v1.22.67 — 2026-08-25

- Changed: **news:** FAQ auf Spanisch, Französisch, Italienisch, Portugiesisch, Rumänisch, Katalanisch (2cd3384)

## v1.22.66 — 2026-08-25

- Changed: **news:** FAQ-Übersetzungspipeline und sechs germanische Sprachen (6a50de6)

## v1.22.65 — 2026-08-25

- Changed: **news:** FAQ je Metrik statt einem Textbaustein für alle Seiten (da1a1cc)
- Fixed: **places:** der gecachte 429, der zehn Stunden lang jede Sitemap auf 500 hielt (226e5d2)

## v1.22.64 — 2026-08-24

- Changed: **news:** Pakistan, Iran und Argentinien bekommen je drei Themen (96347fb)
- Changed: **l10n:** the Japanese dash and the particles Korean was guessing (e43b1b7)

## v1.22.63 — 2026-08-24

- Changed: **news:** Brasilien und Mexiko bekommen je drei Themen in 34 Sprachen (4edeac9)
- Changed: **l10n:** Regionen in den restlichen 15 SEO-Sprachen — keine steht mehr auf null (3fb68f1)

## v1.22.62 — 2026-08-24

- Changed: **news:** China hatte 1,4 Milliarden Einwohner und zwei Wetter-News-Seiten (bed4a0c)

## v1.22.61 — 2026-08-24

- Maintenance: **version:** v1.22.61 — zwei Commits trugen dieselbe Version, weil der Merge den Bump fraß (999fb94)

## v1.22.60 — 2026-08-24

- Changed: **l10n:** Regionen auf Türkisch, Ungarisch, Rumänisch und Tschechisch (4bcfd27)
- Changed: **l10n:** die letzten 187 Reiseziele — alle 14 Sammlungen des TravelExplorer stehen auf null (23e1329)

## v1.22.59 — 2026-08-24

- Added: **news:** 265 Ranking-Seiten sahen gleich aus — jetzt keine zwei mehr (ecf3440)
- Changed: **l10n:** 147 Reiseziele, die der TravelExplorer englisch gerendert hat (ee55134)

## v1.22.58 — 2026-08-24

- Changed: **dataset:** die 762 Event-Seiten sagten "temperature\_2m\_max" statt "Höchsttemperatur" (bd3d8d4)

## v1.22.57 — 2026-08-24

- Changed: **news:** Island rankte den Sturm, aber nicht das, was der Sturm anrichtet (1003b68)

## v1.22.56 — 2026-08-24

- Changed: **dataset:** die vier Klima-Unterseiten, die das Vokabular nie erreicht hatten (06a8e2f)

## v1.22.55 — 2026-08-24

- Changed: **news:** Schweden — und der Tippfehler, den keine Prüfung sehen konnte (c13bfde)

## v1.22.54 — 2026-08-24

- Changed: **news:** Norwegen rankte Kälte, aber nicht das, was die Kälte gefährlich macht (dfb5093)

## v1.22.53 — 2026-08-24

- Changed: **news:** Dänemark hatte eine Wetter-News-Seite, und es war die falsche (41d80ab)

## v1.22.52 — 2026-08-24

- Changed: **crawlers:** der Bot, der 127 Seiten holte, weil sein Name in keiner Liste stand (f17a41e)

## v1.22.51 — 2026-08-24

- Changed: **l10n:** 110 Regionen in neun Schriften — die Breadcrumb-Sprosse über der Stadt (eaf43d0)

## v1.22.50 — 2026-08-23

- Changed: **l10n:** 68 Top-ups, und der Strand in Costa Rica, den die Städtetabelle nach Russland verlegte (b6efa72)

## v1.22.49 — 2026-08-23

- Changed: **l10n:** die letzten 164 — keine der 1.000 größten Städte ist mehr ohne Exonym (3a5c1cd)

## v1.22.48 — 2026-08-23

- Changed: **l10n:** weitere 210 Städte — Odesa, Lwiw, Dnipro, Bischkek, Sarajevo, Rotterdam (f050fd5)

## v1.22.47 — 2026-08-23

- Changed: **l10n:** 209 Städte der Ränge 301-1000, darunter Kobe, Charkiw und Jekaterinburg (a49b91c)

## v1.22.46 — 2026-08-23

- Changed: **l10n:** die letzten 280 Strände — und die 35, die Nizza als "尼斯 (Côte d'Azur)" schrieben (b144265)

## v1.22.45 — 2026-08-23

- Changed: **l10n:** 110 Strände in Australien, Neuseeland und im Südpazifik (9780974)

## v1.22.44 — 2026-08-23

- Changed: **l10n:** 88 Strände am Golf von Guinea und am Horn — Afrika ist damit vollständig (a4664b3)

## v1.22.43 — 2026-08-23

- Changed: **l10n:** 87 Strände an der westafrikanischen Küste (6a295cf)

## v1.22.42 — 2026-08-23

- Maintenance: **version:** v1.22.42 — die Versionszeile, die der vorige Commit nicht angefasst hat (a879464)

## v1.0.100 — 2026-08-23

- Changed: **l10n:** 126 Strände in Ost- und Südafrika sowie auf den Inseln im Indik (ce66746)

## v1.22.41 — 2026-08-23

- Changed: **l10n:** 111 Strände am Golf, in der Levante und auf Sokotra (ca8250c)

## v1.22.40 — 2026-08-23

- Changed: **l10n:** 86 nordafrikanische Strände, und das (Libya) das in neun Schriften stehen blieb (8aef9e4)

## v1.22.39 — 2026-08-23

- Changed: **l10n:** beaches 4e-iv — East Asia gets its own orthography (ec12497)

## v1.22.38 — 2026-08-23

- Changed: **l10n:** beaches 4e-iii — South Asia (b142b1b)

## v1.22.37 — 2026-08-23

- Changed: **l10n:** beaches 4e-ii — island Southeast Asia, and a defect no gate can catch (18b931d)

## v1.22.36 — 2026-08-23

- Changed: **l10n:** beaches 4e-i — mainland Southeast Asia (9ca49e8)

## v1.22.35 — 2026-08-23

- Changed: **l10n:** beaches 4d-ii — the Caribbean is done (7882fcc)

## v1.22.34 — 2026-08-23

- Changed: **l10n:** beaches 4d-i — the Caribbean, half of it (17e4fff)

## v1.22.33 — 2026-08-23

- Changed: **l10n:** beaches 4c-iii — South America, and a katakana hiding in an Arabic name (2f02332)

## v1.22.32 — 2026-08-23

- Changed: **l10n:** beaches 4c-ii — Mexico and Central America (5a24d40)

## v1.22.31 — 2026-08-23

- Changed: **l10n:** beaches 4c-i — US and Canada, and three Latin letters hiding in Cyrillic (8ae986c)

## v1.22.30 — 2026-08-23

- Changed: **l10n:** beaches 4b — the rest of Europe, from Cornwall to Kamchatka's west (3feb5bc)

## v1.22.29 — 2026-08-23

- Changed: **l10n:** beaches 4a — the Mediterranean, Iberia and the Adriatic (227a1d6)

## v1.22.28 — 2026-08-23

- Changed: **regions:** the server now sends the country names instead of asking the browser (833c025)

## v1.22.27 — 2026-08-23

- Changed: **l10n:** the 203 curated travel destinations, incl. every German town (48c2729)

## v1.22.26 — 2026-08-23

- Changed: **l10n:** 544 of 546 ski resorts came back from localizedCity() unchanged (ff73647)

## v1.22.25 — 2026-08-23

- Fixed: **hydration:** Intl.DisplayNames is not the same function in Node and the browser (c1b5fab)

## v1.22.24 — 2026-08-23

- Changed: **l10n:** all 308 surf breaks printed their English name in 34 languages (5c8ef60)

## v1.22.23 — 2026-08-23

- Fixed: **i18n:** the nav rail said one thing in the HTML and another a tick later (90b873b)

## v1.22.22 — 2026-08-23

- Changed: **l10n:** 473 of the top 600 cities printed their Latin name in nine scripts (ca9be36)

## v1.22.21 — 2026-08-23

- Changed: **webpage:** the 762 event pages the description gate could not see (3f80e8b)

## v1.22.20 — 2026-08-23

- Fixed: **travel:** a 45 °C desert scored exactly as pleasant as a -30 °C plateau (ee3b1c3)

## v1.22.19 — 2026-08-23

- Fixed: **copilot,geo:** rain that has not started yet, and a frame across the dateline (336f229)

## v1.22.18 — 2026-08-23

- Fixed: **metno:** the fallback filed Kiritimati and Samoa under the wrong date (119d65f)

## v1.22.17 — 2026-08-23

- Changed: **dataset:** the last nine — ar, fa, el, fi, hu, et, lv, lt, tr (37512c8)

## v1.22.16 — 2026-08-23

- Changed: **dataset:** the measurement vocabulary in ja, zh, ko and vi (6fbde9f)

## v1.22.15 — 2026-08-23

- Changed: **dataset:** the measurement vocabulary in eight Slavic languages (759bb72)

## v1.22.14 — 2026-08-23

- Changed: **dataset:** the measurement vocabulary in six Romance languages (7237d6b)

## v1.22.13 — 2026-08-23

- Changed: **dataset:** the measurement vocabulary in six Germanic languages (ebd3c61)

## v1.22.12 — 2026-08-23

- Fixed: **units:** dewPoint could return NaN or exceed the temperature; compass, "undefined" (fad1184)

## v1.22.11 — 2026-08-23

- Fixed: **react:** the 23 lint errors — four effects and three inline components (f135338)

## v1.22.10 — 2026-08-23

- Changed: **l10n:** the Korean hedge in the templates, where the noun really is unknown (0c9bc97)

## v1.22.9 — 2026-08-23

- Changed: **dataset:** put the 109 measurement terms in one place (ace5e5f)

## v1.22.8 — 2026-08-23

- Changed: **webpage:** gate the description so 55 sites cannot drift empty again (97ee38a)

## v1.22.7 — 2026-08-23

- Changed: **webpage:** the remaining 26 — hubs, compare, the city page and the legal notices (1b19097)

## v1.22.6 — 2026-08-23

- Changed: **webpage:** the description field 55 pages left empty next to a written one (f97cdac)

## v1.22.5 — 2026-08-23

- Changed: **dataset:** the gate now watches the Dataset node too (00c95c9)

## v1.22.4 — 2026-08-23

- Changed: **dataset:** the last five, and the title that fed four nodes at once (3517d9a)

## v1.22.3 — 2026-08-23

- Changed: **dataset:** the other nine, plus the place inside spatialCoverage (cc0340e)

## v1.22.2 — 2026-08-23

- Changed: **dataset:** ten Dataset nodes stop describing themselves in English (5a9cbf5)

## v1.22.1 — 2026-08-23

- Changed: **dataset:** 24 Dataset nodes that never said which language they were in (94130ff)

## 2026-08-23 (pre-versioning) — 2026-08-23

- Maintenance: **version:** 1.22.0 — the weather-news country expansion (a6d08b0)
- Changed: Merge remote-tracking branch 'origin/main' into claude/focused-bardeen-2b5l8k (84f713b)
- Changed: **news:** the African, Middle Eastern and Latin American rankings, and a gate (95ee0c9)
- Changed: **news:** the Asia-Pacific rankings in all 33 languages, and fog joins them (d103039)

## v1.21.39 — 2026-08-23

- Changed: **l10n:** a source gate for English JSON-LD labels — and the four it found (ce1e975)

## v1.21.38 — 2026-08-23

- Changed: **l10n:** "Energía eólica para Zaragoza, Spain" — WebPage.name in two languages at once (74f4b56)

## v1.21.37 — 2026-08-23

- Changed: **l10n:** the airport trail that pointed every /\<lang\>/ twin back at the English site (a4d39d3)

## v1.21.36 — 2026-08-23

- Changed: **l10n:** "天气预报 \> Chengdu \> 紫外线指数" — the middle crumb 19 verticals never localized (5edf646)

## v1.21.35 — 2026-08-23

- Changed: **l10n:** the city breadcrumb that said "Home \> Germany \> Hesse" on a German page (d76c25e)

## v1.21.34 — 2026-08-23

- Changed: **meta:** every per-place description opened with the same sentence (d8b6fca)

## v1.21.33 — 2026-08-23

- Changed: **l10n:** the Korean particle that was picked once for 1,205 different names (aa3ee4c)

## v1.21.32 — 2026-08-23

- Changed: **surf:** ten more hand-written leads, and the Korean particle that read as a form field (c49a687)

## v1.21.31 — 2026-08-22

- Fixed: **seo:** "daylight swings 0.0 hours — 12.0 at one, 12.0 at the other" (a3f8cb0)

## v1.21.30 — 2026-08-22

- Changed: **uv:** the two chart captions that described the chart in the abstract (ab4357a)

## 2026-08-22 (pre-versioning) — 2026-08-22

- Changed: **news:** the 19 new European rankings in all 33 languages (b2f0b54)
- Tests: **news:** assert the leads interpolate, in every topic and every language (49cf08e)
- Added: **news:** show the leading figure and when the ranking was fetched (be5fdae)
- Added: **news:** live weather rankings for 13 Latin American and Caribbean countries (f75aa22)
- Added: **news:** live weather rankings for 18 African and Middle Eastern countries (16c8380)
- Added: **news:** add the dust metric to the per-country rankings (8c00b1a)
- Added: **news:** live weather rankings for 14 Asia-Pacific countries (29ae15f)
- Changed: **news:** the ranking heading was English on every localized page (a92ad30)
- Added: **news:** live weather rankings for 19 more European countries (a38ddbb)
- Maintenance: **news-l10n:** make the whole-country locale pipeline reproducible (aae1354)
- Changed: Merge origin/main into the localization review branch (95d4a0f)
- Changed: **ja,zh,ko:** the English dash leaves the CJK tables (b7c0b60)
- Changed: carry the typographic rules through the SEO tables and the mobile strings (d0fe241)
- Changed: **de:** the rest of the German SEO copy moves to "du" (996564e)
- Changed: **fr,de:** French no-break spaces everywhere, German app-view copy on "du" (38d38bb)
- Changed: **el,bg,hr,sl,uk,lt,fa,fr:** finish the form-of-address sweep (4180008)
- Changed: **tr,fr,de:** Turkish address form and percent sign, French/German spacing (35f0b80)
- Changed: **cs,sk,pl,ru,uk,ro,bg,hr,sl,ar:** address form, gender and a missing noun (529abab)
- Changed: restore the clauses the translations had dropped (8d36774)
- Changed: **lv,nl:** one form of address in Latvian, two Dutch corrections (d9ce552)
- Changed: **it,pt:** one form of address per language, and fix the calques (a582cf5)
- Changed: make the composed sentences grammatical in every language (10c636b)
- Changed: fix the long-range fallback sentence in 22 languages (fd1cf82)
- Changed: French no-break spaces, plus quote and apostrophe consistency (e5c01f5)

## v1.21.29 — 2026-08-22

- Fixed: **pollen:** two questions, one answer, twice (cd6cdce)

## v1.21.28 — 2026-08-22

- Changed: **surf:** the first hand-written leads on /surf-spots (d4ae757)

## v1.21.27 — 2026-08-22

- Changed: **uv:** the two answers that named no city at all (3317a73)

## v1.21.26 — 2026-08-22

- Changed: **faq:** /faq/\<city\> gets its first sentence that survives a re-crawl (e311888)

## v1.21.25 — 2026-08-22

- Fixed: **i18n:** Arabic, Persian, Japanese and Chinese printed a broken latitude (5d19511)

## v1.21.24 — 2026-08-22

- Changed: **climate:** the context pool goes from four variants to eight (ac4b382)

## v1.21.23 — 2026-08-22

- Tests: **climate:** the variant sweep stopped after four, whatever the pool held (60b4b3b)

## v1.21.22 — 2026-08-22

- Fixed: **variants:** the FAQ said the rain peaks "around 17" (8618282)

## v1.21.21 — 2026-08-22

- Changed: **variants:** the per-variant FAQ answers in all 33 languages (3488dfa)

## v1.21.20 — 2026-08-22

- Changed: **variants:** /hourly answered the /tomorrow question (f4f5ce2)

## v1.21.19 — 2026-08-22

- Fixed: **deploy:** the roll-out started before the fleet it had just rebuilt was ready (afb3f3d)

## v1.21.18 — 2026-08-22

- Changed: **robots:** nginx serves its own robots.txt, and it had drifted (fd799a5)

## v1.21.17 — 2026-08-22

- Fixed: **deploy:** every successful deploy blocked the next one (5121e3a)

## v1.21.16 — 2026-08-22

- Changed: **robots:** the 404 told Googlebot to index it (5831738)

## v1.21.15 — 2026-08-22

- Changed: **sitemap:** it advertised two event URLs that redirect away (a6a973d)

## v1.21.14 — 2026-08-22

- Fixed: **test:** the adblock storage spy had stopped intercepting anything (c0b295d)

## v1.21.13 — 2026-08-22

- Fixed: **i18n:** mirror the copilot article fix, and free the guard that held the bug (36c97df)

## v1.21.12 — 2026-08-22

- Changed: **robots:** /search was blocked AND noindexed, so it could be neither (ffd69c0)

## v1.21.11 — 2026-08-22

- Fixed: **seo:** German pages whose \<title\> said "Wetter Rome" (80179e7)

## v1.21.10 — 2026-08-22

- Fixed: **seo:** "at a 80% performance ratio" — the article before a number (6d42bed)

## v1.21.9 — 2026-08-22

- Fixed: **i18n:** the English tree seeded 196 keys where every other language got 944 (89636e2)

## v1.21.8 — 2026-08-22

- Fixed: **build:** the version bump had been rewriting lucide-react's locked version (856c120)

## v1.21.7 — 2026-08-22

- Fixed: **seo:** "accumulates its heat between June to August" — English only (2b573be)

## v1.21.6 — 2026-08-22

- Fixed: **i18n:** the paragraph called the city Beijing on a page headed Peking (4dd7ae1)

## v1.21.5 — 2026-08-22

- Fixed: **seo:** the daylight spread contradicted its own two numbers on half the pages (792193d)

## v1.21.4 — 2026-08-22

- Fixed: **sitemap:** list the country slug the page canonicalises to, not the store's (1d3618d)

## v1.21.3 — 2026-08-22

- Fixed: **sitemap:** a chunk past the end of a category is gone, not empty (198be7e)

## 2026-08-21 (pre-versioning) — 2026-08-21

- Changed: de-machine the CJK tables and drop untranslated connectors (71af35a)
- Changed: **de:** full pass over the German UI strings (85e8e14)
- Changed: use each language's native parenthetical dash; first German copy fixes (90e3cbd)
- Changed: Merge remote-tracking branch 'origin/main' into claude/faq-seo-optimization-0479sp (5ef1fc2)
- Tests: **ads:** the fail-closed storage test was spying on nothing (27dff4d)
- Fixed: **search:** stop reporting "no places found" before a search has run — and an outage as one (760ac47)

## v1.21.2 — 2026-08-21

- Changed: the update runbook as one awaited command, with disk and RAM watched (fcf3951)

## v1.21.1 — 2026-08-21

- Maintenance: **changelog:** regenerate on full history — the shallow clone would have eaten it (868d035)

## v1.21.0 — 2026-08-21

- Changed: Merge origin/main into claude/faq-seo-optimization-0479sp (79bcd27)

## v1.20.87 — 2026-08-21

- Changed: the second half of the language pass, and seven defects in the English source (2edb470)
- Added: **seo:** per-city context prose on the four climate sub-pages, 34 languages (a306ff3)

## v1.20.99 — 2026-08-21

- Fixed: **i18n:** the English homepage hero still shipped raw keys above the fold (704f8af)

## v1.20.98 — 2026-08-21

- Maintenance: **version:** the lockfile had been stuck at 1.15.0 for 82 releases (40497df)

## v1.20.97 — 2026-08-21

- Changed: **ski:** a hand-written lead for one flagship per ski nation (c3aac79)

## v1.20.96 — 2026-08-21

- Changed: **forecast:** substance for the two thin forecast windows (6833589)

## v1.20.95 — 2026-08-21

- Changed: **verticals:** evergreen prose for /air-quality and /outdoor-weather (23f2007)

## v1.20.94 — 2026-08-21

- Changed: **climate:** chart captions that describe THIS city, not charts in general (13c509e)

## v1.20.93 — 2026-08-21

- Changed: **climate:** four context variants, not two — half the siblings collided (ce576ef)

## v1.20.92 — 2026-08-21

- Changed: **climate:** the methodology belonged on one page, not on 7.9k (e1910d7)

## v1.20.91 — 2026-08-21

- Added: **seo:** evergreen per-place prose on the remaining 12 views + comparisons + summits (89576c4)

## v1.20.90 — 2026-08-21

- Fixed: **seo:** hold micro-niche localized twins to the same 500k floor as every other vertical (5163f81)

## v1.20.89 — 2026-08-21

- Added: **seo:** evergreen per-place prose on /wind-energy and /farming-weather, 34 languages (22221ed)

## v1.20.88 — 2026-08-21

- Added: **seo:** evergreen sun-geometry prose on /uv-index and /solar-weather, 34 languages (c9dc1bc)

## v1.20.86 — 2026-08-21

- Added: **seo:** localized city intro reaches English wording variety — 4 → 81 per language (5b36f24)
- Changed: the four findings the bulk apply could not take (c026170)

## v1.20.85 — 2026-08-21

- Fixed: **seo:** raw i18n keys on the English tree + 55k noindex surf URLs out of the sitemap (3d24910)
- Changed: Merge origin/main into claude/faq-seo-optimization-0479sp (53af50f)

## v1.20.84 — 2026-08-21

- Fixed: **nginx,robots:** allow every Google crawler, AI-training agents included (5b54bfc)
- Changed: 545 corrections from the native review, 17 languages (e7c780f)

## v1.20.83 — 2026-08-21

- Fixed: **nginx:** put Google's whole crawler fleet beyond the reach of every throttle (5bcb984)
- Changed: **en:** the source sentence that made twenty translations end on a bare number (6e08a07)

## v1.20.82 — 2026-08-21

- Changed: **uk:** the ski base answer takes the reviewer's wording, not my letter fix (bf3085a)
- Fixed: **nginx:** block the one-shot IPv6 proxy fleets no rate limit can reach (ebf5c04)

## v1.20.81 — 2026-08-21

- Fixed: **i18n:** a weather label inside a sentence is not the label on a chip (0291c52)
- Fixed: **nginx:** drop survey scanners by UA and close the nameless-crawler gap (3ec321a)

## v1.20.80 — 2026-08-21

- Fixed: **nginx,robots:** block AhrefsBot and make the Alibaba throttle actually bite (0d7fc56)
- Tests: **news:** the champion-batch topics were never thin — the test pooled nothing (e9d13a7)

## v1.20.79 — 2026-08-21

- Changed: **faq:** the compare page's key questions become a real FAQ (67da167)
- Maintenance: **i18n:** drop the 170 banner strings nothing renders any more (5a78737)

## v1.20.78 — 2026-08-21

- Docs: **privacy:** the policy still described a banner that no longer exists — 30 languages (de4ed2c)
- Changed: **faq:** the event region hubs were never suppressed for a reason (d63c4a8)

## v1.20.77 — 2026-08-21

- Fixed: **consent:** one CMP as the source of truth — drop our uncertified banner (4bbb408)
- Changed: **cjk:** Japanese and Chinese copy writes punctuation full-width again (7080dfb)

## v1.20.76 — 2026-08-21

- Changed: **faq:** the seven families that answered nothing now answer three questions (9c07bd9)
- Fixed: **ads:** the AdSense snippet never reached the HTML — next/script renders nothing in the App Router (9a396c6)

## v1.20.75 — 2026-08-21

- Fixed: **search:** rank the Open-Meteo fallback too, so a backend outage can't undo the ranking (e6e19ee)
- Tests: **seo:** a FAQ gate that derives its key list instead of listing it (b801645)

## v1.20.74 — 2026-08-21

- Changed: **faq:** no FAQ answer is the page's own lead any more (e3d6f3a)
- Fixed: **dashboard:** kill the hydration mismatch on every render, and surface the ⌘K shortcut (988044e)

## v1.20.73 — 2026-08-21

- Fixed: **search:** stop cutting the country off every result row on a phone (b729bad)
- Changed: **faq:** the city page gets a real FAQ, not three lines (fa0eff0)

## v1.20.72 — 2026-08-21

- Fixed: **search:** show that a search is running, and stop announcing the placeholder (a0467eb)
- Changed: **faq:** airport, historic day and map-layer answers (06bcb37)

## v1.20.71 — 2026-08-21

- Fixed: **compare:** the city picker stops calling a miss "search for a place", and is keyboard-usable (16e4e5f)
- Changed: **faq:** climate, beach and ski answers say what the number means (e760f99)

## v1.20.70 — 2026-08-21

- Fixed: **search:** the search language now reaches the geocoder, so regions stop being English (eed7f20)
- Changed: **faq:** answers instead of readouts on the two weakest views (e7c04ab)

## v1.20.69 — 2026-08-21

- Fixed: **search:** a city typed in the user's own language now finds that city (7f305ea)
- Changed: **faq:** one FAQ surface, answers visible without a click (55dca74)

## v1.20.68 — 2026-08-20

- Changed: **compose:** put WetterGetter behind a profile instead of leaving it armed (65fb200)

## v1.20.67 — 2026-08-20

- Fixed: **resilience:** a 404 must not become an error page, and a burst must not become a 500 (287e312)

## v1.20.66 — 2026-08-19

- Changed: **deploy:** drop the caches a new build invalidates, instead of hoping they age out (6309936)

## v1.20.65 — 2026-08-18

- Fixed: **seo:** stop invented city slugs from soft-404ing as a real place (94abfff)

## v1.20.64 — 2026-08-19

- Fixed: **seo:** global-not-found inherits no metadataBase, so it has to carry its own (2c45180)

## v1.20.63 — 2026-08-19

- Performance: **crawl:** emit \<html lang\> from the app so HTML can carry a validator again (731a812)

## v1.20.62 — 2026-08-19

- Fixed: **seo:** stop spending crawl budget on alternates that answer noindex (8601f31)

## 2026-08-19 (pre-versioning) — 2026-08-19

- Fixed: **version:** the merge bumped package.json but left APP\_VERSION behind (c25abe2)
- Changed: Merge remote-tracking branch 'origin/main' into claude/bergen-blurbs-analysis-972f43 (f5657c0)

## v1.20.54 — 2026-08-19

- Changed: **mountains:** anti-template pass — restructure 330 formulaic-opener blurbs (feature/location/history-first, verb-frequency controlled via global gate) + regenerate all 34 langs (3ef97b7)
- Fixed: **seo:** a backend blip must not 404 live city pages (b1b256d)

## v1.20.60 — 2026-08-19

- Fixed: **warmer,ops,nginx:** pace the warmer, unsuffocate the proxy, unblock Applebot (b25ea0c)

## v1.20.59 — 2026-08-19

- Fixed: **seo,warmer:** two defects the v1.20.58 deploy exposed (9474463)

## v1.20.58 — 2026-08-19

- Added: **warmer:** warm the localized entry points, not just the English ones (02f266b)

## v1.20.57 — 2026-08-19

- Fixed: **seo:** the countries that ARE a city 404'd in eleven verticals (89ca572)

## v1.20.56 — 2026-08-18

- Fixed: **nginx:** throttle UA-cloaked cloud crawler fleets (c5d0e48)

## v1.20.55 — 2026-08-18

- Fixed: **seo:** resolve the Intl country slug for the whole country, not its top 300 (fea263f)

## v1.20.53 — 2026-08-18

- Fixed: **cache,a11y:** size the sitemap zone to the real set + grow the explore rows (881610c)
- Changed: **mountains:** QA round 4 — full native translation review of Wave 1+2 (386 peaks), 194 fixes across all 32 langs (gender/case agreement, mistranslations e.g. summit-\>synod/Ghats-\>cats, script+punctuation contamination) (63cf30a)

## 2026-08-18 (pre-versioning) — 2026-08-18

- Tests: **deploy:** DOM-level post-deploy checks for the client-only components (3cc1625)

## v1.20.52 — 2026-08-18

- Fixed: **version:** the app was reporting 1.20.47 after four version bumps (f028096)
- Changed: **mountains:** QA round 3 — full native translation review of remaining 272 peaks, 127 fixes across all 32 langs (gender/case agreement, mistranslations, script contamination, missing diacritics) (079519d)

## v1.20.51 — 2026-08-18

- Fixed: **a11y,layout:** close the two remaining mobile/desktop gaps (e1ae0db)
- Changed: **mountains:** QA round 2 — de-template 6 Caucasus/Mérida near-dupes + 37 native-review fixes (grammar/script/species across 20 langs), fix Cyrillic-in-Arabic + Greek-in-Turkish contamination (cb02522)

## v1.20.50 — 2026-08-18

- Fixed: **desktop:** keep the AnimatedBars unit off phones only (9f2e5cc)
- Changed: **mountains:** QA fixes — dedupe tikhtengen vs ailama + correct 3 superlatives (mescit-dagi/matroosberg/shahshah), all 34 langs (be06a03)

## v1.20.49 — 2026-08-18

- Fixed: **lint,mobile:** purity/deps errors + audit false positive (bb906dc)
- Changed: **mountains:** unique blurbs for final 12 peaks (Rila/Chornohora/Troodos/PNG/etc), all 34 langs (f23c12a)

## v1.20.48 — 2026-08-18

- Fixed: **mobile:** repair three Android display defects (6a6adf2)
- Changed: **mountains:** unique blurbs for 20 peaks (Hoggar/Antarctica/Andorra/Lapland/etc), all 34 langs (f712de9)

## v1.20.47 — 2026-08-18

- Added: **seo:** localize the event-hub intro + FAQ into 33 languages (7750e43)
- Changed: **mountains:** unique blurbs for 20 long-tail peaks across 15 countries, all 34 langs (adf7e41)

## v1.20.46 — 2026-08-18

- Added: **seo:** give the event-weather hub a real intro + FAQ + FAQPage (7d82bc5)
- Changed: **mountains:** unique blurbs for 20 long-tail peaks across 16 countries, all 34 langs (481d30f)

## v1.20.45 — 2026-08-18

- Added: **warmer:** enable Googlebot-path warming in the compose loop (7a58d09)
- Changed: **mountains:** unique blurbs for NL/Tunisia/Caucasus/Central Asia/etc peaks (20), all 34 langs (e989e40)

## v1.20.44 — 2026-08-18

- Added: **warmer:** warm the paths that 5xx'd for Googlebot first (e391611)
- Changed: **mountains:** unique blurbs for E-Africa/Romania/Sweden/NL peaks (20), all 34 langs (90bb7a1)

## v1.20.43 — 2026-08-18

- Added: **warmer:** warm the paths Googlebot is actually crawling (52bc4e8)
- Changed: **mountains:** unique blurbs for Kyrgyz/Tajik/Pakistani/Afghan/Costa Rican peaks (20), all 34 langs (1e21525)

## v1.20.42 — 2026-08-18

- Fixed: **seo:** a city that IS its country broke every comparison it appeared in (97acfa4)
- Changed: **mountains:** unique blurbs for 1 Malaysian + 4 Thai + 4 Vietnamese + 11 Kyrgyz peaks, all 34 langs (2299cc4)

## v1.20.41 — 2026-08-17

- Added: **seo:** a same-name twin is a second town — give it back its index slot (6e7ef81)
- Changed: **mountains:** unique blurbs for 7 Colombian + 8 Venezuelan + 5 Taiwanese peaks, all 34 langs (ff4cd8b)

## v1.20.40 — 2026-08-17

- Fixed: **slugs:** collapse redirect chains before they reach the map (d18e099)
- Changed: **mountains:** unique blurbs for 4 Mexican + 7 Iranian + 9 South African peaks, all 34 langs (f3642f3)

## v1.20.39 — 2026-08-17

- Fixed: **seo:** 43% of the sitemap was noindex — the micro-niche floor kept the admin-seat exemption (3c67efa)
- Changed: **mountains:** unique blurbs for 10 Brazilian + 7 Indonesian + 3 Mexican peaks, all 34 langs (21048d7)

## v1.20.38 — 2026-08-17

- Fixed: **i18n:** the English compare pool shipped "cmp.title" as its own H1 (a3e1d09)
- Changed: **mountains:** unique blurbs for 7 Korean + 12 Turkish + 1 Brazilian peak, all 34 langs (ffce72c)

## v1.20.37 — 2026-08-17

- Fixed: **seo:** /faq/ and /outdoor-weather/ 404'd on the country slug their own canonical names (32e8283)
- Changed: **mountains:** unique blurbs for 13 Australian + 7 South Korean peaks, all 34 langs (b88e29b)

## v1.20.36 — 2026-08-17

- Added: **seo:** one town, one page — consolidate the OSM name-twins (e0cea3a)
- Changed: **mountains:** unique blurbs for 12 Russian + 8 Australian peaks, all 34 langs (5ab79b0)

## v1.20.35 — 2026-08-17

- Added: **seo:** the region label reaches every per-city page, not just the forecast (158d9e5)
- Changed: **mountains:** unique blurbs for 7 Chinese + 13 Russian peaks, all 34 langs (8506046)

## v1.20.34 — 2026-08-17

- Fixed: the app was still reporting 1.20.24 (1fb81b5)
- Changed: **mountains:** unique blurbs for 8 Indian + 12 Chinese peaks, all 34 langs (a579b57)

## v1.20.33 — 2026-08-17

- Changed: **seo:** a same-named twin is often a village, not a city (ae4828b)
- Changed: **mountains:** unique blurbs for 20 Indian peaks, all 34 langs (a5b25d0)

## v1.20.32 — 2026-08-17

- Fixed: **seo:** the way between the twins has to run both directions (cddc289)
- Changed: **mountains:** unique blurbs for 1 Slovenian + 9 Moroccan peaks, all 34 langs (193adf4)

## v1.20.31 — 2026-08-17

- Fixed: **slugs:** a numeric slug earns its redirect regardless of population (3a0201b)
- Changed: **mountains:** unique blurbs for 2 Ecuadorian + 15 Bolivian + 3 Slovenian peaks, all 34 langs (d8717fe)

## v1.20.30 — 2026-08-17

- Added: **seo:** let the visitor cross to the other Friedberg (053746d)
- Changed: **mountains:** unique blurbs for 8 Greek + 12 Ecuadorian peaks, all 34 langs (94dd2a4)

## v1.20.29 — 2026-08-17

- Added: **seo:** a bare ordinal is not a place name either (0800118)
- Changed: **mountains:** unique blurbs for 12 Chilean + 8 Greek peaks, all 34 langs (349a7bc)

## v1.20.28 — 2026-08-17

- Fixed: **seo:** regenerate the same-region set now that the regions exist (eb03c62)
- Changed: **mountains:** unique blurbs for 18 Argentine + 1 Peru + 1 Chile peak, all 34 langs (a0c8cb4)

## v1.20.27 — 2026-08-17

- Added: **places:** infer the missing region, but only when the neighbours agree (efea879)
- Changed: **mountains:** unique blurbs for 20 Peruvian Andes peaks, all 34 langs (31815fb)

## v1.20.26 — 2026-08-17

- Fixed: **seo:** the region belongs in every title, not just the English one (4500fdf)
- Changed: **mountains:** unique blurbs for 12 Japanese + 8 Peruvian peaks, all 34 langs (5fc0004)

## v1.20.25 — 2026-08-17

- Fixed: **slugs:** the region label reached only the h1 nobody sees (77a22bb)
- Changed: **mountains:** unique blurbs for 5 Norwegian + 13 Canadian + 2 Japanese peaks, all 34 langs (953c431)

## v1.20.24 — 2026-08-17

- Added: **seo:** keep positional district labels out of the index (4e5bf9f)
- Changed: **mountains:** unique blurbs for 4 NZ + 16 Norwegian peaks, all 34 langs (acad944)

## v1.20.23 — 2026-08-17

- Fixed: **seo:** stay silent where the region label would repeat instead of distinguish (7297a53)
- Changed: **mountains:** unique blurbs for 8 Nepali + 12 NZ peaks, all 34 langs (1515877)

## v1.20.22 — 2026-08-17

- Fixed: **slugs:** keep region redirects out of the population filter (b01651b)
- Changed: **mountains:** unique blurbs for 12 Austrian + 8 Nepali Himalaya peaks, all 34 langs (14ecbb6)
- Fixed: **seo:** localize hub place names on the server, canonicalise country slugs (876d0ae)

## v1.20.21 — 2026-08-17

- Added: **slugs:** re-slug the regions too — the middle URL segment had the same bug (c8e15a0)
- Changed: **mountains:** unique blurbs for 20 Austrian peaks, all 34 langs (ff19229)
- Fixed: **revgeo:** resolve the SSR reverse-geocode locally, not via the banned endpoint (2be4db3)

## v1.20.20 — 2026-08-17

- Added: **places:** shadow the leftover duplicate twins instead of deleting 623k rows (4664fb8)
- Changed: **mountains:** unique blurbs for final 16 DE/FR/CH/US/ES/IT peaks, all 34 langs (b269b77)
- Docs: **countries:** correct the rationale for server-side country localization (1b9384a)

## v1.20.19 — 2026-08-17

- Added: **seo:** name the region where two towns share a name (ba1ba6f)
- Changed: **mountains:** unique blurbs for 20 more DE/FR/CH/US/ES/IT peaks, all 34 langs (8ffb07c)
- Performance: **mobile:** make the localized tree cacheable again, virtualize the big hubs (bf6ef89)

## v1.20.18 — 2026-08-17

- Added: **seo:** Karten-Design in sieben Iterationen modernisiert — Motive, Scrims, Glas-Emblem (f80ce12)
- Changed: **mountains:** unique blurbs for 20 more DE/FR/CH/US/ES/IT peaks, all 34 langs (520980d)
- Fixed: **seo/ux:** over-long titles, non-canonical footer links, dead-end empty state (1c6bbba)

## v1.20.17 — 2026-08-17

- Fixed: **seo:** jede Ansicht bekommt ihre eigene Karte — App-Views typisiert, Region-Hubs hatten gar keine (f464ee5)
- Changed: **mountains:** unique blurbs for 20 more DE/FR/CH/US/ES/IT peaks, all 34 langs (6d7a7bf)
- Fixed: **ux:** duplicate heading, 180px mobile header, clipped airport values (5bda95b)

## v1.20.16 — 2026-08-17

- Added: **seo:** social cards per page type — Kind-Registry, Piktogramme, Länderflagge (69335e6)
- Changed: **mountains:** unique blurbs for 20 more DE/FR/CH/US/ES/IT peaks, all 34 langs (30ef2c3)
- Fixed: **i18n:** localize the region rung, the city tiles and the nearby links (d41c880)

## 2026-08-17 (pre-versioning) — 2026-08-17

- Changed: Merge remote-tracking branch 'origin/main' into claude/bergen-blurbs-analysis-972f43 (408c1e0)
- Changed: **crawler:** disallow Applebot outright, replacing its rate cap (148215e)

## v1.20.15 — 2026-08-17

- Fixed: **slugs:** chunk the collision lookup — E2BIG at full scale (493b389)
- Changed: **mountains:** unique blurbs for 20 more DE/FR/CH/US/ES/IT peaks, all 34 langs (cfc0b1b)
- Fixed: **i18n:** stop shipping raw keys as visible text on /search, 404s and hub links (6b8104f)

## v1.20.14 — 2026-08-17

- Docs: **slugs:** actually add the canonical-lag section (d849d99)
- Changed: **mountains:** unique blurbs for 20 more DE/FR/CH/US/ES/IT peaks, all 34 langs (944fc34)
- Fixed: **mobile:** unreachable more-sheet, 22px country names, 33px condition column (924a2e1)

## v1.20.13 — 2026-08-17

- Docs: **slugs:** the canonical lags an hour behind the migration (c869658)
- Changed: **mountains:** unique blurbs for 20 DE/FR/CH/US/ES/IT peaks, all 34 langs (70e570d)
- Added: **compare:** Phase 3 — localize "When to go?" month block to all 34 languages (7caef02)

## v1.20.12 — 2026-08-17

- Changed: **slugs:** one mechanism for renamed slugs — drop the next.config TN map (9f69499)
- Added: **compare:** Phase 3 — "When to go?" month-by-month climate compare (22d8676)

## v1.20.11 — 2026-08-17

- Docs: **slugs:** runbook + guards against chained and malformed redirects (cbd9a95)
- Added: **compare:** Phase 2B — localized destination labels across 34 languages (9ffa60f)

## v1.20.10 — 2026-08-17

- Added: **slugs:** make the migration reversible and prove it afterwards (11ad377)
- Added: **compare:** Phase 2A — localize "key questions" block to all 34 languages (9c3a383)

## v1.20.9 — 2026-08-17

- Added: **slugs:** 301 renamed place slugs from the proxy, one rule for every route (cd87615)
- Added: **compare:** Phase 2A — "key questions" enrichment block (be69be2)

## v1.20.8 — 2026-08-17

- Added: **slugs:** stage the atomic-letter re-slug by population, guard collisions (89c491a)
- Added: **compare:** destination-entity holiday pool — natural names, intent pairs, indexable (575533c)

## v1.20.7 — 2026-08-16

- Tests: clear the last 15 failures outside lib/seo — suite is fully green (d725eeb)

## v1.20.6 — 2026-08-16

- Tests: **seo:** clear the 42 standing failures in lib/seo + components/seo (a685319)

## 2026-08-16 (pre-versioning) — 2026-08-16

- Changed: Merge remote-tracking branch 'origin/main' into claude/strande-blurbs-analyse-a3cc6d (13f2c8e)

## v1.20.5 — 2026-08-16

- Added: **seo:** 541 unique native beach blurbs (34 langs) + place-as-subject quality pass (c464fcb)

## v1.19.70 — 2026-08-16

- Tests: **seo:** guard that every per-entity route is reachable from outside itself (d47b330)

## v1.19.69 — 2026-08-16

- Fixed: **seo:** open the air-quality-history orphan cluster + stop the city-directory language leak (a8b88e0)

## v1.19.68 — 2026-08-16

- Added: **views:** extend the own-city entry point to climate-risk + best-time-to-visit (6bf6158)

## v1.19.67 — 2026-08-16

- Fixed: **seo:** keep ViewExplore's countryCode field name (3aa1349)

## v1.19.66 — 2026-08-16

- Fixed: **places:** stop a lone country slug resolving to a same-named hamlet abroad (4c276d8)

## v1.19.65 — 2026-08-16

- Added: **seo:** give the hub city grids a geographic floor, not just a population ranking (2b9c0f2)

## v1.19.64 — 2026-08-16

- Added: **views:** give the 11 specialist hubs an entry point for the visitor's own city (3794a98)

## v1.19.63 — 2026-08-16

- Added: **seo:** link the 10 orphaned specialist verticals from the city page (d8f6070)

## v1.19.62 — 2026-08-16

- Fixed: **seo:** drop never-filled {country} placeholder from soaring city titles (f52893d)

## v1.19.60 — 2026-08-16

- Added: **seo:** rotating flagged "Urlaubsvergleiche" strip before the FAQ (90387b2)
- Added: **mountains:** native range localization + varied auto-lead architecture (9964f8b)

## 2026-08-15 (pre-versioning) — 2026-08-15

- Fixed: **i18n:** cover the English tree's page copy in the server render too (933430b)
- Fixed: **i18n:** actually stop the server rendering raw keys (6da9d01)
- Fixed: **geo:** stop persisting the San-Francisco placeholder as a chosen place (50b97fe)
- Fixed: **i18n:** stop shipping raw i18n keys in the server-rendered HTML (bfcd75a)
- Performance: **api:** coalesce duplicate client requests to the rate-limited upstreams (4fe7a26)
- Fixed: **geo:** never present the SERVER's own location as the visitor's (c188eac)
- Changed: Merge remote-tracking branch 'origin/main' into claude/bergen-blurbs-analysis-972f43 (efe2dde)
- Changed: Merge remote-tracking branch 'origin/main' into claude/bergen-blurbs-analysis-972f43 (909d64b)
- Added: **ads:** lang-aware view index signal — ad/link gate matches localized noindex (c21b450)
- Added: **seo:** roll out localized-thin noindex to the remaining verticals (529da24)
- Added: **seo:** noindex the localized thin long-tail — climate-change subpages (7660789)
- Added: **ads:** gate ads off non-indexable compare pairs (4b8fd92)

## v1.19.61 — 2026-08-15

- Added: **weather-map:** fix reveal-on-scroll + modern, localized, unit-aware cities table (860363c)

## v1.19.59 — 2026-08-15

- Added: **seo:** "Urlaubsvergleiche" on beach + best-time destination pages (0220c00)

## v1.19.58 — 2026-08-15

- Added: **seo:** retire WM-2026 strip, add rotating "Urlaubsvergleiche" on compare pages (15c0e55)

## v1.19.57 — 2026-08-15

- Added: **seo:** compare-suggestion links on city weather pages (7dda4f0)

## 2026-08-14 (pre-versioning) — 2026-08-14

- Added: **ads:** gate ads off the thin per-city long-tail (22 verticals + climate subpages) (95264e6)
- Added: **ads:** thin-long-tail ad gate (foundation + RainNowcast) (f1152df)
- Changed: Merge remote-tracking branch 'origin/main' into claude/bergen-blurbs-analysis-972f43 (37fd3c2)
- Changed: Merge remote-tracking branch 'origin/main' into claude/strande-blurbs-analyse-a3cc6d (b018b4c)
- Changed: Merge remote-tracking branch 'origin/main' into claude/strande-blurbs-analyse-a3cc6d (8a7edd2)
- Maintenance: **version:** set merged version to 1.19.48 after integrating origin/main (0ea6e60)
- Changed: Merge remote-tracking branch 'origin/main' into claude/strande-blurbs-analyse-a3cc6d (521f35a)
- Fixed: **crawler:** also block Claude-SearchBot by UA (not just IP range) (4a9c269)
- Fixed: **crawler:** block new Meta/Amazon crawler UAs (meta-webindexer, Amzn-SearchBot) (2d9ffb6)

## v1.19.56 — 2026-08-14

- Added: **seo:** raise compare index budget 20k→30k so intent pools fit (aa4e619)

## v1.19.22 — 2026-08-14

- Added: **seo:** sensible cross-pool — nomad hubs × European city-break rivals (579c8e1)
- Changed: **mountains:** unique blurbs for 20 more peaks, all 34 langs (573fc82)

## v1.19.21 — 2026-08-14

- Added: **seo:** intent-driven compare pools — nomad/sun-belt/honeymoon/city-break (83f854b)
- Changed: **mountains:** unique blurbs for 20 more peaks, all 34 langs (6397b20)

## v1.19.20 — 2026-08-14

- Added: **seo:** 11 more country × island/Med compare crosses (8a96639)
- Changed: **mountains:** unique blurbs for 20 more peaks, all 34 langs (5e7a7d1)

## v1.19.19 — 2026-08-14

- Added: **seo:** Portuguese cities × island/Med destinations compare cross (cb836d5)
- Changed: **mountains:** unique blurbs for 20 more peaks, all 34 langs (db1f799)

## v1.19.18 — 2026-08-14

- Added: **seo:** Danish cities × island/Med destinations compare cross (0bb13a2)
- Changed: **mountains:** unique blurbs for 20 more peaks, all 34 langs (4f76196)

## v1.19.50 — 2026-08-14

- Changed: **seo:** German editorial pass on 672 beach blurbs (ec73a67)

## v1.19.17 — 2026-08-14

- Fixed: **seo:** index marquee island/resort compare pairs dropped by pop-scan (8143537)
- Changed: **mountains:** unique blurbs for 20 more peaks, all 34 langs (1b11033)

## v1.19.32 — 2026-08-14

- Added: **seo:** native 34-language beach blurbs + case-safe generic template (cc6bd61)

## v1.19.16 — 2026-08-14

- Added: **seo:** UK cities × island/Med destinations compare cross (e2753d4)
- Changed: **mountains:** unique blurbs for 20 more peaks, all 34 langs (7b15f25)

## v1.19.15 — 2026-08-14

- Added: **seo:** Spanish cities × island/destination compares (ed6fdca)
- Changed: **mountains:** unique blurbs for 20 more peaks, all 34 langs (4318007)

## v1.19.14 — 2026-08-14

- Added: **seo:** Italian cities × island/destination compares (d90c8e9)
- Changed: **mountains:** unique blurbs for 20 more peaks, all 34 langs (27ab447)

## v1.19.13 — 2026-08-14

- Added: **seo:** French cities × island/destination compares (c29c884)
- Changed: **mountains:** unique blurbs for 20 more peaks, all 34 langs (2110c57)

## v1.19.12 — 2026-08-14

- Added: **seo:** Dutch cities × island/destination compares (49e693a)
- Changed: **mountains:** unique blurbs for 20 volcanoes/peaks, all 34 langs (a99e363)

## v1.19.11 — 2026-08-14

- Added: **seo:** US cities × Mediterranean/island destinations compares (006e12f)
- Changed: **mountains:** unique blurbs for 20 national high points, all 34 langs (8972db2)

## v1.19.23 — 2026-08-14

- Added: **mountains:** deep data-driven auto-lead for template-only summits, all 34 langs (f67ceb1)

## v1.19.10 — 2026-08-14

- Added: **seo:** Swiss cities × island/destination compares (345984a)
- Changed: **mountains:** unique blurbs for 20 more priority peaks, all 34 langs (6ce9b6e)

## v1.19.9 — 2026-08-14

- Added: **seo:** German cities × island/destination compares — extend DE pools (3109519)
- Changed: **mountains:** unique blurbs for 20 more priority peaks, all 34 langs (acd8926)

## v1.19.8 — 2026-08-14

- Added: **seo:** add 6 SE/E-Asia beach cities to the compare holiday pool (d43a564)
- Changed: **mountains:** unique blurbs for 20 more priority peaks, all 34 langs (c85c2a0)

## v1.19.7 — 2026-08-14

- Fixed: **seo:** editorial verticals use the canonical city slug, not slugify(name) (11a4174)
- Changed: **mountains:** unique blurbs for 20 more priority peaks, all 34 langs (f3dd133)

## v1.19.6 — 2026-08-14

- Added: **seo:** add 5 major European cities missing from the best-time set (3ea4e72)
- Changed: **mountains:** unique blurbs for 20 more priority peaks, all 34 langs (605c62e)

## v1.19.5 — 2026-08-14

- Added: **seo:** curate 39 North Africa & Middle East holiday destinations (a4904db)
- Changed: **mountains:** unique blurbs for 20 more priority peaks, all 34 langs (16c517c)

## v1.19.4 — 2026-08-14

- Added: **seo:** curate 68 more best-time destinations — parks, safaris, alpine, islands (089939d)
- Changed: **mountains:** unique blurbs for 20 more priority peaks, all 34 langs (4416f35)

## v1.19.3 — 2026-08-14

- Added: **seo:** curate 69 famous holiday destinations for best-time-to-visit (9a7f5e0)
- Changed: **mountains:** unique blurbs for 20 more priority peaks, all 34 langs (5344840)

## v1.19.2 — 2026-08-14

- Added: **seo:** city→region breadcrumb via backend payload to un-orphan the 2042 region hubs (b4bc94b)
- Changed: **mountains:** unique blurbs for 20 more priority peaks, all 34 langs (c716b17)

## v1.19.1 — 2026-08-14

- Changed: **region-hubs:** lift sitemap priority 0.7→0.9 + link all admin1 regions from country hubs (75859e5)
- Changed: **mountains:** unique blurbs for 12 top template-only peaks, all 34 langs (2ead0ae)

## v1.19.0 — 2026-08-14

- Tests: **i18n:** stub useLocation in PageHeading.test so it renders in isolation (56d0b1c)

## v1.18.99 — 2026-08-14

- Performance: **i18n:** route-language SSR for the travel tab/filter labels via RouteDict (93a1bf4)

## v1.18.98 — 2026-08-14

- Performance: **i18n:** ship only the active locale to the client, not all 34 (39be103)

## v1.18.92 — 2026-08-13

- Changed: **views:** widen AQI/river gauge summary lines too (b350c2e)

## v1.18.91 — 2026-08-13

- Changed: **views:** let intro/FAQ/description prose span the content column (2e165a2)

## 2026-08-13 (pre-versioning) — 2026-08-13

- Maintenance: bump version to 1.18.90 (sitemap-chunk warming) (3c329b4)
- Changed: **sitemap:** warm sitemap chunks so cold render never times out Google (1bca60d)
- Changed: Merge remote-tracking branch 'origin/main' into claude/tunisia-locations-extract-fe50eb (0223b79)
- Performance: **nginx:** hard-block (403) AI-scraper crawlers by UA + dedicated IP range (69a10d2)
- Changed: **robots:** block AI-training crawlers + drop non-standard Host directive (902e4d1)

## v1.18.89 — 2026-08-13

- Fixed: **seo:** scope secondaryIndexable to BestTimeBody (build fix, v1.18.89) (f95b4b7)

## v1.18.88 — 2026-08-13

- Changed: **crawl-budget:** gate climate sub-page cluster, suggestions & risk profile (d7f01de)

## v1.18.87 — 2026-08-13

- Changed: **crawl-budget:** gate sibling meshes + cross-vertical chips on pro-vertical pages (b689c97)

## v1.18.86 — 2026-08-13

- Changed: **crawl-budget:** gate secondary-vertical links on city-info pages (a993ec6)

## v1.18.85 — 2026-08-13

- Changed: **crawl-budget:** central citySecondaryIndexable gate + apply to CityWeather (fa394bb)

## v1.18.84 — 2026-08-13

- Fixed: **tn-places:** Latin-slug 301s + post-rename exonym aliases (8de2a22)
- Performance: **cls:** reserve ExploreSection grid height on /travel-weather (105cf87)

## v1.18.82 — 2026-08-13

- Performance: **hydration:** defer the deepest below-fold cards out of the initial hydration (#6.3, v1.18.82) (e87670b)

## v1.18.81 — 2026-08-12

- Fixed: **weather-news:** widen BundeslandLang to all content locales (115d2ca)

## v1.18.80 — 2026-08-12

- Fixed: **weather-news:** complete NewsRanking wiring for the 7 new metrics (0526963)

## v1.18.74 — 2026-08-12

- Performance: **motion:** drop the WindCompass ambient infinite animations (ca3d55f)
- Fixed: **seo:** localize the city name in per-city meta titles/descriptions (091cbe0)

## v1.18.73 — 2026-08-12

- Performance: **motion:** make the 3 hero/metric position bars static, not animated layout props (2f3c66f)
- Fixed: **seo:** emit breadcrumb \`item\` on the non-last Home crumb (c24fe15)

## 2026-08-12 (pre-versioning) — 2026-08-12

- Maintenance: bump version 1.18.76 → 1.18.77 (whole-country /weather-news 34-language l10n) (bc59067)
- Added: **weather-news:** l10n rollout to new whole-country topics — ja/zh/ko/vi (batch 7, final) (cf82d5e)
- Added: **weather-news:** l10n rollout to new whole-country topics — hu/da/sl/lt/fa (batch 6) (f15f4ac)
- Added: **weather-news:** l10n rollout to new whole-country topics — et/ca/is/tr/cs (batch 5) (3aba339)
- Added: **weather-news:** l10n rollout to new whole-country topics — fi/nb/bg/hr/lv (batch 4) (e639dcd)
- Added: **weather-news:** l10n rollout to new whole-country topics — uk/ro/el/sk/sv (batch 3) (a136eba)
- Added: **weather-news:** l10n rollout to new whole-country topics — fr/nl/pl/ru/ar (batch 2) (98630fb)
- Added: **weather-news:** l10n rollout to new whole-country topics — es/it/pt/de (batch 1) (a5e1c45)
- Added: **weather-news:** sub-national heat rankings for Japanese prefectures (iter 21) (491df4b)
- Added: **weather-news:** sub-national heat rankings for Italian regions (iter 20) (5ad9dc7)
- Added: **weather-news:** sub-national heat rankings for Spanish communities (iter 19) (719f7ca)
- Added: **weather-news:** sub-national heat rankings for Australian states (iter 18) (d1a44c9)
- Added: **weather-news:** sub-national heat rankings for Brazilian states (iter 17) (c69a4db)
- Added: **weather-news:** sub-national heat rankings for Indian states (iter 16) (f6cee07)
- Added: **weather-news:** aqi (EG/TR/MX) + snow (US/RU) gap-fill (iter 15) (44ecb47)
- Added: **weather-news:** storm rankings for the missing coastal countries (iter 14) (196194c)
- Added: **weather-news:** heat rankings for Pakistan, Thailand, Indonesia, Iran, Philippines (iter 13) (88999d2)
- Added: **weather-news:** champion countries for the thin new metrics (iter 12) (fa18d59)
- Added: **weather-news:** feels-like (apparent heat) rankings per country (iter 11) (310f5f2)
- Added: **weather-news:** fog / visibility metric + per-country fog rankings (iter 10) (0e2d118)
- Added: **weather-news:** wind-chill & frost rankings per country (iter 9) (f68427e)
- Added: **weather-news:** fire-weather & dry-spell rankings per country (iter 8) (03a7bcb)
- Added: **weather-news:** new metric engine (sea/sun/fire/drought/wind-chill/frost) + sea & sunshine topics (iter 7) (a417784)
- Added: **weather-news:** UV, pollen, mugginess & tropical-nights per country (iter 6) (73ae8be)
- Added: **weather-news:** air-quality rankings for Pakistan, Thailand, Iran, Indonesia (iter 5) (7df98c1)
- Added: **weather-news:** fresh-snow rankings per snowy country (iter 4) (63120bd)
- Added: **weather-news:** heavy-rain (wettest cities) rankings per country (iter 3) (4553eb2)
- Added: **weather-news:** storm/wind rankings per country (iter 2) (004b848)
- Added: **weather-news:** metric engine for all 11 metrics + cold-snap per country (iter 1) (87b16e3)
- Added: **weather-news:** whole-country heat + AQI rankings for India, China, USA (9c1df99)
- Added: **weather-news:** 18 more heat rankings — Americas, Oceania, southern Africa, JP/RU/TR/GB/IE/DK/MT (d8086b8)
- Added: **weather-news:** complete 34-language coverage for whole-country heat topics (iter 3b) (967a256)
- Added: **weather-news:** whole-country heat topics — de/fr/ar/uk/ro/cs/hu/el locales (iter 3a) (dff1ae1)
- Added: **weather-news:** whole-country heat topics — ja/zh/ko/vi locales (iter 2) (d33dddf)
- Added: **weather-news:** full-locale pipeline for whole-country topics + 7 languages (iter 1) (0525ebb)
- Performance: **lcp:** clamp the alert-area detail so a late warning can't become the desktop LCP (88722b6)
- Added: **weather-news:** 9 more whole-country heatwave rankings (2032e59)
- Performance: **geo:** warm the forecast before revealing the resolved place (atomic geo swap #2b) (a7039fe)
- Performance: **geo:** resolve the visitor's place off-screen, commit once (atomic geo swap #2a) (ea5c678)
- Added: **weather-news:** whole-country heatwave rankings for 10 hot countries (38c49c3)
- Performance: **bundle:** stop prefetching heavy vertical routes from the homepage nav/links (8589e81)
- Performance: **bundle:** build TravelCard's Worldwide/Europe pools server-side (drop travel-data from client) (01f61e1)
- Performance: **cls:** reserve the mount-gated sun-countdown line in the LCP hero (3aea808)
- Performance: **cls:** keep current forecast on screen during a location swap (single clean swap) (1bb82cf)

## v1.18.71 — 2026-08-12

- Changed: Merge origin/main (v1.18.71–76 parallel SEO/perf work) into heatwave-countries-expansion (142efc9)
- Performance: **geo:** adopt the reverse-geocoded city for coarse country/region-only IP fixes (af28004)

## v1.18.76 — 2026-08-12

- Added: **seo:** emit a truthful organizer for 36 curated events (878bb6e)

## v1.18.75 — 2026-08-12

- Added: **seo:** emit a truthful price:0 Offer for curated free events (4bbef64)

## v1.18.72 — 2026-08-12

- Performance: **lcp:** snap the hero temperature instead of counting up on the geo swap (8fe663b)

## 2026-08-11 (pre-versioning) — 2026-08-11

- Maintenance: bump version 1.18.69 → 1.18.70 (JS-splitting + animations perf round) (4cb58a5)
- Performance: **home:** defer the travel-data arrays out of the initial bundle (§4.2) (9f21a81)
- Performance: **anim:** drop transition-all so no animation targets layout properties (§8) (1fb7f78)
- Performance: **home:** lazy-load StatsChart + Copilot advice (§4 JS reduction, step 1) (7498642)
- Maintenance: bump version 1.18.68 → 1.18.69 (geolocation opt-in + llms.txt policies) (2f48b30)
- Docs: **llms.txt:** add Policies section (privacy/imprint/contact) per fixplan §14 (9f04cb4)
- Changed: perf/bp(location): stop requesting precise geolocation on page load (§11) (5d3013e)
- Maintenance: bump version 1.18.67 → 1.18.68 (llms.txt links) (e304cef)
- Fixed: **llms.txt:** add real Markdown links so the Lighthouse llms.txt audit passes (e758941)

## 2026-08-10 (pre-versioning) — 2026-08-10

- Maintenance: bump version 1.18.66 → 1.18.67 (homepage perf/a11y round) (3f19c44)
- Performance: **home:** SSR the hero/board from a server-fetched anchor seed (mobile LCP) (cea5f97)
- Changed: perf/a11y(home): fix the 15-day-forecast CLS + heading + accent-button contrast (b0d1017)
- Tests: **proxy:** faq/\<city\> is sub-page-native now (align stale expectation with prod) (1cac8a2)
- Changed: Merge origin/main into feature/weather-news-live-topics (b3902fc)
- Added: **news:** whole-country live heat ranking for Tunisia (en/ar/fr/de) (6583e8b)
- Added: **news:** heat sub-topics (tropical nights / feels-like / mugginess) + animated diagrams (50c819c)
- Added: **news:** live storm & heat rankings for the largest US states & Canadian provinces (defbe50)
- Added: **news:** live storm & heat rankings for the major Dutch provinces (dafe7bf)
- Added: **news:** snow-alps + uv-index-europe live topics, all 34 languages (7f1ef06)
- Added: **news:** heavy-rain-europe live topic, all 34 languages (08a67ba)
- Added: **news:** pollen-germany live topic, all 34 languages (a0d692f)
- Added: **news:** air-quality-europe + sahara-dust-europe, all 34 languages (9e977e2)
- Added: **news:** per-Bundesland storm & heat live rankings for all 16 states (df5ae3e)
- Added: **news:** localize cold-snap-europe natively in all 34 languages (6b7717d)
- Added: **news:** descriptor-driven weather-news engine + cold-snap-europe (WIP i18n) (e5d8778)
- Fixed: **cache:** preserve Map/Set through the Redis ISR cacheHandler round-trip (eb4812d)
- Added: **sitemap:** cache /sitemap\*, halve heavy chunks, add missing hub + region-hub URLs (50af293)

## 2026-08-09 (pre-versioning) — 2026-08-09

- Fixed: **og:** apply the Arabic/Hebrew guard to event cards too (3902dae)
- Fixed: **mountains:** unwrap 120 malformed override entries (build-blocker) (109eb39)
- Added: **mountains:** native lead sentences for 24 more peaks (m5, 34 langs) (c29fd12)
- Added: **events:** extend connected @graph to the Oktoberfest page (5da353b)
- Added: **events:** connected JSON-LD @graph for /event-weather/\* (34 langs) (f95e19d)
- Added: **mountains:** native lead sentences for 24 more peaks (m4, 34 langs) (a1e7e3f)
- Added: **mountains:** native lead sentences for 24 more peaks (m3, 34 langs) (e2ccce4)
- Added: **mountains:** native lead sentences for 24 more peaks (m2, 34 langs) (c237789)
- Added: **events:** reference the event OG card as Event JSON-LD image (34 langs) (517be61)
- Maintenance: bump version (mountains m1) (81dcf94)
- Added: **mountains:** native fact-based lead sentences for 24 top summits (m1, 34 langs) (8731730)
- Maintenance: bump version (beach rev4) (e958036)
- Fixed: **beach:** native-review revisions to 7 beach lead sentences (34 langs) (d205f15)
- Maintenance: bump version (beach b229) (dbc899e)
- Added: **beach:** native lead sentences for 24 more beaches (b229, 34 langs) (0934b42)
- Maintenance: bump version (beach rev3) (6c8e7f0)
- Fixed: **beach:** native-review revisions to 6 beach lead sentences (34 langs) (0d6e96e)
- Maintenance: bump version (beach b205) (7191ae9)
- Added: **beach:** native lead sentences for 24 more beaches (b205, 34 langs) (585a527)
- Maintenance: bump version to 1.18.51 (uk i18n review) (df10c79)
- Fixed: **i18n-uk:** native review of Ukrainian — full surface (116 fixes) (b72e271)
- Maintenance: bump version (beach rev2) (858c2a6)
- Fixed: **beach:** native-review revisions to 20 beach lead sentences (34 langs) (e0f6826)
- Maintenance: bump version (beach b181) (0a88dbc)
- Added: **beach:** native lead sentences for 24 more beaches (b181, 34 langs) (0caab17)
- Maintenance: bump version to 1.18.48 (tr i18n review) (a546ad2)
- Fixed: **i18n-tr:** native review of Turkish — full surface (106 fixes) (8d0b634)
- Maintenance: bump version (beach b157) (ad60deb)
- Added: **beach:** native lead sentences for 24 more beaches (b157, 34 langs) (9b12d97)
- Maintenance: bump version to 1.18.46 (sv i18n review) (08e1cbf)
- Fixed: **i18n-sv:** native review of Swedish — full surface (145 fixes) (0cab9dd)
- Maintenance: bump version (beach b133) (79abf3f)
- Added: **beach:** native lead sentences for 24 Mediterranean beaches (b133, 34 langs) (54e8ad9)
- Maintenance: bump version to 1.18.44 (sl i18n review) (de4eb87)
- Fixed: **i18n-sl:** native review of Slovenian — full surface (105 fixes) (3bf79d3)
- Maintenance: bump version to 1.18.43 (sk i18n review) (df22240)
- Fixed: **i18n-sk:** native review of Slovak — full surface (110 fixes) (54e2203)
- Maintenance: bump version to 1.18.42 (ru i18n review) (c22d7bf)
- Fixed: **i18n-ru:** native review of Russian — full surface (122 fixes) (7aebf56)
- Maintenance: bump version to 1.18.41 (ro i18n review) (c0ce3f6)
- Fixed: **i18n-ro:** native review of Romanian — full surface (128 fixes) (a2aad3c)
- Maintenance: bump version (dest exonyms) (852a51e)
- Added: **i18n:** localize island/destination display names (Crete-\>Kreta etc., 34 langs) (e327dc0)
- Maintenance: bump version to 1.18.39 (pt i18n review) (b216340)
- Fixed: **i18n-pt:** native review of Portuguese — full surface (207 fixes) (a22ece8)
- Maintenance: bump version (beach rev) (a273b94)
- Fixed: **beach:** native-review revisions to 33 beach lead sentences (34 langs) (ab9bcb7)
- Maintenance: bump version to 1.18.37 (pl i18n review) (af7d4cb)
- Fixed: **i18n-pl:** native review of Polish — full surface (121 fixes) (3abf43c)
- Maintenance: bump version to 1.18.36 (nl i18n review) (b047bb3)
- Fixed: **i18n-nl:** native review of Dutch — full surface (94 fixes) (545047f)
- Maintenance: bump version to 1.18.35 (nb i18n review) (9fcfcda)
- Fixed: **i18n-nb:** native review of Norwegian Bokmål (batch 2, packets 31-45) — full surface (61 fixes) (f455d0d)
- Maintenance: bump version (b109) (0414977)
- Added: **beach:** native lead sentences (b109, 34 langs) (f8a88c9)
- Maintenance: bump version to 1.18.33 (nb i18n review batch 1) (7bcc4b2)
- Fixed: **i18n-nb:** native review of Norwegian Bokmål — batch 1 (packets 0-30) (67f2460)
- Maintenance: bump version to 1.18.32 (lv i18n review) (4a83674)
- Fixed: **i18n-lv:** native review of Latvian — full surface (139 fixes) (e85745f)
- Maintenance: bump version to 1.18.31 (lt i18n review) (578180a)
- Fixed: **i18n-lt:** native review of Lithuanian — full surface (133 fixes) (15b33fb)
- Maintenance: bump version to 1.18.30 (it i18n review) (8ec0ff5)
- Fixed: **i18n-it:** native review of Italian — full surface (55 fixes) (b0b80c1)
- Maintenance: bump version to 1.18.29 (is i18n review) (c211159)
- Fixed: **i18n-is:** native review of Icelandic — full surface (121 fixes) (bd3ab25)
- Maintenance: bump version to 1.18.28 (hu i18n review) (1f1de4e)
- Fixed: **i18n-hu:** native review of Hungarian — full surface (166 fixes) (74caaa8)
- Maintenance: bump version to 1.18.27 (hr i18n review) (0a08c71)
- Fixed: **i18n-hr:** native review of Croatian — full surface (122 fixes) (8665253)
- Maintenance: bump version to 1.18.26 (fr i18n review) (d7d0e48)
- Fixed: **i18n-fr:** native review of French — full surface (107 fixes) (000f342)
- Maintenance: bump version to 1.18.25 (fi i18n review) (562608a)
- Fixed: **i18n-fi:** native review of Finnish — full surface (147 fixes) (7d64441)
- Maintenance: bump version to 1.18.24 (et i18n review) (a0d8a6a)
- Fixed: **i18n-et:** native review of Estonian — full surface (172 fixes) (bd331af)
- Maintenance: bump version to 1.18.23 (es i18n review) (aa9e8d5)
- Fixed: **i18n-es:** native review of Spanish — full surface ( fixes) (63d212d)
- Maintenance: bump version to 1.18.22 (beach b85) (2617554)
- Added: **beach:** native lead sentences (b85, 34 langs) (0dc72f5)
- Maintenance: bump version to 1.18.21 (el i18n review) (1eed743)
- Fixed: **i18n-el:** native review of Greek — full surface (99 fixes) (a2bf4ec)
- Maintenance: bump version to 1.18.20 (beach b61) (47b2058)
- Added: **beach:** native lead sentences (b61, 34 langs) (0d72bfe)
- Maintenance: bump version to 1.18.19 (de i18n review) (c1d07e1)
- Fixed: **i18n-de:** native review of German — full surface (85 fixes) (8452ec5)
- Maintenance: bump version to 1.18.18 (beach batch 1) (90d938c)
- Added: **beach:** native lead sentences for 24 more beaches (batch 1, 34 langs) (1d42000)
- Maintenance: bump version to 1.18.17 (da i18n review) (6ab3499)
- Fixed: **i18n-da:** native review of Danish — full surface (373 fixes) (4060875)
- Maintenance: bump version to 1.18.16 (beach lead-sentence refinements) (e6ac349)
- Fixed: **beach:** refine 5 lead sentences per native review (34 langs) (edee1c1)
- Maintenance: bump version to 1.18.15 (16 more beach lead sentences) (8bd757b)
- Added: **beach:** native lead sentences for 16 more beaches (34 langs) (56ecf2c)
- Fixed: **i18n-cs:** native review of Czech — full surface (102 fixes) (41d8636)
- Maintenance: bump version to 1.18.14 (beach lead-sentence revisions) (8387966)
- Maintenance: bump version to 1.18.13 (ca i18n review) (ec3ecd2)
- Fixed: **i18n-ca:** native review of Catalan — full surface (126 fixes) (0ab4eaf)
- Fixed: **beach:** sharper, fact-checked lead sentences for 8 beaches (34 langs) (0f666c3)
- Fixed: **i18n-bg:** native review of Bulgarian — batch 2 (packets 7-50, complete) (0a1703b)
- Fixed: **beach:** natural lead sentences for 20 flagship beaches (34 langs) (8bc99cf)
- Fixed: **beach:** natural per-beach lead sentence for Malcolm's Road Beach (34 langs) (79fad8c)
- Maintenance: bump version to 1.18.12 (bg i18n review batch 1) (ed58c43)
- Fixed: **i18n-bg:** native review of Bulgarian — batch 1 (packets 0-6, ~2100 strings) (6ec73c8)
- Maintenance: **release:** bump version to 1.18.11 (0d3b2b9)
- Fixed: **pollen:** tie-break dominant allergen by grain count (1a9953d)
- Fixed: **i18n-ar:** transliteration-correctness pass on Arabic proper names (iteration 4) (3d3c334)

## 2026-08-08 (pre-versioning) — 2026-08-08

- Changed: **pollen:** native translations of product strings for 32 locales (26875d2)
- Added: **pollen:** three dynamic, data-derived FAQ entries (iteration 4) (5add02b)
- Added: **pollen:** "Allergiker-Ampel" decision-support hero (iteration 3) (e2d805c)
- Added: **pollen:** plain-language 24h peak + calm callout (iteration 2) (ba398d7)
- Fixed: **pollen:** honest grain display + labelled summary stats (iteration 1) (e24f5e4)
- Fixed: **i18n-ar:** native review of Arabic travel taglines — wave C (iteration 3c) (ed2b0d8)
- Fixed: **i18n-ar:** native review of Arabic beach/ski blurbs — wave B (iteration 3b) (b5640cc)
- Fixed: **i18n-ar:** native review of Arabic prose blurbs — wave A (iteration 3a) (b0b0db5)
- Fixed: **i18n-fa:** native review of airport/surf/summit/blurb Persian (iteration 4) (cb38596)
- Fixed: **i18n-ar:** normalize Persian pe leak in Arabic place names (fcca845)
- Fixed: **i18n-ja:** native review of JA localization strings across all views (055c92d)
- Fixed: **i18n-fa:** native review of SEO view-page Persian strings (iterations 2-3) (2b7d9a9)
- Fixed: **i18n-ar:** native review of view/SEO Arabic strings (iteration 2) (3aefdf4)
- Fixed: **i18n-fa:** native review of core UI Persian strings (iteration 1) (b4e5544)
- Fixed: **i18n-ar:** native review of core UI Arabic strings (iteration 1) (6f5ccd9)
- Added: **ui:** show current location in bare-view headings (withPlace) (248f5dd)
- Added: **aviation:** show current location in the Flugwetter heading (5f43f8e)
- Added: **ui:** country flags across all vertical city lists + fix records bars (581205e)
- Added: **ui:** country flags on city-weather, pollen & worldwide strips (912033d)
- Added: **ui:** country flags on worldwide + nearby city chips (ca45bf1)
- Fixed: **climate:** serve /api/climate-brief from the direct ERA5 upstream (no origin hop) (f01ee76)
- Changed: **hubs:** proofread event & country hub SEO copy across 32 languages (1.17.91) (e0ecc73)
- Changed: **copilot:** proofread the AI assistant's response phrases across 32 languages (1.17.90) (768dc6b)
- Changed: **labels:** proofread pro-FAQ/fact-levels/faq-extra/page-labels across 32 languages (1.17.87) (5ad25f9)
- Changed: **airport:** proofread per-airport METAR/runway/category chrome across 32 languages (1.17.86) (a8ef08f)
- Changed: **country-chrome:** proofread severe/long-range/history/faq-city across 32 languages (1.17.85) (2f47887)
- Changed: **tail:** proofread climate-city/news/records/dist/gapfill across 32 languages (1.17.83) (8da0939)
- Changed: **new-views:** proofread nowcast/farming/soaring/surf/mountain/heat-stress across 32 languages (1.17.81) (f67bddd)
- Changed: **verticals:** proofread solar/home/nearby + clear two deferred items (1.17.78) (1dad3c4)
- Changed: **verticals:** proofread fire/UV/wind-energy/confidence page dicts across 32 languages (1.17.77) (64fd9be)
- Changed: **outdoor:** proofread the per-city outdoor activity board across 32 languages (1.17.76) (25c31da)
- Changed: **verticals:** proofread activity/activity-guide/secondary-FAQ/variant across 32 languages (1.17.75) (4bf50d3)
- Changed: **verticals:** proofread climate-risk/maps/view-SEO/best-time across 32 languages (1.17.74) (480bf65)
- Changed: **hubs/summit:** proofread region-hub + per-summit copy across 32 languages (1.17.72) (49f471d)
- Changed: **new-views:** proofread per-city view copy across 32 languages (1.17.71) (3189a1b)
- Changed: **beach/ski/surf:** proofread activity-vertical SEO strings across 33 languages (1.17.69) (19269f0)
- Changed: **view-hubs:** proofread crawlable hub intros + FAQs across 32 languages (1.17.68) (1f7e487)
- Changed: **flood:** proofread flood/river page strings across 32 languages (1.17.67) (2a5e575)
- Changed: **climate:** proofread climate-change dashboard across 33 languages (1.17.66) (df3eb8b)
- Changed: **seo:** proofread SEO page dictionary across 29 languages (1.17.64) (6aabf06)

## v1.18.2 — 2026-08-08

- Changed: Persian (fa) native L10n review across all views (v1.18.2-4) (56475dc)

## v1.17.97 — 2026-08-08

- Changed: **faq:** route /\<lang\>/faq/\<city\> to the native localized twin (2846c2d)

## v1.17.96 — 2026-08-08

- Changed: **nginx:** correct raw \<html lang\> per locale at the edge via sub\_filter (442e0fc)

## v1.17.95 — 2026-08-08

- Changed: **outdoor:** route /\<lang\>/outdoor-weather/\<city\> to the native localized twin (ac274eb)

## v1.17.94 — 2026-08-08

- Changed: **dataset:** add license URL to fix GSC "Missing field license" on Dataset pages (2fbf767)

## v1.17.93 — 2026-08-08

- Changed: @ seo(dataset): fix GSC "Invalid object type for field isPartOf" on Dataset pages (28309a6)
- Changed: @ seo(dataset): fix GSC "Invalid object type for field isPartOf" on 90 Dataset pages (72d4b26)

## v1.17.92 — 2026-08-08

- Changed: **hubs:** reciprocal hreflang cluster for /air-quality & /pollen hubs (948c5c7)

## v1.17.89 — 2026-08-08

- Added: **faq:** enrich per-city FAQ — localized links + sunrise/UV-peak/rain Q&A (a179160)

## v1.17.88 — 2026-08-08

- Changed: **internal-links:** add worldwide + nearby suggestion strips to thin views (63526cb)

## v1.17.84 — 2026-08-08

- Performance: **viz:** single viewport observer for WarmingStripes; responsive QA (4baf15a)

## v1.17.82 — 2026-08-08

- Tests: **viz:** unit tests for the new modernization viz components (7180d21)

## v1.17.80 — 2026-08-08

- Changed: **viz:** sr-only data tables for role=img charts (8e3b313)

## v1.17.79 — 2026-08-08

- Fixed: **theme:** app-wide light-mode sweep — bg-white surfaces → adaptive veil (a853489)

## v1.17.73 — 2026-08-08

- Fixed: **viz:** light-mode legibility sweep across airport viz + hubs (cb984d6)

## v1.17.70 — 2026-08-08

- Fixed: **viz:** light-mode legibility — adaptive veil/ink tokens for tracks & rings (f65c43a)

## v1.17.65 — 2026-08-08

- Changed: **event:** countdown ring gauge on the event page (6defac8)

## v1.17.63 — 2026-08-08

- Changed: **outdoor:** best-activity traffic-light status chip in the header (792e9e6)

## v1.17.62 — 2026-08-08

- Changed: **best-time:** 12-month comfort heat-strip above the month list (073da40)

## v1.17.61 — 2026-08-08

- Changed: **countries:** gradient hero for the countries explorer (8a172b8)

## v1.17.60 — 2026-08-08

- Changed: **weather-news:** inline value bars turn the ranking table into a chart (e5ba1c7)
- Changed: proofread legal + weather-condition strings across 29 languages (d12dc6f)

## v1.17.59 — 2026-08-08

- Changed: **surf-spot:** animated wave hero on the break detail page (9865e4a)
- Changed: **hubs:** reciprocal hreflang cluster for /climate, /weather-history, /flood-risk, /river-weather (31cd0b1)

## v1.17.58 — 2026-08-08

- Changed: **surf-hub:** animated wave hero brings surf-spots to sibling-hub parity (acde95a)

## v1.17.57 — 2026-08-08

- Changed: **mountains-hub:** elevation bar-ranking for the highest summits (82f8c78)

## v1.17.56 — 2026-08-08

- Changed: **map-layer:** animated overlay preview + colour-ramp legend (0a626cf)
- Changed: **ja:** fix UV/AQI scale labels in weather conditions (dd3f5df)

## v1.17.55 — 2026-08-08

- Changed: **records-country:** horizontal temperature bar-ranking replaces the text list (90f7baf)
- Changed: **sitemap:** emit hreflang cluster for 12 global-coverage per-city verticals (473f8ce)

## v1.17.54 — 2026-08-08

- Changed: **climate-city:** warming-stripes visualise the trend section (22e7802)
- Changed: **ja/ko/vi/zh:** native proofreading of machine-first UI strings — 21 fixes (a0a1977)

## v1.17.53 — 2026-08-08

- Changed: **history-city:** monthly + recent temp range charts replace tables (6afa7ec)

## v1.17.52 — 2026-08-08

- Changed: **long-range:** per-day temp range chart replaces the day-by-day table (89c8b90)
- Changed: **sitemap:** emit hreflang cluster for homepage + fully-localized static hubs (4df275e)

## v1.17.51 — 2026-08-08

- Changed: **history-date:** condition chip + temp range bar + 7-day heat-ribbon (80a4a9f)
- Changed: native-speaker proofreading sweep — 123 fixes across 28 languages (8a54715)

## v1.17.50 — 2026-08-08

- Changed: **records-hub:** gradient hero, continent-grouped flag grid, localized intro (28eafe5)

## v1.17.49 — 2026-08-08

- Changed: **warnings:** modernise country warnings — status ampel, count bar, accented cards (7f7d99d)

## v1.17.48 — 2026-08-07

- Changed: **airport:** use full airport names from OurAirports, not just the city (902f1f9)

## v1.17.47 — 2026-08-07

- Changed: **airport:** move ads off the hero — one mid-content, one at the end (9557fcb)

## v1.17.46 — 2026-08-07

- Fixed: **seo:** link now-localized climate/history/records/airport hubs from localized city & country pages (2aa4ff4)

## v1.17.45 — 2026-08-07

- Changed: **outlook:** roomier spacing in the full A–Z country list (e6ab448)

## v1.17.44 — 2026-08-07

- Fixed: **i18n:** keep language prefix on more client links (4a6b111)

## v1.17.43 — 2026-08-07

- Fixed: **compare:** keep the language prefix on compare navigations (dfd3248)

## v1.17.42 — 2026-08-07

- Changed: data-first across all app-views + outlook lang-redirect fix & flags (8c138c4)

## v1.17.41 — 2026-08-07

- Changed: **outlook:** data first + top countries by continent with flags (89e929a)

## v1.17.40 — 2026-08-07

- Changed: **city:** full-width evergreen text (drop max-w-3xl) (a85f4f8)

## v1.17.39 — 2026-08-07

- Changed: **airport:** richer, more modern Sun & light panel (f279a15)

## v1.17.38 — 2026-08-07

- Changed: **city:** weather first — move evergreen prose below the FAQ (3a3c777)

## v1.17.37 — 2026-08-07

- Added: **airport:** runways, crosswind, ICAO + info from OurAirports; compact sun arc (15c12ba)

## v1.17.36 — 2026-08-07

- Added: **airport:** wind compass, METAR-style card, sun panel & animated conditions (3992a12)

## v1.17.35 — 2026-08-07

- Added: **airport:** takeoff/landing status, delay risk & animated warnings (abd2245)

## v1.17.34 — 2026-08-07

- Added: **seo:** pretty-print sitemaps in the browser via an XSL stylesheet (813e44a)

## v1.17.33 — 2026-08-07

- Fixed: **seo:** promote weather-records to full SEO\_NATIVE so /\<lang\>/weather-records localizes (bc71aa6)

## v1.17.32 — 2026-08-06

- Fixed: **seo:** add the missing /weather-records hub index — nav "records" no longer 404s (e4112e3)

## v1.17.31 — 2026-08-06

- Fixed: **upstream:** per-family OM circuit breaker so free families can't block paid ones (ce3ac36)

## v1.17.30 — 2026-08-06

- Changed: calmer first-run + scannable nav + clearer hero (c528ab1)

## 2026-08-06 (pre-versioning) — 2026-08-06

- Changed: localize legal footer + language-prefix the legal menu/footer links (9d676cb)
- Maintenance: contact email via NEXT\_PUBLIC\_CONTACT\_EMAIL, default contact@weathervio.com (a77f9f9)
- Fixed: **ui:** compact the dashboard error state — no more 60vh black void on 429 (613e2f2)

## v1.17.29 — 2026-08-05

- Changed: native QA pass fixes 46 errors in ski blurbs across 14 languages; v1.17.29 (2e2b5ab)

## v1.17.28 — 2026-08-05

- Changed: +7 resorts — Tajikistan & North Korea (new nations) + China depth; v1.17.28 (d18f147)

## 2026-08-05 (pre-versioning) — 2026-08-05

- Changed: non-Latin script fixes — bg homoglyph + uk/ja/zh/ko proper nouns (13) (5d31328)
- Changed: pt residual accent fixes (27) — sweep converged (def98fc)
- Changed: restore stripped diacritics in hr (24) + sk (1) blurbs (9a6893c)
- Changed: restore stripped diacritics in lv/lt/et/fi/hu blurbs (121 fixes) (02700ce)

## v1.17.23 — 2026-08-05

- Changed: +31 resorts deepening 16 thin/absent nations (GR, RO, SK, IN, RS, GE, KZ, UZ, BG, TR, KR, IR, AL, PL, CZ, KG); v1.17.23 (fd56e76)

## 2026-08-04 (pre-versioning) — 2026-08-04

- Changed: restore stripped diacritics in da (42) + nb (11) + nl (2) blurbs (e4e50b2)
- Changed: fix stripped diacritics in pt (195) + ro (50) blurbs (8f406bf)
- Changed: fix missing-accent errors in es/fr/it/ca blurbs (58 fixes) (c760111)
- Maintenance: sync version.ts to package.json (1.17.17) (6f29375)
- Changed: native-review fixes for 99 new beach blurbs (172 corrections, 33 langs) (e0e2568)
- Changed: flush pending da/sv blurb review + surfspot-blurbs edits (8bc0f42)
- Changed: +17 Tunisia sub-coasts & worldwide gaps; 33-lang localized (45d794d)

## v1.17.20 — 2026-08-04

- Changed: **is:** native review of beach/ski blurbs — 62 fixes; v1.17.20 (f4d282e)

## v1.17.18 — 2026-08-04

- Changed: +32 resorts in 17 missing/thin nations (UK, UA, KG, AZ, AM, IS, CY, MK, ME, XK, PK, MN, CN, RU, PL, CZ, ZA); v1.17.18 (5815901)

## v1.17.17 — 2026-08-04

- Changed: native review of mountain blurbs — 13 remaining langs, 93 fixes; v1.17.17 (5d26652)

## v1.17.14 — 2026-08-04

- Changed: +18 China cultural & scenic peaks (Huangshan, Hua Shan…); v1.17.14 (d7cc1fb)

## v1.17.13 — 2026-08-04

- Changed: +19 peninsular & northeast India (Western Ghats, Nilgiris…); v1.17.13 (fa46763)

## v1.17.12 — 2026-08-04

- Changed: +18 African islands & east incl. 4 new countries; v1.17.12 (1b85c75)

## v1.17.11 — 2026-08-04

- Changed: +16 Central Asia (Kazakhstan, Uzbekistan, Turkmenistan, Altai); v1.17.11 (bb49b4c)

## v1.17.10 — 2026-08-04

- Changed: +18 non-Andean South America (Brazil, tepuis); v1.17.10 (2e0b58b)

## v1.17.8 — 2026-08-04

- Changed: +20 mainland SE Asia (Vietnam, Thailand, Myanmar, Laos, Cambodia); v1.17.8 (f5b2efe)

## v1.17.7 — 2026-08-04

- Changed: +17 West & Central Africa incl. 9 new-country peaks; v1.17.7 (388fc24)

## v1.17.6 — 2026-08-04

- Changed: +20 Southern & East Africa (Drakensberg, Rwenzori, Ethiopia…); v1.17.6 (e772960)

## v1.17.5 — 2026-08-04

- Changed: +20 Latin America (Brazil/Mexico/Colombia depth); 33-lang localized; v1.17.5 (4d3dae0)
- Changed: +17 North & West Africa (Morocco Atlas, Algeria, Mauritania); v1.17.5 (a25f19c)

## v1.17.4 — 2026-08-04

- Changed: +22 Tunisia & Israel (Israel = new country); 33-lang localized; v1.17.4 (a26836d)
- Changed: +22 SE Asia volcanoes/highlands (ID/MY/PH); v1.17.4 (80fe6c3)

## v1.17.3 — 2026-08-04

- Changed: +20 Indonesia & Philippines (island-nation depth); 33-lang localized; v1.17.3 (1471b7c)

## v1.17.2 — 2026-08-04

- Changed: +20 Türkiye peaks (Taurus, Pontic, Anatolian volcanoes); v1.17.2 (cf22e91)

## v1.17.1 — 2026-08-04

- Changed: +22 East Asia hiking peaks (South Korea + Taiwan); v1.17.1 (48c6f68)

## v1.17.0 — 2026-08-04

- Changed: **non-cjk:** review mountain blurbs cs/sk/sl/hr/bg/el — 17 fixes; v1.17.0 (5c26883)

## v1.16.99 — 2026-08-04

- Changed: **non-cjk:** review final hubs sv/da/nb/fi/is/ca — 23 fixes; ALL 32 langs done; v1.16.99 (e051f55)

## v1.16.98 — 2026-08-04

- Changed: **non-cjk:** review it/pt/nl/bg/fa vertical hubs — 11 fixes; v1.16.98 (1f450ce)

## v1.16.97 — 2026-08-04

- Changed: **inflected:** native-review sl/hr/ro/el/lt/lv/et/hu hubs — 41 fixes; v1.16.97 (1d0b658)

## v1.16.96 — 2026-08-04

- Changed: **non-cjk:** review mountain blurbs it/nl/pl/uk/tr/ar — 3 fixes; v1.16.96 (cc04dc1)

## v1.16.95 — 2026-08-04

- Changed: **non-cjk:** native-review ~281 mountain blurbs/lang es/fr/pt/ru; v1.16.95 (1c1bb80)

## v1.16.94 — 2026-08-04

- Changed: **slavic:** native-review uk/pl/cs/sk vertical-hub prose — 32 fixes; v1.16.94 (d8f42f2)

## v1.16.93 — 2026-08-04

- Changed: **non-cjk:** native-review es/fr/ru/ar vertical-hub prose; v1.16.93 (25c8ce8)

## v1.16.92 — 2026-08-04

- Changed: **fa:** normalize 3869 leaked Persian/Arabic digits to Western across 37 files; v1.16.92 (ef23f52)

## v1.16.91 — 2026-08-04

- Changed: **cjkv:** native-review ~281 mountain blurbs/lang ja/zh/ko/vi; v1.16.91 (1ad2649)

## v1.16.90 — 2026-08-04

- Changed: **cjkv:** native-review per-city climate-risk view (CR\_L10N) ja/zh/ko/vi; v1.16.90 (908d235)

## v1.16.89 — 2026-08-04

- Changed: **cjkv:** review flood/river + climate-risk hub prose, fix 2 more ko josa leaks; v1.16.89 (75ff3e8)

## v1.16.88 — 2026-08-04

- Changed: **cjkv:** native-review /surf-spots hub prose ja/zh/ko/vi; v1.16.88 (63a42e5)

## v1.16.87 — 2026-08-04

- Changed: **cjkv:** native-review per-city /climate page prose ja/zh/ko/vi; v1.16.87 (8e19431)

## v1.16.86 — 2026-08-04

- Changed: **cjkv:** native-review /solar-weather hub prose ja/zh/ko/vi; v1.16.86 (061f5d7)

## v1.16.85 — 2026-08-04

- Changed: **ko:** fix 46 josa-selector leaks shown to users across 13 files; v1.16.85 (c805a4d)

## v1.16.84 — 2026-08-04

- Changed: **cjkv:** native-review pass 2 — legal-page strings ja/zh/ko/vi; v1.16.84 (f78e1d1)

## v1.16.83 — 2026-08-04

- Changed: **cjkv:** native-review pass 1 — fix 28 language errors in ja/zh/ko/vi; v1.16.83 (df1160a)

## v1.16.82 — 2026-08-04

- Added: **ux,i18n:** surface the last 10 hidden verticals in the nav, fully localized; v1.16.82 (b0ddcc0)

## v1.16.81 — 2026-08-04

- Added: **ux:** surface 5 hidden verticals in the nav, make nav region scrollable; v1.16.81 (280d94b)

## v1.16.80 — 2026-08-04

- Fixed: **seo:** tighten thin region-hub index gate, correct index-value-score docs; v1.16.80 (4a7844f)

## v1.16.79 — 2026-08-04

- Fixed: **seo,ux,perf:** sitemap byte-cap, edge logger, honest hero copy, a11y focus ring; v1.16.79 (d947b69)

## 2026-08-03 (pre-versioning) — 2026-08-03

- Changed: close the last ps() parity gaps (hydro warnings + common.worldwide) (4b7da06)
- Changed: localize the new nowcast/heat-stress/climate keys in all 34 languages (cd4b968)
- Changed: make precip anomaly period-matched (visible on the current-year page) (9f889aa)
- Changed: reference-year precipitation anomaly vs baseline (662a9f4)
- Changed: air-quality: 48-hour European AQI (EAQI) trend strip (efd38d3)
- Changed: surf-spots: live tide level from the marine current block + fullness bar (b5f9322)
- Changed: heat-stress: hourly WMO weather icons in the timeline (3b2ab24)
- Changed: rain/sleet/snow phase from minutely\_15 liquid split (d8bb7d4)

## 2026-08-02 (pre-versioning) — 2026-08-02

- Changed: South America iteration — Chile/Argentina/Bolivia (465-\>476) (a040c8b)
- Changed: Japan iteration — deep Hokkaido/Honshu (435-\>465) (5f5b09b)
- Changed: Scandinavia iteration — Norway/Sweden/Finland deep (405-\>435) (368579d)
- Changed: USA/Canada iteration 3 — Northeast/East + Canada (370-\>405) (80cea8f)
- Changed: USA/Canada iteration 2 — California, Pacific NW, NE, Midwest (337-\>370) (f72ee25)
- Changed: USA/Canada iteration 1 — Rockies & West (304-\>337) (32d2f15)
- Changed: W-Europe iteration 3 — Austria/Italy/Germany/Spain (269-\>304) (c2875b0)
- Changed: W-Europe iteration 2 — France deep + Andorra (239-\>269) (6ffecf5)
- Changed: W-Europe iteration 1 — Switzerland deep +Liechtenstein (209-\>239) (77d5eff)
- Changed: second expansion +50 resorts (159-\>209), fully localized (8aebff7)
- Changed: add 47 world-famous missing resorts (112-\>159), fully localized (f3967c6)

## 2026-08-01 (pre-versioning) — 2026-08-01

- Changed: translate the new SEO-gap chrome into all languages (22b5b80)
- Changed: **pro-views:** add worldwide sideways-link strip (P5) (fc6ac86)
- Changed: **outdoor-weather:** add Dataset JSON-LD (P4) (9c19450)
- Changed: **best-time:** add regional sub-hub layer (P3) (804c5c8)
- Changed: **surf:** FAQ + search on surf hub and region sub-hubs (P2) (5f4f199)
- Changed: **region-hubs:** emit ItemList + BreadcrumbList JSON-LD (P1) (bb2df11)
- Changed: **footer:** balance the three columns to equal length (63dc8dc)
- Changed: **footer:** locale-prefix the whole Explore column (6755fa5)
- Changed: **travel:** wrap category pills across rows instead of scrolling (6f96dad)
- Changed: **ski/surf regions:** native translations for region hubs, 33 languages (b03d26c)
- Changed: **surf:** full "explore by region" sub-hub layer (P3) (2bc1e1e)
- Changed: **ski:** full "explore by region" sub-hub layer (P3) (7d1b22e)

## 2026-07-31 (pre-versioning) — 2026-07-31

- Changed: **climate-risk:** add related-view chips to ViewExplore (P3) (00ecc1f)
- Changed: **travel-weather:** make explore cards crawlable links (P2) (089881a)
- Changed: **leaf-views:** add nearby-cities sideways-link strip (P1) (5315cbf)
- Changed: **air-quality-history:** link nearby-city comparison rows (P0) (e7005d5)
- Changed: **travel:** Persian + full Arabic taglines — all 33 SEO languages complete (5f7a428)
- Changed: **travel:** Icelandic, Finnish & Vietnamese taglines (31/33 languages) (fda6572)
- Changed: **travel:** Lithuanian, Latvian & Estonian taglines (28/33 languages) (cb6f2c3)
- Changed: **travel:** Romanian, Catalan & Greek taglines (25/33 languages) (caf5a04)
- Changed: **travel:** Croatian, Slovenian & Bulgarian taglines (22/33 languages) (9559bc7)
- Changed: **travel:** Czech, Slovak & Hungarian taglines (19/33 languages) (0d43932)
- Changed: **travel:** Swedish, Danish & Norwegian taglines (16/33 languages) (809ee35)
- Changed: **travel:** Japanese, Chinese & Korean taglines (13/33 languages) (db4f063)
- Changed: **travel:** Russian, Ukrainian & Turkish taglines (10/33 languages) (9f32697)
- Changed: **travel:** Portuguese, Dutch & Polish taglines (7/33 languages) (f1b00d4)
- Fixed: **city:** never render an empty "cities nearby" card (02fb391)
- Changed: **travel:** French/Spanish/Italian taglines + drop em-dashes from all blurbs (1bbbcbf)
- Changed: **travel:** balance popular-destination lists — equal size, country-diverse, no IL (4810a52)
- Fixed: **travel:** localize explore-strip captions + drop Israeli destinations (baf6b22)
- Added: **travel:** country flag on each popular-destination chip (13243f6)
- Changed: **travel:** native German travel-card taglines (1/33 languages) (5cf7d88)
- Fixed: **home:** never show the same city twice across the overview suggestion lists (1daa0de)
- Changed: **mountains:** add native German blurbs for all 280 summits (669ecd7)
- Added: **mountains:** dedup + rotating + country-diverse summit suggestions (3b205cf)
- Added: **mountains:** modern nearby-summit cards + per-continent lists on summit pages (7ad651e)
- Performance: **climate:** negative-cache transient ERA5 failures to stop the retry storm (04e7bfb)

## 2026-07-30 (pre-versioning) — 2026-07-30

- Changed: **travel:** exclude Israel (IL) from the destination catalogue (operator policy) (7d7aa57)
- Fixed: long-range forecast timezone + version drift + api-stats coverage guard (9817934)
- Changed: **routing:** serve localized twins for surf-spots + records/news/airport sub-pages (444511d)
- Changed: guard app-view/entity localization + make climate/history/compare sub-pages native (27cc2a0)
- Tests: **i18n:** add permanent beach/ski blurb localization coverage guard (ab54dba)
- Changed: **l10n:** close beach/ski blurb + K2 name gaps across all languages (fdede25)
- Added: **mountains:** +Sulphur Mountain & Blackcomb Peak, enrich Mount Victoria (Lake Louise) (17a0206)
- Changed: Merge remote-tracking branch 'origin/main' into worktree-mountains-high-asia (446786a)
- Maintenance: **gitignore:** ignore web/scratchpad throwaway generation artifacts (b305606)
- Tests: **sitemap:** variants chunk is now mixed — assert hreflang per-URL (820bf1b)
- Added: **seo:** river↔flood cross-canonical, micro-niche crawl gate, sharper surf title (3cfa185)
- Docs: **seo-audit:** reflect Tier-1 depth in ranking rows (weather-history/long-range/severe) (f68d85d)

## v1.16.78 — 2026-07-30

- Added: **travel:** add Israel across curated destination lists; v1.16.78 (f988e07)

## v1.16.77 — 2026-07-30

- Added: **mountains:** +Mount Batur (Bali) & Roys Peak (Wanaka), fully localized; v1.16.77 (89f17e4)

## v1.16.76 — 2026-07-30

- Tests: **travel-data:** drop obsolete Israel-exclusion assertion; v1.16.76 (dd76e01)

## v1.16.75 — 2026-07-30

- Added: **beach:** +11 reader-flagged worldwide beaches, fully localized; v1.16.75 (b7e0960)

## v1.16.74 — 2026-07-30

- Added: **beach:** +15 reader-flagged Middle-East, Red-Sea & Israel beaches; v1.16.74 (3fae8d6)

## v1.16.73 — 2026-07-30

- Changed: @ feat(beach): localize batch-7 Asia & Indian-Ocean beaches into 34 languages; v1.16.73 (69debe5)

## v1.16.72 — 2026-07-30

- Changed: **cjk:** native review of ja/zh/ko/vi for 6 EN-only shards; v1.16.72 (2878c10)

## v1.16.71 — 2026-07-30

- Added: **beach:** +7 missing US Atlantic & Gulf beaches, fully localized; v1.16.71 (0ab84a5)

## v1.16.70 — 2026-07-30

- Changed: @ feat(beach): localize batch-5 vacation beaches (Cala Agulla, Cala Millor, Las Canteras, Banje, Dubovica) into 34 languages; v1.16.70 (5a8979a)

## v1.16.69 — 2026-07-30

- Added: **beach:** +40 popular vacation beaches (batch 4), fully localized; v1.16.69 (3dbf502)

## v1.16.68 — 2026-07-30

- Added: **compare:** localize weather-compare/\<pair\> detail in all langs; v1.16.68 (91ca9a4)

## v1.16.67 — 2026-07-30

- Added: **faq:** localize per-city weather FAQ into 34 languages; v1.16.67 (a1424ba)

## v1.16.66 — 2026-07-30

- Added: **beach:** +40 popular vacation beaches (batch 3), fully localized; v1.16.66 (a7467f0)

## v1.16.65 — 2026-07-30

- Added: **airport-weather:** localize per-airport aviation page into 34 languages; v1.16.65 (a10845f)

## v1.16.64 — 2026-07-30

- Added: **beach:** +42 popular vacation beaches (batch 2), fully localized; v1.16.64 (82fe45a)

## v1.16.63 — 2026-07-30

- Added: **beach:** +41 popular vacation beaches (batch 1), fully localized; v1.16.63 (9650375)

## v1.16.62 — 2026-07-30

- Added: **long-range-forecast:** localize per-city view into 34 languages; v1.16.62 (59d17de)

## v1.16.61 — 2026-07-30

- Added: **weather-history:** localize year + date views into 34 languages; v1.16.61 (9f43a06)

## v1.16.60 — 2026-07-30

- Added: **beach:** add 43 iconic named beaches (Navagio, Whitehaven, Maya Bay…), fully localized; v1.16.60 (a79c258)

## v1.16.59 — 2026-07-30

- Added: **rivers:** native exonyms for the 34 new rivers in all 33 languages; v1.16.59 (9cfbbed)

## v1.16.58 — 2026-07-30

- Added: **rivers:** +34 GloFAS-validated rivers — world icons + 14 uncovered countries; v1.16.58 (0df07a8)

## v1.16.57 — 2026-07-30

- Added: **severe-weather:** localize per-country warnings into 34 languages; v1.16.57 (7418b3e)

## v1.16.56 — 2026-07-30

- Added: **ads:** 2nd in-article on long verticals; reposition solar unit; v1.16.56 (da50c64)

## v1.16.55 — 2026-07-30

- Added: **mountains:** add Central America/Caribbean peaks (+18) + 12 national-peak markers, fully localized; v1.16.55 (cf5ac56)

## v1.16.54 — 2026-07-30

- Added: **mountains:** add Antarctica, Greenland & Alaska/Hawaii peaks (+16) incl. Greenland national peak, fully localized; v1.16.54 (2461581)

## v1.16.53 — 2026-07-30

- Added: **mountains:** add NZ Southern Alps depth & Pacific peaks (+18), fully localized; v1.16.53 (9a4138b)

## v1.16.52 — 2026-07-30

- Added: **mountains:** add SE Asian volcanoes (+17), fully localized; v1.16.52 (31f9e23)

## v1.16.29 — 2026-07-30

- Fixed: **ads:** audit-driven placement fixes across views; v1.16.29 (dcb00bf)
- Added: **mountains:** add India Garhwal/Kumaon peaks (+20) + mark Nanda Devi national peak, fully localized; v1.16.29 (7958966)

## v1.16.51 — 2026-07-30

- Added: **mountains:** add African peaks (Rwenzori/Virunga/Ethiopia/Atlas/Drakensberg) (+18) + ZA national peak, fully localized; v1.16.51 (27c699a)

## v1.16.50 — 2026-07-30

- Added: **mountains:** add Caucasus states & Anatolia peaks (+20), fully localized; v1.16.50 (dc7d142)

## v1.16.49 — 2026-07-30

- Added: **mountains:** add Canadian St Elias/Rockies/Selkirk peaks (+17), fully localized; v1.16.49 (ad4ee3e)

## v1.16.48 — 2026-07-30

- Added: **mountains:** add famous mountains of Japan (+20), fully localized; v1.16.48 (cb98880)

## v1.16.47 — 2026-07-30

- Added: **mountains:** add Iran Alborz/Zagros peaks (+18), fully localized; v1.16.47 (5564747)

## v1.16.46 — 2026-07-30

- Added: **mountains:** add Mexican volcanoes & sierras (+18), fully localized; v1.16.46 (058e176)

## v1.16.45 — 2026-07-30

- Added: **mountains:** add Kamchatka/Altai/Ural peaks (+18), fully localized; v1.16.45 (a47ae8c)

## v1.16.44 — 2026-07-30

- Added: **mountains:** add Russian Caucasus peaks (+16), fully localized; v1.16.44 (7bbc1c8)

## v1.16.43 — 2026-07-30

- Added: **mountains:** add Colombia & Venezuela northern-Andes peaks (+17), fully localized; v1.16.43 (2755e60)

## v1.16.42 — 2026-07-30

- Added: **mountains:** add Ecuadorian volcanoes (+18), fully localized; v1.16.42 (c39dae9)

## v1.16.41 — 2026-07-30

- Added: **mountains:** add Bolivian Cordillera Real/Apolobamba/Altiplano peaks (+18), fully localized; v1.16.41 (d34cd1f)

## v1.16.40 — 2026-07-30

- Added: **mountains:** add Chilean volcanoes (+19), fully localized; v1.16.40 (9d2a08d)

## v1.16.39 — 2026-07-30

- Added: **mountains:** add Patagonia peaks (+19), fully localized; v1.16.39 (652b1d2)

## v1.16.38 — 2026-07-30

- Added: **mountains:** add Argentine high-Andes & Puna peaks (+18), fully localized; v1.16.38 (18ce88e)

## v1.16.28 — 2026-07-30

- Added: **seo:** hourly-weather & travel-weather city distributors; v1.16.28 (057b532)
- Added: **mountains:** add Pakistan Hunza/Hispar/Rakaposhi peaks (+20), fully localized; v1.16.28 (b668e77)

## v1.16.37 — 2026-07-30

- Added: **mountains:** add Peru Huayhuash/Vilcanota/Arequipa peaks (+19), fully localized; v1.16.37 (e71a6c9)

## v1.16.36 — 2026-07-30

- Added: **mountains:** add Peru Cordillera Blanca peaks (+20), fully localized; v1.16.36 (ba403de)

## v1.16.35 — 2026-07-30

- Added: **mountains:** add Bhutan, Hindu Kush & Mongolia peaks (+19) incl. Mongolia national peak, fully localized; v1.16.35 (867e681)

## v1.16.34 — 2026-07-30

- Added: **mountains:** add Kyrgyzstan/Kazakhstan Tian Shan & Karavshin peaks (+18), fully localized; v1.16.34 (8ca6d52)

## v1.16.33 — 2026-07-30

- Added: **mountains:** add Tajikistan Pamir peaks (+15), fully localized; v1.16.33 (b75f343)

## v1.16.32 — 2026-07-30

- Added: **mountains:** add W-China alpine peaks (Pamir/Kunlun/Sichuan/Yunnan) (+19), fully localized; v1.16.32 (460dbec)

## v1.16.27 — 2026-07-30

- Added: **severe-weather:** SSR per-country official warnings (Meteoalarm); v1.16.27 (279a9cd)
- Added: **mountains:** add Pakistan Baltoro Karakoram peaks (+20), fully localized; v1.16.27 (43828a8)

## v1.16.31 — 2026-07-30

- Added: **mountains:** add Tibet/China Himalaya & sacred peaks (+19), fully localized; v1.16.31 (6a086eb)

## v1.16.30 — 2026-07-30

- Added: **mountains:** add India Himachal/Ladakh/Sikkim/Arunachal peaks (+20), fully localized; v1.16.30 (edb4c1f)

## v1.16.26 — 2026-07-30

- Added: **long-range-forecast:** per-city leaves with 16-day + climatology outlook; v1.16.26 (e7ad4b9)
- Added: **mountains:** add Nepal Langtang/Rolwaling/Kanchenjunga/far-west peaks (+20), fully localized; v1.16.26 (311f53e)

## v1.16.25 — 2026-07-30

- Added: **weather-history:** date-specific pages /weather-history/\<city\>/\<date\>; v1.16.25 (7f59c7d)
- Added: **mountains:** add Nepal Annapurna/Manaslu/Dhaulagiri peaks (+20), fully localized; v1.16.25 (2880a67)

## v1.16.24 — 2026-07-30

- Added: **weather-history:** deepen from 3 weeks to past 12 months (ERA5); v1.16.24 (ef0ea05)
- Added: **mountains:** add Nepal Everest/Khumbu peaks (+18), fully localized; v1.16.24 (4e07d71)

## v1.16.23 — 2026-07-30

- Added: **surf-spots:** reach 308 breaks (+40, batch C3) + refresh SEO audit report; v1.16.23 (5a49890)

## v1.16.22 — 2026-07-30

- Added: **surf-spots:** expand curated breaks 224 -\> 268 (+44), fully localized; v1.16.22 (0c7746a)

## v1.16.21 — 2026-07-30

- Added: **surf-spots:** expand curated breaks 181 -\> 224 (+43), fully localized; v1.16.21 (da2bee5)

## v1.16.20 — 2026-07-29

- Tests: **seo:** guard aviation index-policy vs route + compare SSR crawlability; v1.16.20 (43da9aa)

## v1.16.19 — 2026-07-29

- Added: **weather-news:** localize topic pages into 33 languages; v1.16.19 (e90301f)

## v1.16.18 — 2026-07-29

- Added: **weather-records:** localize per-country extremes ranking into 33 languages; v1.16.18 (81af7af)

## v1.16.17 — 2026-07-29

- Added: **climate:** localize per-city climate page (/climate/\<city\>) into 33 languages; v1.16.17 (172b9ad)

## v1.16.16 — 2026-07-29

- Fixed: **seo:** gate vertical-hub hreflang to translated languages only; v1.16.16 (bf78b8e)

## v1.16.15 — 2026-07-29

- Fixed: **seo:** reciprocal hreflang on event & climate-risk hubs + aviation policy; v1.16.15 (61142c7)

## v1.16.14 — 2026-07-29

- Fixed: **version:** sync displayed APP\_VERSION with package.json (was stale at 1.15.0); v1.16.14 (0028f87)

## v1.16.13 — 2026-07-29

- Added: **surf-spots:** expand the curated breaks 141 → 181; v1.16.13 (18065e5)

## v1.16.12 — 2026-07-29

- Added: **surf-spots:** localize the water-temperature climatology module (33 langs); v1.16.12 (f2a5f4b)

## v1.16.11 — 2026-07-29

- Added: **surf-spots:** water-temperature climatology — 12-month SST strip; v1.16.11 (fd706a2)

## v1.16.10 — 2026-07-29

- Added: **surf-spots:** localize the ocean-current module (33 langs); v1.16.10 (6a2ed13)

## v1.16.9 — 2026-07-29

- Added: **surf-spots:** ocean-current module — speed, direction & strength; v1.16.9 (b8f9e07)

## v1.16.8 — 2026-07-29

- Added: **surf-spots:** expand the curated breaks 93 → 141; v1.16.8 (a10a883)

## v1.16.7 — 2026-07-29

- Added: **surf-spots:** localize tide, best-season & area-weather labels (33 langs); v1.16.7 (a14ee41)

## v1.16.6 — 2026-07-29

- Added: **surf-spots:** best-season module — peak-months strip; v1.16.6 (d238a5a)

## v1.16.5 — 2026-07-29

- Added: **surf-spots:** tide module — level, trend, next high/low + curve; v1.16.5 (520c819)

## v1.16.4 — 2026-07-29

- Added: **surf-spots:** area-weather link to the nearest town; v1.16.4 (f5933a8)

## v1.16.3 — 2026-07-29

- Added: **surf-spots:** localize the wind-vs-swell panel in all 33 languages; v1.16.3 (e41f5c2)

## v1.16.2 — 2026-07-29

- Added: **surf-spots:** modern wind-vs-swell panel with offshore compass dial; v1.16.2 (022fed8)

## 2026-07-29 (pre-versioning) — 2026-07-29

- Added: **surf-spots:** offshore-wind data layer + classification (foundation) (7789bd7)
- Added: **surf-spots:** blurb-localization infra (localizedSurfBlurb + scaffold) (b1028f2)
- Added: **mountains:** +24 US eastern/basin/desert peaks — deepen US part 2 (iteration 18) (3739b26)
- Added: **mountains:** +24 US western peaks — deepen US part 1 (iteration 17) (f00bde4)
- Added: **mountains:** +20 Australian peaks — deepen AU (iteration 16) (1431151)
- Added: **mountains:** +22 Greek peaks — deepen GR (iteration 15) (d644967)
- Added: **mountains:** +24 Spanish peaks — deepen ES (iteration 14) (c96bd86)
- Added: **surf-spots:** localization infra — /\<lang\> twins + hreflang gate (empty) (f6d7ad7)
- Added: **mountains:** +21 Norwegian peaks (+Jan Mayen) — deepen NO (iteration 13) (8ef1320)
- Added: **surf-spots:** curated named surf-break dataset + resolver (foundation) (dcce7c4)
- Added: **mountains:** +26 Austrian peaks — deepen AT (iteration 12) (73a81b7)
- Added: **mountains:** +26 Swiss peaks — deepen CH (iteration 11) (b976f14)
- Added: **mountains:** +24 Italian peaks — deepen IT (iteration 10) (c369a33)
- Added: **mountains:** +28 German & French peaks — deepen DE/FR (iteration 9) (02bca23)
- Added: **mountains:** +7 micro-state & territory peaks — 5 new European countries (2d7cc62)
- Added: **mountains:** +13 roof-of-Europe & Alpine 4000ers (RU/CH/IT/FR/AT/DE) (450561b)
- Added: **mountains:** +9 British Isles & Irish peaks (GB/IE), native names in 9 scripts (0720f6d)
- Added: **mountains:** +14 Central/East European peaks (PL/CZ/SK/UA) + Hungary national peak (ac80728)
- Added: **mountains:** +21 Balkan peaks (GR/BG/RO/RS/HR/BA/ME/AL) + N. Macedonia national peak (e7d1670)
- Added: **mountains:** +14 Iberian/Pyrenean peaks (ES/PT/AD/FR) + Portugal national peak (e25754e)
- Fixed: **i18n:** localize the homepage "Explore" section on /\<lang\> twins (9472a0a)
- Added: **mountains:** +17 Nordic peaks (NO/SE/FI/IS), native names in 9 scripts (15d8b78)
- Added: **mountains:** +34 Alpine peaks (FR/IT/AT/CH/SI), native names in 9 scripts (3cb307a)
- Added: **mountains:** country-hub gate 5→3 + enrich 10 countries to 5+ peaks (a267488)
- Added: **mountains:** +40 researched peaks for DE/TN/NL/AU/CA/NZ, localized names (308dadc)
- Added: **mountains,beaches:** related-hub cross-links at the foot of each region hub (SEO) (5d57521)
- Added: **events:** related-hub cross-links at the foot of each region hub (SEO) (a5a67be)
- Added: **events:** regional sub-hubs — top events by continent & top country (1c54541)
- Changed: **beaches:** native 32-language localization for the beach region sub-hub strings (f865d4f)
- Added: **beaches:** regional sub-hubs — top beaches by continent & country (search + flags) (fc202aa)
- Changed: **mountains:** native 32-language localization for the region sub-hub strings (b8c7d85)
- Added: **mountains:** regional sub-hubs — top mountains by continent & country (search + flags) (ba9ecdf)
- Added: **mountains-hub:** country flags on every peak + modern ViewHero & list (ad3fb9d)
- Added: **events-hub:** solid gradient ViewHero over the grainy background top (07848b6)
- Fixed: **events-hub:** stop hydration mismatch that regenerated the whole tree (57890fa)
- Added: **ski-hub:** A–Z country filter + resort search + modern list (34 languages) (94e06ef)
- Added: **events-hub:** search box + 32-language localization of all hub filter strings (748dc17)
- Added: **countries-hub:** A–Z jump bar to complement the existing search & filters (b8578f9)
- Added: **beach-hub:** A–Z country filter + beach search + modern list (69a271b)
- Added: **seo-hubs:** gradient hero for the shared PageHeading — themes all 30 app-view hubs (240c555)
- Added: **seo-hubs:** themed ViewHero on the 11 pro-Open-Meteo hub pages (c46ef89)
- Added: **seo-views:** modern ViewHero for solar, air-quality, pollen, climate-risk & summit pages (fca4603)
- Added: **i18n:** native 32-language localization for the /uv-index view (31c6d70)
- Added: **seo-views:** modern ViewHero for flood-risk, river-weather & mountain-weather (90d8f88)
- Added: **uv-index:** new /uv-index view — UV index & sun-safety forecast (396eb77)
- Changed: Merge branch 'main' into worktree-mountains-tiered (1921994)
- Changed: **mountains:** native mountain names & blurbs in all languages — iter 5 (06471c6)
- Added: **i18n:** native 32-language localization for the /fire-weather view (ba45055)

## v1.16.1 — 2026-07-29

- Added: **surf-spots:** native break blurbs in all 33 languages — 100% localized; v1.16.1 (ecfd7e2)

## v1.16.0 — 2026-07-29

- Added: **surf-spots:** native localization in all 33 languages; v1.16.0 (16719d1)

## v1.15.2 — 2026-07-29

- Added: **surf-spots:** /surf-spots hub + per-break forecast pages (EN); v1.15.2 (dbcc1af)

## v1.15.1 — 2026-07-29

- Fixed: **search:** rank population-0 admin seats above same-named hamlets; v1.15.1 (e719b1a)

## 2026-07-28 (pre-versioning) — 2026-07-28

- Added: **seo-views:** modern gradient ViewHero across the 7 pro-Open-Meteo views (9f84856)
- Added: **fire-weather:** new /fire-weather view + shared modern view theme system (27728f4)
- Added: **i18n:** native 32-language localization for the /forecast-confidence view (d11f35d)
- Added: **mountains:** sharper scores + altitude-stage profile — iter 4 (53fd1bd)
- Added: **forecast-confidence:** new /forecast-confidence view — ensemble spread & reliability (5b4e41b)
- Changed: **mountains:** expand curated dataset 121 → 295 peaks — iter 3 (4b39121)
- Added: **i18n:** native 32-language localization for the /wind-energy view (0b4ff48)
- Changed: **mountains:** native summit.\* copy in all 34 languages — iter 2 (3695015)
- Added: **wind-energy:** new /wind-energy view — hub-height wind & turbine capacity factor (f3133bc)
- Added: **mountains:** tiered per-summit view /mountains/\<slug\> — iter 1 (5bae32d)
- Added: **i18n:** native 32-language localization for the 6 new pro-Open-Meteo views (1c77379)
- Added: **views:** 5 new pro-Open-Meteo per-city views — nowcast, soaring, heat-stress, farming, surf (iter 2–6) (14265ff)
- Added: **mountain:** new /mountain-weather view — altitude weather worldwide (iter 1) (ed8ae53)
- Changed: **web:** Next 16.2.11, pin postcss 8.5.18 (6ef848c)

## 2026-07-25 (pre-versioning) — 2026-07-25

- Added: **flood/river:** differentiate flood-risk vs river-weather content (f25aba6)
- Added: **charts:** modern hover tooltips across flood, climate & air-history views (32b802a)
- Added: **solar:** modern hover tooltips on every chart + flags & richer cross-links (f78d52b)
- Fixed: **solar:** survive Open-Meteo's null clear-sky by deriving a modelled reference (db9ac92)
- Changed: **solar:** follow-up — typical-output & annual-yield panel (parallel-session commit d0a69f9) (8ee3e9a)
- Changed: **flood-river:** integrate flood-river-weather (meteo driver panel + full river register) into main (9200c22)
- Changed: **flood-iso:** integrate flood-river-iso work into main (0b2ef24)
- Added: **solar:** typical-output & annual-yield climatology panel + dynamic narrative (d0a69f9)
- Changed: **climate-change:** integrate climate-change dashboard into main (48fb669)
- Changed: **climate-risk:** integrate climate-risk-profile view into main (90f554b)
- Changed: **air-quality:** integrate air-quality-history view into main (121b62f)
- Added: **flood/river:** meteorological driver panel ("what's driving the river") + dynamic narrative (e15538d)
- Added: **climate-change:** +4 hazard indicators (extreme heat, heat-stress, water balance, fire weather) across heat-risk & rainfall pages (2805328)
- Added: **climate-risk:** +5 hazard indicators (heat-stress, aridity, fire weather, extreme heat, snowfall) + dynamic assessment (e9a2c5e)
- Added: **flood:** +28 South American rivers (351 routes, 345 rivers) (9d334a8)
- Added: **flood:** +40 US & Mexican rivers (323 routes, 318 rivers) (2d94ae0)
- Added: **flood:** +36 Western-European rivers — Italy, Iberia, UK/Ireland, Benelux, Alpine (283 routes, 278 rivers) (b4258e3)
- Added: **flood:** +34 Western-European rivers — Germany & France (247 routes, 242 rivers) (66a9cc6)
- Added: **flood:** +40 African/European/Oceanian rivers — 213 routes, 208 rivers (200+ reached) (8b8a419)
- Added: **flood:** +40 American rivers (173 routes, 168 rivers) — toward 200 (53f070a)
- Added: **flood:** +40 Asian/Eurasian rivers (133 routes, 128 rivers) — toward 200 (1161686)
- Added: **flood:** Swiss, Berlin, Marburg & Dutch rivers (93 routes, 88 rivers) (de4bdeb)
- Added: **flood:** more German + Europe-wide rivers (82 routes, 80 rivers) (8f043bc)
- Added: **flood:** expand named-river register to 58 routes (+30 major world rivers) (a324d76)
- Added: **flood/i18n:** localized river names (exonyms) across all 33 languages (e6251d1)
- Added: **flood:** real 50-member GloFAS ensemble fan (spaghetti) chart (6fe67b8)
- Added: **flood:** curated named-river register — /flood-risk/germany/rhine head-term routes (f635301)
- Added: **flood:** live official water-warning panel on flood-risk/river-weather pages (60bb52d)
- Added: **seo/i18n:** native flood-risk/river-weather + air-quality-history copy in all 33 SEO languages (6a22b6f)
- Added: **seo:** wire flood-risk/river-weather routes + air-quality-history sitemap & hreflang (198ffa5)
- Changed: **climate:** RTL robustness for the data-viz components (iter 6) (53ff087)
- Changed: **climate/i18n:** native second-pass review of all 33 translations (61c0935)
- Added: **climate/i18n:** native translations for all 33 languages + sitemap hreflang (iter 5) (1b090c3)
- Added: **climate/i18n:** localize climate-change pages — /\[lang\] twins + EN dict (iter 4) (638929d)
- Tests: **flood:** register flood/river views in internal-link contracts (cf6c73d)
- Added: **flood:** curated named rivers + native l10n for all 33 languages (5f8cabd)
- Tests: **solar:** SSR render tests for the day-curve SVG and the full city page (e2257d4)
- Added: **solar:** native l10n for 34 languages + modern SVG output curve (iteration 3) (1d9450f)
- Added: **flood:** modernize the river/flood view UI (bdff1f9)

## v1.13.7 — 2026-07-25

- Changed: **flood:** native translations for the fan chart + warning filter (eadc3a5)

## v1.13.6 — 2026-07-25

- Added: **flood:** real 50-member ensemble fan chart (a70337a)

## v1.13.5 — 2026-07-25

- Added: **flood:** dynamic hydrological filter on the warnings panel (d9611e7)

## v1.13.4 — 2026-07-25

- Changed: **flood:** native translations for the official-warnings panel (80ec38c)

## v1.13.3 — 2026-07-25

- Added: **flood:** show REAL official warnings in the view (593e254)

## v1.13.2 — 2026-07-25

- Added: **flood:** expand curated river registry to ~68 rivers worldwide (1107bf4)

## v1.13.1 — 2026-07-25

- Added: **nav:** add flood-risk + river-weather to the app navigation (9a933f9)
- Added: **climate-risk:** multi-model CMIP6 ensemble + warming-stripes hero; v1.13.1 (89a1945)

## v1.14.2 — 2026-07-25

- Added: **climate-risk:** localize hub intro + FAQ in all 33 languages; v1.14.2 (ccb4354)

## v1.14.1 — 2026-07-25

- Added: **climate-risk:** native pro translations for all 33 languages; v1.14.1 (5ffc6e7)

## v1.14.0 — 2026-07-25

- Added: **climate-risk:** full localization layer + native /\<lang\> twins (EN+DE); v1.14.0 (26b2fa1)

## v1.12.9 — 2026-07-25

- Added: **air-quality:** modernise the history view + native localisation in all 33 languages; v1.12.9 (e3220bd)

## v1.13.0 — 2026-07-25

- Added: **river:** add /river-weather view + SEO wiring + v1.13.0 (bf140b0)
- Added: **climate-risk:** city climate-change risk profile to 2050 (CMIP6); v1.13.0 (4f30a12)

## 2026-07-24 (pre-versioning) — 2026-07-24

- Added: **solar:** crawlable city-link mesh + CO2-avoided figure (iteration 2) (06a0fab)
- Added: **climate/seo:** sitemap discovery for climate-change pages + lint cleanup (iter 3) (4d5469f)
- Added: **solar:** new /solar-weather PV forecast view for every city (iteration 1) (fdb2fa3)
- Added: **climate:** deep climate-change pages — temperature, heat-risk, rainfall (iter 2) (ed679e8)
- Added: **flood:** add /flood-risk view (GloFAS river discharge) worldwide (a057831)
- Added: **climate:** per-city climate-change dashboard — /climate/\<city\>/future (iter 1) (119d4cb)
- Added: **air-quality:** historical air-quality analysis for every city worldwide (fcd47cb)
- Tests: **seo:** point the cities FAQ-LD assertion at cities-hub after the T1 refactor (e0995b2)
- Changed: **seo:** pull climate/weather-history out of SEO\_NATIVE — they need slug twins first (c2e9cb9)
- Added: **seo:** 31 of 33 languages now have native event copy; ko/vi finishing (1789f3a)

## v1.12.8 — 2026-07-24

- Fixed: **search:** place search now hits the local DB, not the rate-limited Open-Meteo geocoder; v1.12.8 (4b4cb32)

## v1.12.7 — 2026-07-24

- Fixed: **ui:** show the Weathervio wordmark next to the logo on phones too; v1.12.7 (e95226f)

## v1.12.6 — 2026-07-24

- Fixed: **ui:** keep the header's legal (Info) menu visible on small screens; v1.12.6 (e4abf9f)

## v1.12.5 — 2026-07-24

- Maintenance: **ads:** namespace AdSense env vars per app (WEATHERVIO\_ / WETTERGETTER\_); v1.12.5 (b23854a)

## v1.12.4 — 2026-07-24

- Added: **seo:** native titles for about, contact, imprint and privacy in 33 languages; v1.12.4 (a3a877a)

## v1.12.3 — 2026-07-24

- Added: **seo:** native hub titles for climate, weather-history and weather-compare; v1.12.3 (022906b)

## v1.12.2 — 2026-07-24

- Added: **seo:** climate and weather-history hubs get native titles in 33 languages; v1.12.2 (c5b426e)

## v1.12.1 — 2026-07-24

- Added: **seo:** the countries hub has a native title in all 33 languages; v1.12.1 (098a140)

## v1.12.0 — 2026-07-24

- Added: **seo:** Korean and Vietnamese complete the event copy — all 33 languages native; v1.12.0 (15e8459)

## v1.11.12 — 2026-07-24

- Added: **seo:** the cities directory has a native title in all 33 languages; v1.11.12 (0e71f99)

## v1.11.11 — 2026-07-24

- Fixed: **seo:** the travel category tabs speak the URL's language too; v1.11.11 (4d1c26e)

## v1.11.10 — 2026-07-24

- Fixed: **seo:** the travel hub's ranking heading speaks the URL's language; v1.11.10 (2b34b98)

## v1.11.9 — 2026-07-24

- Added: **seo:** every event now has a fact-checked context, and its own URL in 33 languages; v1.11.9 (6e3727b)

## v1.11.8 — 2026-07-24

- Changed: **i18n:** one language-explicit lookup, not two; v1.11.8 (aab3240)

## v1.11.7 — 2026-07-24

- Fixed: **seo:** the SSR link furniture now speaks the URL's language; v1.11.7 (d35cbe1)

## v1.11.6 — 2026-07-24

- Added: **seo:** the cities directory and best-time hub say something of their own; v1.11.6 (9b74155)

## v1.11.5 — 2026-07-24

- Added: **seo:** pollen, air-quality and event hubs now speak all 33 languages; v1.11.5 (75d6eed)

## 2026-07-23 (pre-versioning) — 2026-07-23

- Fixed: **seo:** give the country outlooks a way in, and stop preloading 1.4 MB of flags (7cebe6e)
- Changed: **db:** rewrite the timezone backfill to commit in batches (d85f5b5)
- Added: **db:** backfill places.timezone for all 2.24M rows that had none (dcb8598)

## v1.11.3 — 2026-07-23

- Added: **seo:** server-render example forecasts on the geo-gated views; v1.11.3 (f5ee976)

## v1.11.2 — 2026-07-23

- Fixed: **seo:** give titles the snippet room they were throwing away; v1.11.2 (0c90f7e)

## v1.11.0 — 2026-07-23

- Added: **ads:** place the missing inventory, and give phones more of it; v1.11.0 (ddb9b5a)

## v1.10.8 — 2026-07-23

- Fixed: **seo:** restore the share image on the localized home pages; v1.10.8 (8dfbd60)

## v1.10.7 — 2026-07-23

- Added: **i18n:** localize the homepage hero in all 33 languages; v1.10.7 (169fa26)

## v1.10.6 — 2026-07-23

- Added: **seo:** index administrative seats by status, not by population; v1.10.6 (6f06214)

## v1.10.4 — 2026-07-23

- Fixed: **revgeo:** reverse-geocode from our own place store, not a banned upstream; v1.10.4 (d0c3e0f)

## v1.10.0 — 2026-07-23

- Performance: **upstream:** circuit-break the weather provider instead of retrying a daily quota; v1.10.0 (f90b6f4)

## v1.9.98 — 2026-07-23

- Fixed: **slug:** transliterate atomic Latin letters instead of deleting them; v1.9.98 (4bd8dd1)

## v1.9.97 — 2026-07-23

- Fixed: **search:** native city spellings found the wrong city, or none at all; v1.9.97 (f8ce643)

## v1.9.94 — 2026-07-23

- Performance: **location:** stop fetching for the San-Francisco placeholder; v1.9.94 (97febbd)

## v1.9.92 — 2026-07-23

- Fixed: **time:** met.no day strip showed YESTERDAY for the first hour after local midnight; v1.9.92 (929ce35)

## v1.9.91 — 2026-07-23

- Fixed: **time:** daily forecast days were a full DAY off for UTC+13/+14 places; v1.9.91 (b7cdabc)

## v1.9.90 — 2026-07-23

- Fixed: **time:** every forecast view now uses the place's real IANA zone, not a longitude guess; v1.9.90 (787d370)

## v1.9.89 — 2026-07-22

- Tests: **time:** worldwide local-time coverage across all continents; v1.9.89 (14888c9)

## v1.9.88 — 2026-07-22

- Fixed: **time:** use each place's real IANA zone — local clocks were up to 1.5 h wrong; v1.9.88 (71bc330)

## v1.9.87 — 2026-07-22

- Tests: **i18n:** cover multi-timezone countries (USA, Canada, Russia) for local time; v1.9.87 (c601e7e)

## v1.9.86 — 2026-07-22

- Fixed: **i18n:** a place's local time no longer changes with the UI language; v1.9.86 (b632bf0)

## v1.9.85 — 2026-07-22

- Fixed: **i18n:** app-shell links keep the language instead of stranding visitors on English; v1.9.85 (81446f7)

## v1.9.84 — 2026-07-22

- Tests: **i18n:** cover all 35 shipped locales end-to-end, not just a sample; v1.9.84 (06a90ab)

## v1.9.83 — 2026-07-22

- Fixed: **i18n:** language auto-detection was swallowed by the HTML edge cache; harden the picker; v1.9.83 (c8fa961)

## v1.9.82 — 2026-07-22

- Fixed: **ops:** don't stack-trace expected upstream failures; feed the web app/error logs; v1.9.82 (d8ce5c5)

## v1.9.81 — 2026-07-22

- Added: **ops:** frontend file logger — daily app/error/http-error logs + SSR exception capture; v1.9.81 (38af1b3)

## v1.9.80 — 2026-07-22

- Fixed: **security:** same-origin gate compares host NAME only, not host:port; v1.9.80 (f03ab42)

## v1.9.79 — 2026-07-22

- Fixed: **security:** add frame-src 'none' + document the script-src 'unsafe-inline' accepted risk; v1.9.79 (9ad55f8)

## v1.9.78 — 2026-07-22

- Fixed: **security:** harden the push subscribe/unsubscribe endpoints; v1.9.78 (47f51da)

## v1.9.77 — 2026-07-22

- Fixed: **security:** block second-order SSRF in the CAP-feed link dereferencer; v1.9.77 (c0b41cb)

## v1.9.76 — 2026-07-22

- Fixed: **security:** throttle the unauthenticated /api/feedback vote (anti-stuffing + body cap); v1.9.76 (74b7756)

## v1.9.75 — 2026-07-22

- Fixed: **security:** harden the unauthenticated /api/views analytics beacon (charset, cardinality, body cap); v1.9.75 (14d71cb)

## v1.9.74 — 2026-07-22

- Fixed: **security:** denial-of-wallet backstop for the paid Open-Meteo proxies (briefs/air-briefs/brief/pro); v1.9.74 (2e1fe2e)

## v1.9.73 — 2026-07-22

- Fixed: **security:** patch 4 libvips High CVEs — force sharp \>=0.35.3 for next's nested copy via overrides; v1.9.73 (0183a2b)

## v1.9.72 — 2026-07-22

- Added: **analytics:** per-page + per-dimension stats (aggregated, anonymous); v1.9.72 (b29f209)

## v1.9.71 — 2026-07-22

- Performance: **events:** parallelize climatology+forecast; warm event/beach/ski verticals; v1.9.71 (7b5daa1)

## v1.9.70 — 2026-07-22

- Performance: **docker:** BuildKit npm cache mount for deps stage — reuse tarballs when version bump busts the layer; v1.9.70 (b448d62)

## v1.9.69 — 2026-07-22

- Added: **events:** Serbien-Kontext Batch 1 — 1 Event nativ (33 Sprachen) — EXIT (Petrovaradin, Novi Sad); Serbien komplett — EUROPA+US-SERIE ABGESCHLOSSEN (215/215); v1.9.69 (Europa+US Iteration 33 final) (ce2112b)

## v1.9.68 — 2026-07-22

- Added: **events:** Slowakei-Kontext Batch 1 — 1 Event nativ (33 Sprachen) — Pohoda (Trenčín); Slowakei komplett; v1.9.68 (Europa+US Iteration 32) (7a5a809)

## v1.9.67 — 2026-07-22

- Added: **events:** Lettland-Kontext Batch 1 — 1 Event nativ (33 Sprachen) — Positivus (Salacgrīva); Lettland komplett; v1.9.67 (Europa+US Iteration 31) (de2fb09)

## v1.9.66 — 2026-07-22

- Added: **events:** Island-Kontext Batch 1 — 1 Event nativ (33 Sprachen) — Iceland Airwaves (Reykjavík Showcase); Island komplett; v1.9.66 (Europa+US Iteration 30) (9566fa2)

## v1.9.65 — 2026-07-22

- Added: **events:** Monaco-Kontext Batch 1 — 1 Event nativ (33 Sprachen) — Monte-Carlo Masters (ATP 1000, Sandplatz); Monaco komplett; v1.9.65 (Europa+US Iteration 29) (80a5e4d)

## v1.9.64 — 2026-07-22

- Added: **events:** Kroatien-Kontext Batch 1 — 2 Events nativ (33 Sprachen) — INmusic (Jarun-See)/Ultra Europe (Split); Kroatien komplett; v1.9.64 (Europa+US Iteration 28) (0303af5)

## v1.9.63 — 2026-07-22

- Added: **events:** Polen-Kontext Batch 1 — 2 Events nativ (33 Sprachen) — Open'er/Pol'and'Rock (ex-Przystanek Woodstock); Polen komplett; v1.9.63 (Europa+US Iteration 27) (ca9ce17)

## v1.9.62 — 2026-07-22

- Added: **events:** Griechenland-Kontext Batch 1 — 2 Events nativ (33 Sprachen) — Athen-Marathon (der Authentische)/Release Athens; Griechenland komplett; v1.9.62 (Europa+US Iteration 26) (00a2b5c)

## v1.9.61 — 2026-07-22

- Added: **events:** Rumänien-Kontext Batch 1 — 3 Events nativ (33 Sprachen) — Untold/Electric Castle/Neversea; Rumänien komplett; v1.9.61 (Europa+US Iteration 25) (5eaf6c0)

## v1.9.60 — 2026-07-22

- Added: **events:** Irland-Kontext Batch 1 — 3 Events nativ (33 Sprachen) — St. Patrick's Day Dublin/Electric Picnic/Longitude; Irland komplett; v1.9.60 (Europa+US Iteration 24) (e2e2d66)

## v1.9.59 — 2026-07-22

- Added: **events:** Ungarn-Kontext Batch 1 — 4 Events nativ (33 Sprachen) — Ungarn-GP Hungaroring/Sziget/Balaton Sound/VOLT; Ungarn komplett; v1.9.59 (Europa+US Iteration 23) (a831ff2)

## v1.9.58 — 2026-07-22

- Added: **events:** Tschechien-Kontext Batch 1 — 4 Events nativ (33 Sprachen) — Prager Weihnachtsmärkte/Prag-Marathon/Colours of Ostrava/Rock for People; Tschechien komplett; v1.9.58 (Europa+US Iteration 22) (29f4b57)

## v1.9.57 — 2026-07-22

- Added: **events:** Liechtenstein-Kontext Batch 1 — 5 Events nativ (33 Sprachen) — Vaduz Classic/FL1.LIFE/Little Big One/Staatsfeiertag/LiGiTa; Liechtenstein komplett; v1.9.57 (Europa+US Iteration 21) (65324b7)

## v1.9.56 — 2026-07-22

- Added: **events:** Dänemark-Kontext Batch 1 — 5 Events nativ (33 Sprachen) — Copenhagen Marathon/Roskilde/NorthSide/Smukfest/Tinderbox; Dänemark komplett; v1.9.56 (Europa+US Iteration 20) (d916e2d)

## v1.9.55 — 2026-07-22

- Added: **events:** Belgien-Kontext Batch 1 — 6 Events nativ (33 Sprachen) — Ronde van Vlaanderen/Liege-Bastogne-Liege/Spa-F1/Rock Werchter/Graspop u.a.; Belgien komplett; v1.9.55 (Europa+US Iteration 19) (5605ad0)

## v1.9.54 — 2026-07-22

- Added: **events:** Oesterreich-Kontext Batch 1 — 7 Events nativ (33 Sprachen) — Christkindlmarkt/Neujahrskonzert/F1 Red Bull Ring/Nova Rock u.a.; Oesterreich komplett; v1.9.54 (Europa+US Iteration 18) (7540659)

## v1.9.53 — 2026-07-22

- Added: **events:** Luxemburg-Kontext Batch 1 — 10 Events nativ (33 Sprachen) — Siren's Call/Blues Express/Echternach/Sonic Visions/MeYouZik u.a.; Luxemburg komplett; v1.9.53 (Europa+US Iteration 17) (a266f3c)

## v1.9.52 — 2026-07-22

- Added: **events:** Finnland-Kontext Batch 1 — 13 Events nativ (33 Sprachen) — Ruisrock/Flow/Pori Jazz/Savonlinna Opera/Kaustinen u.a.; Finnland komplett; v1.9.52 (Europa+US Iteration 16) (c8c01b7)

## v1.9.51 — 2026-07-22

- Added: **events:** Norwegen-Kontext Batch 1 — 13 Events nativ (33 Sprachen) — Øya/Moldejazz/Palmesus/Festspillene i Bergen/Riddu Riddu u.a.; Norwegen komplett; v1.9.51 (Europa+US Iteration 15) (66ae34b)

## v1.9.50 — 2026-07-22

- Added: **events:** Schweden-Kontext Batch 2 — 1 Event nativ (33 Sprachen) — Live at Heart; Schweden komplett; v1.9.50 (Europa+US Iteration 14) (124cdc8)

## v1.9.49 — 2026-07-22

- Added: **events:** Schweden-Kontext Batch 1 — 13 Events nativ (33 Sprachen) — Stockholm-Marathon/Sweden Rock/Way Out West/Baltic Sea Festival u.a.; v1.9.49 (Europa+US Iteration 13) (3ba7b63)

## v1.9.48 — 2026-07-22

- Added: **events:** Schweiz-Kontext Batch 2 — 2 Events nativ (33 Sprachen) — JazzAscona/Estival Jazz Lugano; Schweiz komplett; v1.9.48 (Europa+US Iteration 12) (5585030)

## v1.9.47 — 2026-07-22

- Added: **events:** Schweiz-Kontext Batch 1 — 13 Events nativ (33 Sprachen) — Paleo/Tour de Suisse/Street Parade/Lucerne/Verbier u.a.; v1.9.47 (Europa+US Iteration 11) (b2e224a)

## v1.9.46 — 2026-07-22

- Added: **events:** Frankreich-Kontext Batch 2 — 3 Events nativ (33 Sprachen) — Solidays/Rock en Seine/Francofolies; Frankreich komplett; v1.9.46 (Europa+US Iteration 10) (1535145)

## v1.9.45 — 2026-07-22

- Added: **events:** Frankreich-Kontext Batch 1 — 13 Events nativ (33 Sprachen) — Strasbourg-Markt/Paris-Roubaix/Bastille-Tag/Hellfest/Fete de la Musique u.a.; v1.9.45 (Europa+US Iteration 9) (2213ebc)

## v1.9.44 — 2026-07-22

- Added: **events:** Portugal-Kontext Batch 2 — 6 Events nativ (33 Sprachen) — Jazz em Agosto/Festival F/Bons Sons/Funchal Jazz u.a.; Portugal komplett; v1.9.44 (Europa+US Iteration 8) (0687321)

## v1.9.43 — 2026-07-22

- Added: **events:** Portugal-Kontext Batch 1 — 13 Events nativ (33 Sprachen) — NOS Alive/Rock in Rio/Primavera/Boom/Afro Nation u.a.; v1.9.43 (Europa+US Iteration 7) (ce168c3)

## v1.9.42 — 2026-07-22

- Added: **events:** USA-Kontext Batch 3 — 6 Events nativ (33 Sprachen) — Indy 500/Burning Man/Macy's Parade/Rose Parade/SXSW/Comic-Con; USA komplett; v1.9.42 (Europa+US Iteration 6) (d90d45a)

## v1.9.41 — 2026-07-22

- Added: **events:** USA-Kontext Batch 2 — 13 Events nativ (33 Sprachen) — Balloon Fiesta/Lollapalooza/Bonnaroo/Kentucky Derby u.a.; v1.9.41 (Europa+US Iteration 5) (12e3849)

## v1.9.40 — 2026-07-22

- Added: **events:** Niederlande-Kontext Batch 2 — 9 Events nativ (33 Sprachen) — NL komplett; v1.9.40 (Europa+US Iteration 4) (82047aa)

## v1.9.39 — 2026-07-22

- Added: **events:** Niederlande-Kontext Batch 1 — 13 Events nativ (33 Sprachen); v1.9.39 (b38b32c)

## v1.9.38 — 2026-07-22

- Added: **events:** Italien-Kontext Batch 2 — 13 Musik-/Opernfestivals nativ (33 Sprachen); v1.9.38 (4a3f5fc)

## v1.9.37 — 2026-07-22

- Added: **events:** Italien-Kontext Batch 1 — 13 Events nativ (33 Sprachen); v1.9.37 (ecb99b2)

## v1.9.36 — 2026-07-22

- Added: **events:** Tunesien-Kontext Batch 2 — 11 Events nativ (33 Sprachen) — TN komplett; v1.9.36 (25e8cf8)

## v1.9.35 — 2026-07-22

- Added: **events:** Tunesien-Kontext Batch 1 — 12 Events nativ (33 Sprachen); v1.9.35 (c919933)

## v1.9.34 — 2026-07-22

- Added: **events:** Kontext für die 10 größten Afrika-Events nativ (33 Sprachen); v1.9.34 (067ac7e)

## v1.9.33 — 2026-07-22

- Added: **seo:** Blurb-L10n Feinschliff — 68 inkonsistente Blurbs vereinheitlicht (cbbaa16)
- Added: **events:** Kontext für die 10 größten Welt-Events nativ (33 Sprachen); v1.9.33 (b0c5f5d)

## 2026-07-21 (pre-versioning) — 2026-07-21

- Added: **events:** US-Kontext Batch 1 — 13 Sport-Events nativ (33 Sprachen) (6ca47b9)
- Added: **events:** ES-Kontext Batch 3 — 14 Festivals nativ (33 Sprachen) — ES komplett (e33333a)
- Added: **events:** ES-Kontext Batch 2 — 13 Musikfestivals nativ (33 Sprachen) (11d2f63)
- Added: **events:** ES-Kontext Batch 1 — 13 Sport+Festival-Events nativ (33 Sprachen) (2eea286)
- Added: **events:** GB-Kontext Batch 2 — 5 UK-Festivals nativ (33 Sprachen) — GB komplett (4156d72)
- Added: **events:** GB-Kontext Batch 1 — 13 London-Festivals nativ übersetzt (33 Sprachen) (b45f66e)
- Added: **seo:** Blurb-L10n — Daenisch + Slowenisch nativ (27/33) (5309bf9)
- Changed: **web:** React-19 Hook-Regeln als harte Gates + Folge-Refactors (e9c15ea)
- Added: **seo:** striktere Index-Schwellen, kleinerer Compare-Pool & Content-Quality-Gates (dc4c1ad)
- Added: **security:** Internal-API-Auth für Backend-Endpunkte (Denial-of-Wallet) (d719728)
- Added: **seo:** Blurb-L10n — 24 weitere Sprachen nativ (25/33 gesamt) (14f1565)

## v1.9.32 — 2026-07-21

- Added: **seo:** Blurb-L10n KOMPLETT — alle 33 Sprachen nativ (7ea3e70)

## 2026-07-19 (pre-versioning) — 2026-07-19

- Added: **events:** DE-Kontext Batch 7 — 11 Festivals (Bayreuth/Bachfest/Hamburg) nativ (33 Sprachen) — DE komplett (7db93d7)
- Added: **events:** DE-Kontext Batch 6 — 13 Festivals (Karneval/Bayreuth/Hamburg/Bonn) nativ (33 Sprachen) (35ee712)
- Added: **events:** DE-Kontext Batch 5 — 13 Elektro/Klassik-Festivals nativ übersetzt (33 Sprachen) (ce84914)
- Added: **seo:** Blurb-L10n — Spanisch (es) nativ uebersetzt (3118/3155) (492c334)
- Added: **seo:** Blurb-L10n-Infrastruktur — server-only localizedBlurb (Beach+Ski) (2b1d39f)
- Added: **events:** DE-Kontext Batch 4 — 13 Festivals nativ übersetzt (33 Sprachen) (6192527)
- Changed: perf(seo) Ski 2: ski-locales i18n — blurbLead + season in 32 Sprachen (0012cd9)
- Changed: perf(seo) Ski 1: SkiView auf Beach-Paritaet (clamp+Saison+JSON-LD+Links, EN/DE) (dfeac34)
- Changed: perf(seo) thin-content It.12: layout-Default-Canonical "/"-Fussangel entfernen (98aae94)
- Changed: perf(seo) thin-content It.11: proxy-Listen Drift-Guard (Canonical/Localization) (b3d7a74)
- Changed: perf(seo) thin-content It.10: ActivityGuide camping\<-\>grilling differenzieren (c386e01)
- Added: **events:** Event-Kontext DE Batch 3 — 13 Events, native in 33 Sprachen (1f9cc59)
- Changed: perf(seo) thin-content It.9: Daten-Gates (tomorrow-Kollaps, weather-news, event) (70cb16f)
- Changed: perf(seo) thin-content It.8: climate \<-\> best-time ERA5-Ueberlappung entdoppeln (4aea1e7)
- Changed: perf(seo) thin-content It.7: beach/ski Detailseiten Daten-noindex-Gate (ad1b58f)
- Changed: perf(seo) thin-content It.6: Showcase-Compare-Duplikat beheben (HOCH) (f7e092c)
- Added: **events:** Event-Kontext UK Batch 1 — 13 Events, native in 33 Sprachen (f302a82)
- Changed: perf(seo) thin-content It.5: ActivityGuide in 34 Sprachen lokalisieren (b7c6348)
- Added: **events:** Event-Kontext DE Batch 2 — 13 Events, native in 33 Sprachen (e36738a)
- Added: **beach:** Vertiefung K — zweite Welle Top-Reiseziele (+30) (c066bc6)
- Changed: perf(seo) thin-content It.4: best-weather-for-\* Prosa differenzieren (9d8dab4)
- Changed: perf(seo) thin-content It.3: Index-Hubs verdichten (air-quality/pollen/climate) (2670e95)
- Changed: perf(seo) thin-content It.2: Index Value Score ans robots-Gate anschliessen (b4bfd2a)
- Changed: perf(seo) thin-content It.1: Compare-Skala kappen + Daten-noindex-Gate (24807d1)
- Added: **events:** Event-Kontext DE Batch 1 — 12 Events, native in 33 Sprachen (2acdbf7)
- Changed: perf(seo) E1: Saison/Hemisphaeren-Satz pro Strand (Punkt 3, Logik+EN/DE) (cc9bf51)
- Changed: perf(seo) D: reziproke interne Links Strand \<-\> Beste Reisezeit (Punkt 5) (f18bd7b)
- Changed: perf(seo) C: Hub-JSON-LD als CollectionPage mit Description (Punkt 2) (a0ba9ef)
- Changed: perf(seo) B: Meta-Description auf ~160 Zeichen kappen (Punkt 4) (1221435)
- Changed: perf(seo) A: Strand-JSON-LD als \[Beach, TouristAttraction\] (Punkt 1) (0c560a9)
- Maintenance: **version:** 1.9.27 -\> 1.9.28 (einzigartiger Blurb-Intro pro Strand, 34 Sprachen) (c174ebc)
- Added: **beach:** Blurb-Lead i18n 5/5 — asiatische + RTL Sprachen (34/34 komplett) (52e4a5c)
- Added: **beach:** Blurb-Lead i18n 4/5 — nordische + übrige europäische (8b0ade3)
- Added: **beach:** Blurb-Lead i18n 3/5 — slawische + baltische Sprachen (5e8616f)
- Added: **beach:** Blurb-Lead i18n 2/5 — romanische Sprachen + NL (232e583)
- Added: **beach:** Blurb-Lead pro Strand — Mechanik + EN/DE (Iter 1/5) (6153c10)
- Added: **events:** sichtbarer Blurb + event-spezifisches Kontextfeld im Body (Infra) (af64099)
- Maintenance: **version:** 1.9.26 -\> 1.9.27 (Strand-Coverage 685→2025, 176 Länder) (b92873d)
- Maintenance: **version:** 1.10.0 -\> 1.9.26 (Patch-Reihe fortsetzen statt Minor-Sprung) (d550173)
- Maintenance: **version:** Bump auf 1.10.0 nach großem Event-Weather-Ausbau (d60f5ff)
- Added: **events:** Musikfestivals Hamburg II — Klassik/Sommer/Volksfest/Metal (5) (b5fbb92)
- Added: **events:** Musikfestivals Hamburg I — Showcase/Hafen/Jazz (5 Events) (4203e42)
- Added: **events:** Musikfestivals Berlin II — Jazz/Klassik/Straße/Mittsommer (5) (6b119cb)
- Added: **events:** Musikfestivals Berlin I — Elektronik/Pop/Experimental (5 Events) (da04b0e)
- Added: **events:** Musikfestivals NRW III — Klassik/Jazz/City (5 Events) (53da155)
- Added: **events:** Musikfestivals NRW II — Indie/Rock/Regional (5 Events) (41fc47b)
- Added: **events:** Musikfestivals NRW I — EDM/Pop/Rock (5 Events) (1b450bf)
- Added: **events:** Musikfestivals Hessen II — Klassik/Neue Musik/Heritage/Indie (5) (f3c325d)
- Added: **events:** Musikfestivals Hessen I — Open-Airs/Stadtfeste (5 Events) (c39d852)
- Added: **events:** Musikfestivals Bahrain II — Sommer/Nationalfeiertag (2 Events) (bda8421)
- Added: **events:** Musikfestivals Bahrain I — Kultur/Klassik (2 Events) (b1370d5)
- Added: **events:** Musikfestivals Qatar II — Jazz/Stadtfestival (2 Events) (1bb8768)
- Added: **events:** Musikfestivals Qatar I — Nationalfeiertag/Dhow (2 Events) (ef20bcd)
- Added: **events:** Musikfestivals Jordanien II — Fête de la Musique/Sommer (2 Events) (2dea6cc)
- Added: **events:** Musikfestivals Jordanien I — Wüste/Amman/Jazz (3 Events) (bc26829)
- Added: **events:** Musikfestivals Saudi-Arabien II — Heritage/regional (4 Events) (73d0508)
- Added: **events:** Musikfestivals Saudi-Arabien I — moderne Festivals (5 Events) (791d112)
- Added: **events:** Musikfestivals Algerien II — Amazigh/Andalous/Sahara (4 Events) (8a24929)
- Added: **events:** Musikfestivals Algerien I — Raï/Malouf/Diwan/Andalous/Klassik (5) (ac620b6)
- Added: **events:** Musikfestivals Norwegen II — Jazz/Klassik/Sami/Berge (5 Events) (2cc9357)
- Added: **events:** Musikfestivals Norwegen I — Rock/Pop/Beach/Blues (5 Events) (f0e8f0a)
- Added: **events:** Musikfestivals Finnland II — Jazz/Oper/Folk/Indie (5 Events) (03f3941)
- Added: **events:** Musikfestivals Finnland I — Rock/Pop/Metal/EDM (5 Events) (d65bf3f)
- Added: **events:** Musikfestivals Schweden II — Indie/Folk/Klassik/Showcase (5 Events) (c04bc8c)
- Added: **events:** Musikfestivals Schweden I — Stadt/Sommer (5 Events) (0a5adae)
- Added: **events:** Musikfestivals Türkei III — Heritage/regionale Klassik (5 Events) (a00dac0)
- Added: **events:** Musikfestivals Türkei II — Jazz/Klassik (5 Events) (db710ee)
- Added: **events:** Musikfestivals Türkei I — Rock/Pop/Elektronik (5 Events) (c821c55)
- Added: **events:** Musikfestivals Dubai II — Beach/Hip-Hop/Stadtfest (3 Events) (df0f022)
- Added: **events:** Musikfestivals Dubai I — Pop/Elektronik/Kultur (4 Events) (67a6277)
- Added: **events:** Musikfestivals Tunesien II — regionale Sommerfestivals (3 Events) (d6f66c5)
- Added: **events:** Musikfestivals Tunesien I — Klassik/Malouf/Jazz/Elektronik (5 Events) (501de1e)
- Added: **events:** Musikfestivals Niederlande III — regional/genre (5 Events) (c03cfa6)
- Added: **events:** Musikfestivals Niederlande II — Jazz/Pop/Rock/Kultur (5 Events) (2467de6)
- Added: **events:** Musikfestivals Niederlande I — Elektronik/Dance (5 Events) (9360e13)
- Added: **events:** Musikfestivals Vietnam II — traditionell/kulturell (3 Events) (117f6ef)
- Added: **events:** Musikfestivals Vietnam I — modern/electronic (5 Events) (567c5c8)
- Added: **events:** Musikfestivals Indien II — Klassik/Sufi/Folk (5 Events) (854959b)
- Added: **events:** Musikfestivals Indien I — Rock/Indie/EDM (5 Events) (65678dc)
- Added: **events:** Musikfestivals China II — Jazz/Indie/Pop/Volksmusik (5 Events) (9663224)
- Added: **events:** Musikfestivals China I — Rock/Indie/Grassland/EDM (5 Events) (96013a3)
- Added: **events:** Musikfestivals Japan III — Idol/Klassik/Jazz (5 Events) (5614fd0)
- Added: **events:** Musikfestivals Japan II — Jahreswechsel/Jazz/Traditionell (5 Events) (fe6a96e)
- Added: **events:** Musikfestivals Japan I — Rock/Pop/Electronic (5 Events) (2993424)
- Added: **events:** Musikfestivals Liechtenstein II — national/klassisch (2 Events) (e438655)
- Added: **events:** Musikfestivals Liechtenstein I — moderne Festivals (3 Events) (3035fdb)
- Added: **events:** Musikfestivals Luxemburg II — Blues/Klassik/World (5 Events) (dd9db65)
- Added: **events:** Musikfestivals Luxemburg I — Open-Air/Rock/Pop (5 Events) (3ea037f)
- Added: **events:** Musikfestivals Schweiz III — Jazz/Klassik/Elektronik (5 Events) (e1cd108)
- Added: **events:** Musikfestivals Schweiz II — Open-Airs (5 Events) (c1b96db)
- Added: **events:** Musikfestivals Argentinien III — Modern/Tango/Jazz (5 Events) (7127051)
- Added: **events:** Musikfestivals Argentinien II — Folklore (5 Events) (5625486)
- Added: **events:** Musikfestivals Brasilien III — Electronic/Jazz/Klassik/Sertanejo (5) (36dcd45)
- Added: **events:** Musikfestivals Brasilien II — große Pop/Rock-Festivals (5 Events) (68449b5)
- Added: **events:** Musikfestivals Bolivien II — regional/modern (5 Events) (1855d6b)
- Added: **events:** Musikfestivals Bolivien I — große Andentraditionen (5 Events) (f56033c)
- Added: **events:** Musikfestivals Kuba V — Havanna Rap/Klassik/Chor (5 Events) (fe1042e)
- Added: **events:** Musikfestivals Kuba IV — Genre-Festivals (Danzón/Changüí/Punto/Trova) (5) (942a5b8)
- Added: **events:** Musikfestivals Peru II — Andine/Amazonische Traditionen (5 Events) (faa5b92)
- Added: **events:** Musikfestivals Peru I — moderne Festivals (Lima) + Criolla (5 Events) (cfebc9e)

## v1.9.31 — 2026-07-19

- Changed: perf(seo) Ski 3: Ski-Hub CollectionPage-LD + v1.9.31 (Ski-Paritaet komplett) (6fb078f)

## v1.9.30 — 2026-07-19

- Changed: perf(seo) E2: Saison-Satz i18n-Rollout 32 Sprachen (Punkt 3 komplett, v1.9.30) (b63d39b)
- Docs: **changelog:** regen für v1.9.30 (1d76cea)
- Fixed: **seo:** Duplicate/Thin-Content-Härtung — Ski-Blurbs, cities-ItemList, noindex-Gates (07652be)

## v1.9.29 — 2026-07-19

- Performance: **seo:** einzigartige JSON-LD-Descriptions pro Strand (1ec5b94)

## 2026-07-18 (pre-versioning) — 2026-07-18

- Added: **events:** Musikfestivals Kuba III — Karneval/Parrandas + Son/Klassik (5 Events) (a24ba57)
- Added: **events:** Musikfestivals Kuba II — Trova/Bolero/Traditionell (5 Events) (f628409)
- Added: **beach:** Vertiefung J — berühmte Reiseziele erweitert (d639b54)
- Added: **events:** Musikfestivals Kuba I — Jazz & moderne Festivals (5 Events) (5bf1f1f)
- Added: **events:** Musikfestivals Chile III — Folk/Regional + Jazz/Klassik (5 Events) (7376a10)
- Added: **events:** Musikfestivals Chile II — moderne Festivals (5 Events) (e0b34fb)
- Added: **events:** Musikfestivals Ecuador II — Andine Musik-/Tanztraditionen (5 Events) (d1e7692)
- Added: **events:** Musikfestivals Ecuador I — urbane Festivals (Quito) (5 Events) (44c4dfe)
- Added: **events:** Musikfestivals Venezuela II — Afro-venezolanische Trommel-/Folk-Traditionen (4) (fd5edc1)
- Added: **events:** Musikfestivals Venezuela I — Festivals & Musik-Messen (4 Events) (b78cc3e)
- Added: **beach:** Neue Küstengebiete I — Naher Osten, Asien-Pazifik & Rest (a6263dd)
- Added: **events:** Musikfestivals Mexiko III — Boutique/Küste/Regional (5 Events) (7550763)
- Added: **events:** Musikfestivals Mexiko II — Monterrey & Guadalajara (5 Events) (4dcfe2e)
- Added: **events:** Musikfestivals Mexiko I — Mexiko-Stadt (5 Events) (ada0179)
- Added: **beach:** Neue Küstengebiete H — Afrika & Südamerika-Atlantik (ff29abb)
- Added: **events:** Musikfestivals London III — Proms/Kuratiert/Electronic (5 Events) (74312ec)
- Added: **beach:** Neue Küstengebiete G — Atlantik/Karibik/Nordatlantik-Inseln (e050437)
- Added: **events:** Musikfestivals London II — Eintages-Park-Festivals (5 Events) (5fa1457)
- Added: **events:** Musikfestivals London I — Große Park-Festivals (5 Events) (a7ac0fd)
- Added: **events:** Musikfestivals Portugal IV — Algarve & Atlantik-Inseln (5 Events) (dcba6fe)
- Added: **events:** Musikfestivals Portugal III — Electronic/Afrobeats/Jazz (5 Events) (1e2b6eb)
- Added: **events:** Musikfestivals Portugal II — Rock/Indie/Pop (5 Events) (91bf695)
- Added: **events:** Musikfestivals Italien IV — Jazz/Folk/Sanremo (5 Events) (1ba272a)
- Added: **events:** Musikfestivals Italien III — Oper & Klassik (5 Events) (0459175)
- Added: **events:** Musikfestivals Italien II — Rock/Pop/EDM (5 Events) (1e93be9)
- Added: **events:** Musikfestivals Spanien V — Inseln/Andalusien/Madrid (5 Events) (d275163)
- Added: **events:** Musikfestivals Spanien IV — Metal + Flamenco/Sommerreihen (6 Events) (9984720)
- Added: **events:** Musikfestivals Spanien III — Indie/Rock/Pop (7 Events) (1444a1e)
- Added: **events:** Musikfestivals Spanien II — EDM/Electronic (5 Events) (e6e030d)
- Added: **events:** Musikfestivals Deutschland V — Klassik/Jazz/Oper (7 Events) (4cf77f2)
- Added: **events:** Musikfestivals Deutschland IV — Pop/Indie/Hip-Hop (6 Events) (6050413)
- Added: **events:** Musikfestivals Deutschland III — Gothic & Electronic (7 Events) (916c7b1)
- Added: **events:** Musikfestivals Deutschland II — Metal & Rock (6 Events) (42aca76)
- Added: **beach:** Coverage-Garantie Iter F — Amerika-Festland → ALLE 146 Länder ≥10 (b140dd5)
- Added: **beach:** Coverage-Garantie Iter E — Pazifik/Ozeanien & Malediven auf ≥10 (b18f267)
- Added: **events:** Musikfestivals Nordafrika III — Wüsten-/Ruinenfeste (4 Events) (77cd1b8)
- Added: **events:** Musikfestivals Nordafrika II — Algerien/Ägypten/Tunesien (5 Events) (9628f79)
- Added: **beach:** Coverage-Garantie Iter D — Naher Osten & Asien auf ≥10 (e7f0bc3)
- Added: **events:** Musikfestivals Nordafrika I — Marokko (6 Events) (13c7e30)
- Added: **beach:** Coverage-Garantie Iter C — Afrika & Indischer Ozean auf ≥10 (b92ed9f)
- Added: **events:** Musikfestivals Afrika & Naher Osten (Iteration 4 außereuropäisch) — 10 Events (711ac2a)
- Added: **events:** Musikfestivals Asien & Ozeanien (Iteration 3 außereuropäisch) — 14 Events (2dfaeec)
- Added: **events:** Musikfestivals Südamerika (Iteration 2 außereuropäisch) — 9 Events (c9372bb)
- Added: **beach:** Coverage-Garantie Iter B — Europa auf ≥10 Strände (70a4cc5)
- Added: **events:** Musikfestivals Nordamerika (Iteration 1 außereuropäisch) — 12 Events (fc38397)
- Added: **beach:** Coverage-Garantie Iter A — Karibik/Atlantik-Inseln auf ≥10 Strände (6e40a99)
- Added: **events:** Musikfestivals Frankreich + Alpenraum (Iteration 6) — 16 Events (978ea26)
- Added: **events:** Musikfestivals Mittel- & Osteuropa (Iteration 5) — 14 Events (ccdfa07)
- Added: **events:** Musikfestivals Südeuropa (Iteration 4) — 12 Events (256a1f6)
- Added: **events:** Musikfestivals Nordeuropa + Baltikum (Iteration 3) — 15 Events (a776ecf)
- Added: **events:** Musikfestivals UK/Irland + Benelux (Iteration 2) — 16 Events (1181959)
- Added: **events:** Musikfestivals Deutschland (Iteration 1) + optionales theme-Feld (5aea1f8)
- Fixed: **i18n:** muttersprachliche Review-Korrekturen an neuen Event-Keys (f4a585f)
- Added: **events:** Wetter-Verdikt-Chip je Event („Warm · Meist trocken") — 35 Sprachen (0d34467)
- Added: **events:** Social-Share-Bild für den Event-Hub (a28bc88)
- Added: **events:** themenbezogenes Social-Share-Bild (OG) je Event (8c1e990)
- Added: **events:** F1-Session-Labels (Training/Qualifying/Rennen) im Tagesraster — 35 Sprachen (5eb625f)
- Added: **events:** datengetriebene Regen-FAQ je Event — 35 Sprachen (a5cf59f)
- Added: **events:** Kirschblüten-Hero-Szene realistischer (volle Bäume + Spaziergänger) (3f2a274)
- Added: **events:** letzte Hero-Szenen belebt (default/fire/lantern mit Publikum) (f54b066)
- Added: **events:** Wasser- & Ballon-Hero-Szenen realistischer (1968afd)
- Added: **events:** neues "stadium"-Theme für Fußball- & Turnier-Events (6c21115)
- Added: **events:** Tennis- & Winter-Hero-Szenen realistischer (1e9ff37)
- Added: **events:** kategorie-spezifische Wetter-Einleitung je Event — 35 Sprachen (a440afd)
- Added: **events:** Festival-Hero-Szenen realistischer (Publikum, Bühne, Skyline) (dbddc8a)
- Added: **events:** Kategorie-Filter im Hub (Alle/Sport/Musik/Feste) — 35 Sprachen (e1b9f86)
- Added: **events:** Event-Hub visuell aufgewertet — Theme-Icon + Akzent je Karte (07ae55f)
- Added: **events:** professionellere Event-Darstellung (Summary, Bester-Tag, Packliste, Dataset-LD) (b1b532a)
- Added: **events:** Tennis-Grand-Slams/Masters + Radsport-Monumente (24 Events) (3fe58b6)
- Added: **events:** 24 Welt-Marathons + realistischere Lauf-Szene (d8cae54)
- Added: **events:** kompletter F1-Kalender 2026 — 21 neue Grand-Prix-Seiten (b8f5b28)
- Added: **events:** animiertes Hero-Bild je Event (wie Oktoberfest) (dec9036)
- Added: **events:** Tag-für-Tag-Wetterserie für ALLE Events (wie Oktoberfest) (c24ef67)
- Added: **events:** Ghriba-Wallfahrt + Djerba-Ulysses-Festival (Iteration 20) (ac7c6ba)
- Added: **events:** Tunesien-Wüstenfeste + Nationalfeiertage — 6 Events (Iteration 19) (b44b9b7)
- Added: **events:** Tunesien-Sommerfestivals — 5 Events (Iteration 18) (89c14cb)
- Added: **events:** Asien-Batch — 8 Events (Iteration 17) (39ff234)
- Added: **events:** Brasilien-Batch — 7 Events (Iteration 16) (8938da6)
- Added: **events:** USA-Batch — 10 Events (Iteration 14) (9c4a5dc)
- Added: **events:** Afrika-Batch — 7 Events (Iteration 13) (277e45c)
- Added: **events:** Europa-Batch — 11 Events (Iteration 11) (7a6bea9)
- Added: **events:** Hub nach Region gruppiert — skalierbare Architektur (Iteration 10) (87ac0f6)
- Added: **events:** lokale saisonale Feste (Iteration 9) (0d0704b)
- Added: **events:** Euro 2028, WM 2030, Commonwealth Games 2026 (Iteration 8) (a55e778)
- Added: **events:** Silvester weiterer Städte (Iteration 7) (0a7471b)
- Added: **events:** Weihnachtsmärkte weiterer Städte + Advent-Regel (Iteration 6) (0e2fb00)
- Added: **events:** Event-Hub /event-weather + Cross-Links (Iteration 5) (13e7642)
- Added: **events:** Tour de France, F1 Silverstone/Monza, LA-2028-Olympia (Iteration 4) (23d6650)
- Added: **events:** Marathons Berlin/London/Paris/New York (Iteration 3) (b33bec6)
- Added: **events:** Batch A — Karneval, Wimbledon, Silvester, Christkindlesmarkt (Iteration 2) (6e550b1)
- Added: **events:** Freshness-Engine für Event-Wetter (Iteration 1) (235c5d9)
- Changed: **urls:** alte URL-Redirects entfernt (App unveröffentlicht) + 6 stale interne Alt-Links gefixt (5589cd2)
- Changed: **compare:** cmp.metaTitle/metaDesc nativ in 32 Sprachen (Compare-Hub-Meta) (23c370c)
- Fixed: **tests:** 5 vorbestehende Test-Fehler behoben (RE-Kontinent, forecast-nowcast, warnings-coords, climate-L2-Cache-Isolation) (d0d0d93)
- Changed: **urls:** 11 weitere App-View/Hub-URLs auf beschreibende weather-Pfade (IT-U4/U5) (624a9e1)
- Changed: **urls:** 8 App-View-URLs auf beschreibende Pfade (map→weather-map, outlook→16-day-forecast, longrange→long-range-forecast, travel→travel-weather, copilot→weather-copilot, pro→professional-weather, aviation→aviation-weather, history→weather-history) + 301-Redirects (f84afa3)
- Changed: **url:** /severe -\> /severe-weather (Pilot) mit 301-Redirect (URL-Umzug) (a1982c9)
- Changed: **titles:** beschreibendere SEO-Titel/H1 in 34 Sprachen (page.\*Title/Desc) (271bc30)
- Changed: ux/seo(nav): beschreibendere Menütexte in 34 Sprachen (nav.\* Labels) (f032a03)
- Changed: outlook.country\* Templates nativ in 32 Sprachen (per-Land-Outlook lokalisiert) (ea099ac)
- Changed: **app-views:** /outlook mehrsprachig (Hub + per-Land) + Tests; localizedViewMetadata titleFor/descFor (43f48a1)
- Changed: **app-views:** /pro mehrsprachig + Tests (localizedViewMetadata verallgemeinert) (b280afc)
- Changed: **app-views:** Mehrsprachigkeit-Rollout auf longrange/severe/aviation/travel/copilot/map (cb0128d)
- Changed: **app-views:** Mehrsprachigkeit-Pilot /hourly (lokalisierte SSR + reziprokes hreflang) (88fd19a)
- Changed: **beach/ski:** faqQ4 nativ in 32 Sprachen (beach/ski-locales regeneriert) (dfd33a6)
- Changed: **beach/ski:** 4. wertvolle FAQ (Timing/Bedingungen+Sicherheit) EN+DE (7ef5233)
- Changed: seo(map)+i18n: map 'echtes Radar?'-E-E-A-T-FAQ + DE-Fix; AQI-Hub 32-Sprachen-Lokalisierung (dad714c)
- Changed: **hubs:** countries/cities Kannibalisierung entschärft (d469d0b)
- Changed: **views:** Air-Quality-Hub, history-Intent, METAR/TAF-Definitionen, best-time Ad-Dichte (3ea8aea)
- Changed: native 32-Sprachen-Übersetzung der neuen Keys (Maps-Lese-Guide/FAQ, Footer-Layer, Pollen-Hub) (1410dd0)

## 2026-07-17 (pre-versioning) — 2026-07-17

- Changed: **views:** weather-records All-Time-Routing, severe Warnstufen-FAQ, Footer alle 5 Maps-Layer, climate-Tiefe (53f6c84)
- Changed: **views:** Maps-Tiefe+FAQ-Dedup, AQI/Pollen-Dataset-LD, Pollen-Hub, Home-OG-ImageObject, Outlook-Pro-Land-Metadata (5168657)
- Fixed: **shell:** App-Marke im Mobil-Header + Stadtname nicht mehr abgeschnitten + BrandMark ans Favicon (8319c06)
- Fixed: **icons:** App-/PWA-Icon (pwa-icon.svg) ans Tab-Favicon angeglichen (23dec2e)
- Added: **dashboard:** 'Bestes Wetter heute' zeigt jetzt fixe 7 Eintraege (19b61c0)
- Fixed: **dashboard:** 'Staedte in der Naehe' nicht mehr fast leer bei gleichmaessigem Wetter (7bf17be)
- Changed: **P1-fix:** air-quality/pollen Metadata-Probe zurueckgenommen (Divergenz-Risiko) (e52de69)
- Changed: **proxy+P4:** un-praefixierte Canonical/App-View-URLs fuer en/Googlebot mit 200 statt 307 (e2a177c)
- Changed: **P1:** Fallbacks vor Thin-Indexierung schuetzen (noindex bei Datenausfall) (61dfa49)
- Changed: **compare-hub:** fehlenden hreflang-Cluster ergaenzt (im Deep-Audit gefunden) (c8f29d9)
- Changed: **app-views:** sichtbare, lokalisierte Breadcrumbs auf allen App-Views (7d38c04)
- Fixed: **i18n:** Region-Hub-Breadcrumb/H1 nutzte englischen Laendernamen (11b50a3)
- Fixed: **i18n:** sichtbarer About-Text sagte in ALLEN Sprachen '30 languages' statt 34 (742b938)
- Tests: **i18n:** End-to-End-Aufloesung im FAQ-Coverage-Test (f8cd9d9)
- Changed: **i18n:** FAQ-Hubs + AQI/Pollen-Quellen nativ in alle 32 Restsprachen (12a431a)
- Changed: **polish:** Sprachzahl-Konstante, /pro-ViewExplore, history datasetLd, robots, legal (Rec 10) (72e4d65)
- Changed: **per-view:** AQI/Pollen H2+Quellen, Home softwareAppLd, News Links+OG (It5) (88b9463)
- Changed: **deep-tier:** weather-records Links+FAQ, outdoor OG-Eyebrow, /faq FreshnessNote (Rec 6) (4f3d667)
- Changed: **hubs:** FAQPage auf alle Index-Hubs (Rec 7) (eadf7a0)
- Changed: **app-views:** Freshness-Signale (Rec 8) (afbf950)
- Changed: **app-views:** x-default+en hreflang cluster für alle App-Views (Rec 5) (b34c79c)
- Fixed: **seo:** give /hourly its own H1 via PageHeading — not a duplicate in the shared ViewIntro (8dada31)
- Fixed: **seo:** generalize the upstream retry to snow + history fetchers too (58d7c0d)

## v1.9.25 — 2026-07-17

- Performance: **seo:** extend the shared-Redis climate L2 to getClimateBriefDirect too (5040520)

## v1.9.24 — 2026-07-17

- Performance: **api:** coordinate-keyed shared-Redis cache for client weather /api routes (v1.9.24 · P3) (6098c14)

## v1.9.23 — 2026-07-17

- Performance: **seo:** shared-Redis caching for climate briefs, country grids + static place lists (29918d6)

## v1.9.22 — 2026-07-17

- Performance: **seo:** cache country/activity ranking briefs in shared Redis (cc4f307)

## v1.9.21 — 2026-07-17

- Fixed: **seo:** country rankings show ALL cities, not just 2 — use gap-tolerant getBriefsSparse (03b6a20)

## v1.9.20 — 2026-07-17

- Fixed: **seo:** resolve the 4 P0 bugs from the deep SEO evaluation + refresh the report (71fb2cc)

## v1.9.19 — 2026-07-17

- Fixed: **seo:** history + best-time pages resolve Intl-vs-Java slug mismatches too (562814e)

## v1.9.18 — 2026-07-17

- Fixed: **seo:** country hub + breadcrumb no longer 404 on Intl-vs-Java slug mismatch (030f620)

## v1.9.17 — 2026-07-17

- Fixed: **seo:** never render a bare-title weather page — self-heal + robust resolution (d824740)

## v1.9.15 — 2026-07-17

- Fixed: **seo:** resolve curated travel destinations so AQI/pollen/weather pages never 404 (e578f77)

## v1.9.14 — 2026-07-16

- Fixed: **pollen:** retry the air-quality fetch + Java-cache it so pollen pages stop rendering empty (0f6f1a7)

## v1.9.13 — 2026-07-16

- Performance: **cache:** 3 latency-audit levers — Redis shared ISR cache, cache-warming cron, forecast-passthrough cache (689f88e)

## v1.9.12 — 2026-07-16

- Fixed: **city:** retry the MET Norway fallback so city weather pages never render empty (bd7efaf)

## v1.9.11 — 2026-07-16

- Fixed: **country:** raise the upstream query cap so ALL city temps load (not just ~35) (d06d3cc)

## v1.9.10 — 2026-07-16

- Fixed: **flags:** retry flag loads up to 4× + serve them cache-first in the SW (250390f)

## v1.9.9 — 2026-07-16

- Performance: **flags:** cache the bundled country-flag SVGs "forever" (immutable) (925714c)

## v1.9.8 — 2026-07-16

- Fixed: **countries:** stop the /countries grid baking empty + make the country query ~1400× faster (55fb63c)
- Added: **i18n:** groundwork for new locales — English fallback for inline strings (ce299dd)

## v1.9.7 — 2026-07-16

- Performance: **climate:** cache the ERA5 archive at the Java layer + parallelize the trend pull (4e44360)
- Added: **search:** micro-states complete — AD/MC/LI/SM/VA/Kosovo (ca2b4cc)

## v1.9.6 — 2026-07-16

- Fixed: **theme:** make the wind compass + dial instruments theme-aware for the light design (2e374ff)

## v1.9.5 — 2026-07-16

- Added: **forecast:** pin backend hourly/daily labels to the place's IANA zone (DST-correct) (f5e4629)

## v1.9.4 — 2026-07-16

- Added: **theme:** theme-aware accent palette so status/metric colours stay readable in light mode (a0572db)

## 2026-07-16 (pre-versioning) — 2026-07-16

- Fixed: **time:** use the place's authoritative IANA timezone for the live clock (DST-correct) (f2d77d3)
- Fixed: **theme:** make text readable in BOTH themes (dark: coupling, light-mode scrim + tokens) (508373e)
- Fixed: **best-time:** resilient climatology — no blank page when ERA5 is throttled (a3780c0)
- Performance: **seo:** stop materializing the ~4M compare-pair set on every /compare render + parallelize oktoberfest N+1 (a4cb508)
- Fixed: **seo:** bound pickForKey walk — infinite loop that 504'd the whole site (fc12421)

## 2026-07-15 (pre-versioning) — 2026-07-15

- Performance: **best-time:** memoize hot per-render place reads to cut dynamic warm latency (9092d43)
- Maintenance: **ops:** cache-warming script + save the production latency audit (d52f38a)
- Performance: **weather:** fetch forecast in parallel with the place-pool DB queries (0864330)
- Performance: **best-time:** stream heavy climatology behind Suspense for fast TTFB (7b14f63)
- Performance: **ssr:** bound upstream weather fetches — timeout + concurrency + circuit breaker (83a52ab)
- Added: **seo/data:** Java api as the sole mandatory data tier — remove node-postgres from web (223c61f)
- Added: **mobile/i18n:** fill 122 app-chrome keys × 27 locales + lt register, fa digits (36ce365)
- Fixed: **web/i18n:** translate copilot swim replies (27 langs) + native single-string fixes (7d608ec)
- Maintenance: **release:** bump versions for the app-state Java migration (Iter D) (c91d815)
- Added: **seo-store:** Java persistence for the GSC/AdSense history store (Iter D) (e80363d)
- Added: **appstate:** route Next.js app-state + map through Java (Java-primary, pg fallback) (7cb7a64)
- Maintenance: **release:** bump versions for the SEO→Java data-tier migration (63eb4a0)
- Tests: **seo:** complete sitemap-source db/seo mock (compare-pairs deps) (172a071)
- Changed: **seo:** revert force-dynamic build workaround — pages back to SSG/ISR (0f7518c)
- Added: **seo:** remove the ~2.3 GB in-memory world-places set — fully Java-primary (93a3c6e)
- Changed: **seo:** migrate cities/countries/search off in-memory + restore ISR config (940142f)
- Changed: **seo:** migrate sitemap-source + resolve-city-server off in-memory locations (28a45ce)
- Changed: **seo:** migrate the core weather pages off in-memory locations (b9f4f34)
- Changed: **seo:** migrate airport/event-weather/news/compare pages off in-memory (99137dc)
- Changed: **seo:** migrate city-leaf pages (aq/pollen/faq/outdoor/history/climate) off in-memory (281725f)
- Changed: **seo:** migrate country-hub pages off in-memory locations (202eae1)
- Changed: **seo:** BestTimeView → async Java-primary resolution (5743ea5)
- Changed: **seo:** CitySuggestions → async db/seo + add looseCitySlug facade fn (115227c)
- Added: **ext:** Java /ext/data passthrough for IP-geo + national warning feeds (65e959a)
- Changed: **seo:** RegionHub + NearbyCityLink → async Java-primary db/seo (e9f3a21)
- Changed: **seo:** migrate explore + city/country SEO components off the in-memory set (df3714e)
- Changed: **seo:** repoint pure-only callers to dataset-free place-format (9a0f713)
- Added: **seo:** complete Java-primary db/seo facade + dataset-free place-format (5a0c381)
- Added: **seo:** Java-primary data tier — /api/v1/places + external-API routing (6c76660)

## v1.9.3 — 2026-07-15

- Fixed: **hourly:** show the visitor's own city, not the London example, once located (145ee22)

## v1.9.2 — 2026-07-15

- Fixed: **seo:** pollen coverage by coordinate + sitemap runtime robustness (2ca04f1)

## 2026-07-14 (pre-versioning) — 2026-07-14

- Fixed: **build:** getBriefsDirect/getBriefsSparse im Constrained-Build gaten (f4e2d47)
- Fixed: **build:** OG-/Icon-Bild-Routen force-dynamic (satori-Build-Hang) (6c0321f)
- Fixed: **build:** explore-Ranking im Constrained-Build via mockRank (kein Live-Fetch) (3c316d7)
- Performance: **seo:** topCitiesOf-Länderindex + Build-/Typ-/Timeout-Fixes (0aa3192)
- Docs: **web/seo:** visuelle Gesamtbewertung nach 10 SEO-Iterationen (b84c29f)
- Fixed: **web/sec:** push/send Bearer-Vergleich in konstanter Zeit (69ea59f)
- Fixed: **sec/db:** kein Default-DB-Passwort in Prod + TLS-Cert-Pruefung an (489937e)

## v1.7.42 — 2026-07-14

- Added: **web/seo:** SERP-Hygiene, LD-Audit, Provenienz, CWV-Segmentierung, data-nosnippet — 48 Tests (37e82e1)

## v1.7.41 — 2026-07-14

- Added: **web/seo:** wahrheitsgemaesses Sitemap-lastmod + kontextabhaengige Discovery-Links, 15 Tests (fb38d75)

## v1.7.40 — 2026-07-14

- Added: **web/ssr:** SSR-Fallbacks fuer App-Views + barrierefreie Chart/Karten-Tabellen, 10 Tests (7647029)

## v1.7.39 — 2026-07-14

- Added: **web/seo:** hreflang-/Canonical-Graph-Validator, 17 Tests (48678e8)

## v1.7.38 — 2026-07-14

- Added: **web/seo:** Index-Lifecycle-Zustandsmodell mit Hysterese, 16 Tests (d298738)

## v1.7.37 — 2026-07-14

- Added: **web/seo:** dynamischer Index Value Score + Tiers A/B/C/D, 11 Tests (97fa52d)

## v1.7.36 — 2026-07-14

- Added: **web/consensus:** Modellvergleich + transparente Prognosekonfidenz, 13 neue Tests (2bbeba9)

## v1.7.35 — 2026-07-14

- Added: **web/insights:** datengetriebene Wetter-Insight-Engine + SSR-Sektion, 14 Tests (0a6e11c)

## v1.7.34 — 2026-07-14

- Added: **web/seo:** Query-Intent-Ownership-Registry — Anti-Kannibalisierung, 17 Tests (5d4c635)

## v1.7.33 — 2026-07-14

- Tests: **web/db:** Push-Subscription-Store fail-soft — 8 Tests (cc176e4)

## v1.7.32 — 2026-07-14

- Tests: **web/db:** Map-Places-Selektion — 5 Tests (a68c27c)

## v1.7.31 — 2026-07-14

- Tests: **web/db:** place-feedback Store — 5 Tests (9d32f8a)

## v1.7.30 — 2026-07-14

- Tests: **web:** api-stats Akkumulation + Flush-Recovery — 7 Tests (c093b68)

## v1.7.29 — 2026-07-14

- Tests: **web/seo:** Hub-Locale-Praedikate — 16 Tests (6ec31e5)

## v1.7.28 — 2026-07-14

- Tests: **web:** flugwetter-fields Query + Level-Abdeckung — 4 Tests (eafe1bb)

## v1.7.27 — 2026-07-13

- Tests: **web:** longrange-fields Query-Builder — 4 Tests (847e764)

## v1.7.26 — 2026-07-13

- Fixed: **web:** severe-fields Test-Token-Regex erlaubt Drucklevel-Felder (21fda40)

## v1.7.25 — 2026-07-13

- Tests: **web:** severe-fields Query-Builder — 2 Tests (9a57c9c)

## v1.7.24 — 2026-07-13

- Tests: **web:** climate-fields Query-Builder — 4 Tests (dce924b)

## v1.7.23 — 2026-07-13

- Tests: **web/warnings:** Warn-Dispatch Routing + Fallback + Merge — 10 Tests (d519bac)

## v1.7.22 — 2026-07-13

- Tests: **web/seo:** /best-time-to-visit-Hub Metadata + JSON-LD — 3 Tests (d4299cc)

## v1.7.21 — 2026-07-13

- Tests: **web/seo:** /ski-Hub Metadata + JSON-LD — 3 Tests (440b973)

## v1.7.20 — 2026-07-13

- Tests: **web/seo:** /beach-Hub Metadata + JSON-LD — 7 Tests (23e85c2)

## v1.7.19 — 2026-07-13

- Tests: **web/seo:** faqx Platzhalter-Substitution — 5 Tests (1a4a5e3)

## v1.7.18 — 2026-07-13

- Tests: **web/seo:** AQI/Pollen-Page-Labels — 5 Tests (002c4d5)

## v1.7.17 — 2026-07-13

- Tests: **web/seo:** viewMetadata-Builder — 3 Tests (721fb19)

## v1.7.16 — 2026-07-13

- Tests: **web/db:** DB-Env-Parser — 8 Tests (b4f0495)

## v1.7.15 — 2026-07-13

- Tests: **web/seo:** continentAccent Präzedenz-Mapping — 4 Tests (40a4a72)

## v1.7.14 — 2026-07-13

- Changed: test+fix(web/warnings): finalize mutierte Eingabe — 11 Tests (8a239fc)

## v1.7.13 — 2026-07-13

- Changed: test+fix(web/seo): countryName warf bei malformed Code — 8 Tests (de05bba)

## v1.7.12 — 2026-07-13

- Tests: **web/warnings:** Warn-Feed HTTP-Cache — 10 Tests (8656571)

## v1.7.11 — 2026-07-13

- Tests: **web/seo:** City-FAQ-Generator — 10 Tests (594fa7b)

## v1.7.10 — 2026-07-13

- Tests: **web/seo:** noindex-Gate seoRobots festgenagelt — 6 Tests (940966e)

## v1.7.9 — 2026-07-13

- Tests: **web:** Web-Push base64url-Dekodierung — 7 Tests (832723a)

## v1.7.8 — 2026-07-13

- Tests: **web:** oktoberfest-server Aggregation + never-throws — 12 Tests (cae7a2f)

## v1.7.7 — 2026-07-13

- Tests: **web:** climate-server Cache + Retry-Backoff — 11 Tests (85c4d5e)

## v1.7.6 — 2026-07-13

- Tests: **web:** pagePlaceStore external store — 6 Tests (484e22a)

## v1.7.5 — 2026-07-13

- Maintenance: **web:** Version-Bump auf v1.7.5 (Map-Client-Tests) (a302b97)
- Tests: **web:** Map-Client-Fetcher — 8 Tests (fetch gemockt) (612976a)

## v1.7.4 — 2026-07-13

- Tests: **web:** Integrität der generierten City-Pools — 10 Tests (2bcf6ad)

## v1.7.3 — 2026-07-13

- Tests: **web:** Pro-Forecast-Feldlisten + Query-Fragment — 5 Tests (81d6b5b)

## v1.7.2 — 2026-07-13

- Tests: **web/e2e:** Playwright-Smoke für SSR-Explore-Sektionen (5d183d6)

## v1.7.1 — 2026-07-13

- Changed: test+harden(web/ads): adblock — 11 Tests, {brand}-Leck vorgebeugt (fb8dd22)

## v1.7.0 — 2026-07-13

- Tests: **web/seo:** Sitemap-Chunk-Mathematik + hreflang-Routing — 14 Tests (d183355)

## v1.6.99 — 2026-07-13

- Tests: **web/db:** Postgres-Resolver-Logik gemockt — 18 Tests (db5cf8e)

## v1.6.98 — 2026-07-13

- Changed: test+fix(web/seo): curatedSlug-Transliteration + nearbyDestinations-Clamp (e82a581)

## v1.6.97 — 2026-07-13

- Tests: **web/seo:** Oktoberfest-Datumslogik — Regressionsnetz, 6 Tests (0e33986)

## v1.6.96 — 2026-07-13

- Tests: **web/ads:** Consent-Mode-v2-Bridge — GDPR-Invarianten (jsdom), 8 Tests (85f0fa0)

## v1.6.95 — 2026-07-13

- Changed: test+fix(web/seo): pollenRank(NaN) zeigte Maximalrisiko statt "keine Daten" (0b3652a)

## v1.6.94 — 2026-07-13

- Tests: **web/ads:** fail-closed Ad-Gate abgesichert — Env-Matrix, 7 Tests (3c34980)

## v1.6.93 — 2026-07-13

- Tests: **web/seo:** a11y-Regressionsnetz (axe) für Explore-Sektionen (dbd1603)

## v1.6.92 — 2026-07-13

- Changed: test+fix(web): spreadPool erzeugte Duplikate bei n\>len — Fuzz-Test fand es (19b52d8)

## v1.6.91 — 2026-07-13

- Changed: test+fix(web): Nearby isDistrict flaggte Datum-Städte falsch (596bc15)

## v1.6.90 — 2026-07-13

- Changed: test+harden(web): Auth-Gate stats-auth — 9 Tests, 1 Schwäche + Härtung (e8281f9)

## v1.6.89 — 2026-07-13

- Changed: test+harden(web/seo): Verifizierungs-Token trimmen + testbar (08fdd1d)

## v1.6.88 — 2026-07-13

- Changed: test+fix(web/seo): OG-Eyebrow für Airport/FAQ tatsächlich anzeigen (755122e)

## v1.6.87 — 2026-07-13

- Changed: test+refactor(web/seo): Link-Inventar in testbares Modul + 12 Tests (b08c439)

## 2026-07-13 (pre-versioning) — 2026-07-13

- Tests: **web/seo:** IndexNow-Test-Fetch-Mocks sauber typisiert (kein any) (ef492d4)

## v1.6.86 — 2026-07-13

- Changed: test+fix(web/seo): IndexNow-Tests decken 2 Schwächen auf — behoben (83b91b7)

## v1.6.85 — 2026-07-13

- Docs: **seo:** Report final — alle 6 Gruppen sehr gut, Empfehlungen abgehakt (8de259a)
- Added: **web/seo:** Helpful-Content-Guard + Staged-Release-Runbook (bb49606)

## v1.6.84 — 2026-07-13

- Performance: **web:** Resource-Hints für Ad-/Analytics-Origins (6a551d0)

## v1.6.83 — 2026-07-13

- Added: **web/seo:** Off-Page-Enabler — GSC/Bing-Verifizierung + IndexNow (ce9ad38)

## v1.6.82 — 2026-07-13

- Added: **web/seo:** Trust/Legal aufgewertet — interne Links + ContactPage-LD (913698e)

## v1.6.81 — 2026-07-13

- Docs: **seo:** visuelle Bewertung nach Iteration 1-3 gesamtaktualisiert (933fdfc)
- Added: **web/seo:** OG-Karten für Airport- & FAQ-Seiten (886ea58)

## v1.6.80 — 2026-07-13

- Docs: **seo:** Bewertung aktualisiert — Homepage & App-Views auf sehr gut (f2558ed)
- Added: **web/seo:** App-Views crawlbar vertieft — ViewExplore-Linksektion (778e140)

## v1.6.79 — 2026-07-13

- Added: **web/seo:** Homepage crawlbar — SSR-Explore-Sektion + Meta/JSON-LD (4146f0d)

## v1.6.78 — 2026-07-12

- Fixed: **web/seo:** Muttersprachler-Review der nicht-lateinischen App-View-Locales (e3ef402)

## v1.6.77 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Persisch – ALLE 34 Locales komplett (e41aac2)

## v1.6.76 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Arabisch (054cecb)

## v1.6.75 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Koreanisch (ee00b87)

## v1.6.74 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Chinesisch (e93d193)

## v1.6.73 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Japanisch (bd3662f)

## v1.6.72 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Vietnamesisch (c5de07d)

## v1.6.71 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Türkisch (872f58b)

## v1.6.70 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Isländisch (9ce6749)

## v1.6.69 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Katalanisch (e29f9ac)

## v1.6.68 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Litauisch (18e88c0)

## v1.6.67 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Lettisch (da69850)

## v1.6.66 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Estnisch (9811430)

## v1.6.65 — 2026-07-12

- Maintenance: **web:** .next-Cache vor jedem dev/build automatisch löschen (c12afee)

## v1.6.64 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Slowenisch (55036cf)

## v1.6.63 — 2026-07-12

- Added: **web/seo:** Oktoberfest – Orte-Liste (Bayern-Städte, Seen, Nachbarregionen) (2874e66)

## v1.6.62 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Kroatisch (f0cd959)

## v1.6.61 — 2026-07-12

- Added: **web/seo:** Oktoberfest-Tageskarten moderner (getönter Icon-Chip, Hover, größere Temp) (2df46a8)

## v1.6.60 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Bulgarisch (f74f4d6)

## v1.6.59 — 2026-07-12

- Fixed: **web/seo:** Oktoberfest-Hero – Brezn neben Bier, Fahne aufs Zelt, Höhe gedeckelt (697e99f)

## v1.6.58 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Ungarisch (4976b97)

## v1.6.57 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Finnisch (76f17d2)

## v1.6.56 — 2026-07-12

- Added: **web/i18n:** ICU-Plurals in t()-Schicht + Oktoberfest-Countdown darauf umgestellt (f6fc402)

## v1.6.55 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Norwegisch (2e22e2f)

## v1.6.54 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Dänisch (d43dbaf)

## v1.6.53 — 2026-07-12

- Added: **web/seo:** Oktoberfest – aufklappbares Tages-Detail (Böen/Sonne + Stunden bei Live) (cce6838)

## v1.6.52 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Tschechisch (e6d116d)

## v1.6.51 — 2026-07-12

- Added: **web/seo:** Oktoberfest – datengetriebene Packliste (efe61ee)

## v1.6.50 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Slowakisch (2482e50)

## v1.6.49 — 2026-07-12

- Added: **web/seo:** Oktoberfest – fest-spezifisches OG-Bild (bayrische Social-Card) (1a632b6)

## v1.6.48 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Griechisch (f95a1a9)

## v1.6.47 — 2026-07-12

- Added: **web/seo:** Oktoberfest – "Gut zu wissen"-Karte (Anstich, Zeltzeiten, Maß, Eintritt) (b7df18b)

## v1.6.46 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Schwedisch (9729f8e)

## v1.6.45 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Rumänisch (487e836)

## v1.6.44 — 2026-07-12

- Added: **web/seo:** Oktoberfest – "Bester Tag"-Empfehlung im Tages-Raster (122c22b)

## v1.6.43 — 2026-07-12

- Added: **web/seo:** Oktoberfest – Wochenende-vs-Werktag-Wettervergleich (592eb9a)

## v1.6.42 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Ukrainisch (0f84d78)

## v1.6.41 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Russisch (e28aad3)

## v1.6.40 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review Finnougrisch/Baltisch/Griechisch/Türkisch (b795c4d)

## v1.6.39 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Polnisch (05c6c01)

## v1.6.38 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review Germanisch/Nordisch (8284568)

## v1.6.37 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Niederländisch (53b0c1a)

## v1.6.36 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review CJK + Vietnamesisch (3e4a88a)

## v1.6.35 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review Romanisch (Numerus-Bruch + rum. „de") (62e7443)

## v1.6.34 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Portugiesisch (cdb77d8)

## v1.6.33 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review Slawisch (Zahl-Nomen-Kongruenz bei {area}=42) (980fbe6)

## v1.6.32 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Italienisch (9b09c71)

## v1.6.31 — 2026-07-12

- Fixed: **web/i18n:** Oktoberfest – Native-Review Arabisch (Zahl-Nomen-Kongruenz / Tamyiz) (137ce0e)

## v1.6.30 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Spanisch (454edd4)

## v1.6.29 — 2026-07-12

- Added: **web/seo:** App-View-Intros/FAQs – Lokalisierungs-Infra + Französisch (01b1604)

## v1.6.28 — 2026-07-12

- Added: **web/seo:** BreadcrumbList-LD auch für /pro (Konsistenz mit App-Views) (94580f8)

## v1.6.27 — 2026-07-12

- Added: **web/seo:** BreadcrumbList-LD für alle App-Views (c91001f)

## v1.6.26 — 2026-07-12

- Added: **web/seo:** OG-Bilder für Aktivitäts- + Karten-Layer-Seiten (47cbea2)

## v1.6.25 — 2026-07-12

- Added: **web/seo:** /hourly in die Sitemap aufgenommen (0dfa3bd)

## v1.6.24 — 2026-07-12

- Added: **web/seo:** /map /hourly /outlook /copilot gehärtet (SSR-Intro/FAQ, FAQPage/WebApplication-LD, OG) (cc4a44e)

## v1.6.23 — 2026-07-12

- Added: **web/seo:** /climate /history /longrange /severe /travel gehärtet (SSR-Intro/FAQ, FAQPage/WebApplication-LD, OG) (cbbe6df)

## v1.6.22 — 2026-07-12

- Added: **web/seo:** App-View-SEO-Infra + /aviation gehärtet (SSR-Intro/FAQ, FAQPage/WebApplication-LD, OG-Card) (0ecf500)

## v1.6.21 — 2026-07-12

- Added: **web/seo:** Oktoberfest – wärmster & nassester Tag im Raster hervorgehoben (41a1cea)

## v1.6.20 — 2026-07-12

- Added: **web/seo:** Oktoberfest – animierte Temperatur- & Regen-Trendgrafik über alle Fest-Tage (fb2c900)

## v1.6.19 — 2026-07-12

- Added: **web/seo:** /pro SEO-Härtung – SSR-FAQ + FAQPage/WebApplication-LD, OG-Card, crawlbarer Intro (057f752)

## v1.6.18 — 2026-07-12

- Added: **web/seo:** Oktoberfest – dedizierte, datenreiche Ansicht mit Tageswetter aller Wiesn-Tage (4708530)

## v1.6.16 — 2026-07-12

- Added: **web/seo:** 14-Tage-Variante zeigt exakt 14 Tage (Konsistenz) (7c22fe3)

## v1.6.15 — 2026-07-12

- Added: **web/seo:** Varianten-Inhalte – Morgen Wind/Gefühlt, Wochenend-Vergleich, Stunden-Tabelle (d2dda5a)

## v1.6.14 — 2026-07-12

- Added: **web/seo:** 14-Tage – einzigartiges, datengetriebenes Trend-Narrativ (75af393)

## v1.6.13 — 2026-07-12

- Added: **web/seo:** Varianten – hreflang-Fix + Geo-LD + variantenspezifische OG-Cards (79440cb)

## v1.6.12 — 2026-07-11

- Fixed: **web/config:** fehlendes experimental:{ wiederhergestellt + Turbopack/kein CPU-Cap (978107e)

## v1.6.11 — 2026-07-11

- Added: **web/seo:** variantenspezifische FAQ + FAQPage-JSON-LD je Zeitfenster (2e41f9d)

## v1.6.10 — 2026-07-11

- Added: **web/seo:** Stündlich-Ansicht – "nächste Regenpause"-Hinweis (8b9d093)

## v1.6.9 — 2026-07-11

- Added: **web/seo:** 14-Tage-Ansicht – Wind-Drift + Sonnenauf/-untergang-Drift (4cc2d2e)

## v1.6.8 — 2026-07-11

- Fixed: **web/seo:** Varianten-Diagramme über Client-Wrapper (500 behoben) + CPU-Cap lokal aufheben (97c7826)

## v1.6.7 — 2026-07-11

- Added: **web/seo:** praktische Diagramme je Prognose-Variante (ec879f4)

## v1.6.6 — 2026-07-11

- Added: **web/seo:** Prognose-Varianten entkoppeln – dedizierter Body je Fenster (31be751)

## v1.6.5 — 2026-07-11

- Added: **web/copilot:** Temperatur-Kurve mit Titel (Legende) + Hover-Tooltip (a4ae372)
- Added: **search:** German city districts searchable (GeoNames PPLX) (dbbf1e9)

## v1.6.4 — 2026-07-11

- Added: **web/dashboard:** 48h-Temperaturkarte mit Tagesabschnitts-Min/Max + Titel (f70d405)

## v1.6.3 — 2026-07-11

- Fixed: **web/ui:** Scroll-Kategorien mit weicher Rand-Ausblendung statt hartem Abschnitt (fa84157)

## v1.6.2 — 2026-07-11

- Added: **web/travel:** Reisekategorien in einer scrollbaren Zeile, kein Mehr/Weniger (1b6b980)

## v1.6.1 — 2026-07-11

- Added: **web/pro:** 48h-Temperaturkarte mit Tagesabschnitts-Min/Max + Titel (d6aca3c)

## v1.6.0 — 2026-07-11

- Added: **web/pro:** Profi-FAQ nativ in allen 35 Sprachen + Paritaetstest (ea16090)

## v1.5.99 — 2026-07-11

- Added: **web/pro:** Profi-FAQ – 11 weitere Sprachen (e4869e6)

## v1.5.98 — 2026-07-11

- Added: **web/pro:** fachliche FAQ unten im Profi-Board (Fundament + 8 Sprachen) (3bf9350)

## v1.5.97 — 2026-07-11

- Added: **web/pro:** zwei Rechteck-Anzeigen fuellen die freien Grid-Zellen (cfc2229)

## v1.5.96 — 2026-07-11

- Added: **web/pro:** Profi-Board in thematische Sektionen gliedern (2cb5f73)

## v1.5.95 — 2026-07-11

- Added: **web/pro:** Garten-Karte Feinschliff – Chips umbrechen, Frost kompakt (12dbcc2)

## v1.5.94 — 2026-07-11

- Added: **web/pro:** Garten-Karte im Profi-Board + i18n (35 Locales) (13f6e48)

## v1.5.93 — 2026-07-11

- Added: **web/pro:** Garten-Entscheidungshilfe – Datenschicht (Boden + Verdicts) (520c840)

## v1.5.92 — 2026-07-11

- Added: **web/ads:** Native In-Article-Anzeige auf bisher werbefreien SEO-Seiten (1bbaffc)

## v1.5.91 — 2026-07-11

- Added: **web/sitemap:** Guard warnt bei Chunks nahe Googles 50-MB/50k-Limit (1fcba25)

## v1.5.90 — 2026-07-11

- Added: **web/sitemap:** Travel-Verticals mit hreflang-Alternates + SEO-Index-Analyse (d34e8b0)

## v1.5.89 — 2026-07-11

- Added: **web/beach:** Strand-Liste vertieft — 631 → 685 Orte, 146 Länder (b93331b)

## v1.5.88 — 2026-07-11

- Added: **web/beach:** Strand-Liste vertieft — 563 → 631 Orte, 135 Länder (af668a0)

## v1.5.87 — 2026-07-11

- Added: **web/beach:** Strand-Liste weiter vertieft — 418 → 563 Orte, 127 Länder (b5e47a4)

## v1.5.86 — 2026-07-11

- Added: **web/beach:** Strand-Liste vertieft — 248 → 418 Orte, 104 Länder (8f39425)

## v1.5.85 — 2026-07-11

- Changed: **web/ui:** Export-Button des Stunden-Tabellen-Menüs lokalisiert (65e4199)

## v1.5.84 — 2026-07-11

- Changed: a11y+i18n(web/seo): SVG-Diagramm-aria-labels lokalisiert (3bca18f)

## v1.5.83 — 2026-07-11

- Changed: **web/seo:** Not-Found-Seitentitel der Vertical-Views lokalisiert (6469b78)

## v1.5.82 — 2026-07-11

- Added: **web/best-time:** Hub client-lokalisiert + modernisiert (2a58a94)

## v1.5.81 — 2026-07-11

- Changed: i18n+ui(web/seo): CityWeather-Varianten-Karte — „rain"/„wind" → sprachneutrale Icons (73455b0)

## v1.5.80 — 2026-07-11

- Added: **web/beach:** Beach-Hub an das robuste /ski-Muster angeglichen (ceb714c)

## v1.5.79 — 2026-07-11

- Added: **web/ski:** animierter Alpen-Hero für den Ski-Hub (e643f08)

## v1.5.78 — 2026-07-11

- Added: **web/ski:** Ski-Hub visuell modernisiert — Kontinent-Akzente, Badges, Grid (1d48af1)

## v1.5.77 — 2026-07-11

- Added: **web/ski:** Ski-Hub client-lokalisiert — Überschriften, Länder- & Stationsnamen (61a8dc1)

## v1.5.76 — 2026-07-11

- Added: **web/beach:** Hub lokalisiert + weltweite Strand-Liste erweitert (42ce248)

## v1.5.75 — 2026-07-11

- Fixed: **web/beach:** SeaTide-Tooltip normalisiert -0.0 m → 0.0 m (c881737)

## v1.5.74 — 2026-07-11

- Added: **web/cities:** Städte-Verzeichnis — visuelles Redesign nach UX-Feedback (9fa3204)

## v1.5.73 — 2026-07-10

- Changed: **web/hub:** fr dir.faqTitle „FAQ" → „Questions fréquentes" (f59f957)

## v1.5.72 — 2026-07-10

- Changed: **web/hub:** Native-Review der SEO-Hub-Strings — Griech./Türk./Ung./RTL/CJK (4d8282a)

## v1.5.71 — 2026-07-10

- Changed: **web/hub:** Native-Review der SEO-Hub-Strings — Slawische/Baltische Welle (efbd051)

## v1.5.70 — 2026-07-10

- Changed: **web/hub:** Native-Review der SEO-Hub-Strings — Germanische/Nordische Welle (31c442c)

## v1.5.69 — 2026-07-10

- Changed: **web/hub:** Native-Review der SEO-Hub-Strings — Romanische Welle (67e3cc3)

## v1.5.68 — 2026-07-10

- Added: **web/seo:** Städte-Verzeichnis /cities — indexierbarer City-Hub (f1741f2)

## v1.5.67 — 2026-07-10

- Added: **web/seo:** /compare-Hub — reicher, indexierbarer Vergleichs-Hub (c36840c)

## v1.5.66 — 2026-07-10

- Added: **web/pwa:** Raster-PNG-Icons 192/512 fürs Manifest (5c1bad9)

## v1.5.65 — 2026-07-10

- Added: **web/a11y+seo:** geteilte \<Breadcrumb\>-Komponente mit ol/li-Semantik (9153f48)

## v1.5.64 — 2026-07-10

- Added: **web/seo:** Footer verlinkt die 3 Index-Hubs + ski-Title entredundanziert (64918a7)

## v1.5.63 — 2026-07-10

- Added: **web/seo:** Leaf-Seiten verlinken die neuen Hubs im Breadcrumb (53ccbe0)

## v1.5.62 — 2026-07-10

- Added: **web/seo:** Index-Hubs /ski + /best-time-to-visit in 34 Sprachen (434a87d)

## v1.5.61 — 2026-07-10

- Added: **web/seo:** Strand-Index-Hub /beach — crawlbares Verzeichnis in 34 Sprachen (32a0884)

## v1.5.60 — 2026-07-10

- Added: **web/seo:** per-Page-OG-Karten auf lokalisierten aqi/pollen/country/best-weather (4770b5b)

## v1.5.59 — 2026-07-10

- Added: **web/seo:** Klima-Intro-Prosa-Pool von 4 auf 36 Varianten erweitert (9b0770c)

## v1.5.58 — 2026-07-10

- Fixed: **web/seo:** Forecast-Varianten nur ab 50k Einwohner indexieren (Audit-HIGH) (db37fcd)

## v1.5.57 — 2026-07-10

- Fixed: **web/seo:** weather-records ItemList nutzt City-Slug statt Rohnamen (e9a8e3f)

## v1.5.56 — 2026-07-10

- Fixed: **web/pwa:** theme-color je Farbschema (hell/dunkel) statt nur dunkel (f501764)

## v1.5.55 — 2026-07-10

- Added: **web/seo:** Speakable + primaryImageOfPage auf beach/ski/best-time (3adf5c1)

## v1.5.54 — 2026-07-10

- Fixed: **web/seo:** zu lange Title-Tags gekürzt (airport, weather-records) (0b4f52f)

## v1.5.53 — 2026-07-10

- Added: **web/seo:** ItemList mit numberOfItems + itemListOrder auf Ranking-Seiten (82b3e1e)

## v1.5.52 — 2026-07-10

- Added: **web/seo:** Dataset-Schema für Klima-Normalen + Wetter-Rekorde (433be9a)

## v1.5.51 — 2026-07-10

- Added: **web/seo:** per-Page-OG-Karten für aqi/pollen/country/best-weather/records/event/compare (475af6e)

## v1.5.50 — 2026-07-10

- Added: **web/seo:** per-Page-OG-Karten für beach/ski/best-time (2a4bd99)

## v1.5.49 — 2026-07-10

- Fixed: **web/a11y+seo:** Breadcrumb-aria-label auf lokalisierten Seiten übersetzt (872b25e)

## v1.5.48 — 2026-07-10

- Fixed: **web/seo:** Beste-Reisezeit-Link auf allen Sprachen der Städteseite (3b3fe9b)

## v1.5.47 — 2026-07-10

- Added: **web/seo:** Organization-Graph — contactPoint, Logo-Maße, konfigurierbares sameAs (1b9224a)

## v1.5.46 — 2026-07-10

- Fixed: **web/seo:** Startseite bekommt hreflang-Cluster + crawlbares H1 (afdf435)

## v1.5.45 — 2026-07-10

- Fixed: **web/seo:** hreflang-Cluster für beach/ski/best-time/activity korrekt (Audit-Bug #2) (67b2266)

## v1.5.44 — 2026-07-10

- Added: **web/seo:** Wetterkarten-Seiten (/maps/\*) in allen 34 Sprachen nativ lokalisiert (ddf6864)

## v1.5.43 — 2026-07-10

- Added: **web:** Sonnen-Karte — echte Sonne, modellierte Wolken, Countdown bis Sonnenuntergang (a47be10)

## v1.5.42 — 2026-07-10

- Fixed: **web:** Metrik-Karten schneiden Einheiten nicht mehr ab (Wind/Druck/Sicht) (7306240)

## v1.5.41 — 2026-07-10

- Fixed: **web:** 15-Tage-Vorhersage schneidet nichts mehr ab bei allen Fenstergrößen (db259b5)

## v1.5.40 — 2026-07-10

- Added: **web/seo:** Beliebte-Reiseziele-Übersetzung (34 Spr.) + Footer-Rotation erweitert (aea0405)

## v1.5.39 — 2026-07-10

- Added: **web/seo:** Best-Time — 'Beliebte Reiseziele weltweit' (shuffelnd) + Mid-Ads (aec8bb3)

## v1.5.38 — 2026-07-10

- Added: **web/seo:** Best-Time Verdict-Karte veredelt (v1.5.38, Iter. 2) (7ce92b2)

## v1.5.37 — 2026-07-10

- Added: **web/seo:** Best-Time Komfort-Wert als animierter Ring-Dial (v1.5.37, Iter. 1) (3605a0b)

## v1.5.36 — 2026-07-10

- Fixed: **web/seo:** Best-Time-Vorschläge = bedeutende Städte des Landes statt Weiler (4fccb43)

## v1.5.35 — 2026-07-10

- Added: **web/seo:** NearbyCityLink in allen 34 Sprachen (4f2b84d)

## v1.5.34 — 2026-07-10

- Fixed: **web/seo:** Beach + Ski — Ortsname/Land + NearbyCityLink lokalisiert (26e93c0)

## v1.5.33 — 2026-07-10

- Fixed: **web/seo:** Best-Time — Ortsname + NearbyCityLink lokalisiert (3bd9dd1)

## v1.5.32 — 2026-07-10

- Fixed: **web/seo:** Best-Time Regen-Chart in eigene volle Zeile + Ad im alten Platz (d421ec6)

## v1.5.31 — 2026-07-10

- Fixed: **web/i18n:** weitere fa/ar Ziffern-Leaks in SEO-Labels normalisiert (ac6a013)

## v1.5.30 — 2026-07-10

- Fixed: **web/i18n:** persische Ziffern in fa auf westlich normalisiert (a4acd0f)

## v1.5.29 — 2026-07-10

- Maintenance: **web/i18n:** automatisiertes Übersetzungs-Review-Tool + App-weiter Scan (74cbc5f)

## v1.5.28 — 2026-07-10

- Added: **web/seo:** Ski komplett in allen 34 Sprachen (Baltic ergänzt) (223c7a3)

## v1.5.27 — 2026-07-10

- Added: **web/seo:** Ski in 27 Sprachen + Übersetzungs-Review-Tool (de65ced)

## v1.5.26 — 2026-07-10

- Added: **web/seo:** Strand in 32 Sprachen + Ski lokalisierbar + Deutsch (9eb8d32)

## v1.5.25 — 2026-07-10

- Added: **web/seo:** Strandwetter-Seite lokalisierbar + Deutsch (1c902a3)

## v1.5.24 — 2026-07-10

- Added: **web/seo:** Best-Time in 32 weiteren Sprachen (alle SEO-Sprachen nativ) (df0f9ec)

## v1.5.23 — 2026-07-10

- Added: **web/seo:** Best-Time lokalisierbar + Deutsch (c3e270e)

## v1.5.22 — 2026-07-10

- Added: **web/seo:** Best-Time — Namensgleichheit in Route + Tooltips + Städtevorschläge (b2d0120)

## v1.5.21 — 2026-07-10

- Added: **web/seo:** Tooltips + Nachbar-Ziele auf Beach/Ski (107f450)

## v1.5.20 — 2026-07-10

- Added: **web/seo:** Ski — Lawinenwarnstufe + Höhen-/Bergprofil (92fdbbf)

## v1.5.19 — 2026-07-10

- Added: **web/seo:** stündliche Meerestemperatur- & Gezeiten-Kurve am Strand (c9b0efc)

## v1.5.18 — 2026-07-09

- Added: **web/seo:** Best-Time für Urlaubsinseln/-regionen (Bali, Mallorca, …) (7d178b8)

## v1.5.17 — 2026-07-09

- Added: **web/seo:** Ski-Seite modernisiert — Alpen-Szene + mehr Daten (072a83b)

## v1.5.16 — 2026-07-09

- Added: **web/seo:** Strandwetter-Seite mit animierter Strand-Szene + tiefe Daten (2547fb6)

## v1.5.15 — 2026-07-09

- Added: **web/seo:** Beste-Reisezeit-Seite mit echten Daten + tiefer Analyse (8400e42)

## v1.5.14 — 2026-07-09

- Added: **web/seo:** Aktivitäts-Icons & Identität für Best-Weather-Rankings (03b73a3)

## v1.5.13 — 2026-07-09

- Tests: **web:** Flag-Renderer + Flaggen-Bündel abdecken (a35a25e)

## v1.5.12 — 2026-07-09

- Docs: **web:** Changelog neu generiert (7622eeb)
- Fixed: **web:** Länderflaggen lokal bündeln → alle Flaggen sofort beim Öffnen, kein Kürzel-Fallback (fd6f8df)

## v1.5.11 — 2026-07-09

- Docs: **web:** Changelog neu generiert (79aff1d)
- Added: **web/seo:** FAQ professionell & distinkt — Messwert-, Guidance- & Erklär-Antwort, 34 Sprachen (c6ae864)

## v1.5.10 — 2026-07-09

- Added: **web/seo:** AQI-Trend mit Hover-Tooltip + professioneller Wert-Marker auf der Skala (b8d1399)

## v1.5.9 — 2026-07-09

- Docs: **web:** Changelog neu generiert (08bbb94)
- Added: **web/seo:** „Weltweit"-Liste rotiert bei jedem Refresh + touristische Inseln/Ziele (7115bc5)

## v1.5.8 — 2026-07-09

- Docs: **web:** Changelog neu generiert (95bfae6)
- Added: **web/seo:** Pollen-Weltliste = 12 diverse EU-Urlaubsziele (je 1 Land) — hochwertiger (fccb64a)

## v1.5.7 — 2026-07-09

- Added: **web/seo:** Pollen-Seite — klickbare Städtelisten (Land + weltweit) mit Pollen-Bewertung (f2fd278)

## v1.5.6 — 2026-07-09

- Added: **web/seo:** AQI-Seite — klickbare Städtelisten (Land + weltweit) mit AQI-Bewertung (c874a29)

## v1.5.5 — 2026-07-09

- Docs: **web:** Changelog neu generiert (e5c3224)
- Fixed: **web/seo:** AQI/Pollen lösen jeden Ort auf wie die Wetterseite — kein 404-Mismatch (9c60885)

## v1.5.4 — 2026-07-09

- Added: **web/seo:** Pollen-Seite modernisiert — 4-Tage-Ausblick + Stundenverlauf (0024405)

## v1.5.3 — 2026-07-09

- Added: **web/seo:** Luftqualitäts-Seite modernisiert — EU-AQI, 24-h-Trend, Schadstoff-Spitzen (81a663f)
- Added: **accuracy:** integrate radar nowcast into /api/forecast near-term precip (Topic A iter 2) — web v1.5.3 (dee11f3)

## v1.5.2 — 2026-07-09

- Docs: **web:** Changelog neu generiert (825cff0)
- Fixed: **web/seo:** lokalisierte Landing-Seiten für air-quality/pollen/best-weather → kein 404 im Menü (d82ca35)
- Added: **accuracy:** nowcast-blend algorithm (Topic A iter 1) — web v1.5.2 (b187cfd)

## v1.5.1 — 2026-07-09

- Docs: **web:** Changelog neu generiert (9cf44cc)
- Added: **web/seo:** rotierende „Weltweit"-Städteliste auf allen Städteseiten + Varianten (5cb6efb)
- Added: **accuracy:** multi-model blend on /api/brief (Topic B iter 1) — web v1.5.1 (746a969)

## v1.5.0 — 2026-07-09

- Docs: **web:** Changelog neu generiert (784fc4c)
- Added: **web/seo:** Städteseiten-Prosa nativ reviewt (33 Sprachen) + CJK-Satzzeichen (81db56c)
- Added: **accuracy:** web model-agreement confidence parity (iter 6) — web v1.5.0 (c25e471)

## v1.4.99 — 2026-07-09

- Docs: **web:** Changelog neu generiert (b062f5a)
- Added: **web/seo:** vollständiges ImageObject (lokalisierte caption + Maße) & lokalisiertes og:image:alt (c4271ef)

## v1.4.98 — 2026-07-09

- Added: **web/dashboard:** WorldMetros rendert SSR-crawlbare Städte-Links (678811c)

## v1.4.97 — 2026-07-09

- Added: **web/seo:** Städteseiten-Prosa in 33 Sprachen lokalisiert (Klima/Facts/Provenienz) (d44add8)

## v1.4.96 — 2026-07-09

- Added: **web/seo:** lokalisierbarer Städteseiten-Text (Klima-Intro, Facts, Provenienz) + de (4bff220)

## v1.4.95 — 2026-07-09

- Docs: **web:** Changelog neu generiert (150b5dc)
- Added: **web/dashboard:** echte crawlbare Links für Umgebungs-/Nachbar-/Welt-Chips (b107321)

## v1.4.94 — 2026-07-09

- Performance: **web/compare:** Locale-Redirect ohne 307-Hop + parallele Reverse-Geocodes (7f0a7eb)

## v1.4.93 — 2026-07-09

- Added: **web/map:** sanfte Einblend-Animationen für Klick-Popup & Legende (eb06423)

## v1.4.92 — 2026-07-09

- Added: **web/map:** Apple-Maps-Stilauswahl — Vorschaukarten mit Titel + Beschreibung (05f9939)

## v1.4.91 — 2026-07-09

- Added: **web/map:** reichhaltiges Klick-Popup mit Live-Werten (3ee3876)

## v1.4.90 — 2026-07-09

- Added: **web/map:** optionale Isothermen (5°-Konturlinien) über dem Temperaturfeld (c23b428)

## v1.4.89 — 2026-07-09

- Added: **web/map:** Premium-Temperaturansicht — neue Ventusky-Palette, Relief sichtbar, große Legende, ruhigere UI (edada2f)

## v1.4.88 — 2026-07-09

- Fixed: **web/map:** Style-Picker liegt jetzt UNTER der Karte, rutscht beim Scrollen nie darüber (70bdba4)

## 2026-07-09 (pre-versioning) — 2026-07-09

- Maintenance: **web:** Version 1.4.87 — eindeutige Version nach Parallel-Merge (39b2007)
- Maintenance: **web:** Version auf 1.4.74 (nachgezogen zum Map-Overlay-Fix) (295c31f)

## v1.4.86 — 2026-07-09

- Fixed: **web/map:** Wind-Partikel streaken nicht mehr beim +/- Zoomen (49133ed)
- Changed: **web:** KI-Copilot nativ für ja/zh/ko/vi statt Englisch-Fallback (8d8ed78)

## v1.4.85 — 2026-07-09

- Changed: **web:** Unwetter-Warntypen & -stufen nativ für ja/zh/ko/vi (7ca34d9)

## v1.4.84 — 2026-07-09

- Changed: **web:** ja/zh/ko/vi in Inline-Lokalisierungstabellen ergänzt (15414e5)

## v1.4.83 — 2026-07-09

- Changed: **web:** Reise-„Beste-Wetter-Reiseziele"-Band nativ in allen Sprachen (f7d1f43)

## v1.4.82 — 2026-07-09

- Changed: **web/map:** englischer MapLibre-Gesten-Hinweis lokalisiert (b323f68)

## v1.4.81 — 2026-07-09

- Changed: **web:** vi „Umgebung"-Label eindeutiger (6d41e21)

## v1.4.80 — 2026-07-09

- Fixed: **web/map:** Style-Picker bleibt bei JEDER Größe unten — kein Drift mehr (25ec058)

## v1.4.79 — 2026-07-09

- Added: **web:** „Stadt hinzufügen"-Button aus der Sidebar entfernt (9732f50)

## v1.4.78 — 2026-07-09

- Added: **web/map:** Ortsnamen/Text auf jedem Style klar lesbar (47c2c3d)

## v1.4.77 — 2026-07-09

- Fixed: **web/map:** Style-Picker bleibt beim Scrollen unten an der Karte (1120ada)

## v1.4.76 — 2026-07-09

- Added: **web/map:** Wind-Partikel mit Kontrast-Halo — pop auf jedem Untergrund (b701796)

## v1.4.75 — 2026-07-09

- Added: **web/map:** Wind-Strömung auf JEDEM Basemap-Style klar sichtbar (1ef2428)

## v1.4.74 — 2026-07-09

- Fixed: **web/map:** Feld-Overlays (Wolken/Temp/Wind) erholen sich selbst (025fb30)

## v1.4.73 — 2026-07-09

- Fixed: **web/map:** „Kartendaten konnten nicht geladen werden" nicht mehr fälschlich (f2f5002)

## v1.4.72 — 2026-07-09

- Added: **web:** Temperatur-Tooltip auf allen Orts-Chips (3855deb)

## v1.4.71 — 2026-07-09

- Added: **web:** „Umgebung"-Liste als erste Nearby-Liste im Dashboard (82ccc75)

## v1.4.70 — 2026-07-09

- Changed: **web:** Vietnamesisch — erschöpfender Item-für-Item-Review (865e242)

## v1.4.69 — 2026-07-09

- Changed: **web:** Koreanisch — erschöpfender Item-für-Item-Review (3471c5b)

## v1.4.68 — 2026-07-09

- Changed: **web:** Chinesisch — erschöpfender Item-für-Item-Review (3478934)

## v1.4.67 — 2026-07-09

- Changed: **web:** Japanisch — erschöpfender Item-für-Item-Review (e498455)

## v1.4.66 — 2026-07-09

- Changed: **web:** vietnamesische Vorhersage-Chip-Labels ergänzt (f32bdd2)

## v1.4.65 — 2026-07-09

- Changed: **web:** ja/zh/ko/vi muttersprachlich reviewt — raus aus Beta (01034ef)

## v1.4.64 — 2026-07-09

- Fixed: **web:** Sprachmenü läuft auf Handys nicht mehr über den Bildschirmrand (8245f91)

## 2026-07-08 (pre-versioning) — 2026-07-08

- Changed: Revert "chore(web/dev): Dev-Server auf webpack statt Turbopack (--webpack)" (8a89654)
- Maintenance: **web/dev:** Dev-Server auf webpack statt Turbopack (--webpack) (0301ff0)

## v1.4.63 — 2026-07-08

- Fixed: **web:** „Kreisfreie Stadt \<Stadt\>" nicht mehr als Kontext (München/Köln/Bonn …) (5843367)

## v1.4.62 — 2026-07-08

- Fixed: **web:** Stadtstaaten sauber anzeigen — kein „Berlin, Berlin, Stadt / State of Berlin" (cc7fe81)

## v1.4.61 — 2026-07-08

- Added: **web:** vollständiger Ortsname im Hero + Region für alle deutschen Orte (08c5195)

## v1.4.60 — 2026-07-08

- Fixed: **web:** deutsche Bundesländer-Namen (Hessen) + abgeschnittene Header-Tooltips (a4f0d45)

## v1.4.59 — 2026-07-08

- Fixed: **web/hero:** °C/°F sitzt konsistent an der Temperaturzahl (89bb520)

## v1.4.58 — 2026-07-08

- Added: **web/brand:** neues Weathervio-App-Icon (Sonne · Wolke · Erdkugel) (77e9452)

## v1.4.57 — 2026-07-08

- Fixed: **web/load:** kein EN- und kein „California"-Flash beim Laden (d2329ba)

## v1.4.56 — 2026-07-08

- Added: **web/hourly:** Export als JSON, XML und PDF zusätzlich zu CSV + Tests (65aa83d)

## v1.4.55 — 2026-07-08

- Added: **web:** globale Beste-Städte-Liste, Sprachauswahl 3-spaltig, Standort-Button (02f1f0c)

## v1.4.54 — 2026-07-08

- Fixed: **web/precip:** Regenwahrscheinlichkeit nie „0%" während es regnet (22bae13)

## v1.4.53 — 2026-07-08

- Changed: **web/nav:** FR-Label-Kollision fixen, PROFI thematisch ordnen, „Stündlich" kürzen (2e4be59)

## v1.4.52 — 2026-07-08

- Added: **web/hourly:** Tabelle startet mit 24 h + „Weiter anzeigen"-Toggle (dc71342)

## v1.4.51 — 2026-07-08

- Added: **web/overview:** eigene Stunden-Ansicht, Metropolen-Rotation, Score /100, History-Datumsachse (2854cca)

## v1.4.50 — 2026-07-08

- Changed: **web/brand:** restliche „SkyCast"-Reste auf Weathervio + neue BrandMark im Logo (45bc36d)

## v1.4.49 — 2026-07-08

- Added: **web/ads:** Ads auf Flughafen-, Karten- & Aktivitäts-Seiten ergänzt (f8bc74a)

## v1.4.48 — 2026-07-08

- Fixed: **web/seo:** Sitemap-Index an konventioneller URL /sitemap.xml (flach, Google-konform) (0b74a90)

## v1.4.47 — 2026-07-08

- Added: **web/seo:** Compare nur in EINER Richtung indexieren + Ziel-vs-Ziel-Vergleiche (cbe2c45)

## v1.4.46 — 2026-07-08

- Fixed: **web/seo:** keine Duplikate in Sitemaps — Orte & Vergleiche entdoppelt (763280c)

## v1.4.45 — 2026-07-07

- Added: **web/seo:** kuratierte Vergleichs-Sitemap (compare-picks) — Urlaubsziele & Inseln (be8af45)

## 2026-07-07 (pre-versioning) — 2026-07-07

- Added: **web/seo:** SEO-Dashboard Phase 2+3 — GSC-Ingestion + AdSense-Umsatz (4219c7e)
- Added: **web/seo:** SEO-Dashboard Phase 1 — Inventar-Ansicht (token-gated) (bc80105)
- Maintenance: **web:** Responsive-Audit-Harness — Content-Seiten + Overflow-Clip-Filter (567ec36)
- Maintenance: **web:** Responsive-Audit-Tooling + Dev-Escape-Hatches (87d39d8)

## v1.4.44 — 2026-07-07

- Added: **web/seo:** benannte Kategorie-Sitemaps statt flacher Chunks (3a5f93c)

## v1.4.43 — 2026-07-07

- Fixed: **web:** 320px-Header lesbar + Travel-Reste entschärft (7e1a7e5)

## v1.4.42 — 2026-07-07

- Fixed: **a11y/responsive:** Segmented-Track scrollt bei vielen Items statt zu überlaufen (f7a8e34)

## v1.4.41 — 2026-07-07

- Fixed: **map:** Basemap-Leiste nicht mehr von mobiler Bottom-Nav verdeckt (c019669)

## 2026-07-06 (pre-versioning) — 2026-07-06

- Added: **infra:** geteilter Edge-Such-Cache + Round-Robin-fähige Upstreams für 2-Instanzen-Betrieb (6cdf78f)

## v1.4.40 — 2026-07-06

- Fixed: **weathervio:** Healthcheck DB-frei machen (Log-Spam weg) + Perf-Report (debcdde)

## v1.4.39 — 2026-07-06

- Added: **weathervio/security-S8:** Copilot Global-Caps multi-instance-fest via Redis (4c45f5e)

## v1.4.38 — 2026-07-05

- Fixed: **weathervio/security-S2:** Stats-Endpunkte token-gaten + Fehler-Leak + Koordinaten-Guard (1afb4c7)

## 2026-07-05 (pre-versioning) — 2026-07-05

- Added: **ads:** höfliche, nicht-blockierende Adblock-Notice (beide Apps) (7f375f6)
- Added: **seo-iter13:** E-E-A-T Datenquellen-/Redaktions-Transparenz je City-Seite (beide) (c6c9895)
- Added: **seo-iter8:** Quick-Facts-Block fuer KI-Suche/AEO (beide Apps) (8c4c7a2)
- Performance: **seo-iter3:** Wikimedia-Hero-Thumbnail-Cap (wg) + per-City-OG/Twitter-Images (wv) (4667eac)
- Added: **seo/iter1:** llms.txt (beide), SW-Icon-Fix (wv), WebPage/Speakable/dateModified (wg) (419da37)

## v1.4.35 — 2026-07-05

- Added: **weathervio/seo-iter11:** lokalisierte Forecast-Varianten-Nav auf allen Sprachen (c2f6d61)

## v1.4.33 — 2026-07-05

- Added: **weathervio/seo-iter4:** evergreen per-City-Klima-Narrativ gegen Templating (a667e29)

## v1.4.30 — 2026-07-05

- Added: **weathervio/alerts:** backend /alerts als zusaetzliche Warnquelle (962ddd9)

## v1.4.29 — 2026-07-05

- Added: **weathervio/explore:** backend /explore anbinden + moderne Reiseziel-Band (219cf05)

## v1.4.28 — 2026-07-05

- Fixed: **weathervio/topbar:** Ortsname bei schmaler Ansicht vollstaendig; Suche in eigene Zeile (2fd23da)

## v1.4.27 — 2026-07-05

- Added: **weathervio/seo:** EN City-Seite loest volles Postgres-Gazetteer auf (d03ac94)

## v1.4.26 — 2026-07-05

- Maintenance: **weathervio/deps:** Upgrade auf Next 16.2.10, TS 6.0.3, Tailwind 4.3.2, @types/node 26 (50192ae)

## v1.4.25 — 2026-07-05

- Fixed: **weathervio/geo:** echten Stadtnamen statt „Current location" anzeigen (cbf05cc)

## v1.4.24 — 2026-07-05

- Added: **weathervio/hourly:** Detail-Stundentabelle mit Export, Tooltips & responsiven Spalten (WV-Iter 2) (3125ea5)

## v1.4.23 — 2026-07-05

- Added: **weathervio/hourly:** CSV-Export-Fundament + reine Helfer & Tests (WV-Iter 1) (7fa8b32)

## v1.4.22 — 2026-07-03

- Added: **feedback:** Prognose-Genauigkeits-Widget — M9 Weathervio komplett (15e5244)

## v1.4.21 — 2026-07-03

- Added: **feedback:** Prognose-Genauigkeits-Feedback-Backend (Nutzer-Signal) — M9 Weathervio Kern (87bde89)

## v1.4.20 — 2026-07-03

- Added: **cwv:** first-party Core-Web-Vitals-Felddaten in Postgres — M3 Weathervio (eec9ab5)

## v1.4.19 — 2026-07-03

- Added: **seo:** gestufte Indexierungs-Steuerung per SITEMAP\_MIN\_POP — Maßnahme M2 (89ca71a)

## v1.4.18 — 2026-07-03

- Added: **db:** Sitemap-Pfadgeneratoren als Postgres-Varianten — Migration Phase 1b (3761187)

## v1.4.17 — 2026-07-03

- Added: **db:** Geo-/Hierarchie-DB-Funktionen fuer SEO-Postgres-Migration Phase 1a (2c82850)

## v1.4.16 — 2026-07-03

- Added: **nowcast:** dedizierte Minuten-Nowcast-Karte fuer Weathervio (67ef312)

## v1.4.15 — 2026-07-03

- Added: **seo:** Weltausbau-Abschluss: 3,26M Orte, Zwei-Datei-Split, stabiler Build — Iteration 32+33/34 (e5cdfde)

## v1.4.14 — 2026-07-03

- Added: **seo:** Indonesien in voller Siedlungstiefe — Weltausbau Iteration 31/34 (172d335)

## v1.4.13 — 2026-07-03

- Added: **seo:** Italien in voller Siedlungstiefe — Weltausbau Iteration 30/34 (0103f96)

## v1.4.12 — 2026-07-03

- Added: **seo:** Ostasien-Rest + Resteuropa in voller Siedlungstiefe — Weltausbau Iteration 28+29/34 (370955d)

## v1.4.11 — 2026-07-03

- Added: **seo:** Suedostasien in voller Siedlungstiefe — Weltausbau Iteration 25-27/34 (bbe88f7)

## v1.4.10 — 2026-07-03

- Added: **seo:** Pakistan + Afghanistan + Build-Gate-Fix — Weltausbau Iteration 23+24/34 (f1914ab)

## v1.4.9 — 2026-07-03

- Added: **seo:** Suedasien (NP/BD/LK/BT/MV) in voller Siedlungstiefe — Weltausbau Iteration 21+22/34 (b8f7ffc)

## v1.4.8 — 2026-07-03

- Added: **seo:** Zentralasien + Mongolei in voller Siedlungstiefe — Weltausbau Iteration 20/34 (903e9b0)

## v1.4.7 — 2026-07-03

- Added: **seo:** Iran + Kaukasus — NAHOST KOMPLETT in voller Siedlungstiefe — Weltausbau Iteration 18+19/34 (8da2dc9)

## v1.4.6 — 2026-07-03

- Added: **seo:** Levante/Irak/Zypern in voller Siedlungstiefe — Weltausbau Iteration 17/34 (417a84d)

## v1.4.5 — 2026-07-03

- Added: **seo:** Arabische Halbinsel in voller Siedlungstiefe — Weltausbau Iteration 16/34 (8d9c6d1)

## v1.4.4 — 2026-07-03

- Added: **seo:** Balkan — OSTEUROPA KOMPLETT in voller Siedlungstiefe — Weltausbau Iteration 14+15/34 (07799f1)

## v1.4.3 — 2026-07-03

- Added: **seo:** Baltikum + Belarus in voller Siedlungstiefe — Weltausbau Iteration 12+13/34 (22766a1)

## v1.4.2 — 2026-07-03

- Added: **seo:** Osteuropa II in voller Siedlungstiefe — Weltausbau Iteration 11/34 (0d108e0)
- Fixed: **accuracy:** circular mean for wind direction in the blend (iter 5) — web v1.4.2 (7660511)

## v1.4.1 — 2026-07-03

- Added: **seo:** Osteuropa I in voller Siedlungstiefe — Weltausbau Iteration 10/34 (3178219)
- Added: **accuracy:** multi-model blend on the SSR/ISR SEO forecast loader (iter 4) — web v1.4.1 (9c889c5)

## v1.4.0 — 2026-07-03

- Added: **seo:** Suedliches Afrika — AFRIKA KOMPLETT in voller Siedlungstiefe — Weltausbau Iteration 9/34 (f6d55e7)
- Added: **accuracy:** server-side multi-model blend on web /api/forecast (iter 2) — web v1.4.0 (9744c92)

## v1.3.99 — 2026-07-03

- Added: **seo:** Suedostafrika in voller Siedlungstiefe — Weltausbau Iteration 8/34 (eb2653a)

## v1.3.98 — 2026-07-03

- Added: **seo:** Ostafrika II in voller Siedlungstiefe — Weltausbau Iteration 7/34 (60892f0)

## v2.2.31 — 2026-07-03

- Changed: **pollen:** Iteration 28/32 — Mobile-Audit @390px (kein Overflow, 381px), overflow-x-clip-Absicherung + redundantes xl:grid-cols-5 entfernt (9caf52f)

## v1.3.96 — 2026-07-03

- Added: **seo:** Zentralafrika II in voller Siedlungstiefe — Weltausbau Iteration 5/34 (3910ce9)

## v1.3.95 — 2026-07-03

- Added: **seo:** Zentralafrika I in voller Siedlungstiefe — Weltausbau Iteration 4/34 (723d39f)

## v1.3.94 — 2026-07-03

- Added: **seo:** Westafrika II in voller Siedlungstiefe — Weltausbau Iteration 3/34 (325faca)

## v1.3.93 — 2026-07-03

- Added: **seo:** Westafrika I in voller Siedlungstiefe — Weltausbau Iteration 2/34 (e947499)

## v1.3.92 — 2026-07-03

- Added: **seo:** Nordafrika in voller Siedlungstiefe — Weltausbau Iteration 1/34 (aec1443)

## v1.3.91 — 2026-07-02

- Added: **seo:** Russland + Ukraine in voller Siedlungstiefe — Laenderausbau Iteration 5 (c2a5a00)

## v1.3.90 — 2026-07-02

- Added: **seo:** Afrika/MENA/Suedeuropa in voller Siedlungstiefe — Laenderausbau Iteration 4 (53c0588)

## v1.3.89 — 2026-07-02

- Added: **seo:** Suedamerika in voller Siedlungstiefe — Laenderausbau Iteration 3 (489b3a0)

## v1.3.88 — 2026-07-02

- Added: **seo:** Nord-/Mittelamerika + Karibik in voller Siedlungstiefe — Laenderausbau Iteration 2 (e2664ff)

## v1.3.87 — 2026-07-02

- Performance: **seo:** world-places als gzip+base64 verpackt — 59,9 MB -\> 20,6 MB — Laenderausbau Iteration 1 (fc3337b)

## v1.3.86 — 2026-07-02

- Added: **data:** inkrementelles Postgres-Top-up + frische US/CA-GeoNames-Dumps — Iteration 4 (e2907e6)

## v1.3.85 — 2026-07-02

- Added: **data:** US/CA in DEEP\_DISTRICTS — Stadtteile auch in den world-cities-Subsets — Iteration 3 (11e5795)

## v1.3.84 — 2026-07-02

- Added: **seo:** Kanada-Stadtteile/Stadtkreise (PPLX inkl. pop=0) im SEO-Datensatz — Iteration 2 (bffcdb6)

## v1.3.83 — 2026-07-02

- Added: **seo:** USA-Stadtteile/Stadtkreise (PPLX inkl. pop=0) im SEO-Datensatz — Iteration 1 (19c1c7a)

## v2.1.0 — 2026-07-02

- Added: **i18n:** QA-Iteration 4 — Premium/Prognose/Radar/Luft/Pollen-Seiten nativ in allen 11 Sprachen (6d4c70a)

## v1.3.81 — 2026-07-02

- Fixed: **seo:** city/compare resolution degrades gracefully without the place store (f3185aa)

## v1.3.80 — 2026-07-02

- Fixed: **seo:** sitemap family degrades gracefully without the place store (47d2756)

## v2.0.0 — 2026-07-02

- Added: **i18n:** Italienisch — vollständige, muttersprachliche Lokalisierung (c2cc4fc)

## 2026-07-02 (pre-versioning) — 2026-07-02

- Tests: **e2e:** deflake - geo-endpoint mocks, hydration-safe tab click, BER not TXL (95ffbcb)
- Tests: **search:** Italy spot checks — Trastevere/Testaccio·Rome, Navigli·Milan (v-verify) (1369c7d)
- Added: **search:** metro queue v2 — ALL 450 world metros (DB-generated) (61a9d7f)
- Added: **search:** worldwide expansion — metro queue + global GeoNames PPLX (63a613e)

## v1.3.79 — 2026-07-02

- Tests: **e2e:** route matrix, i18n/RTL, prefs persistence, SEO essentials + CI job (7fe52c1)

## v1.3.78 — 2026-07-02

- Tests: **e2e:** core journeys - search, city pages, map, travel, copilot (404c17e)

## v1.3.77 — 2026-07-02

- Tests: **e2e:** deterministic foundation + repair the silently broken suite (82f84d3)

## v1.3.76 — 2026-07-02

- Changed: **theme:** app-wide bg-white/5-10 sweep -\> veil tokens (13d439b)

## v1.3.75 — 2026-07-02

- Changed: **theme:** shell dark literals -\> veil/menu tokens (e0df4d0)

## v1.3.74 — 2026-07-02

- Added: **theme:** TopBar light/dark toggle with 30-locale labels (628ab87)

## v1.3.73 — 2026-07-02

- Added: **theme:** light palette as CSS-variable overrides + AA contrast guard (e8e7a55)

## v1.3.72 — 2026-07-02

- Added: **theme:** dark/light/system theme infrastructure (c15d4d7)

## v1.3.71 — 2026-07-02

- Docs: **adr:** ADR directory with 6 backfilled architecture decision records (4ba6544)

## v1.3.70 — 2026-07-02

- Docs: **changelog:** generated CHANGELOG.md + generator script (5e9f0ca)

## v1.3.69 — 2026-07-01

- Fixed: **rtl:** content-direction for the remaining SEO pages (a220846)

## v1.3.68 — 2026-07-01

- Fixed: **rtl:** SEO pages follow content language direction, names no longer clipped (d0c2e59)

## v1.3.67 — 2026-07-01

- Added: **i18n:** Arabic travel-card taglines for MENA destinations (421570e)

## v1.3.66 — 2026-07-01

- Fixed: **i18n:** diacritic-insensitive city lookup for all transliteration variants (8c4571e)

## v1.3.65 — 2026-07-01

- Fixed: **dashboard:** stop metric values truncating on narrow tiles (6d2fa76)

## v1.3.64 — 2026-07-01

- Fixed: **rtl:** keep measurement units on the correct side in ar/fa (a5c0449)

## v1.3.63 — 2026-07-01

- Added: **i18n:** Arabic names for curated travel destinations (Taif, Petra, …) (e3d8a1b)

## v1.3.62 — 2026-07-01

- Added: **i18n:** Arabic/Persian names for 1332 MENA cities (travel Nearby) (7ff6ac8)

## v1.3.61 — 2026-07-01

- Fixed: **place:** general reversed-Arabic guard for ALL Arabic cities (d3b15dd)

## v1.3.60 — 2026-07-01

- Added: **i18n:** localize metric status badges to all 34 languages (638480a)

## v1.3.59 — 2026-07-01

- Fixed: **place:** drop reversed-Arabic admin name from the hero subtitle (e00c61a)

## v1.3.58 — 2026-07-01

- Fixed: **a11y:** weather icon is decorative (aria-hidden) when unlabelled (8016f08)

## v1.3.57 — 2026-07-01

- Added: **i18n:** SSR-set \<html lang\>/\<dir\> on localized SEO pages (8d6018a)

## v1.3.56 — 2026-07-01

- Added: **pwa:** manifest screenshots + display\_override (Mobile/PWA → A+, v1.3.56) (7669b1d)

## v1.3.55 — 2026-07-01

- Added: **seo:** Speakable + primaryImageOfPage on weather WebPage JSON-LD (b7d8e98)

## v1.3.54 — 2026-07-01

- Added: **perf:** field Core Web Vitals reporting via useReportWebVitals (9db6a50)

## v1.3.53 — 2026-07-01

- Added: **seo:** site-wide rich-snippet robots directives + og-url type fix (53c3054)

## v1.3.52 — 2026-07-01

- Added: **seo:** dynamic per-city Open Graph/Twitter cards (Social → A+, v1.3.52) (6e820e2)

## v1.3.51 — 2026-07-01

- Changed: **seo:** native review of the 3 conditional SEO builders — 0% machine-translated (Review R15, v1.3.51) (c8e6c83)

## v1.3.50 — 2026-07-01

- Changed: **seo:** professional native review of city-weather-page core SEO for all 29 languages (Review R14, v1.3.50) (7632144)

## v1.3.49 — 2026-07-01

- Changed: **legal:** professional native review of privacy/imprint/terms for all 29 languages (Review R13, v1.3.49) (ecf0a25)

## v1.3.48 — 2026-07-01

- Changed: **seo:** professional native review of SEO hub copy for all 29 languages (Review R12, v1.3.48) (e85f494)

## v1.3.47 — 2026-07-01

- Changed: **ui:** professional native review of app UI for all 28 core languages + ar/fa (Review R11, v1.3.47) (ba5b1e3)

## v1.3.46 — 2026-07-01

- Changed: **seo:** grammatical agreement of activity names in 20 languages (Review R10, v1.3.46) (e48d175)

## v1.3.45 — 2026-06-30

- Changed: **seo:** native review of variant + activity templates, all 31 machine languages (Review R9, v1.3.45) (2b4a6d4)

## v1.3.44 — 2026-06-30

- Changed: **ui:** native review of ja/zh/ko/vi app UI + legal strings (Review R8, v1.3.44) (048a5bd)

## v1.3.43 — 2026-06-30

- Changed: **seo:** native review of ja/zh/ko/vi SEO strings — less machine-like (Review R7, v1.3.43) (ce4c37c)

## v1.3.42 — 2026-06-30

- Fixed: **map:** basemap switches no longer break radar/overlays (unique base ids, v1.3.42) (2527823)

## v1.3.41 — 2026-06-30

- Added: **routing:** Overview is the default landing for invalid paths / 404 (b60859e)

## v1.3.40 — 2026-06-30

- Added: **i18n/seo:** activity-ranking pages in ALL SEO languages (R4, v1.3.40) (f557dbc)

## v1.3.39 — 2026-06-30

- Added: **i18n/seo:** forecast-variant pages in ALL SEO languages (R3, v1.3.39) (d5e81da)

## v1.3.38 — 2026-06-30

- Added: **i18n/places:** ja/zh/ko/vi city exonyms for the SEO pages (R5, v1.3.38) (1139b1b)

## v1.3.37 — 2026-06-30

- Added: **i18n/routing:** prefix the central navigation links (R2, v1.3.37) (83d934f)

## v1.3.36 — 2026-06-30

- Added: **i18n/routing:** language prefix on every in-app view + reload on switch (b506144)

## 2026-06-30 (pre-versioning) — 2026-06-30

- Tests: **seo:** raise timeout on the \>1M-pair compare-pairs sweeps (389fcc9)
- Added: **stats:** per-endpoint API counters + per-view frontend counters (BIGINT, batched) (894f120)
- Docs: **scripts:** add GeoNames gazetteer format readme for the load scripts (dc6334c)
- Fixed: **i18n/fa:** convert remaining Eastern-Arabic numerals the bulk pass missed (9e6acb2)
- Changed: **fa/ar:** normalize Eastern-Arabic numerals to Western digits in translation strings (5e121b1)
- Performance: **lcp/inp:** LazyMotion + lightweight \`m\` — defer framer-motion off the critical path (5b4b741)
- Performance: **cold-start:** pre-warm SEO/travel indexes at server boot (instrumentation.ts) (3aa0aa6)
- Added: **i18n/ar-fa:** Western digits + localized place names for Arabic/Persian (32be1cd)
- Performance: **seo:** cap the /compare sitemap listing → 0 build timeouts (was 23 retries) (d8be5b1)
- Added: **seo→db A:** sitemap streams /weather city paths from Postgres (keyset), not the array (2465a8e)
- Performance: **seo→db iter3:** slim world-cities.ts 43MB→1.4KB; /travel Nearby reads a compact subset (0d3c9fc)
- Added: **seo→db iter2:** resolveCityServer resolves via Postgres, not world-places.ts (feccf5c)
- Added: **db/seo:** DB-backed SEO data layer (lib/db/seo.ts) + partial index — migration foundation (eacfb26)
- Performance: **db/loader:** ANALYZE-first + merge-join shadow marking (was hanging at 5M rows) (209fc07)
- Added: **db:** coverage rollup matview + verify-coverage script (by continent/country/region) (3222877)
- Fixed: **cities:** pack world-cities.ts as one TSV string + add all 55 missing countries (1482196)
- Added: **cities:** full coverage + indexing for Israel (IL) (7612465)
- Added: **cities:** full coverage + indexing for Lebanon (LB) (bf61c78)
- Added: **cities:** full coverage + indexing for the United Arab Emirates (AE) (fa7d369)
- Added: **cities:** full coverage + indexing for Qatar (QA) (849a7b3)
- Added: **cities:** full coverage + indexing for Turkey (TR) (85cfe9e)
- Added: **cities:** full coverage incl. districts + indexing for Portugal (PT) (415dd73)
- Added: **cities:** full coverage incl. districts + indexing for Luxembourg (LU) (dc08576)
- Added: **cities:** full coverage incl. districts + indexing for Nigeria (NG) (c1f9ab4)
- Added: **cities:** full coverage incl. districts + indexing for Kenya (KE) (d9b8221)
- Added: **cities:** full coverage incl. districts + indexing for Egypt (EG) (e856088)
- Added: **cities:** full coverage incl. districts + indexing for Morocco (MA) (782c3a2)
- Added: **cities:** full coverage incl. districts + indexing for Chile (CL) (5d1283c)
- Added: **cities:** full coverage incl. districts + indexing for Colombia (CO) (260d144)
- Added: **cities:** full coverage incl. districts + indexing for Brazil (BR) (763a2a0)
- Performance: **outlook:** ship a compact top-200/country subset, not the 34MB world-cities (15e04c6)
- Added: **cities:** full coverage + full indexing for Norway (NO) (73ba285)
- Added: **cities:** full coverage + full indexing for Finland (FI) (184298d)
- Added: **cities:** full coverage + full indexing for Sweden (SE) (c548ad1)
- Added: **cities:** full coverage + full indexing for Mexico (MX) (94e2b92)
- Added: **cities:** full coverage + full indexing for South Korea (KR) (61122b2)
- Added: **cities:** full coverage + full indexing for France (FR) (84dc7bf)
- Added: **cities:** full coverage + full indexing for Japan (JP) (539ec72)
- Added: **cities:** full coverage + full indexing for the United Kingdom (GB) (89d901d)
- Added: **cities:** full coverage + full indexing for Switzerland (CH) (6f57cdb)
- Added: **cities:** full coverage + full indexing for Austria (AT) (7f01695)
- Added: **cities:** full coverage + full indexing for Italy (IT) (80aa530)
- Added: **cities:** full coverage + full indexing for Belgium (BE) (5011c9e)
- Added: **cities:** full coverage + full indexing for Spain (ES) (66ee917)
- Added: **seo/index:** index the full settlement tail for Germany (DE), incl. pop=0 (c33f8b3)
- Added: **seo/index:** index the full settlement tail for Tunisia (TN), incl. pop=0 (efd1cd5)
- Added: **seo/index:** index the full settlement tail for Denmark (DK), incl. pop=0 (4088922)
- Added: **seo/index:** index the full settlement tail for the Netherlands (NL), incl. pop=0 (890942d)
- Added: **seo/index:** index the full settlement tail for the USA (US), incl. pop=0 (d5ac22a)
- Added: **seo/index:** index the full settlement tail for New Zealand (NZ), incl. pop=0 (eb3f40c)
- Added: **seo/index:** index the full settlement tail for Canada (CA), incl. pop=0 (c296d4f)
- Added: **seo/index:** index the FULL settlement tail for Australia (AU), incl. pop=0 (cb8f5b7)

## v1.3.35 — 2026-06-30

- Added: **i18n/seo:** publish ja/zh/ko/vi SEO pages (cad1d18)

## v1.3.34 — 2026-06-30

- Added: **i18n:** add Vietnamese (vi) app localization (bdce82d)

## v1.3.33 — 2026-06-30

- Added: **i18n:** add Korean (ko) app localization (ed2e173)

## v1.3.32 — 2026-06-30

- Added: **i18n:** add Simplified Chinese (zh) app localization (0936a1e)

## v1.3.31 — 2026-06-30

- Added: **i18n:** add Japanese (ja) app localization (6f92d90)

## v1.3.30 — 2026-06-30

- Added: **i18n:** add en-US (US English app locale) (ef5fec7)

## v1.3.29 — 2026-06-30

- Added: **i18n/places:** localize Dubai district names; document map label scope (e44de64)

## v1.3.28 — 2026-06-30

- Added: **i18n/seo:** localized ar/fa activity-ranking pages (bb350c4)

## v1.3.27 — 2026-06-30

- Added: **i18n/seo:** localized ar/fa forecast-variant pages (767274e)

## v1.3.26 — 2026-06-30

- Added: **i18n/region:** localize admin1/region names for ar/fa (2b7db6a)

## 2026-06-29 (pre-versioning) — 2026-06-29

- Performance: **travel:** move worldwide "Nearby" scan server-side; keep WORLD\_CITIES out of the client (d731100)
- Added: **seo/compare:** deep within-country + reference compare pairs for AU/CA/NZ/US/NL/DK/TN/DE (5108ad3)
- Added: **cities:** full small/medium/large coverage for Germany (DE) (d84001f)
- Added: **cities:** full small/medium/large coverage for Tunisia (TN) (69df4eb)
- Added: **cities:** full small/medium/large coverage for Denmark (DK) (01d4180)
- Added: **cities:** full small/medium/large coverage for Netherlands (NL) (c3eda2b)
- Added: **cities:** full small/medium/large coverage for USA (US) (b5a2f5a)
- Added: **cities:** full small/medium/large coverage for New Zealand (NZ) (5c2c4fe)
- Added: **cities:** full small/medium/large coverage for Canada (CA) (f524723)
- Added: **cities:** full small/medium/large coverage for Australia (AU) (595a8f7)
- Added: **mobile:** show & push OFFICIAL warnings, not just derived estimates (598b25a)
- Added: **push:** severe-weather alert sender (/api/push/send) — completes web-push (be2578b)
- Maintenance: **push:** add web-push send endpoint + web-push dependency (6b8bb89)
- Added: **push:** web-push severe-weather alerts — subscription plumbing (retention) (e83cacc)
- Added: **warnings:** add DWD, ECCC, BOM, JMA, MetService + WMO global aggregator (c5b093b)
- Added: **pwa:** tasteful "add to home screen" install prompt (retention) (490ce59)
- Performance: **ads:** lazy-load ad slots via IntersectionObserver (viewability/RPM + CWV) (48d5e28)
- Added: **seo:** finish data-source attribution coverage + Organization authority signals (8a0d160)
- Added: **seo:** consistent data-source + freshness attribution on all content pages (E-E-A-T) (037987c)
- Fixed: **ads:** shrink dashboard sidebar ad from 300x600 to a 300x250 rectangle (1fd94b4)
- Fixed: **seo:** keep the nearby ranking full instead of collapsing to one city (9a1ae6a)
- Added: **alerts:** size SEO panel to content + fill freed space with an ad (38760cd)
- Fixed: **alerts:** show all active warnings, not just the first 3 (1b4733f)
- Added: **country:** localize country name, find every city in search, sortable country list (88392e0)
- Added: **countries:** animated weather icons per country + city; pin Israel to the middle (3d33c6a)
- Docs: **env:** document operator/imprint env vars (email, address, operator, site URL) (1f36e18)
- Performance: **climate:** cache completed ERA5 ranges for months (records/normals/trend) (492d17c)

## 2026-06-28 (pre-versioning) — 2026-06-28

- Performance: **outlook:** instant stale-while-revalidate + bounded grid retries (be61549)
- Performance: **climate:** two-phase load — render the core brief first, fill the trend after (d636d93)
- Performance: **cache:** cache country flags for a decade (still pixel-perfect SVG) (46a7df6)
- Performance: **cache:** permanently cache country flags + durable client cache for the countries list (d14916f)
- Performance: **climate,outlook,countries:** cache external data + virtualize the heavy list (9608243)
- Added: **ads:** on the city page, fill the empty severe-weather slot with an ad when all-clear (1ca4977)
- Added: **ads:** sidebar ad fills the dashboard's spare right-column space (desktop only) (c30b052)
- Added: **compare:** broaden "more comparisons in Europe" to many capitals (572c204)
- Fixed: **compare:** resolve airport/facility + localized-name tokens (no more 404) (47f6a78)
- Added: **hero:** trend tooltip shows BOTH lines (temperature + feels-like) (b44fab5)
- Added: **compare:** label districts with their parent city (Höchst, Frankfurt am Main) (19be28e)
- Fixed: **compare:** tighten flag↔city-name spacing on large/medium screens (f29b661)
- Added: **header:** show parent city for districts/localities (e.g. Enkheim, Frankfurt am Main) (5308f13)
- Fixed: **naming:** show "Frankfurt am Main" / "Frankfurt (Oder)" everywhere, not "Frankfurt" (fa97f4e)
- Fixed: **location:** keep the selected district/PPLX name (e.g. Höchst) in the overview (d6c7af4)
- Added: **dashboard:** nearby-cities chips — dedupe, live temps, temp-divergent only (bd6482b)
- Added: **search:** disambiguate same-name places by county/city in results (0906117)
- Fixed: **climate:** past-year briefs load reliably + light-bg contrast (4e5314e)
- Changed: **i18n:** hreflang localizable cities 3000→10000 (+7k cities × 30 langs) (928762b)
- Changed: **scale:** compare pool 2400→2800 + climate/best-time 200→2000 cities (+1.04M) (3c25d40)
- Changed: **scale:** forecast-variant sitemap cap 250k→500k cities (+0.49M pages) (52e2f2f)
- Changed: **scale:** compare pool 1800→2400 + within-country 30→40 (+1.26M pages) (1f5e885)
- Maintenance: **deps:** upgrade safe minor/patch deps + patch undici vuln (72190cd)
- Fixed: **hydration:** suppress extension-injected attribute warnings on inputs + html/body (a21d718)
- Changed: fix remaining visible SkyCast wordmarks (sidebar + native names) (2b73f12)
- Changed: SkyCast → Weathervio across web, mobile + shared, with new icon set (22f44b3)

## 2026-06-27 (pre-versioning) — 2026-06-27

- Added: **nav:** top-right info menu for About + legal pages (f348d3c)
- Fixed: **legal:** cookie banner — opaque background, clearer copy & button labels (d060f17)
- Added: **ads:** 2 ads on small/medium for content-heavy views (not all) (ca4eb08)
- Fixed: **ci:** restore green test:coverage — unblock the v8 crash + stale tests (0997839)
- Fixed: **legal:** cookie banner clears the mobile bottom-nav (legal iter 8) (c3c679a)
- Added: **legal:** localize legal pages — batch 5 is/tr/ar/fa → ALL 30 locales (legal iter 7) (d7492d8)
- Added: **legal:** localize legal pages — batch 4 hr/sl/lt/lv/et/ca (legal iter 6) (4770fb5)
- Added: **legal:** localize legal pages — batch 3 hu/sv/da/fi/nb/bg (legal iter 5) (98559f5)
- Added: **legal:** localize legal pages — batch 2 ru/uk/ro/el/cs/sk (legal iter 4) (e0252e5)
- Added: **legal:** localize legal pages — batch 1 fr/es/it/pt/nl/pl (legal iter 3) (a3f396b)
- Added: **legal:** GDPR cookie-consent banner + Consent Mode v2 (legal iter 2) (34b2c5d)
- Added: **legal:** imprint, privacy & contact pages — modern + localized (legal iter 1) (82ec888)
- Added: **seo:** compare pool 1700 -\> 1800, past 4M routes (iteration 13) (14ee64e)
- Added: **seo:** forecast variants for top 250k cities (iteration 12) (a4e46ed)
- Added: **seo:** compare pool 1500 -\> 1700 (iteration 11) (7dc3af8)
- Added: **seo:** compare pool 1000 -\> 1500 (iteration 10) (b4adda6)
- Added: **seo:** deeper within-country compares + more references (iteration 9) (be3708d)
- Added: **seo:** forecast variants for top 200k cities (iteration 8) (af15e59)
- Added: **seo:** deepen per-city page coverage (iteration 7) (f6a5cf5)
- Added: **seo:** grow compare pool to 1000 (iteration 6) (8b41255)
- Added: **seo:** list forecast-variant pages in sitemap (iteration 5) (992a276)
- Added: **seo:** scale secondary page types 100k -\> 180k cities (iteration 4) (293aac3)
- Added: **seo:** grow compare pool to 700 + deeper within-country (iteration 3) (2a9b31f)
- Added: **seo:** worldwide pop\>=1 places + city districts (iteration 2) (8f65639)
- Added: **seo:** expand compare pages 18.7k -\> 134.8k (iteration 1) (28d43ff)
- Fixed: **seo:** serve sitemap index so crawlers discover all ~1M URLs (25893e9)
- Added: **web/ads:** place ads across all views (iteration 2) — premium-UX-safe (6251552)
- Added: **web/ads:** AdSense infrastructure + components (iteration 1, no placement yet) (e83c438)

## 2026-06-26 (pre-versioning) — 2026-06-26

- Changed: seo(web) 10/10 iter: WebPage LD on faq/history/outdoor/compare + LD in their fallbacks (52d86ce)
- Changed: seo(web) 10/10 iter: maps layer pages — Breadcrumb+WebPage+FAQ LD (+visible FAQ) (6305250)
- Changed: seo(web) 10/10 iter: weather-records never SEO-empty on live-data failure + Country LD (c8f04a6)
- Changed: seo(web) 10/10 iter: never render climate / best-time SEO-empty on ERA5 rate-limit (a1034f4)
- Changed: seo(web) 10/10 iter: add WebPage(dateModified) LD to weather-records hub (12edf7d)
- Changed: seo(web) 10/10 iter: maps hreflang + countries WebPage LD (f9552be)
- Changed: seo(web) 10/10 iter: add WebPage(dateModified) LD to best-weather + country hubs (d9298cc)
- Changed: seo(web) 10/10 iter: activity hubs — add hreflang + WebPage + FAQ (all 5 best-weather-for-\*) (6e3adee)
- Changed: **web:** broaden indexable comparisons to ~18.7k incl. every capital (point 2) (584da85)
- Changed: **web:** canonicalize all compare variants onto one indexed URL (internal-link alignment) (ed0d381)
- Changed: **web:** list the full indexable compare set in the sitemap (was 5 pairs) (5c7b501)
- Changed: **web:** index ~9.7k major-city / capital comparison pages (was 5) (2f53eec)
- Changed: test(web) iter7: stub server-only in vitest so locations-importing suites load (838ca7a)
- Changed: seo(web) iter6: prerender top cities for air-quality/pollen/history/outdoor/faq (9e7df7c)
- Changed: perf(web) iter5 (CWV): enforce server-only on the 50MB data boundary + pin font-display swap (090dcb8)
- Changed: seo(web) iter4: deepen beach/ski/event LD — geo Place + WebPage + 3-level breadcrumb (6d8dae0)
- Changed: seo(web) iter3: deepen airport pages — FAQPage + WebPage(dateModified) LD + visible FAQ (065b14f)
- Changed: seo(web) iter2: ItemList JSON-LD on the country + countries hubs (138ee9b)
- Changed: seo(web) iter1: self-referential hreflang (en + x-default) on all EN-only SEO pages (9e13634)
- Fixed: **web:** localize full canonical city names (Frankfurt am Main -\> Francfort in FR) (9acb11a)
- Fixed: **web:** wrap long compare city names onto two lines (aligned, no truncation) (16b1594)
- Added: **web:** explain the C/F toggle with a hover/focus tooltip (30 locales) (ef4fc1e)
- Fixed: **web:** compare hero cards no longer clip on small screens (responsive) (fe6382e)
- Added: **web:** compare page — add a "more cities in \<country\>" list with cross-list dedup (dd5fe47)
- Added: **web:** localize official severe-weather warnings (NWS/MeteoAlarm) into all 30 languages (9df6837)
- Tests: **web:** cover mid-session language switch persisting across app-shell navigation (e66559b)
- Tests: **web:** smoke DaySelector interaction + PageHeading localization (b3ededb)
- Tests: **web:** render-smoke for the MetricViz primitives (CompassDial/RingGauge/ScaleBar) (70f7c9f)
- Tests: **web:** lock cloudFromCode WMO mapping + layerSpec + basemap key/tiles helpers (031aeb8)
- Tests: **web:** lock pollen-region gate, map popFloor bands, and the Intl formatter cache (f86f467)
- Tests: **web:** lock slugify/countrySlugFromCode + the hot-temp alarm contract (69dbc53)
- Tests: **web:** lock the jsonLdScript XSS-escaping guarantee (inline ld+json boundary) (91ac2cd)
- Tests: **web:** backend UseCase + range-validation tests for history & climate routes (5287c8c)
- Tests: **web:** backend UseCase + input-validation tests for 4 untested data routes (4a9c162)
- Fixed: **web:** close copilot body-size cap bypass when content-length is missing/forged (CWE-770) (3611481)
- Fixed: **web:** coarsen reverse-geocode coords server-side (privacy defense-in-depth) (6d404ba)
- Tests: **web:** lock the cross-navigation language-persistence guarantee (round-trip) (62afa5f)
- Tests: **web:** render-smoke coverage for untested shared UI primitives (cb819f3)
- Fixed: **web:** close a path-traversal gap in the tile-proxy allowlist + test it (SSRF boundary) (760d304)
- Tests: **web:** lock \<html dir\> + saved-locale persistence (isRtlLang + round trip) (6c4ebe5)
- Added: **web:** open-language geo fallback "by location" + restore green tsc (1273c3f)
- Tests: **web:** lock the language-carries-across-navigation contract (seoUrlForLang) (53122ea)
- Changed: **web:** travel score badge reads more professionally with room for 3-digit values (8b3e174)
- Tests: **web:** extract + unit-test the open-language resolution (security audit pass 1) (80e5490)
- Added: **web:** copilot floats the most context-relevant quick-prompt first (740c745)
- Added: **web:** compare page gets a share button (native share + clipboard fallback) (ffaf01c)
- Changed: **web:** weather-map legend colour ramp gets an accessible name (f601c34)
- Added: **web:** country city grid gets a sort toggle (A-Z / warmest) (9a8170a)
- Tests: **shared:** logic-parity guard locks both copilot engines (d412ee7)
- Fixed: **web:** reconcile copilot phrase drift — zero tolerated divergence (dcec4c7)
- Changed: **web:** ranking badges + city-page section get accessible names (2430254)
- Added: **web:** copilot answers 'week' and 'swim' (parity with mobile) (8e9baf1)
- Added: **web:** unify the rank podium across all rankings via a shared RankBadge (cdac529)
- Added: **mobile:** copilot shows rich per-weather activity ideas (web parity) (71322cf)
- Added: **web:** Outlook degrades gracefully on a rate-limited upstream (stale-while-error) (468b12c)
- Added: **web:** Pro board degrades gracefully on a rate-limited upstream (stale-while-error) (bf8d8d8)
- Changed: **web:** extract the last-known-good (stale-while-error) store into lib/lkg.ts + unit tests (653cc25)
- Added: **web:** travel rank badges become a gold/silver/bronze podium (b2b1af1)
- Fixed: **web:** copilot opening insight shows the degree sign on the current temp + feels-like (b17cb64)
- Added: **web:** aggregate views degrade gracefully on a rate-limited upstream (stale-while-error) (5c3e3d1)
- Added: **web:** climate view shows an explicit "loading climate data" caption while ERA5 loads (ebe44cd)

## 2026-06-25 (pre-versioning) — 2026-06-25

- Added: **web:** every real location is reachable + Google-visible (no 404 for non-dataset places) (99d20d2)
- Fixed: **web:** compare page no longer 404s for places outside the curated SEO dataset (704376a)
- Added: **web:** modernize /countries country cards - flag now sits in a rounded ring tile (depth, scales on hover), country name bolder, max temp uses the graded hot colour scale (hot countries pulse via skycast-alarm, consistent with the rest of the app), softer divider + lift shadow on hover. (d620677)
- Changed: clearer "best weather" nav label where the word read as "best TIME" - fr "Meilleur temps" -\> "Meilleure météo", hu "Legjobb idő" -\> "Legjobb időjárás" (idő=time); pt cap fix "Melhor Tempo" -\> "Melhor tempo"; fr sec.bestToday matched. es/pt/ca tiempo/tempo/temps left (idiomatic = weather). Values only, coverage gate green. (8312be6)
- Added: **web:** country page gets a per-country city search - a search box filters the keyless geocoder to cities IN THIS COUNTRY ONLY (countryCode filter), so any town is reachable; empty query shows the default top-cities grid. Applies to every /country/\<x\> view. Reuses search.placeholder/emptyHint. (9db6544)
- Added: **web:** wind card center number reads better - bigger, bold, in the wind accent colour with a soft glow (cohesive with the needle/compass); km/h label tightened. Keeps the count-up + adds a subtle spring pop on mount (reduced-motion safe). (4badd11)
- Fixed: **web:** localize country (and city) in the city-page title, breadcrumb and lead - e.g. FR now shows "Marburg an der Lahn, Allemagne" not "Germany". English country name kept for the SEO meta + JSON-LD (crawler-facing). (0e80756)
- Added: **web:** compare page suggestions - bottom-of-page quick links comparing the current city vs other European cities + the FIFA World Cup 2026 host cities (USA/Canada/Mexico), each a country-scoped /compare link with flag; current pair skipped. Headers localized via a local 30-lang table (no i18n gate). (4deb22d)
- Added: **web:** compare bars emphasize the higher value - the side with the larger value gets the full, softly glowing metric colour while the lower side is muted (opacity 0.3), so the difference between the two cities reads at a glance per metric. (239a099)
- Added: **web:** compare winner gets a gold crown badge above the winning side, alongside the existing accent hairline (Crown icon). (54c670f)
- Maintenance: **repo:** gitignore local TLS material + the worldwide GeoNames dump, add dev screenshot helpers (91a2387)
- Added: **web:** compare head-to-head bars grow out from the centre as each row scrolls into view (framer whileInView width; reduced-motion renders final). Adds a premium reveal to the comparison. (e38bc32)
- Added: **web:** modernize compare table - replace the 3-column table with a responsive metric-row list of head-to-head bars (center-out, per-metric accent colour, fixed sensible scale per metric; condition stays text). Reads cleanly on mobile (stacked) and desktop. Winner cell keeps its accent; loser bar dims. (b056807)
- Added: **web:** compare hero shows each country flag next to the city picker, and the city search popover is modernized - wider glass card, focus-ring search field, flag-tile result rows with city + region/country, and empty/searching states (reuses search.placeholder/emptyHint). (6655b1a)
- Added: **web:** modernize compare table iter - country flags in the column headers + a soft green tint on the winning cell (rain/wind) so the better side reads at a glance, alongside the per-metric icons. (74d2d3c)
- Fixed: **web:** compare resolves the RIGHT same-name city + modern loading. Compare tokens are now country-scoped (\<countrySlug\>\_\<citySlug\>, e.g. germany\_marburg) so /compare uses Marburg an der Lahn DE, not Marburg AU; parsePair resolves country-scoped (legacy single-token still works). New countrySlugFromCode() in lib/slug. CompareRedirect: premium loading card (pulsing compare badge + city + shimmer bar) instead of a bare spinner. (cc86337)
- Added: **web:** premium polish - cinematic zoom on the radar map: while the camera zooms, the app-rendered place labels, city pills and grid temps fade + soften (opacity/blur transition) instead of visibly snapping to new positions, then re-settle and sharpen on zoomend. Wired to MapLibre zoomstart/zoomend; reduced-motion collapses it to an instant hide/show. ITER-8 'during zoom labels fade' intent. (2eae473)
- Added: **web:** premium polish - the Country Outlook temperature map now feels alive: AmbientFx paints a faint drifting + slowly breathing atmospheric haze over the temp field - warm amber when the country runs hot, cool blue when cold, alpha scaled by mean temp and no-op in the mild comfort band. Silhouette-clipped, sits above the heatmap and below the pills so it never hurts readability; reduced-motion + visibility/IO guards via useAmbientMotion. ITER-8 'animated temperature map / hot shimmer / cold glow' intent. (15bc1f5)
- Added: **web:** premium polish - unify the active-pill motion language: the outlook layer switcher (temp/precip/clouds/wind) and the radar map overlay switcher (none/precip/clouds/temp/wind) now use a single gliding indicator (framer-motion layoutId) that slides between options on switch, matching the day selector's existing pattern. Reduced motion config collapses the glide. ITER-8 'apply consistently' intent. (d1d49c3)
- Added: **web:** ITER13 personalized Today insights on the overview - a data-driven strip under the hero with sunrise/sunset times, the days UV peak (value + hour) and the next likely rain. Reuses m.sunrise/m.sunset/m.uvIndex/lbl.today; adds m.rain across all 30 locales (i18n gate green). fmtZoned time-contract safe. (dd0a801)
- Added: **web:** premium polish - the mobile/tablet bottom-nav active tab is now a single shared 'floating highlight' (framer-motion layoutId) that glides + reshapes from the old tab to the new one on navigation, instead of the tint popping. Active icon lifts + scales + glows; the More tab shares the same highlight when a pro view is active. Reduced motion collapses the glide. ITER-8 tablet/mobile nav intent. (d543520)
- Added: **web:** premium polish - the hottest city on the Country Outlook map now gently pulses a warm glow every ~3s (ITER-8 'high-temperature areas gently pulse'), reusing the existing hottest-pill accent. filter-based so it never fights the inline accent ring; reduced-motion stills it. (Per-condition animated weather icons - rotating sun, drifting clouds, falling rain/snow, lightning, fog, wind streaks - already ship app-wide via AnimatedWeatherIcon and are used on the cards + both map pill sets.) (e9e037a)
- Added: **web:** premium polish - the three Country Outlook forecast cards were too empty; each now carries a metrics footer (rain chance / peak wind / cloud cover) beneath the temp range. Values count up from zero and their tinted bars fill from empty, staggered after the card slides in. All from the already-fetched daily data (national max of precip/wind, cloud derived from the day code) - no new requests, existing i18n keys. ITER-8 forecast-card intent. (6860760)
- Added: **web:** modernize compare table - per-metric icons on each row + subtle row hover, matching the apps metric-icon language. Completes the compare-page refresh (interactive pickers, swap, score rings, metric icons). (d405fe6)
- Added: **web:** add Compare to the menu - new PRO\_NAV entry (/compare, Scale icon) with nav.compare/nav.compareShort localized across all 30 locales (i18n-coverage gate green). (072c51f)
- Added: **web:** /compare menu route - redirects to the users current city vs a random European capital (e.g. Marburg vs Athens), localized; in-page pickers then swap either side. noindex redirect shell. (faae9ad)
- Added: **web:** premium polish - floating map controls feel alive: the weather-field canvas now CROSSFADES (400ms opacity) when switching temp/clouds/wind instead of hard-cutting; the locate button radiates a brand sonar ring while acquiring a GPS fix; zoom/cities/locate buttons gain a soft hover scale. Reduced-motion collapses all of it. ITER-8 floating-controls + layer-transition intent. (9f19cf1)
- Added: **web:** compare page is now interactive - each city name is an inline picker (keyless geocode search) and a swap button flips the two sides; selecting a city rebuilds the canonical /compare/\<a\>-vs-\<b\> route so any two cities worldwide can be compared. Reuses existing i18n keys. (2c464bf)
- Added: **web:** premium polish - radar timeline gains a full player control set: a LIVE badge (jumps to the newest real observation, pulsing dot when current), a Loop toggle, and a 1x/2x/4x speed cycle, alongside the existing play/pause + scrubber. Playback honours speed (900/speed ms) and stops on the newest frame when loop is off. New map.radarLive/Loop/Speed keys across all 30 languages. ITER-8 timeline intent. (147e2e6)
- Fixed: **web:** footer link layout - below the 3-col breakpoint the Explore section now spans both columns with its links in 2 sub-columns, instead of dropping to a lopsided second tier with an empty cell beside it. One balanced block on phones, clean 3 columns in one row on desktop. Global footer → all views. (dc79f90)
- Added: **web:** premium polish - live location marker on the radar map is now a breathing cyan dot with two staggered sonar rings (Apple-Maps/Find-My feel), replacing the static dot. 0x0 anchor so MapLibre positioning never fights the ring animation; reduced-motion rests the dot and hides the rings. ITER-8 map living-marker intent. (ce25aac)
- Fixed: **web:** consistent weather icon variant - the hourly detail panel, map inspect panel + 10-day rows now pass temp to AnimatedWeatherIcon so a hot hour/day shows the SAME hot-sun variant as the adjacent strip/markers (no more two different sun icons for the same condition). Matches CityForecastDays. (65a867e)
- Added: **web:** premium polish - best-weather + activity winner-hero score now a RingGauge (value centred), unifying the score-ring language across ALL score views (Travel/AQI/Compare/BestWeather/Activity). Hero=ring, list rows=bars hierarchy. Existing data, no i18n. (9c46c68)
- Added: **web:** premium polish - embedded best-weather ranking #1 row gets a subtle gold tint + hairline ring, matching its gold medal number, so the leader reads at a glance. No layout change; existing data. (0ea1af9)
- Added: **web:** premium polish - CompassDial arrow swings in from N and ScaleBar fill/marker grow from 0 on mount, matching the RingGauge grow-in (shared useGrowIn hook). Completes the overview metric-viz draw-in set (ITER-7 intent). Reduced-motion renders final; app-wide. (7306eb4)
- Added: **web:** premium polish - RingGauge arc now grows from 0 to its value on mount (the overview/Travel/AQI/Compare rings), matching the ITER-7 "gauge grows from zero" intent. Reduced-motion renders it filled. Shared component, app-wide. (35406f5)
- Added: **web:** premium polish - city compare scores as head-to-head RingGauges (value centred, score colour, winner highlighted) replacing the number+bar; the overview/Travel/AQI ring language. Existing data, no i18n impact. (0e9c7e6)
- Added: **web:** premium polish - air-quality AQI shown as a RingGauge on the 0-300 health scale (value centred, band colour), the overview pages metric-ring language, replacing the flat tinted square. Existing data, no i18n impact. (850bece)
- Added: **web:** premium polish iter 12 - travel cards show the comfort score as a RingGauge (the overview pages metric-ring language) instead of a flat number; value centred + qualitative label in the score colour. Applies overview principles to the travel view. Existing data, no i18n impact. (75bb0bc)
- Added: **web:** premium polish iter 9b - city-page fact cards get the 4-segment LevelBar (value position in its band), unifying them with the AQI + Pollen sibling cards. Uses existing factLevel data + accent colour; rich gauges stay in CityLiveCards (no duplication). No i18n/data impact. (a4af2e5)
- Added: **web:** premium polish iter 9 - per-allergen botanical icons on pollen cards (grass=Wheat, birch=TreeDeciduous, mugwort=Leaf, ragweed=Sprout, olive=Trees, alder=TreePine), tinted by risk colour. Gives each card its own identity; language-neutral icons, existing data, no i18n/data impact. (bc009f3)
- Added: **web:** premium polish iter 11b - activity-ranking (/best-weather-for-\*) gets the same featured #1 winner hero card as /best-weather, keeping the ranking family visually consistent. EN-only page, existing data, no i18n impact. (1b05f4a)
- Added: **web:** premium polish iter 11 - best-weather #1 winner gets a featured hero card (bigger icon, trophy, metric chips, prominent score + accent glow) lifted above the list; ranks 2+ stay compact. Uses only already-fetched brief data, zero new i18n strings. (b298bda)
- Added: **web:** premium polish iter 14 - comfortable \>=40px touch targets for pill/chip controls on touch devices. Scoped to (hover:none) + .rounded-full so desktop sizing and full-width flex rows are untouched. App-wide. (d0fe3dd)
- Changed: **search:** localize the /search landing into all 30 languages (ef1cfda)
- Changed: **web:** premium polish iter 4b - remove dead off-brand LEVEL\_COLORS array (exported but unused; factLevel/levelLabel/factDescriptor never consume it). One colour language = ACCENTS, no stray palettes. (a0f0596)
- Added: **web:** premium polish iter 4 - unify air-quality colour language. AQ\_COLORS + the AQI scale gradient now derive from the shared ACCENTS palette (good/mod/warn/bad/extreme) instead of off-brand Tailwind hexes, matching the AQI marker, the Pollen risk ramp, and the rest of the app. (ace805d)
- Changed: **news:** translate news ranking headers + topic leads into all 30 languages (5c1193d)
- Added: **web:** premium polish iter 7 - complete chart draw-in animations. HeatStrip cells grow up in a staggered left-to-right reveal; WindRose petals bloom in (scale+rotate settle). Sparkline/BarSeries/Gauge already animated. Reduced-motion safe, shared primitives → app-wide. (eba204b)
- Added: **web:** premium polish iter 6 - interactive pill/button microinteractions (hover lift+glow, press settle scale 0.97, accent focus-visible ring) scoped to a/button.inset-surface; static recesses untouched. App-wide. (a5fe903)
- Added: **web:** premium polish iter 3 - global .metric-tile pressed state (subtle settle) + keyboard focus-visible ring in the live weather accent (--accent-now); app-wide, identity-preserving. (57d78a1)
- Added: **web:** premium polish iter 5 - extreme-heat/very-high accent is now a CALM breathing glow (soft red drop-shadow flare → ~2s rest) instead of an opacity blink. Value stays fully readable; app-wide via .skycast-alarm. No flashing. (74458c3)
- Changed: localize FAQ heading (30 langs) + all SEO breadcrumb aria-labels (audit) (bc6a195)
- Changed: complete lbl.unavailable across all 30 locales (green the coverage gate) (26423c0)
- Changed: **seo:** localize the 4 city-page section aria-labels (30 langs) (570d4b3)
- Added: **web:** unify cards iter 7 - aviation (Flugwetter) wind stat tiles adopt the shared .metric-tile glass look with a corner glow in the accent colour; the alert pulse ring is preserved. (d32c635)
- Added: **web:** unify cards iter 6 - severe-weather warning cards adopt the shared .metric-tile glass look with a corner glow in the alert severity colour. (a73fb99)
- Changed: **seo:** localize the Dust pollutant label + air-quality-index aria-label (30 langs) (72dc26b)
- Added: **web:** unify cards iter 5 - history overview stat tiles adopt the shared .metric-tile glass look (corner glow in the accent colour, larger value), matching the home/city tiles. (ff9888d)
- Changed: **seo:** translate secondary-page chrome into Turkish, Croatian, Arabic, Persian (51c1c9e)
- Added: **web:** unify cards iter 4 - climate record tiles adopt the floating-glass look (inline, overflow-safe so the hover tooltip is not clipped) + card-interactive hover, matching the metric-tile system. (ab713bc)
- Changed: **seo:** translate secondary-page chrome into Latvian, Lithuanian, Hungarian (5d77303)
- Added: **web:** unify cards iter 3 - pollen allergen cards adopt the shared .metric-tile glass look (corner glow in the risk colour) while keeping the pollen risk scale + LevelBar viz. (16ab27e)
- Changed: **seo:** translate secondary-page chrome into Finnish, Estonian, Icelandic (27b7f6b)
- Added: **web:** unify cards iter 2 - air-quality pollutant cards adopt the shared .metric-tile glass look (corner glow, larger value) while keeping the semantically-correct AQI green-\>red colour scale + LevelBar viz. (dabf211)
- Changed: **seo:** translate secondary-page chrome into Swedish, Norwegian, Danish (10e86c3)
- Added: **web:** unify cards iter 1 - city page facts adopt the premium tile system (shared .metric-tile glass utility, per-metric category colour + icon, natural-language badges via factDescriptor incl. new temp/uv descriptors, calm status palette). Matches the home hero. (c5919c9)
- Changed: **seo:** translate secondary-page chrome into Romanian, Catalan, Greek (24d364a)
- Changed: **seo:** translate secondary-page chrome into Russian, Ukrainian, Bulgarian (9f3133d)
- Changed: **seo:** translate secondary-page chrome into Polish, Czech, Slovak, Slovenian (207c939)
- Added: **web:** premium cards iter 6+7 - visual hierarchy. 4-col responsive grid (dense flow); Wind + UV become wide (col-span-2) prominent cards with larger values, the rest stay compact - important metrics get more space. (9be886a)
- Fixed: **seo:** localize Country/RegionHub section aria-labels (audit follow-up) (c2cbc32)
- Added: **web:** premium cards iter 3+4 - unique per-metric visualizations (wind compass w/ direction arrow, humidity & cloud progress rings, pressure mini trend chart, UV risk-gradient scale, visibility distance scale) via new MetricViz; visibility never empty (Unavailable fallback, lbl.unavailable en/de). (ae8e88c)

## 2026-06-24 (pre-versioning) — 2026-06-24

- Added: **web:** premium cards iter 2 - depth & glassmorphism. Metric tiles become floating glass panels: neutral hairline (~60% dimmer than the tinted outline), top-lit reflection gradient, inset top highlight + soft drop shadow, light backdrop blur; hover lifts with an accent glow. (e4c9ede)
- Added: **web:** premium cards iter 1 - simplify palette (cyan/blue/purple + temp-orange/humidity-turquoise; secondary metrics white) and replace technical Low/Normal/High badges with natural-language descriptors (Light Wind, Comfortable Air, Above Average) in 7 locales; calm badge palette (neutral, amber only for high, red for very-high). (2fabb27)
- Added: **web:** premium metric tiles (home hero) - per-metric category colour language (wind cyan, humidity turquoise, pressure blue, UV purple, cloud light-blue, …), larger category-tinted icons, stronger tile separation (tinted border + corner glow) + hover lift glow, roomier padding, directional status badges (up/down/normal). (cfe1888)
- Fixed: **seo:** native digits in seoDict summary/FAQ templates + RTL details arrow (183d736)
- Fixed: **seo:** locale-native digits + RTL polish across SEO pages (audit follow-up) (abfae04)
- Added: **web:** shared film-grain texture on the page background (same --grain noise the glass cards use, low opacity) - unifies page + card material and kills banding on the large gradient. (7962531)
- Added: **web:** vignette fades to the app base token (color-mix var(--color-bg)) instead of off-palette black, and a touch softer - edges stay colour-cohesive with the page and cards. (5466091)
- Added: **web:** harmonize page background with cards - weather hue stays in the top band, the gradient then settles into the app base tokens (--color-bg-soft -\> --color-bg), the same navy family the glass cards are built on, so page + cards read as one cohesive surface. Panel opacity unchanged (contrast-safe). (c565a11)
- Fixed: **seo:** server-render dir=rtl for Arabic/Persian SEO pages (e2c4527)
- Added: **seo:** translate the best-weather ranking headings into all 30 languages (4cb37ff)
- Added: **seo:** localize the SEO city pages into all 30 languages (was 7) (df4b137)
- Added: **city:** staggered entrance for the live card stack (9daed19)
- Added: **city:** hide the pollen link where there is no pollen data (5098849)
- Added: **copilot:** count-up the outdoor-conditions score gauge (gauge consistency) (db4f636)
- Added: **cards:** count-up the humidity + visibility readings (consistency) (8ac7e8a)
- Added: **cards:** barometric pressure trend + visibility day-range (hourly data) (147abca)
- Maintenance: **version:** switch scheme to 1.0.94 (no version part may exceed 99) (6b8cad9)
- Added: **cards:** count-up gauges, dew-point comfort, gauge explainers, localized aria (d3136a4)
- Added: **wind:** richer, professional wind compass — radar sweep + needle sway + count-up (571ba78)
- Fixed: **i18n:** the URL's language segment is the source of truth on SEO routes (4647526)
- Changed: **city:** localize the next-24h chart's label + peak-rain line (407410c)
- Fixed: **seo:** show each SEO place page's own city in the header (ae4cb5e)
- Added: **copilot:** always-on radar sweep on the outdoor-conditions gauge (da4fd2e)
- Added: **ui:** wind min/max tooltip, hPa explainer, locale-clock hour ticks, pollen grid (a353021)
- Added: **stats:** fix flat-0% precip tab + add per-day hover tooltips (all 3 tabs) (a8c414e)
- Added: **city:** nearby section prefers towns whose weather DIFFERS from the page city (8ccf2fd)
- Fixed: **header:** never flash the San-Francisco default place on first paint (315ebd5)
- Fixed: **i18n:** switching language on an SEO page re-localizes the whole page (a8c5048)
- Fixed: **city:** next-24h chart shows the city's LOCAL time, not UTC (f94b6f7)
- Added: **copilot:** weather-specific activity ideas across all conditions (30 locales) (3c9f38b)
- Added: **copilot:** richer hourly outdoor strip (score bars + temp line + window band) (ee7c35b)
- Fixed: **city:** 16-day precip % no longer shows 0% on rain days (ed22c27)
- Fixed: **warnings:** stop cross-city severe-weather matches (Frankfurt am Main vs Oder) (e3b6fba)
- Added: **city:** add air-quality, copilot advice & severe-weather cards to city page (483ab5d)
- Added: **city:** port the dashboard gauge cards onto the SEO city page (a56a458)
- Added: **city:** nearby-cities chips show each city's live temperature (a18ec22)
- Added: **alarm:** finish hot-temp alarm sweep + drop the Ctrl-K search badge (a80b3ba)
- Added: **about:** fully localize the About page to all 30 languages (7c048ef)
- Fixed: **ui:** wrap the "best weather today" criteria chips (no clipping at any width) (4c56918)
- Fixed: **location:** use precise browser geolocation on load, not just IP (84fcde1)
- Fixed: **db:** is\_shadowed flag (default-correct) instead of is\_primary (f06a147)
- Added: **db:** load full ~5M places + Postgres SEO resolver foundation (it3/it4) (8608a8d)
- Added: **air-quality:** dust pollutant + prominent dominant-pollutant callout (dfe0311)
- Added: **pollen:** aggregate overview + hide the menu entry outside Europe (325b1f5)
- Added: **deploy:** containerize app + nginx edge proxy, 3-tier topology (it2) (13a17fb)
- Added: **icon:** fuller animated coverage of worldwide weather states (11c31f8)
- Added: **bg:** animated background + menu accent follow the viewed location's weather (12c64a1)
- Added: **map:** serve /api/map/\* from Postgres (it2) (6020b2a)
- Added: **db:** Postgres place store — schema, pool, loader, compose (it1) (a56555c)
- Added: **about:** drop third-party provider names, polish the copy (89bc458)
- Added: **404:** richer, more animated not-found page (6e8d45d)
- Added: **faq:** detailed, nicely-phrased city FAQ answers in all 7 SEO languages (fccf227)
- Added: **bg:** vivid, distinct weather background colour per condition (d1b6510)
- Performance: **api:** cache live-weather routes for 15 minutes (e90b5c0)
- Added: **map:** select worldwide cities server-side from places dataset (f69de9b)
- Added: **alarm:** dashboard 'very high' pill + hourly-strip highs blink (57c66d4)
- Fixed: **footer:** compact two-column SEO footer on phones (38cf27c)
- Added: **countries:** alternate the order on each open + Israel always last (46ee893)
- Fixed: **flags:** resilient flag loading worldwide + blink travel warnings/highs (9936e07)
- Added: **alarm:** hot temps red+blink on map, outlook, travel, hourly + AQI very-high badge (2/2) (8d46f99)
- Added: **alarm:** hot temps red+blinking across dashboard, city page & rankings (1/2) (b50d4b0)
- Added: **city:** 'best weather today' worldwide / Europe / nearby sections (cd495cd)
- Added: **ui:** colored+animated nav menu, hot-temp blinking alarm, animated city hero icon (88e7d37)
- Added: **city:** expandable 16-day rows with full per-day weather detail (aecda5a)
- Maintenance: **web:** fix FAQ brand casing + remove unused DayHiLo component (718f0d3)
- Changed: **404:** localize the branded not-found page to all 30 locales (loop iter 26) (281ad48)
- Changed: **best-time:** header entrance + best-month chip pop (loop iter 24) (45490ae)
- Changed: **country hub:** pill hover-lift on best-weather/region/airport links (loop iter 22) (c9f6649)
- Changed: **news ranking:** gold/silver/bronze top-3 ranks (loop iter 21) (c281694)
- Changed: **dashboard tooltip:** condition on the 24h precip bars too (loop iter 20) (cca138f)
- Changed: **dashboard tooltip:** add the hour's weather condition to the 48h heat strip (loop iter 19) (3bc8fa3)
- Changed: **faq page:** header entrance + onward-pill hover-lift (loop iter 18) (c74cac1)
- Changed: **outdoor:** header entrance + onward-pill hover-lift (loop iter 17) (234838d)
- Added: **404:** branded not-found page (loop iter 16) (51414f8)
- Changed: **search:** entrance + popular-pill hover-lift + button press (loop iter 15) (1f86001)
- Changed: **maps landing:** CTA lift + animated feature cards + pill hover (loop iter 14) (839ac52)
- Changed: **about:** staggered fade-up entrance for the About sections (loop iter 13) (aeb713d)
- Changed: **animated-bars:** hover-brighten the monthly diagram (loop iter 12) (2553277)
- Changed: **airport:** animated flight-condition facts + pill hover-lift (loop iter 11) (f9bdf95)
- Changed: **weather-records:** animated extremes + podium temp ranking (loop iter 10) (fc13b3d)
- Changed: **faq:** smooth answer-reveal on open across every FaqList page (loop iter 9) (24c2954)
- Changed: **region-hub:** localized city names + staggered entrance + hover-lift (loop iter 8) (702acb7)
- Changed: **rankings:** staggered fade-up entrance on best-weather + activity rows (loop iter 7) (c0b21c0)
- Changed: **seo-footer:** subtle slide-on-hover for every footer link (loop iter 6) (db1d626)
- Changed: **event-weather:** staggered entrance + styled tooltips (loop iter 5) (0303244)
- Changed: **activity-ranking:** podium top-3 + hover lift, matching best-weather (loop iter 4) (a0795c9)
- Changed: **best-weather:** podium-coloured top-3 ranks + hover lift (loop iter 3) (14ea044)
- Changed: **compare:** animated score bars + winner accent + staggered rows (loop iter 2) (c19ab6e)
- Performance: **charts:** memoize Sparkline geometry + faster CountryCities stagger (modernization loop iter 1) (23828d5)
- Changed: Air quality / Pollen / Best weather entries → the user's current location (9508c99)
- Changed: /countries + /country: temps for all, popularity sort, crisp render; best-weather city pool + country i18n (a131722)
- Changed: add 'Cities nearby' strip at the bottom of the overview (2feff95)

## 2026-06-23 (pre-versioning) — 2026-06-23

- Changed: Localize the /compare page (client CompareView, 30 locales) (8443c02)
- Changed: City weather page: add sunrise/sunset/daylight (dashboard parity) (649b2bf)
- Changed: Localize EN SEO routes for the app language (title + body) via locale redirect (fe12eed)
- Changed: Best-weather rankings: animated weather icons + richer data per card (2044fc2)
- Changed: Fix /countries hydration mismatch (Intl.DisplayNames Node≠Chrome ICU) (3c10d79)
- Changed: SEO server fetches fall back to MET Norway on Open-Meteo 429 (2501377)
- Changed: Interactive /countries + /country + 404 fix + footer/countries i18n (30 locales) (22d57d3)
- Changed: SEO footer: localized + rotating cities/countries per refresh & view (b9860c2)
- Changed: Event pages: localized content + event-period climatology (Tasks 3+4) (152f0e6)
- Changed: UX consistency: uniform travel cards + uniform metric-tile status pills (56cf7c0)
- Changed: SEO iter K (close all 12 residual A+ blockers from the final re-eval) (970527d)
- Changed: SEO iter I+J (meta + hreflang → A+): matching Twitter cards + og:locale:alternate (f49e9f5)
- Changed: SEO iter H (linking → A+): de-orphan activity + news families, airport onward edge (7587e25)
- Changed: SEO iter G (content/E-E-A-T → A+): noindex gates + notFound + provenance on climate/best-time (e50280a)
- Changed: SEO iter F (jsonld → A+): BreadcrumbList matches every page's visible nav (b14bf04)
- Changed: SEO iter D (hreflang/crawl→A): sitemap hreflang alternates + SSR-correct subtree lang (fcfc10e)
- Changed: SEO iter E (linking B+→A): region + airport tiers on country hub, /countries index (dd0c484)
- Changed: SEO iter C (content/E-E-A-T B+→A): About page, WebPage(dateModified+publisher), visible sources (3113cc6)
- Changed: SEO iter B (jsonld B+→A): localized JSON-LD URLs + BreadcrumbList on every family (6eca461)
- Changed: SEO iter A (meta A-→A, jsonld+content foundation): entity graph, brand casing, canonical, og:locale (49e48f7)
- Changed: SEO CRITICAL (crawl): fix Next 16 empty-sitemap bug + lastmod + trailing-slash (01b14c8)
- Changed: SEO linking: country hubs link weather-records (EN-only family) (481104b)
- Changed: SEO linking: city pages now contextually link ALL their secondary types (1d62dc2)
- Changed: SEO fix (internal linking): give the vertical families real inbound links (d8b553a)
- Changed: SEO fix (JSON-LD + metadata): localized place URLs, FAQ in DOM, app-view titles (6956ccf)
- Changed: SEO fix (hreflang): make the per-locale \<html lang\> actually work (ff49129)
- Changed: SEO fix (thin-content): close the 3 noindex-gate holes from the eval (eed8a48)
- Changed: Backend migration 6/6: Copilot LLMs through the backend (keys server-side only) (4feefc7)
- Changed: Backend migration 3/n: web atlas + meteoalarm + tile proxy through the backend (a30e6a8)
- Changed: Backend migration 2/n: route met.no, RainViewer radar + BigDataCloud through the backend (cb8f539)
- Changed: Backend migration 1/n: route all Open-Meteo access through the Java backend (gated) (c2992b0)
- Changed: Dashboard hero grid: per-value status levels (low/normal/high/very-high) (c1c3a32)
- Changed: OutdoorBoard /100 labels + fully localized news H1/lead (12dfd33)
- Changed: Header shows the page's city + country flag on deep-link arrival (53beaad)
- Changed: News pages: 30 cities, localized modern table, high/low + wind, blinking heat alarm (b7fcc17)
- Changed: Air-quality + pollen status levels, clickable ranking cards (a584bf3)
- Changed: SEO fix 4/4: crawl-path footer (static) + noindex gate for thin secondary pages (7270e99)
- Changed: SEO fix 3/4: render FAQ content so FAQPage schema matches the DOM (#2) (777bd2f)
- Changed: SEO fix 2/4: per-locale \<html lang\> + sitemap gaps (66ebe4b)
- Changed: SEO fix 1/4: title double-brand, alias canonicals, localized JSON-LD URLs, NewsArticle (1c960e0)
- Changed: SEO city pages: airport flying-plane animation + interval-coloured fact cards (a3ed6ac)
- Changed: SEO city pages: animated colored weather icons + per-day wind range in 16-day list (20aabcb)
- Changed: SEO coverage: deep village coverage extended to 57 countries worldwide (1.15M places) (1215670)
- Changed: SEO Sprint 8: /maps/\<layer\> + /news/\<topic\> (final route families) (2dc787a)
- Changed: SEO Sprint 7: /history/\<city\> + /weather-records/\<country\> (b15049b)
- Changed: SEO coverage: 234k -\> 631k places (deep village coverage for 10 countries) + perf (8a3eda3)
- Changed: SEO Sprint 6: /event-weather/\<event\> (Oktoberfest, F1 Monaco, World Cup) (1041c38)
- Changed: SEO Sprint 5: auto-generated city weather FAQ pages (6efa63b)
- Changed: SEO Sprint 4: /climate/\<city\> + /best-time-to-visit/\<place\> (cf298dd)
- Changed: SEO Sprint 3: airport alias + ski + beach verticals (dcb30a2)
- Changed: SEO Sprint 2: forecast time-variants + bare /weather/\<city\> (ca25871)
- Changed: SEO Sprint 1: outdoor activity scores + global activity rankings (257f4a3)
- Changed: iter52 Climate: recompute button next to 'Berechnet vor X' freshness pill (0f54f3d)
- Changed: iter51 'Bestes Wetter heute' widget: bigger pools + multi-criteria sort + details (0e662a7)
- Changed: iter50 SEO Phase 4: native-review fixes for secondary-page translations (2960481)
- Changed: iter49 SEO Phase 4: localize country + region-hub + best-weather pages (6db83f5)
- Changed: iter48 SEO Phase 4: localize air-quality + pollen pages (de/es/fr/it/pt/nl) (cea1215)
- Changed: iter47 SEO: region-hub pages /weather/\<country\>/\<region\> (56862f4)
- Changed: iter46 Sprint Perf: map label-overlap O(n²) -\> O(n) spatial hash (#27) (268425b)
- Changed: iter45 Sprint alte Wünsche: explicit rank numbers on the Travel ranking (dbf7037)
- Changed: iter44 Sprint alte Wünsche: modernize remaining content native tooltips (915cf4f)
- Changed: iter43 Sprint a11y: flight-category aria (#22) + HourlyStrip focus (#29) (7ce49e9)
- Changed: iter42 SEO: sitemap indexes region-qualified same-name twins (fb93c0f)
- Changed: iter41 SEO: resolver — exonym routes + region disambiguation + region-aware canonical (07df699)
- Changed: iter40 SEO: dataset adds admin1 region slugs + 88k exonym aliases (bef28bf)
- Changed: iter39 SEO Phase 4: apply native-speaker review fixes to SEO translations (a777237)
- Changed: iter38 SEO Phase 4b: multi-language city pages (/\<lang\>/weather/...) + hreflang (f60c3fe)

## 2026-06-22 (pre-versioning) — 2026-06-22

- Changed: iter37 SEO Phase 4a: richer city pages (interactive hourly chart + AQI section) (f5beaed)
- Changed: iter36 SEO Phase 3c: sitemap + cross-links for rankings/compare (7498b06)
- Changed: iter35 SEO Phase 3b: /compare/\<a\>-vs-\<b\> side-by-side city comparison (24e4682)
- Changed: iter34 SEO Phase 3a: batched brief-fetcher + /best-weather/\<region\> rankings (c7e893e)
- Changed: iter33 SEO: index every town & village worldwide (GeoNames cities500, 234k) (a9fecc9)
- Changed: iter32 SEO: sitemap covers every page type (cities+countries+airports+AQI+pollen) (7108ac6)
- Changed: iter31 SEO: pollen forecast pages /pollen/\<city\> (117a3b2)
- Changed: iter30 SEO: air-quality pages /air-quality/\<city\> (023fc18)
- Changed: iter29 SEO: airport weather pages /airport/\<iata\> (flight category) (d7a51b7)
- Changed: iter28 SEO: country hub pages /country/\<country\> (c5de973)
- Changed: iter27 SEO: airport dataset (8.6k, from airwatch) + resolver (710dd52)
- Changed: iter26 SEO: JSON-LD structured data on city pages (breadcrumb + place + FAQ) (118b91b)
- Changed: iter25 SEO: chunked sitemap of all city pages + SSG for top cities (ef94d3e)
- Changed: iter24 SEO: city weather page /weather/\<country\>/\<city\> (SSR + metadata + ISR) (c6a483f)
- Changed: iter23 SEO: server-side forecast loader for SSR/ISR pages (89694e4)
- Changed: iter22 SEO: location slug resolver (foundation for city weather pages) (a87c1d9)
- Changed: iter21 outlook: modern Tip on the layer-selector buttons (native title) (696e25f)
- Changed: iter20 copilot: modern Tip on the new-chat + scroll-to-latest buttons (36ed20c)
- Changed: iter19 travel: modern warning tooltip with the actual cause (not native title) (f78fbdc)
- Changed: iter18 typing: explicit air-quality + marine response shapes (typingsPlan #6) (72bb178)
- Changed: iter17 typing: explicit Open-Meteo forecast response shapes (audit rank 45/typingsPlan #6) (0a9d8f8)
- Changed: iter16 typing: ClimateFetchError carries HTTP status (audit rank 99) (eb5e88c)
- Changed: iter15 typing: copilot 429 body uses shared RateLimitedResponse (rank 19) (0d7a36c)
- Changed: iter14 perf: roll out cached dtf() to all inline DateTimeFormat sites (rank 88) (d977592)
- Changed: iter13 perf: cached Intl.DateTimeFormat helper, applied to longrange (rank 88) (7e96462)
- Changed: iter12 perf: Sidebar rows as render helpers, not inner components (rank 25) (287dfb5)
- Changed: iter11 longrange: label the peak-precip marker (audit rank 37) (4135f39)
- Changed: iter10 i18n: native quality fixes from per-locale review (7 locales) (1b64c83)
- Changed: iter9 history: rain vs snow split (audit rank 61) (b2b0d4c)
- Changed: iter8 history: surface the condition mix (audit rank 59-60) (c8ab4d2)
- Changed: iter7 typing: type + harden the revgeo lookup (audit rank 12, 42) (abebe76)
- Changed: iter6 typing: type the RainViewer /api/radar response (audit rank 6) (17b581f)
- Changed: iter5 climate: guard YTD zero-state + freshness template (audit rank 69, 71) (81ab183)
- Changed: iter4 typing: shared API error/response envelope (typingsPlan #1) (4a82af4)
- Changed: iter3 aviation: clamp category-strip index (audit rank 3, high) (40f155a)
- Changed: iter2 aviation: live wind-field streaks on the runway diagram (161b98d)
- Changed: iter1 aviation: Flugkategorie hero — animated ceiling/visibility threshold scales (8aa6360)
- Changed: precompute the brief server-side + 'calculated N min ago' freshness (3d5bbaa)
- Changed: bring the landing card alive — animation + more data (design-panel plan) (0c439f3)
- Changed: responsive search field — grows with the viewport + ⌘K/Ctrl-K hint (8a2c907)
- Changed: fix subtitle i18n + hide future anomaly months + multi-date records (378e4d5)
- Changed: localize the longrange 'vs \<day\>' connector (sweep iteration 2) (f8f16aa)
- Changed: 3 more records — warmest night, coldest day, biggest swing (ec418ca)
- Changed: reword page subtitle for the last-10-year baseline (30 locales) (425f5ad)
- Changed: baseline = last 10 years (not fixed 1991-2020), records over that window (0eca9bb)
- Changed: localize climate 'd' (days) + 'vs Ø' tokens across 30 locales (bb6a6b3)
- Changed: always scroll to the latest answer on a new message (5e213a2)
- Changed: 10 new suggestion prompts (geography/swimming/time-range) × 30 locales (e6e7f08)
- Changed: detailed answers + freshen suggestions after every reply (50d5686)
- Changed: modern Tip (portal) replacing native title= — FavoriteStar + language (0672bb2)
- Changed: revert per-card temp chips (overlap) + show day wind range on WIND card (7c93fe6)
- Changed: day low/high (DayHiLo) chip on every metric card (bb691c9)
- Changed: portal the HoverTip (stat tiles) + WindRose chips too (ad19385)
- Changed: render chart/gauge scrub chips in a body portal (no card clipping) (192ef97)
- Changed: dual-line renewable tooltip + copilot answers geography too (352d061)
- Changed: widen tooltip-flip clearance to 100px (covers the 128% above-offset) (c695a24)
- Changed: per-petal hover tooltips + HoverTip auto-flip (ccca7a5)
- Changed: auto-flip scrub tooltips below near a card top + climate fixes (fd23891)
- Changed: show today's low/high in the hourly-forecast header (e6cea45)

## 2026-06-21 (pre-versioning) — 2026-06-21

- Changed: labelled role=group instead of role=img on the interactive canvas (b79fe0b)
- Changed: map+aviation: antimeridian-safe city pills + localized QNH hours-ago axis (95da246)
- Changed: a11y+i18n+motion: tap targets, imperial precip units, paused travel clocks (5cc423a)
- Changed: heatmap aria-label names the active layer (not always 'temperature') (0c2a7cd)
- Changed: a11y+i18n: chart accessible names across pro/history/dashboard + severe unit system (ae4986b)
- Changed: review fixes — reactive reduced-motion gate + drop unused param (58986ac)
- Changed: CountryMap depth + true crossfade (P6) (39fedc7)
- Changed: ambient layer motion — rain veil + drifting overcast (P3-P5) (6f735f2)
- Changed: banded broadcast rasters — temp isotherms + alpha-as-quantity precip/clouds (P0-P2) (0d65446)
- Changed: always-legible place labels — country names zoomed out, nearby cities zoomed in (dae4f45)
- Changed: modern temperature (+cloud) field — smooth IDW raster, bold vivid ramp (4e9acb8)
- Changed: pills follow the active layer + bolder red temps + clearer wind motion (cdad4df)
- Changed: switchable map layers — temperature / precipitation / clouds / wind (7a9c4ab)
- Fixed: **stats chart:** draw the trend lines complete (drop the pathLength reveal) (2bb0a41)
- Fixed: **data:** misleading estimations across severe / alerts / longrange / copilot (b9134db)
- Fixed: **data:** times/days shown in the LOCATION's zone, not the viewer's (cross-zone double-shift) (f3799ba)
- Changed: rain nowcast shows recent OBSERVED rain, not just the (empty) forecast (15fd536)
- Changed: stats chart — draw curves fully, no clipping or label overlaps (b30a6d9)
- Changed: animated wind compass (WindCard redesign) (22ea37c)
- Changed: modern features — shareable URL state, sticky choices, animated style cross-fade (f6d8430)
- Changed: apply adversarial-review fixes (mobile overlaps, perf, a11y, i18n, errors) (cdab78f)
- Changed: World "best weather" tab excludes European cities (6928593)
- Changed: merge radar + cities into one unified weather map with many basemap styles (89157c0)
- Changed: prevent city-pill overlaps in every rotation phase (all countries) (28a5bd6)
- Changed: move focal day-summary off the map into the controls row (36c3c0e)
- Changed: rename the German /flugwetter route to English /aviation (e346db5)

## v0.4.1 — 2026-06-21

- Fixed: **outlook:** top-edge city labels no longer clip or hide under the header (4cc882d)

## v0.4.0 — 2026-06-21

- Added: **outlook:** shareable per-country/day routes /outlook/\<cc\>/\<day\> (c4781ac)

## v0.3.2 — 2026-06-21

- Added: **outlook:** full city labels + richer rotating city pool (c1124f6)

## v0.3.1 — 2026-06-21

- Added: **i18n:** polish the EN + DE view-header copy (537c549)

## v0.3.0 — 2026-06-21

- Added: single-source app version (server + client), v0.3.0 (c2fdd46)

## 2026-06-20 (pre-versioning) — 2026-06-20

- Fixed: tooltip tap opens (not toggles) + cloud-deck tooltips (31c40c1)
- Added: touch-tap tooltips on climate tiles + gauges (3a41719)
- Added: touch-tappable tile tooltips (HoverTip) + delta consistency (184856f)
- Added: **flugwetter:** make the runway diagram interactive (fa56929)
- Added: **flugwetter:** tooltip consistency pass to 1.x (e3ff31c)
- Added: anomaly-hero touch/keyboard scrub + sparkline tooltip edge-flip (7704e26)
- Added: **longrange:** touch + keyboard + a11y on the spine & cone scrubbers (4726c23)
- Added: **climate:** hover/focus tooltips on degree-day, threshold & record tiles (4ff7f12)
- Added: **flugwetter:** hover/focus tooltips on perf + wind tiles, aloft shear (ffcf63e)
- Added: **longrange:** vs-start trend delta on the cone tooltip (c2b3468)
- Added: **ui:** first-class delta line in tooltips + always-visible swatch (da92f2b)
- Added: **severe:** hover/focus tooltip on the storm-motion compass (f627ed6)
- Added: **flugwetter:** rich aloft-row card + category limiter descriptor (51e180a)
- Added: **flugwetter:** make the QNH pressure sparkline interactive (ecfb0d0)
- Added: **ui:** hover/focus tooltips on gauges (9f31202)
- Added: **ui:** touch + keyboard + a11y for the scrub charts (8fc4da2)
- Fixed: **longrange:** use skill-horizon index, not a nonexistent ConeDay.beyondSkill (4248019)
- Fixed: **longrange:** skill-aware precip sub + cone tooltip accent/spread label (01e0fb7)
- Added: **climate:** move the anomaly-hero tooltip to the shared card (05aa84b)
- Added: **longrange:** personalized cone/spine/precip tooltips (b7212d9)
- Added: **climate:** cross-referenced normals + per-year trend tooltips (e76f7bd)
- Added: **severe:** personalized tooltips on the convective/nowcast/timeline charts (dc07214)
- Added: **flugwetter:** personalized forecast-timeline tooltips (395070f)
- Added: **ui:** shared personalized tooltip card for all chart primitives (7883b8a)
- Added: **longrange:** mark the wettest day on the precip-probability axis (8ef8bd5)
- Added: **severe:** spring-pop the active-warnings count badge (ddc0a61)
- Added: **flugwetter:** sliding highlight on the category ladder (fbe1c83)
- Added: **climate:** count-up the decadal trend slope (00fd15f)
- Added: **severe:** mark the peak hour on the severity timeline (ff7c3bd)
- Added: **flugwetter:** alert pulse on a strong gust factor (734130b)
- Added: **longrange:** shimmer the AI narrative while it is thinking (d15681e)
- Added: **climate:** mark the current month on the normals strip (203e967)
- Added: **severe:** pulse the tier label on a HIGH hazard (75558cb)
- Added: **flugwetter:** alert pulse on a high density altitude (9a664b9)
- Added: **longrange:** live pulse on the skill-banner legend dots (c03b808)
- Added: **severe:** stagger the convective drivers + fade the driver line (fe2f873)
- Added: **flugwetter:** smooth winds-aloft arrow rotation (c32c031)
- Added: **climate:** count-up the climate-record values (e65a7e6)
- Fixed: **longrange:** localize the precip-probability date axis (5778101)
- Added: **severe:** smooth storm-motion needle rotation on bearing change (1bbdc5f)
- Added: **flugwetter:** cross-fade the forecast-timeline metric switch (557c109)
- Added: **climate:** year-vs-normal bar on threshold-day tiles too (97ebd9c)
- Added: **climate:** year-vs-normal comparison bar on degree-day tiles (4393671)
- Added: **longrange:** draw-in the confidence cone on mount (d078d41)
- Added: **severe:** fade-in the precip-nowcast headline on change (a420f89)
- Added: **flugwetter:** pulsing alert ring on out-of-limit wind components (327fb51)
- Added: **climate:** OLS trend line overlay on the decadal trend chart (d6efe94)
- Added: **longrange:** count-up the confidence gauge (5b327c5)
- Added: **severe:** count-up the convective + hazard gauge scores (e0c11b9)
- Added: **flugwetter:** staggered entrance for the performance tiles (185d19d)
- Added: **longrange:** cross-fade the AI/rule narrative on update (e30063d)
- Added: **severe:** staggered slide-in for active warnings (54b0ab8)
- Added: **flugwetter:** breathing glow on the flight-category badge (3a162d5)
- Added: **climate:** animated entrance on the records tiles (f0e1bd7)
- Added: **climate:** staggered entrance + hover lift on degree-day & threshold tiles (2a0b21a)
- Added: **severe:** animate the SPC ladder fill + storm-motion arrow draw-in (ef14d10)
- Added: **flugwetter:** smooth runway rotation when stepping the heading (6ac7be4)
- Added: **flugwetter:** staggered entrance animation on the winds-aloft stack (acaa602)
- Added: **severe:** animated staggered entrance + hover lift on hazard tiles (e5362db)
- Added: **longrange:** interactive scrub on the 16-day spine (1f61695)
- Added: **longrange:** interactive scrub on the ensemble confidence cone (d286205)
- Added: **climate:** full localized month in the normals chart tooltips (ce39259)
- Added: **climate:** localized full month names + interactive animated anomaly bars (b001b0b)
- Changed: **pro-views:** skeleton fidelity, native digits, reduced-motion, empty guards (8201b20)

## 2026-06-19 (pre-versioning) — 2026-06-19

- Fixed: **longrange:** ragged ensemble members, AI-narrative truncation + races (32f5413)
- Added: **longrange:** Langfristige Prognosen long-range view (/longrange) with AI narrative (306a669)
- Fixed: **climate:** period-match degree/threshold days + imperial bars + honest records window (e82a131)
- Added: **climate:** Historische Wetterdaten climatology view (/climate) (47bb037)
- Added: **severe:** Unwetter-Zentrale severe-weather center (/severe) + nav overflow (e17e0da)
- Added: **flugwetter:** professional aviation weather view (/flugwetter) (808b29a)
- Added: **history:** responsive Ruckblick view with charts, trends & 30-locale i18n (82094cb)
- Added: **web:** wire optional weather-API keys from .env (2e933b4)
- Tests: **web:** multi-location stress tests + fix edge-case bugs they found (5d98a10)
- Added: **history:** API + lib foundation for the 14-30 day weather history (5d44974)
- Fixed: **sidebar:** keep the active place's Favoriten/Verlauf temp in sync with the hero (a2c9381)
- Added: **briefs:** bounded MET Norway fallback so Travel lists still show cities under throttle (064be4b)
- Fixed: **dashboard:** stop the active hour tile's ring from being clipped at the top (50e7a02)
- Fixed: **dashboard:** size the 15-day list to its content (drop the empty card tail) (a176d0f)
- Fixed: **metno:** correct fallback hour times — keep UTC Z + thread the location's real IANA zone (df97f2b)
- Fixed: **metno:** align the fallback "current" reading to the actual current hour (840fa73)
- Fixed: **dashboard:** show "—" for gusts when they don't exceed the mean wind (honest on the met.no fallback) (06cd935)
- Fixed: **metno:** estimate UV index on the MET Norway fallback (was a misleading "UV 0") (7ab4978)
- Added: **api:** stale-while-throttled fallback for /grid, /briefs, /pro (resilience for all data views) (d6dc8cc)
- Added: **maps:** second adversarially-verified polish pass (overlays, streaks, cross-map UX) (4c1bc2c)
- Added: **maps:** adversarially-verified polish pass across all three map views (5f3dbc5)
- Added: **cities:** exact-location pins on the city weather map (3c76c76)
- Added: **outlook:** rotating city pool + exact-location pins on the map (5d4427e)
- Added: **outlook:** dominant national condition in the map header — iteration 7 (b5c97e2)
- Added: **dashboard:** warm/cool trend arrows on the 15-day list — iteration 6 (3b48a6c)
- Added: **cities:** thin the city-pill count on narrow viewports — iteration 5 (e18cce9)
- Added: **ux:** multi-view polish toward 1,5 — iteration 4 (4c17f07)
- Added: **travel:** per-category aggregate summary strip — iteration 3 (9e76772)
- Added: **map,outlook:** viewport briefing + legend mean — iteration 2 (aa2af3c)
- Added: **dashboard:** colored, animated weather icons in the best-cities list (0d52176)
- Added: **map:** quantitative radar legend (values + units, was light/heavy) (1b377db)
- Fixed: **dashboard:** cap + scroll the best-cities list on wide screens (f8b44cc)
- Added: **dashboard:** fill the empty mid-column with 48h heat ribbon + rain bars (af76ac2)
- Fixed: **dashboard:** proper 2/3-column layout across the tablet range (71aed30)
- Added: **pro:** directional wind rose + VPD optimal-range threshold band (a3559c6)
- Added: **pro:** aggregate 48h temperature heatmap + 24h precipitation bars (035062e)
- Added: **shell:** show current temperature beside each Favoriten/Verlauf city (3323cfd)
- Fixed: **ui:** spotlight card edge respects prefers-reduced-motion (4819091)
- Added: **travel:** shuffle category order per load; distance chips are rings (a6aed01)
- Added: **ui:** animated card borders — iteration 4 (outlook, maps, copilot chat) (989a407)
- Added: **ui:** animated card borders — iteration 3 (travel, pointer spotlight) (56d9f9d)
- Added: **ui:** animated card borders — iteration 2 (dashboard) (c33cae8)
- Added: **ui:** modern animated card borders — iteration 1 (/pro) (3540170)
- Added: **pro:** scrub tooltip shows value + time; sharper aviation estimate (97bc497)
- Fixed: **pro:** complete, unbroken forecast curves via d3-shape (f73d8b4)
- Added: **pro:** typed end-to-end contract for the Pro forecast (backend + frontend) (053ff19)
- Fixed: **chart:** keep StatsChart curve strokes crisp on wide screens (90a252f)
- Fixed: **responsive:** wider Copilot bubbles on phones, clamp CountryPicker dropdown (86eefaa)
- Changed: perf+polish(travel): lighter card hover, and stop printing the temp twice (d3eff15)
- Added: **pro:** 6h rain micro-curve on the Agriculture card (a438cfe)
- Fixed: **overlap:** TopBar actions, Copilot subtitle, AlertsCard title yield gracefully (ba673c7)
- Added: **pro:** add visibility + fog-spread trend curves to the Pro board (921063a)
- Fixed: **overlap:** mobile bottom-nav labels + map control collisions (7dd4c2e)
- Fixed: **travel:** card footer blurb no longer collides with the precip/wind stats (c3973a0)
- Performance: **pro:** only animate the 12 card glows on hover-capable devices (677da36)
- Fixed: **pro:** storm header collision, no-wrap stat values, intermediate lg grid (7a89af7)
- Added: **pro:** modern dual renewable-energy curve (solar + wind, 24h) (4850221)
- Performance: **charts:** memoize Sparkline geometry + replace the blurred glow path (e838656)
- Added: **travel:** colourful, lightly-animated category icons + a beach-fit icon (360e13f)
- Added: **travel:** collapsible category bar — one tidy row by default (adae0d5)
- Fixed: **dashboard:** metric tiles never narrower than their label (ca756dd)
- Fixed: **travel:** full city names, no badge/star overlap, cities before districts (856256c)
- Fixed: **dashboard:** worldwide "Nearby" on the overview card + radius-free empty copy (843f322)
- Added: **travel:** worldwide "Nearby" — real neighbouring towns for any location (2ba9641)
- Added: **forecast:** real feels-like for the met.no fallback instead of dry-bulb (5fa3b05)
- Fixed: **forecast:** met.no fallback showed daytime sky/icons at night (396ef99)
- Fixed: **forecast:** met.no fallback floored gusts at 0, below the sustained wind (64f9e08)
- Fixed: **dashboard:** show a dash, not a misleading "0 km", for missing visibility (486a997)
- Fixed: **forecast:** met.no fallback emitted an Intl-invalid timezone, crashing every time card (e439e52)
- Tests: **i18n:** guard distinct alert-hazard titles across all locales (9b2b2cd)
- Changed: **es,it,pt:** professional Spanish + Italian + Portuguese polish (71 strings) (0b2bd32)
- Changed: **uk,de,fr:** professional Ukrainian + German + French polish (76 strings) (c487b6f)
- Tests: **i18n:** extend scale guard to the ProBoard solar/wind intensity rungs (6ad3af6)
- Changed: **nb,pl,ru:** professional Norwegian + Polish + Russian polish (103 strings) (486e322)
- Fixed: **error:** log root-level crashes and show a quotable error id (19ed0d1)
- Changed: **sv,da,fi:** professional Swedish + Danish + Finnish polish (89 strings) (5c16ca1)
- Tests: **i18n:** guard against merged scale-label rungs across all locales (7f063bd)
- Changed: **is,nl,ro:** professional Icelandic + Dutch + Romanian polish (92 strings) (47eca6e)
- Added: **seo:** robots.txt, sitemap.xml and canonical metadataBase (1f9377a)
- Changed: **lv,et,ca:** professional Latvian + Estonian + Catalan polish (108 strings) (d2220fb)
- Added: **pwa:** installed-app shortcuts + stable manifest identity (cc4632f)
- Changed: **hr,sl,lt:** professional Croatian + Slovenian + Lithuanian polish (114 strings) (73e018d)
- Added: **meta:** branded Open Graph + Twitter share cards (54f5830)
- Changed: **hu,bg:** professional Hungarian + Bulgarian polish (62 strings) (84dc962)
- Changed: **sk:** professional Slovak polish across the app (33 strings) (a0eca00)
- Tests: **cn:** lock the class-name join helper behaviour (948c23b)
- Docs: **i18n:** correct the REVIEWED\_LOCALES comment (no phantom beta state) (57678bf)
- Changed: **cs:** professional Czech polish across the app (39 strings) (d06784e)
- Tests: **alerts:** cover the severe-weather AlertsCard (all-clear / heat / loading) (ddfdd3c)
- Tests: **travel:** cover warningScore (the Warnings-category ranking) (e962943)
- Changed: **el:** professional Greek polish across the app (44 strings) (8f041c4)
- Changed: fix+test(hourly): unclip the hour-detail captions + cover HourlyStrip (0602ecb)
- Tests: **metrics:** cover Pressure / Humidity / Visibility / Wind cards (d679fcd)
- Changed: **tr:** professional Turkish polish across the app (57 strings) (35acc3b)
- Tests: **sparkline:** cover the chart component (smooth path, fill, dots, scrub) (4f9d10c)
- Tests: **tenday:** cover the 15-day list incl. the always-on precip cell (27fac49)
- Tests: **travel-data:** full dataset integrity across all 16 lists (931b5a9)
- Changed: **fa:** professional Persian polish across the app (73 strings) (9d9310c)
- Tests: **countup:** cover the headline count-up component (d7a7dee)

## 2026-06-18 (pre-versioning) — 2026-06-18

- Added: **travel:** exclude your own city from the Nearby lists (0256cf6)
- Changed: **gauge:** expose gauges as role=meter with aria-valuenow/min/max (48f7fff)
- Performance: **pro:** halve the aurora animation load (24 -\> 12 blurred layers) (05534f5)
- Tests: **smooth:** cover the shared smoothPath curve helper (9054b22)
- Changed: **ar:** professional MSA polish across the app (95 strings) (a50f0bc)
- Added: **copilot:** 58-prompt suggestion pool (40 more complex weather questions) (155f929)
- Fixed: **dashboard:** consistent precip column + no clipped labels across sizes (7e6e9e6)
- Fixed: **topbar:** solid, scrollable language dropdown with a sticky header (e7a8745)
- Added: **travel:** dense "Nearby" pool (real towns) + 50–200 km distance filters (12a0711)
- Added: **copilot:** rotate the post-answer follow-up suggestions too (4773dbd)
- Added: **copilot:** rotating intro suggestion chips + a much larger prompt pool (75327ac)
- Fixed: **pro:** collapse the Marine card inland instead of a dead placeholder cell (550010d)
- Fixed: **pro:** honest zero-baseline chart scaling + attached breathing live-dot (a7cca78)
- Fixed: **pro:** stronger gauge track + real states instead of placeholder dashes (518bff7)
- Added: **dashboard:** Iteration 5 — upgrade the dashboard curves to match the Pro charts (9d69192)
- Added: **pro:** Iteration 4 — animated aurora card backgrounds (5c51d13)
- Added: **pro:** Iteration 3 — accent corner-glow per card (940b909)
- Added: **pro:** Iteration 2 — modern card styling (icon chips, equal heights, hover lift) (dc3fb6f)
- Added: **pro:** Iteration 1 — Revolut-style interactive real-time charts (9e107f0)
- Added: **pro:** smooth animated curves, sweeping gauges, count-up headlines on the Pro board (ba16f03)
- Changed: **i18n:** split the STRINGS dictionary out of i18n.tsx; rename misleading sec.tenDay (f24d5a0)
- Added: **travel:** live Warnings category, dynamic Hottest/Coldest, explorer favorites + temp badge (2785adc)
- Added: **travel:** per-category region filter (continents + Arab-world) with live counts (e6209c5)
- Fixed: **travel+i18n:** full WM host-city coverage, rating-consistent sort, 30 translation fixes (ba5c3ea)
- Added: **travel:** add Islands (Inseln) category (6841f53)
- Added: **travel:** Best-Weather card tabs (worldwide/Europe/nearby) + clickable rows & favorites; Hottest/Coldest/Party categories (1ec36f8)
- Added: **travel:** localized countries, WM year filter, Middle East/Africa/Asia tabs, warning fix (819e822)
- Added: **dashboard:** weather-aware animated sun/moon arc + responsive overview (8bbd502)
- Added: **travel+dashboard:** Nearby + Mountains travel tabs with per-city warnings; drop AI card from overview (51eefa8)
- Added: **dashboard:** surface outdoor-conditions advice cards on the overview (e077fb4)
- Added: **copilot:** persist conversation, New-chat + jump-to-latest, more chat polish (b6ef46a)
- Added: **copilot:** rate-limit countdown, dead-key handling, chat optimizations + tests (62c8583)
- Docs: **web:** multi-provider copilot setup, .env.example, gitignore (46a897a)
- Added: **web:** i18n (Persian copilot), UX (geo feedback, empty states), perf (6e6ec87)
- Fixed: **web:** resilience — AQ error state, stale/TTL cache, shared forecast deadline (f09109a)
- Fixed: **web:** a11y — severe-weather live region, severity contrast, hourly group (72a0e04)
- Fixed: **web:** security — strict IP-literal validation + abortable warnings route (3164324)
- Added: **web:** multi-provider copilot (Gemini/Groq/OpenRouter/Claude) with 429 failover (dca7773)
- Maintenance: **deps:** upgrade all dependencies to latest (incl. major) (617068e)

## 2026-06-16 (pre-versioning) — 2026-06-16

- Fixed: **web:** sync package-lock with @playwright/test so npm ci passes (220de3f)
- Maintenance: **web:** remaining changes (c1b1a00)
- Docs: **web:** ANLEITUNG + README; chore: gitignore dev/e2e artifacts (ba7c185)
- Tests: **web:** proxy/lib coverage + thresholds, Playwright scaffold, deps (705c2a2)
- Added: **web:** UX overhaul, error boundaries, PWA + offline service worker (1ee9c29)
- Added: **web:** favorites & search history with star toggle (65e3fa0)
- Added: **web:** travel mode — 100+ cities/category, batched fetch, ski season (ad3427d)
- Added: **web:** outlook maps — coastal islands, pinned cities, localized & modern pills (51ffacd)
- Added: **web:** full 30-language i18n, pluralization & localized city names (1993601)
- Added: **web:** server-side proxy for all external APIs + resilience + security (52f9479)

## 2026-06-12 (pre-versioning) — 2026-06-12

- Maintenance: **web:** bump version to 0.2.0 (b847f47)
- Maintenance: **web:** PowerShell dev scripts + ignore runtime artifacts (086d130)
- Added: **web:** Pro, Copilot & Travel view enhancements (32741d4)
- Added: **web:** dashboard detail & polish (2f561b1)
- Added: **web:** navigation & shell updates for the Staedtekarte (993bf5b)
- Added: **web:** satellite basemap by default + radar map refinements (a905639)
- Added: **web:** City Weather Map view (Staedtekarte) (6857280)
- Added: **web:** add Persian locale and extend i18n coverage (6bc2806)
- Added: **web:** data & API services for geolocation, warnings and batched forecasts (74fc418)

## 2026-06-09 (pre-versioning) — 2026-06-09

- Added: **web:** weather preview mode, reduced-motion a11y, instant hero (11e08ca)

## 2026-06-04 (pre-versioning) — 2026-06-04

- Maintenance: **web:** remove leftover i18n-extra \*.bak scratch backups (fb86423)
- Added: consolidate SKYCAST web + mobile into one monorepo (d57ec8b)
