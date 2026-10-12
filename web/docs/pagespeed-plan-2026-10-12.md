# PageSpeed-Plan — gemessen am 12.10.2026

Gemessen gegen die Produktion auf **v1.41.21** (`curl -s https://weathervio.com/ | grep -oE '1\.4[0-9]\.[0-9]+'`).
`main` stand beim Schreiben auf v1.41.27 — die sechs Versionen dazwischen sind **nicht** Teil der
Messung.

Werkzeuge: die beiden vom Nutzer genannten PSI-Berichte im Chrome, dazu eigene Messungen mit
`curl` (Kopfzeilen, Nutzlasten, Cache-Zustand) und der Performance-API im Browser
(Navigations- und Ressourcen-Timing).

**Was NICHT gemessen werden konnte** — und darum in diesem Plan nirgends behauptet wird:

* Die PSI-API ist ohne Schlüssel am Tageskontingent (`429 Quota exceeded`), und ein PSI-UI-Lauf
  auf `/weather/germany/berlin` lief **über drei Minuten ohne Ergebnis** und wurde abgebrochen.
  Offizielle Lighthouse-Punktzahlen gibt es deshalb nur für die Startseite (die zwei Berichte).
  Für alle anderen Ansichten stehen unten **eigene** Messungen — Nutzlast, TTFB, Anfragezahl —,
  keine PSI-Punktzahlen.
* Die Paint-/LCP-Zeitleiste ist aus der Browser-Erweiterung heraus nicht lesbar (isolierte Welt:
  `getEntriesByType('paint')` liefert leer, `largest-contentful-paint` ebenso). LCP-Zuordnungen
  unten sind **begründete Ableitungen** aus den Lighthouse-Zahlen plus Nutzlast, nicht gemessene
  Elementzuordnungen. Wo das zutrifft, steht es dabei.
* **INP hat in beiden CrUX-Berichten gar keine Daten** (`–`). Über Interaktionslatenz sagt diese
  Messung also nichts, obwohl sie der dritte Core-Web-Vital ist.

---

## 1. Ausgangslage

### 1.1 Felddaten (CrUX, letzte 28 Tage, diese URL)

| | LCP | INP | CLS | FCP | TTFB | CWV |
|---|---|---|---|---|---|---|
| **Computer** | **4,9 s** ❌ | – | 0,03 ✅ | 3,8 s | **2,9 s** | **nicht bestanden** |
| **Mobil** | 3,1 s ⚠️ | – | 0,03 ✅ | 2,5 s | 1,4 s | — |

Zwei Dinge sind daran ungewöhnlich und beide zeigen auf dieselbe Ursache:

* **Computer ist deutlich schlechter als Mobil.** Das ist die Umkehrung des Normalfalls. Ein
  Desktop-Gerät ist schneller und besser angebunden; wenn es trotzdem verliert, liegt es nicht am
  Gerät, sondern am Server oder an der Entfernung zu ihm.
* **TTFB 2,9 s trägt den Löwenanteil des LCP von 4,9 s.** Es bleiben nur 2,0 s für alles, was der
  Browser tut. Die Seite ist also im Feld nicht primär zu schwer — sie **antwortet zu spät**.

### 1.2 Laborwerte (Lighthouse 13.5.0, Startseite)

| | Punkte | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|
| Computer | **62** | 0,9 s | 1,9 s | **570 ms** | 0,013 | 2,5 s |
| Mobil | **47** | 3,0 s | **12,7 s** | **650 ms** | 0,027 | 6,9 s |

Punkteverlust nach Messwert (aus dem Bericht): Mobil verliert **LCP vollständig** (+0 von 25),
Computer verliert vor allem TBT. Barrierefreiheit, Best Practices und SEO stehen überall auf
**100** — dort ist nichts zu tun.

Lighthouse-Diagnose, Mobil: JS-Ausführung 3,6 s · Hauptthread 8,3 s · ungenutztes JS 249 KiB ·
10 lange Aufgaben · Bildübermittlung 139 KiB · veraltetes JS 13 KiB.
Computer zusätzlich: 7 nicht zusammengesetzte Animationen · erzwungener dynamischer Umbruch.

### 1.3 Eigene Messung über alle Ansichten

Erstbesuch, brotli (= was wirklich über die Leitung geht) und roh (= was geparst werden muss):

| Ansicht | HTML br | HTML roh | #JS | **JS br** | **JS roh** | ISR-Cache |
|---|---|---|---|---|---|---|
| `/` | 57 K | 426 K | 29 | 1.069 K | 3.434 K | HIT |
| `/de` | 63 K | 441 K | 29 | 1.075 K | 3.450 K | HIT |
| `/es` `/it` `/pl` `/tr` `/ru` | — | — | — | — | — | **MISS** |
| `/weather/germany/berlin` | 66 K | 579 K | 30 | 1.181 K | 3.896 K | **MISS** |
| `/weather/germany/berlin/tomorrow` | 41 K | 251 K | 30 | 1.181 K | 3.896 K | **MISS** |
| `/ja/weather/china/shanghai` | 72 K | 591 K | 30 | 1.187 K | 3.912 K | — |
| `/weather-cities` | 64 K | 474 K | 26 | 1.090 K | 3.553 K | **MISS** |
| `/weather-countries` | 54 K | 641 K | 24 | 912 K | 2.963 K | — |
| `/weather-map` | 38 K | 265 K | 25 | 1.522 K | 4.871 K | **MISS** |
| `/weather-maps/rain` | 34 K | 201 K | 24 | 906 K | 2.945 K | — |
| `/pollen` | 39 K | 260 K | 26 | **1.635 K** | **5.212 K** | **MISS** |
| `/climate` | 37 K | 220 K | 27 | 1.539 K | 4.927 K | — |
| `/uv-index` | 38 K | 262 K | 25 | 1.524 K | 4.878 K | — |
| `/weather-compare` | 36 K | 219 K | 28 | 1.111 K | 3.614 K | — |
| **`/travel-weather`** | 38 K | 250 K | 27 | **3.211 K** | **12.533 K** | — |

Zum Vergleich: der Median einer Seite im Web liegt bei etwa 600 KB JS roh. Die dünnste Ansicht
hier liegt bei 2,9 MB, die dickste bei 12,5 MB.

---

## 2. Befunde, nach Wirkung sortiert

### B1 — Der ISR-Cache wird für den langen Schwanz NIE geschrieben

**Messung.** `/weather/germany/hamburg`, fünfmal hintereinander mit einer Sekunde Abstand:
`x-nextjs-cache: MISS` — **5 von 5**. `/de` im selben Lauf: `HIT` — 3 von 3.
Ebenso dauerhaft MISS: `/weather/germany/berlin`, `/weather/germany/berlin/tomorrow`,
`/weather-cities`, `/pollen`, `/weather-map`, `/es`, `/it`, `/pl`, `/tr`, `/ru`.

**Was das heißt.** Die Route ist korrekt konfiguriert — `web/src/app/(en)/weather/[...slug]/page.tsx`
setzt `export const revalidate = 1800`, hat `generateStaticParams` und liest **keine** dynamische
API (kein `headers()`, `cookies()`, `searchParams`). `generateStaticParams` rendert aber nur
`topCityParams(50)` vor; alles andere soll bei der ersten Anfrage gerendert und **dann gecacht**
werden. Genau dieser Schreibvorgang findet nicht statt. Was HIT liefert, ist ausnahmslos zur
Bauzeit vorgerendert.

Folge: **jede einzelne der ~131.735 Sitemap-URLs wird bei jedem einzelnen Aufruf neu
serverseitig gerendert.** Das ist die Erklärung für TTFB 2,9 s im Feld und für dessen starke
Schwankung — in meinen Messungen zwischen 0,28 s und 1,28 s für dieselbe URL, im Browser 2,5 s.

**Verdächtige, in dieser Reihenfolge zu prüfen.** `web/cache-handler.cjs` ist Redis-gestützt und
in `next.config.ts` nur gesetzt, wenn `REDIS_URL` da ist; bei Nichterreichbarkeit fällt er
bewusst auf eine In-Memory-Map zurück — zusammen mit `cacheMaxMemorySize: 0` heißt das: wenn
Redis die Schreibvorgänge nicht annimmt, wird **nirgends** gecacht. Redis läuft mit
`--maxmemory 384mb --maxmemory-policy allkeys-lru`; der Kopfkommentar des Handlers dokumentiert
bereits gemessen, dass **94 MiB des Redis-Prozesses im Swap** liegen. 384 MB LRU gegen 131.735
Seiten heißt außerdem: selbst bei funktionierendem Schreibpfad fliegt fast jeder Eintrag sofort
wieder raus.

### B2 — Eine serverseitige Datentabelle liegt im Client-Bundle jeder Seite

**Messung.** Das größte Chunk, `/_next/static/chunks/21tfplaoibzp4.js`, ist **396 KB brotli /
1.269 KB roh** und steht im HTML **jeder** geprüften Ansicht (11 von 11). Es enthält fast
keinen Code — in 910.000 Zeichen stehen 17 `function` und 7 `=>`. Der Inhalt ist eine Tabelle
der Art:

```
{en:"Shenzhen", zh:"…", ja:"…", ko:"…", ar:"…", fa:"…", el:"…", ru:"…", uk:"…", bg:"…"}
```

also **Städtenamen in zehn Schriftsystemen, weltweit** — ausgeliefert an jeden Besucher, auf
einer Seite, die genau *einen* Ortsnamen braucht.

**Ursache.** `web/src/lib/place-major-exonyms.ts` sagt in der ersten Zeile selbst
`// SERVER-ONLY`. Sie wird von `web/src/lib/place-i18n.ts` auf Modulebene importiert, und
`place-i18n` wird von **38 Client-Komponenten** importiert — darunter
`web/src/components/shell/TopBar.tsx`, `Sidebar.tsx` und `PageHeading.tsx`, also der Rahmen,
der auf jeder Seite steht. Damit landet der gesamte Importbaum von `place-i18n` im geteilten
Client-Chunk:

| Datei | Quellgröße |
|---|---|
| `place-region-exonyms.ts` | 927 KB |
| `place-major-exonyms.ts` | 335 KB |
| `place-i18n.ts` | 150 KB |
| `place-russian-exonyms.ts` | 65 KB |
| `place-mena-exonyms.ts` | 63 KB |
| `place-ja-city-names.ts` | 39 KB |
| übrige vier | 63 KB |
| **Summe** | **≈ 1,64 MB Quelle** |

Was die Shell-Komponenten davon benutzen, ist jeweils nur `localizedCity(name, lang)` und
`localizedCountry(…)` — reine Nachschlagefunktionen für **den einen** Ort der Seite.

### B3 — Dasselbe Muster, größer: mehrsprachige Textkorpora im Bundle

`/travel-weather` lädt zwei weitere reine Datenchunks:

* `2z_3zacma5mc-.js` — **1.582 KB br / 7.222 KB roh**, 3 `function` auf 6,4 Mio. Zeichen.
  Inhalt: die Reiseziel-Schlagzeilen (`"Andean Inca capital"`, `"Andaman white sand"` …) **in
  allen Sprachen gleichzeitig**.
* `08jty9e26pmhn.js` — **615 KB br / 1.926 KB roh**. Inhalt: die erklärenden Absätze
  (Luftgüte, Surf …) ebenfalls **in allen Sprachen gleichzeitig** — französischer Luftgüte-Text
  und kroatischer Surf-Text liegen in derselben Datei.

Ein französischer Besucher lädt also auch die kroatische, japanische und türkische Fassung
jedes Erklärtextes. Das erklärt `/travel-weather` mit 12,5 MB roh, und in kleinerem Maßstab
`/pollen` (5,2 MB), `/climate` (4,9 MB) und `/uv-index` (4,9 MB).

### B4 — Praktisch kein Code-Splitting

228 Dateien mit `"use client"`, davon 185 in `src/components` — dem gegenüber **8** Aufrufe von
`dynamic()` im ganzen Baum. Die größten Client-Komponenten:
`CityWeather.tsx` 150 KB, `ProBoard.tsx` 81 KB, `WeatherMap.tsx` 77 KB, `CompareView.tsx` 62 KB,
`FlugwetterView.tsx` 56 KB, `LongrangeView.tsx` 54 KB, `ClimateView.tsx` 52 KB.

Deshalb ist die JS-Menge über alle Ansichten fast gleich (3,4–3,9 MB roh), unabhängig davon,
was die Seite zeigt: `/weather/germany/berlin/tomorrow` zeigt eine Tagesvorhersage und lädt
**exakt dieselben 3.896 KB** wie die volle Stadtseite.

### B5 — Das Hero-Foto ist unkomprimiertes JPEG über einen Proxy

Im HTML jeder Stadtseite steht

```html
<link rel="preload" as="image"
  imageSrcSet="/api/photo/de/berlin?w=960 960w, …?w=1280 1280w, …?w=1920 1920w">
```

Gemessen, mit `Accept: image/avif,image/webp,image/*`:

| Breite | Größe | Content-Type |
|---|---|---|
| 960 | **247 KB** | `image/jpeg` |
| 1280 | 429 KB | `image/jpeg` |
| 1920 | **937 KB** | `image/jpeg` |

Kein AVIF, kein WebP — obwohl der Client beides anbietet. `web/src/app/api/photo/[cc]/[slug]/route.ts`
reicht den Upstream-Body (Pexels/Wikimedia) unverändert durch und setzt dessen Content-Type;
`web/src/lib/images/variants.ts` begründet das ausdrücklich damit, dass die Umrechnung zum
Anbieter gehöre. Für die Breite stimmt das — für das **Format** zahlt die Entscheidung mit dem
LCP-Element.

Dazu kommt: die Route holt mit `cache: "no-store"` und ist eine API-Route, der ISR-Cache greift
dort nicht. Ohne CDN bedeutet jeder Cache-Fehlschlag eines Besuchers eine Runde
Browser → Frankfurt → Pexels.

**Zuordnung (abgeleitet, nicht gemessen):** Lighthouse Mobil hat FCP 3,0 s und LCP 12,7 s. Die
Textinhalte stehen nachweislich im SSR-HTML (189 Gradzeichen, 29 Temperaturwerte, H1 vorhanden)
und malen folglich mit dem FCP. Etwas, das 9,7 s **nach** dem FCP das größte Element wird, ist
mit hoher Wahrscheinlichkeit dieses vorgeladene Hero-JPEG, das sich hinter 1,2 MB brotli JS und
einem blockierten Hauptthread (8,3 s) in die Warteschlange stellt. Vor der Umsetzung von P0-3
sollte das mit einem lokalen Lighthouse-Lauf (`LCP-Aufschlüsselung`) bestätigt werden — der
PSI-UI-Lauf hat es hier nicht geliefert.

### B6 — Über die Hälfte des HTML ist RSC-Payload

| Seite | gesamt | davon RSC-Flight | Markup |
|---|---|---|---|
| `/weather/germany/berlin` | 579 KB | **308 KB (53 %)** in 68 `__next_f.push` | 264 KB |
| `/` | 426 KB | **277 KB (64 %)** in 30 `__next_f.push` | 139 KB |

Brotli drückt das auf 57–72 KB über die Leitung, das ist tragbar. Was nicht tragbar ist: das
sind 426–642 KB, die ein Moto G dekomprimieren, parsen und als JavaScript-Strings im Speicher
halten muss, bevor React überhaupt hydrieren kann.

### B7 — Nach der Hydration wird alles noch einmal geholt

Ressourcen-Timing einer Stadtseite, ab `t0 ≈ 1.236 ms` (also nach der Hydration):

| Aufruf | Größe |
|---|---|
| `/api/i18n/fr` | **53 KB** |
| `/api/forecast` | **59 KB** |
| `/api/briefs` | 4 KB |
| `/api/place`, `/api/revgeo` | < 1 KB |

Die Seite wurde serverseitig **auf Französisch** gerendert und holt danach den kompletten
französischen Übersetzungssatz nach; sie wurde mit Temperaturen gerendert und holt danach die
Vorhersage nach. `/api/i18n/*` ist immerhin gut gecacht (`max-age=86400, immutable`, 15–20 KB br
je Sprache), ist also vor allem ein Erstbesuchs- und Hauptthread-Problem, kein Dauerkostenpunkt.

### B8 — Eine Dauer-Animation auf jeder Seite

`web/src/components/shell/AppShell.tsx` rendert `WeatherBackground` hinter **jeder** Seite — ein
bildschirmfüllendes `<canvas>` mit einer `requestAnimationFrame`-Schleife (Regen/Schnee), laut
`web/PERF.md` neben dem Windfeld einer der beiden teuersten Pfade der App. `PERF.md` nennt
Sichtbarkeits-Gating und einen adaptiven Partikelhaushalt, aber kein Gating nach **Seitentyp**:
auch eine reine SEO-Textseite wie `/uv-index` oder `/pollen` lässt ihn laufen.

Dazu passen zwei Lighthouse-Befunde direkt: **7 nicht zusammengesetzte Animationen** und der
Umstand, dass das `load`-Ereignis in einer meiner Browsermessungen erst nach **103 Sekunden**
feuerte — eine Seite, deren Hauptthread nie zur Ruhe kommt, erreicht keinen Leerlauf. Das ist
mit großer Wahrscheinlichkeit auch der Grund, warum der PSI-Lauf auf der Stadtseite nach drei
Minuten noch kein Ergebnis hatte.

### B9 — Ein Server, kein CDN, HTTP/1.1

```
ip = 2a02:2479:c7:1000::1 → IONOS SE, Frankfurt am Main, DE
alt-svc: (nicht gesetzt) → kein HTTP/3
dns 0,011 s · connect 0,031 s · tls 0,095 s · ttfb 1,283 s
```

Ein einziger Ursprung in Frankfurt, kein `alt-svc`, nginx davor. Für Besucher in den USA,
Australien, Japan oder Brasilien — also genau die Märkte, für die die Ortsschichten gebaut
wurden — kommen zu jedem Byte 100–300 ms Laufzeit hinzu, und ohne HTTP/2-Multiplexing auch zu
jedem der 24–30 JS-Chunks. Das ist der zweite Teil der Erklärung, warum **Computer schlechter
ist als Mobil**: die Desktop-Stichprobe in CrUX ist internationaler.

Kompression ist in Ordnung: `br` und `gzip` werden ausgeliefert, `zstd` nicht (unkritisch).

### B10 — Sprachumleitungen kosten zweimal

* **Serverseitig:** `/` antwortet mit **307** auf `/de`, `/fr`, … für jede nicht-englische
  `Accept-Language`. Ohne `Accept-Language` (so crawlt Googlebot) kommt 200. SEO-seitig also
  richtig — für den Nutzer eine zusätzliche volle Runde vor dem ersten Byte der echten Seite.
* **`Vary` nennt `Accept-Language` nicht.** Gemessen:
  `Vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept-Encoding`.
  Die Antwort hängt aber nachweislich von `Accept-Language` ab. Jeder gemeinsame Cache (und ein
  CDN aus P1-4 wäre genau das) würde dadurch die falsche Sprache ausliefern. **Das ist die
  Voraussetzung für P1-4, nicht nur Kosmetik.**
* **Clientseitig:** `web/src/components/seo/LocaleRedirect.tsx` schickt einen Besucher mit
  gespeicherter SEO-Sprache von einer EN-URL nach `/<lang>/…` — aber erst in einem `useEffect`,
  also **nach** vollständigem SSR, Download von 1,2 MB brotli JS und Hydration. Im Browser
  reproduziert: `/weather/germany/berlin` → `/fr/weather/germany/berlin`. Diese Besucher
  bezahlen die Seite doppelt. Der Mechanismus ist bewusst so gebaut und SEO-sicher; die Kosten
  trägt trotzdem der Nutzer.

### B11 — Kleinkram

* **Veraltetes JavaScript, 13 KiB** (beide Berichte): es gibt weder `browserslist` in
  `web/package.json` noch eine `.browserslistrc`, also baut Next gegen seine Vorgabe und liefert
  Transpilate für Browser aus, die hier niemand benutzt.
* **Render-blockierendes CSS:** eine Datei mit 174 KB roh / 24 KB br. Lighthouse beziffert die
  Einsparung auf 40 ms — gering, aber billig zu holen.
* **Cache-Verweildauer, 37–46 KiB:** betrifft die Drittanbieterskripte (AdSense, Ahrefs). Nicht
  in eigener Hand.

---

## 3. Plan

Reihenfolge nach **Wirkung auf die Felddaten je Aufwand**. P0 adressiert das, was die
Core-Web-Vitals heute reißt (TTFB → LCP). P1 adressiert die Laborwerte (TBT, LCP mobil). P2 ist
Aufräumen mit messbarem, aber kleinerem Ertrag.

### P0-1 — ISR-Cache wieder zum Schreiben bringen
**Befund:** B1 · **Wirkt auf:** TTFB, LCP (Feld, alle Ansichten) · **Aufwand:** klein bis mittel
· **Risiko:** niedrig

1. Nachsehen, **ob** geschrieben wird: im Container `redis-cli --scan --pattern 'weathervio:isr:*' | head`
   und `INFO stats` (`keyspace_hits`, `keyspace_misses`, `evicted_keys`). `evicted_keys` hoch bei
   384 MB gegen 131.735 Seiten ist die wahrscheinlichste Antwort.
2. Fehlschläge im Schreibpfad sichtbar machen: `cache-handler.cjs` verschluckt jeden Redis-Fehler
   bewusst. Einen Zähler/Log auf den `set`-Pfad legen, sonst bleibt die Diagnose Raten.
3. Je nach Ergebnis:
   * **Eviction:** `REDIS_MAXMEMORY` anheben (der Kommentar in `docker-compose.override.yml`
     dokumentiert, dass 512 MB bereits einmal thrashte — also gegen den Host-RAM entscheiden,
     nicht blind erhöhen) **oder** den ISR-Cache vom Redis auf Platte legen. Bei dieser
     Seitenzahl ist Platte die passendere Schicht: die Einträge sind groß, kalt und gut
     komprimierbar.
   * **Swap:** das ist ein Host-Speicherproblem und gehört zu [[archive-host-tail-latency-502]].
4. **Abnahme:** `/weather/germany/hamburg` dreimal hintereinander → der zweite und dritte Aufruf
   müssen `x-nextjs-cache: HIT` liefern. Dieselbe Prüfung für je eine Ansicht aus `/pollen`,
   `/weather-cities`, `/es`.

**Erwartung:** TTFB fällt für die Trefferfälle auf die reine Auslieferungszeit. Das ist der
einzige Einzelschritt im Plan, der die **4,9 s LCP im Feld** unmittelbar angeht — 2,9 s davon
sind TTFB.

### P0-2 — `place-i18n` aus dem Client-Bundle lösen
**Befund:** B2 · **Wirkt auf:** TBT, FCP, LCP (alle Ansichten) · **Aufwand:** mittel ·
**Risiko:** mittel (viele Aufrufstellen)

Die Shell-Komponenten brauchen keine Tabelle, sondern **eine fertige Zeichenkette**. Also:

1. Die Tabellen hinter eine `server-only`-Grenze legen (`import "server-only"` in
   `place-major-exonyms.ts` und Geschwistern) — dann **bricht der Build**, statt die Tabelle
   still auszuliefern. Das ist der eigentliche Wert dieses Schritts: der Befund konnte nur
   deshalb entstehen, weil `// SERVER-ONLY` ein Kommentar ist und kein Wächter.
2. Serverseitig auflösen und als Prop durchreichen: `TopBar`, `Sidebar`, `PageHeading`,
   `CurrentHero` bekommen `cityLabel` / `countryLabel` fertig übergeben.
3. Für die Fälle, die wirklich clientseitig nachschlagen müssen (`CommandSearch`, `CityPicker`,
   `CountriesExplorer` — Suche über viele Orte): **nicht** die Tabelle laden, sondern eine
   schlanke API-Route oder ein nach Sprache geschnittenes JSON, das nur die aktive Sprache
   enthält.
4. **Abnahme:** `curl -s https://weathervio.com/ | grep -c '21tfplaoibzp4.js'` → 0; die
   JS-Summe je Ansicht erneut messen (Tabelle 1.3).

**Erwartung:** −396 KB brotli / −1,27 MB roh auf **jeder** Seite. Das sind rund 33 % des
JS-Gewichts der Stadtseite und ein direkter Abzug von den gemessenen 3,6 s JS-Ausführungszeit
und 8,3 s Hauptthread.

### P0-3 — Hero-Bild in AVIF/WebP ausliefern
**Befund:** B5 · **Wirkt auf:** LCP (mobil, Stadtseiten) · **Aufwand:** klein · **Risiko:** niedrig

Zwei gangbare Wege, der zweite ist der sauberere:

* **Kurz:** vom Anbieter das moderne Format anfordern, wo er es kann (Pexels nimmt
  `fm=webp` im Abfrageparameter), und den Content-Type entsprechend durchreichen.
* **Richtig:** die Route auf Nexts Bildoptimierer legen (`images.remotePatterns` +
  `images.formats: ['image/avif','image/webp']` in `next.config.ts`, Hero über `next/image`).
  Das Argument in `variants.ts` gegen eine eigene `sharp`-Stufe war CPU auf dem Renderpfad — der
  Optimierer kodiert aber **einmal je (Bild, Breite)** und legt das Ergebnis auf Platte. Gegen
  ein LCP-Element mit 247 KB ist dieser Tausch heute anders zu bewerten als bei der
  Ursprungsentscheidung.
* Zusätzlich eine Stufe **unter** 960 für Telefone anbieten, wo der Anbieter sie liefert
  (Pexels kann 640; Commons nicht — das ist in `variants.ts` gemessen dokumentiert und bleibt so).

**Abnahme:** `curl -H 'Accept: image/avif,image/webp,image/*' -o /dev/null -w '%{content_type} %{size_download}'`
→ `image/avif` oder `image/webp`, und die 960er-Variante deutlich unter 247 KB.
**Erwartung:** −50 bis −70 % auf dem LCP-Byte. Lighthouse beziffert den von ihm gesehenen Teil
auf 139 KiB.

---

### P1-1 — Mehrsprachige Textkorpora nach Sprache schneiden
**Befund:** B3 · **Wirkt auf:** `/travel-weather`, `/pollen`, `/climate`, `/uv-index` ·
**Aufwand:** mittel · **Risiko:** mittel

Dasselbe Muster wie P0-2, nur bei Fließtext statt Ortsnamen. Die Reiseziel-Schlagzeilen und die
Erklärabsätze gehören serverseitig aufgelöst oder je Sprache in ein eigenes Modul, das nur die
aktive Sprache lädt.
**Erwartung:** `/travel-weather` von 3.211 KB br auf eine Größenordnung von 1.100 KB — also auf
das Niveau der übrigen Ansichten.

### P1-2 — Code-Splitting für die schweren Ansichten
**Befund:** B4 · **Wirkt auf:** TBT, FCP · **Aufwand:** mittel · **Risiko:** niedrig

Kandidaten in dieser Reihenfolge, alle unterhalb des ersten Bildschirms oder hinter einer
Interaktion: `WeatherMap` (77 KB + maplibre-gl), `ProBoard`, `CompareView`, `LongrangeView`,
`ClimateView`, `FlugwetterView`. `next/dynamic` mit `ssr: false`, wo der Inhalt ohnehin
clientseitig entsteht.
Besonders lohnt `/weather/…/tomorrow`: dieselben 3.896 KB wie die volle Stadtseite für einen
Bruchteil des Inhalts.

### P1-3 — Die Nachlade-Runde nach der Hydration streichen
**Befund:** B7 · **Wirkt auf:** TBT, Hauptthread · **Aufwand:** klein bis mittel ·
**Risiko:** niedrig

Den Übersetzungssatz der **aktiven** Sprache und die bereits gerenderte Vorhersage als
Startzustand aus dem Server-Render übernehmen, statt sie nach der Hydration erneut zu holen.
Spart je Erstbesuch rund 112 KB und, wichtiger, die Verarbeitungszeit auf einem bereits
blockierten Hauptthread.

### P1-4 — CDN davor, und `Vary: Accept-Language`
**Befund:** B9, B10 · **Wirkt auf:** TTFB, LCP (Feld, international) · **Aufwand:** mittel ·
**Risiko:** mittel

**Zuerst `Vary` korrigieren, dann das CDN** — in dieser Reihenfolge, sonst liefert der erste
Edge-Knoten die falsche Sprache aus. `Vary: Accept-Language` muss auf jede Antwort, deren
Inhalt oder Status von der Sprachverhandlung abhängt (`/` und die übrigen Wurzelrouten).

Danach ein CDN vor den Ursprung. Die `cache-control`-Kopfzeilen sind dafür schon richtig gesetzt
(`s-maxage=1800, stale-while-revalidate=31534200`) — es fehlt nur die Schicht, die sie liest.
Das bringt zugleich HTTP/2 und HTTP/3 mit, was bei 24–30 JS-Chunten je Seite für sich zählt.
Bemerkenswert: ein funktionierendes CDN würde B1 teilweise **überdecken** — es ist trotzdem kein
Ersatz, weil `s-maxage` 30 Minuten ist und jeder Edge-Knoten eigenständig neu anfragt.

---

### P2-1 — RSC-Payload verkleinern
**Befund:** B6. 53–64 % des HTML. Jede Komponente, die aus einer Server-Komponente heraus große
Props an eine Client-Komponente gibt, serialisiert diese Props in den Flight-Payload. Die
Payload je Seite gegen die tatsächlich clientseitig benötigten Felder halten — häufig wird ein
ganzes Vorhersage-Objekt durchgereicht, wo drei Felder genügen.

### P2-2 — `WeatherBackground` nach Seitentyp abschalten
**Befund:** B8. Auf reinen SEO-Textseiten (`/pollen`, `/uv-index`, `/climate`, Stadtseiten
unterhalb des Heros) trägt die Dauer-Animation nichts bei und kostet Hauptthread und
Kompositor dauerhaft. `PERF.md` um die Entscheidung ergänzen, wenn sie fällt — dort steht die
Begründung für Sichtbarkeits-Gating bereits, nur nicht für Seitentyp-Gating.

### P2-3 — `browserslist` setzen
**Befund:** B11. Eine `browserslist`-Angabe in `web/package.json` auf einen realistischen
Zielkorridor (etwa `defaults and fully supports es6-module`). Nimmt die 13 KiB veraltetes JS
mit und wirkt auf jedes Chunk.

### P2-4 — Kritisches CSS
**Befund:** B11. 174 KB roh in einer render-blockierenden Datei; Lighthouse sieht 40 ms. Lohnt
sich erst, wenn P0 und P1 stehen — vorher ist es Rauschen.

---

## 4. Reihenfolge und erwartete Wirkung

| Schritt | TTFB | LCP Feld | LCP Labor mobil | TBT | Aufwand |
|---|---|---|---|---|---|
| **P0-1** ISR-Cache | ●●● | ●●● | ○ | ○ | klein–mittel |
| **P0-2** `place-i18n` | ○ | ●● | ●● | ●●● | mittel |
| **P0-3** Hero AVIF/WebP | ○ | ●● | ●●● | ○ | klein |
| P1-1 Textkorpora | ○ | ● | ●● | ●● | mittel |
| P1-2 Code-Splitting | ○ | ● | ●● | ●●● | mittel |
| P1-3 Nachlade-Runde | ○ | ○ | ● | ●● | klein–mittel |
| P1-4 `Vary` + CDN | ●●● | ●●● | ○ | ○ | mittel |
| P2-1 RSC-Payload | ○ | ● | ● | ●● | mittel |
| P2-2 Hintergrund-Canvas | ○ | ○ | ● | ●● | klein |
| P2-3 `browserslist` | ○ | ○ | ● | ● | klein |
| P2-4 Kritisches CSS | ○ | ○ | ● | ○ | mittel |

**P0-1 und P0-3 zuerst**, weil beide klein sind und beide direkt am LCP hängen, das die
Core-Web-Vitals heute reißt. **P0-2 direkt danach**, weil es als einziger Schritt auf *jeder*
Seite gleichzeitig wirkt.

Ein Hinweis zur Messbarkeit: CrUX mittelt über 28 Tage. Eine Verbesserung, die heute
ausgeliefert wird, ist im PSI-Feldbericht erst nach Wochen vollständig sichtbar. Für die
Zwischenkontrolle taugen nur die Laborwerte und die Messungen aus Abschnitt 1.3 — und die
Abnahmeprüfung, die bei jedem Schritt oben steht.

---

## 5. Was dieser Plan ausdrücklich nicht anfasst

Barrierefreiheit, Best Practices und SEO stehen in beiden Berichten auf **100**, und die
Lighthouse-Hinweise unter „Vertrauen und Sicherheit" (CSP gegen XSS, COOP, Trusted Types) sind
Härtung, keine Leistungsfrage. CLS ist im Feld mit **0,03** und im Labor mit 0,013/0,027
unauffällig und braucht keine Arbeit.
