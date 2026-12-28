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

| Ansicht | HTML br | HTML roh | #JS | **JS br** | **JS roh** | `x-nextjs-cache` |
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

Die letzte Spalte ist der **Next-ISR**-Zustand und schwankt (siehe B1). Die Schicht, die den
Besucher wirklich trifft, ist die nginx-Kante in `X-Cache-Status` — dort ist der erste Aufruf
jeder dieser URLs MISS und kostet 1,9–3,0 s.

Zum Vergleich: der Median einer Seite im Web liegt bei etwa 600 KB JS roh. Die dünnste Ansicht
hier liegt bei 2,9 MB, die dickste bei 12,5 MB.

---

## 2. Befunde, nach Wirkung sortiert

### B1 — Keine der beiden Cache-Schichten hält den langen Schwanz

> **Korrigiert am 12.10.2026, nach der Erstfassung.** Die erste Messung sah nur
> `x-nextjs-cache` und schloss daraus „der ISR-Eintrag wird NIE geschrieben". Das war zu früh
> geurteilt: nachgemessen mit **beiden** Cache-Kopfzeilen liefert `/weather/germany/berlin`
> inzwischen `x-nextjs-cache: HIT`, wo es vorher fünfmal MISS lieferte. Der Eintrag wird also
> geschrieben — er wird nur wieder verdrängt. Und die Schicht, die den Besucher tatsächlich
> trifft, war in der ersten Messung gar nicht abgefragt: die **nginx-Kante**, die ihren Zustand
> in `X-Cache-Status` nennt.

**Messung**, dreimal dieselbe URL hintereinander, beide Kopfzeilen:

| URL | L1 | L2 | L3 |
|---|---|---|---|
| `/weather/germany/hamburg` | 1,87 s · nextjs MISS · edge **MISS** | 0,50 s · edge **HIT** | 0,63 s · edge HIT |
| `/weather-cities` | 2,96 s · nextjs MISS · edge **MISS** | 0,21 s · edge **HIT** | 0,21 s · edge HIT |
| `/weather/germany/berlin` | 2,42 s · nextjs HIT · edge **MISS** | 0,23 s · edge **HIT** | 0,36 s · edge HIT |
| `/pollen` | 0,38 s · nextjs MISS · edge MISS | 0,69 s · edge HIT | 0,33 s · edge HIT |

**Der Befund steht damit klarer da als vorher:** ein kalter Fehlschlag kostet **1,9–3,0 s TTFB**,
ein Treffer **0,2–0,6 s**. Das ist der Faktor zehn, und CrUX misst im Feld **2,9 s** — also
bekommt praktisch jeder echte Besucher den kalten Fall.

**Warum er ihn bekommt — nachgerechnet, nicht vermutet.** `deploy/nginx.conf` setzt für die
HTML-Zone `max_size=256m inactive=600s` und `proxy_cache_valid 200 5m`. Gespeichert wird
**unkomprimiert**, weil die Konfiguration `proxy_set_header Accept-Encoding ""` setzt und selbst
komprimiert — ein Objekt ist also das rohe HTML: 426 KB (Startseite), 579 KB (Ortsseite), 641 KB
(`/weather-countries`). Bei ~450 KB im Mittel fasst die Zone rund **570 Seiten**. Das Sitemap
zählt **131.735 URLs**. Die Trefferwahrscheinlichkeit für einen zufälligen Besucher ist damit
nahe null, und sie wäre es auch mit perfekter Verweildauer.

**Die zweite Schicht kann das nicht auffangen, und zwar nachweislich nicht.** Der ISR-Cache liegt
in Redis (`web/cache-handler.cjs`). Die Größenhistorie steht vollständig in
`docker-compose.override.yml`, und sie ist dreimal gemessen worden: 1536 mb, dann 1024 mb, dann
384 mb. Bei **jeder** Größe lag der größere Teil im Swap (gemessen: 122 MB resident von 1.024 MB),
die Trefferquote stand bei 53 %, und die großen Fassungen erzeugten Swap-Stürme, die den
JDBC-Pool der API aushungerten. Der Host ist strukturell überbucht. **RAM ist für 131.735 große,
kalte Objekte die falsche Schicht** — und „maxmemory erhöhen", was die Erstfassung dieses Plans
als Option nannte, ist auf diesem Host bereits dreimal versucht und dreimal verworfen worden.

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

### B7 — Die Nachlade-Runde ist eine FOLGE der Client-Umleitung, kein eigener Mangel

> **Korrigiert am 12.10.2026.** Die Erstfassung hieß „nach der Hydration wird alles noch einmal
> geholt" und las sich wie ein Entwurfsfehler im Datenfluss. Sie war an genau einer Situation
> gemessen — und zwar an der, die B10 beschreibt. Gegengemessen:

| Fall | `fetch`-Aufrufe nach der Hydration |
|---|---|
| `/fr/weather/germany/berlin` **direkt geladen** | **keine** (0) |
| `/weather/germany/berlin` **direkt geladen**, ohne Umleitung | **keine** (0) |
| `/weather/germany/berlin` geladen, Umleitung nach `/fr/…` feuert | `/api/i18n/fr` |
| *(die ursprüngliche Messung, ebenfalls auf dem Umleitungspfad)* | `/api/i18n/fr` 53 KB · `/api/forecast` 59 KB · `/api/briefs` 4 KB · `/api/place`, `/api/revgeo` |

**Der Datenfluss ist also richtig gebaut.** `lib/i18n.tsx` seedet ausdrücklich `en` **plus die
Routensprache** und holt nur eine *andere* Sprache nach; `app/(en)/layout.tsx` nennt im Kommentar
sogar genau den Fetch, den dieses Seeding einspart. Auf einer direkt geladenen Seite ist nichts
nachzuladen, und so ist es auch.

Nachgeladen wird erst, wenn die Seite **das Dokument wechselt**: der Browser lädt das englische
Dokument, hydriert, und `LocaleRedirect` schickt ihn danach auf `/fr/…`. Für diese zweite Route
war die Sprache nie geseedet — also wird sie geholt. Dasselbe gilt für die Vorhersage: im ersten
Dokument stand sie im HTML, im zweiten muss der Client sie beschaffen.

**Also ist hier nichts zu streichen.** Wer die Nachlade-Runde loswerden will, muss die zweite
Navigation loswerden — das ist B10, und nur dort gehört die Arbeit hin.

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

### B9 — Ein Server, kein CDN (HTTP/2 läuft dagegen)

> **Korrigiert am 12.10.2026.** Die Erstfassung dieses Abschnitts hieß „…, HTTP/1.1" und war
> falsch. Das `http=1.1` in meiner Messung kam daher, dass das curl auf dieser Maschine ohne
> HTTP/2-Unterstützung gebaut ist (`option --http2: the installed libcurl version does not
> support this`) — es konnte h2 gar nicht erst aushandeln. Nachgeprüft über ALPN
> (`openssl s_client -alpn h2`) antwortet der Server mit **`ALPN protocol: h2`**, und
> `deploy/nginx.conf` trägt `http2 on;` auf allen vier TLS-vhosts. **HTTP/2 ist an.** Ein
> Werkzeug, das etwas nicht kann, ist kein Beweis, dass die Gegenseite es nicht kann.

```
ip = 2a02:2479:c7:1000::1 → IONOS SE, Frankfurt am Main, DE
ALPN                     → h2            (HTTP/2 aktiv)
alt-svc: (nicht gesetzt) → kein HTTP/3
dns 0,011 s · connect 0,031 s · tls 0,095 s · ttfb 1,283 s
```

Was bleibt, ist der eigentliche Befund und er bleibt groß: **ein einziger Ursprung in
Frankfurt, kein CDN.** Für Besucher in den USA, Australien, Japan oder Brasilien — also genau
die Märkte, für die die Ortsschichten gebaut wurden — kommen zu jedem Byte 100–300 ms Laufzeit
hinzu. Das ist der zweite Teil der Erklärung, warum **Computer schlechter ist als Mobil**: die
Desktop-Stichprobe in CrUX ist internationaler.

HTTP/3 fehlt (kein `alt-svc`, kein QUIC in der Konfiguration). Das wäre eine eigene Arbeit — das
Proxy-Abbild wird in `deploy/proxy/Dockerfile` selbst gebaut, QUIC käme dort hinzu — und steht
deutlich hinter dem CDN, das denselben Gewinn und mehr brächte.

Kompression ist in Ordnung: `br` und `gzip` werden ausgeliefert, `zstd` nicht (unkritisch).

### B10 — Sprachumleitungen kosten zweimal

* **Serverseitig:** `/` antwortet mit **307** auf `/de`, `/fr`, … für jede nicht-englische
  `Accept-Language`. Ohne `Accept-Language` (so crawlt Googlebot) kommt 200. SEO-seitig also
  richtig — für den Nutzer eine zusätzliche volle Runde vor dem ersten Byte der echten Seite.
* **`Vary` nannte `Accept-Language` nicht** — *behoben am 12.10.2026, siehe P1-4a.* Gemessen war:
  `Vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept-Encoding`.
  Die Antwort hängt aber nachweislich von `Accept-Language` ab. Jeder gemeinsame Cache (und ein
  CDN aus P1-4 wäre genau das) hätte dadurch die falsche Sprache ausgeliefert.
* **Clientseitig:** `web/src/components/seo/LocaleRedirect.tsx` schickt einen Besucher mit
  gespeicherter SEO-Sprache von einer EN-URL nach `/<lang>/…` — aber erst in einem `useEffect`,
  also **nach** vollständigem SSR, Download von 1,2 MB brotli JS und Hydration. Im Browser
  reproduziert: `/weather/germany/berlin` → `/fr/weather/germany/berlin`. Diese Besucher
  bezahlen die Seite doppelt. Der Mechanismus ist bewusst so gebaut und SEO-sicher; die Kosten
  trägt trotzdem der Nutzer.


**Nachgemessen am 12.10.2026, und es ist reproduzierbar.** Mit `weathervio.locale=fr` im Browser,
frisches Laden von `https://weathervio.com/weather/germany/berlin`:

```
Dokument  576 KB HTML (englisch, html lang="en")  +  1.181 KB brotli JS
hydrieren
LocaleRedirect feuert   ->  /fr/weather/germany/berlin   (html lang="fr")
dazu                    ->  /api/i18n/fr
```

Der Besucher bezahlt also die englische Seite vollständig, bevor die französische überhaupt
beginnt. **Und das ist Suchverkehr:** wer in Frankreich auf ein Google-Ergebnis der EN-Seite
klickt, bekommt genau diesen Ablauf.

Die Nachlade-Aufrufe aus B7 hängen vollständig hier dran — auf einer direkt geladenen Seite
(gleich welcher Sprache) sind es **null**.

### B11 — Kleinkram

* **Veraltetes JavaScript, 13 KiB** (beide Berichte). *Die Erstfassung dieses Punktes war
  falsch* — sie behauptete, es fehle eine `browserslist`-Angabe und Next baue deshalb gegen eine
  zu alte Vorgabe. Nachgelesen in `node_modules/next/dist/docs/03-architecture/supported-browsers.md`
  ist Nexts **Vorgabe bereits Chrome 111+, Edge 111+, Firefox 111+, Safari 16.4+**. Eine eigene
  `browserslist` könnte den Korridor also nur *lockern*, nie verschärfen — der vorgeschlagene
  Schritt wäre wirkungslose Arbeit gewesen.
  Die echte Ursache steht in den ausgelieferten Chunks: `0cz1d0mv5g_q7.js` (37 KB br / 109 KB roh)
  ist praktisch **reines core-js 3.38.1** (`__core-js_shared__`, `mode:"global"`, Lizenzkopf im
  Klartext), und `core-js` steht in `package-lock.json` **überhaupt nicht**. Der Abgleich löst es
  auf: die Datei ist **byte-identisch** (112.594 B) mit
  `node_modules/next/dist/build/polyfills/polyfill-nomodule.js` — es ist Nexts **eigenes
  Polyfill-Bündel für alte Browser**, und es wird korrekt mit `nomodule` ausgeliefert. Ein
  moderner Browser lädt es also gar nicht erst. **Es ist nichts zu tun.**
  (Beim Nachsehen fast falsch geschlossen: Next druckt das Attribut als `noModule=""`, und ein
  `grep -c 'nomodule'` zählt deshalb **null**. HTML-Attribute sind case-insensitiv, der Browser
  liest es richtig — dieselbe Falle wie bei `hrefLang`.)
* **Render-blockierendes CSS:** eine Datei mit 174 KB roh / 24 KB br. Lighthouse beziffert die
  Einsparung auf 40 ms — gering, aber billig zu holen.
* **Cache-Verweildauer, 37–46 KiB:** betrifft die Drittanbieterskripte (AdSense, Ahrefs). Nicht
  in eigener Hand.
* **Router-Prefetch ist KEIN Posten** — nachgemessen, damit niemand die Fährte noch einmal
  aufnimmt. Die 431–499 KB, die das Ressourcen-Timing einer Stadtseite unter `initiatorType:
  "link"` führt, sind Preloads: das Hero-Foto (247 KB), das Stylesheet (175 KB) und zwei
  Schriften (52 KB). RSC-Prefetches über `fetch` gab es im selben Lauf **null**, auch nach dem
  Scrollen ans Seitenende.

---

### B12 — Der Kantencache war für nicht-englische Besucher auf 22 Hub-Adressen abgeschaltet

Gefunden erst beim Schreiben des Wächters zu P1-4a — und der Wächter hat auch gleich meine
erste, falsche Annahme dazu gefangen.

`deploy/nginx.conf` kennt `$wv_skip_cache`: auf einer *sprachabhängigen* Adresse darf ein
nicht-plausibel-englischer Besucher weder aus dem geteilten Eintrag bedient werden noch in ihn
hineinschreiben — sonst bekäme er die zwischengespeicherte englische 200 und die Umleitung
verschwände. Richtig gedacht. Gespeist wurde die Liste aber aus `proxy.APP_VIEWS`, **23
Adressen**, und ein Drift-Test hielt beide Seiten aneinander.

**Nur hängen 22 dieser 23 gar nicht von der Sprache ab.** Sie stehen auch in `SEO_NATIVE`, und
`route()` prüft `SEO_NATIVE` zuerst und antwortet dort mit 200 — der Sprachzweig ist für sie
unerreichbar. Übrig bleibt `faq`, und das fängt `movedTo()` schon vorher mit einem 301 ab.

In der Produktion gegengeprüft, alle 23, `de` gegen `en`, Status **und** Rumpf:

| | `de` | `en` | |
|---|---|---|---|
| `/` | **307 → /de** | 200 | der einzige Unterschied |
| `/climate` · `/weather-map` · `/weather-cities` · `/travel-weather` · `/hourly-weather` · `/about` · `/contact` · `/privacy` · `/imprint` · `/search` · `/climate-risk` · `/weather-compare` · `/weather-countries` · `/weather-history` · `/severe-weather` · `/aviation-weather` · `/professional-weather` · `/weather-copilot` · `/event-weather` · `/long-range-forecast` · `/weather-map-forecast` · `/weather-records` | 200 | 200 | Rümpfe **byte-gleich** (`cmp`, 225.971–485.611 B) |

Diese Seiten lokalisieren sich clientseitig; ihre un-präfixierte Adresse ist genau das, was
Canonical, hreflang und Sitemap nennen. Das ist so gewollt und SEO-richtig.

**Die Kosten trug trotzdem der Besucher.** Auf den 22 meistbesuchten Hub-Seiten ging *jeder*
nicht-englische Besucher am HTML-Cache vorbei — bei einem Publikum, für das dieses Projekt
Ortsschichten in über zwanzig Sprachen gebaut hat, ist das der größere Teil. Und es wäre auch
nach der Vergrößerung der Zone auf 12 GB (P0-1) so geblieben: ein Bypass wird nicht dadurch
billiger, dass der Cache dahinter größer ist.

---

### B13 — Die drei Textkorpora, jeder mit eigenem Einstieg

> **Korrigiert am 12.10.2026**, nachdem die P0-2-Sitzung gegengemessen hat. Die Erstfassung
> behauptete, `travel-data.ts` hänge über `Sidebar.tsx` am Rahmen **jeder** Seite, mit 19
> Client-Pfaden. Das war ein **Werkzeugfehler**: mein Importgraph zählte `import type` mit.
> `Sidebar.tsx:17` lautet `import type { Destination } from "@/lib/travel-data";` — TypeScript
> löscht das beim Bauen, es landet kein Byte im Bündel. Nachgemessen mit ausgeschlossenen
> Typ-Importen sind es **4 echte Pfade auf drei Ansichten**, und die Shell ist keiner davon.
> Das ist der Unterschied zwischen einem globalen Leck und einer Kleinigkeit.

Verfolgt wurde rückwärts vom Datenmodul bis zum nächsten `"use client"`-Modul
(`scratchpad/clientgraph.py`; statische Importe, Re-Exporte und `import()`, **ohne** reine
Typ-Importe):

| Korpus | Quellgröße | echte Client-Pfade | nur-Typ-Importeure |
|---|---|---|---|
| `lib/travel-blurbs-data-*.ts` (33 Dateien) | 6,2 MB | **1** — `travel-blurbs.ts` ← `travel/TravelExplorer.tsx` | 0 |
| `lib/seo/view-seo-locales` + `new-views-` + `fire-` | 1,1 MB | **2** — `view-seo.ts` ← `seo/ViewIntro.tsx`, `seo/ViewFaq.tsx` | 0 |
| `lib/travel-data.ts` | 521 KB | **4** — `dashboard/WorldMetros`, `seo/SeoWorldStrip`, `travel/TravelExplorer`, `seo/WorldAirStrip` (über `air-city-pool.ts`) | 8 |
| *(zum Vergleich)* `lib/place-major-exonyms.ts` | 335 KB | **38** — über `place-i18n.ts`, Shell inbegriffen | 3 |

Der Vergleich in der letzten Zeile ist der Maßstab: **nur `place-i18n` ist ein Shell-Problem.**
Die drei Korpora hier hängen an fünf namentlich bekannten Komponenten.

**Die Schlagzeilen stehen zweimal im Repo.** `lib/seo/blurb-locales/*` (34 Dateien, 7,8 MB) ist
sauber serverseitig — der Dateikopf sagt „SERVER-ONLY … never enter the CLIENT bundle", und der
Importgraph bestätigt es mit **null** Client-Pfaden. Dieselben englischen Schlagzeilen liegen
aber ein zweites Mal unter `lib/travel-blurbs-data-*`, und **dieser** Satz geht an den Client:
im ausgelieferten Chunk steht jede Schlagzeile genau **33 mal**, einmal je Sprache.

#### Turbopack rechnet nicht anteilig — eine Komponente hält die ganze Gruppe

Von der P0-2-Sitzung gemessen und für die Planung wichtiger als jede Größenangabe: der
Byte-Gewinn ist **alles oder nichts je Chunk-Gruppe**. Dort war die Shell nach dem Umbau sauber
(`rootMainFiles` trägt die Exonymtabelle nicht mehr), und trotzdem stand das Tabellen-Chunk
weiter als `<script async>` im HTML von `/about` — weil noch irgendeine Client-Komponente das
Modul importiert.

Daraus folgt für P1-1 unmittelbar: **`/travel-weather` fällt erst, wenn `TravelExplorer` alle
drei Korpora los ist** (`place-i18n`, `travel-data`, `travel-blurbs`). Wer diese Datei anfasst,
sollte sie in **einem** Zug lösen, sonst wird sie dreimal angefasst und misst zweimal nichts.

#### Methodische Notiz: drei Werkzeugfehler an derselben Stelle

Jeder davon lieferte ein Ergebnis, das wie ein Sachbefund aussah:

1. `"use client"` mit `lstrip().startswith(...)` erkannt — jede Datei, die ihre Direktive hinter
   einen Kommentar setzt, galt als Server-Modul. Meldete „0 Client-Pfade" für ein Modul, das
   nachweislich im ausgelieferten Chunk steht.
2. Die Gegenrichtung, zu lax: „`use client` irgendwo in den ersten 600 Zeichen" meldet
   Serverhälften als Client, deren **Kommentarkopf** die Zeichenkette enthält — eine davon
   erklärt dort gerade, warum sie *nicht* `"use client"` ist.
3. `import type` mitgezählt (dieser Befund). `import { WERT, type T }` ist dagegen ein echter
   Import — das Modul wird geladen.

Richtig ist: führenden Leerraum und Kommentare abräumen und prüfen, ob die Direktive die **erste
Anweisung** ist; und Typ-Importe vor dem Zählen ausschließen. Dazu gehört eine Zusicherung
„findet überhaupt etwas" — ein stiller Nuller sieht sonst wie ein Erfolg aus.

---

## 3. Plan

Reihenfolge nach **Wirkung auf die Felddaten je Aufwand**. P0 adressiert das, was die
Core-Web-Vitals heute reißt (TTFB → LCP). P1 adressiert die Laborwerte (TBT, LCP mobil). P2 ist
Aufräumen mit messbarem, aber kleinerem Ertrag.

### P0-1 — Die nginx-Kante auf die Seitenzahl der Website auslegen
**Befund:** B1 · **Wirkt auf:** TTFB, LCP (Feld, alle Ansichten) · **Aufwand:** klein ·
**Risiko:** niedrig · **Status: umgesetzt am 12.10.2026, noch nicht ausgerollt**

Platte statt RAM, und zwar auf derselben Maschine, auf der die Sitemap-Zone mit 6 GB seit
Längerem beweist, dass genau das hier funktioniert. Der Host hat ~59 GB frei.

Geändert in `deploy/nginx.conf`:

| | vorher | nachher | Wirkung |
|---|---|---|---|
| `max_size` | 256 m | **12 g** | ~570 → **~27.000** Seiten bei ~450 KB je Objekt |
| `inactive` | 600 s | **7 d** | ohne das wirft nginx jeden Eintrag nach 10 min ohne Zugriff weg, unabhängig von seiner Gültigkeit — die Vergrößerung allein wäre wirkungslos geblieben |
| `proxy_cache_valid 200` | 5 m | **30 m** | die Kante behauptete **sechsmal** kürzer frisch zu sein, als der Ursprung überhaupt neu rendert |

Der letzte Punkt ist der, der am ehesten nach einem Frischeverlust aussieht und keiner ist: die
Seiten tragen `export const revalidate = 1800` und senden `s-maxage=1800`. Next erzeugt also
höchstens alle 30 Minuten eine neue Fassung — fünf von sechs Kanten-Erneuerungen holten damit
eine **byte-gleiche** Seite. 30 Minuten gleicht die Kante an die Zusage der Anwendung an, sie
erfindet keine Frische dazu. `proxy_cache_background_update on` und
`proxy_cache_use_stale updating` standen schon da: ein abgelaufener Eintrag geht sofort raus,
während nginx im Hintergrund erneuert — kein Besucher wartet je auf eine Erneuerung.

`keys_zone` bleibt bei `10m`. Das trägt ~80.000 Schlüssel, also deutlich mehr als die ~27.000
Objekte, und kostet damit **kein zusätzliches RAM** auf einem Host, der keines hat.

**Zwei Folgen, die dazugehören.** `/var/cache/nginx` ist kein Volume, und
`deploy/post-deploy-cache.sh` leert die Zone nach jedem Deploy — es **muss** das tun, weil ein
Rumpf der Vorgängerversion auf Chunk-Adressen zeigt, die es im neuen Abbild nicht mehr gibt. Die
Kante ist nach jedem Deploy also kalt; der Hinweis steht jetzt im Skript. Das ist kein Grund,
kleiner zu cachen — es ist einer, nicht ohne Not zu deployen.

**Abnahme nach dem Ausrollen:** `/weather/germany/hamburg` dreimal, dann nach einer Stunde noch
einmal — der vierte Aufruf muss weiterhin `X-Cache-Status: HIT` liefern (heute wäre er längst
verdrängt). Dazu im Proxy `du -sh /var/cache/nginx/wv` beobachten: die Zone soll wachsen und
unter 12 GB bleiben.

**Nicht geprüft, und das muss vor dem Ausrollen passieren:** `nginx -t`. Docker läuft auf dieser
Maschine nicht, die Konfiguration konnte hier also nicht gegengelesen werden. `deploy/vps-update.sh`
hat dafür ein eigenes Tor — es baut das Proxy-Abbild und testet die Konfiguration, **bevor** es
die Flotte anfasst. Das ist das Netz; es ersetzt nicht, dass man beim Deploy hinsieht.

### P0-1b — `$wv_lang_sensitive` auf die eine Adresse zurückschneiden, die es braucht
**Befund:** B12 · **Wirkt auf:** TTFB für alle nicht-englischen Besucher auf den Hubs ·
**Aufwand:** klein · **Risiko:** niedrig · **Status: umgesetzt am 12.10.2026, noch nicht ausgerollt**

Die nginx-Karte listet statt 23 Adressen nur noch `/` und `faq`. `faq` bleibt bewusst drin: es
*ist* die einzige Ansicht, die den Sprachzweig erreichen könnte, falls der 301 je wegfiele.

Die Quelle ist jetzt `proxy.LANG_SENSITIVE_VIEWS` — **im Code abgeleitet**
(`APP_VIEWS` ohne `SEO_NATIVE`), nicht von Hand gepflegt. Zwei handgeführte Listen wären genau
die Dopplung, die auseinanderläuft; wandert eine Ansicht nach `SEO_NATIVE`, fällt sie jetzt von
selbst heraus. `proxy-drift.test.ts` hält nginx dagegen und prüft zusätzlich beide
Gegenrichtungen: keine Adresse in der Karte darf `SEO_NATIVE` sein, und `LANG_SENSITIVE_VIEWS`
muss eine echte Teilmenge von `APP_VIEWS` bleiben.

**Hier hat der Wächter seinen Preis schon eingespielt.** Meine erste Ableitung war
handgeschätzt — eine Regex hatte `SEO_NATIVE` zu früh abgeschnitten, ich kam auf sieben Namen
statt auf einen. Der Test fiel sofort um und nannte die Differenz. Die Zahl im Plan steht
deshalb heute nicht, weil ich sie für richtig hielt, sondern weil sie gemessen und gegengeprüft
ist.

**Abnahme nach dem Ausrollen:** `curl -H 'Accept-Language: de-DE,de' https://weathervio.com/climate`
zweimal — der zweite Aufruf muss `X-Cache-Status: HIT` liefern (heute: immer BYPASS). Und
`https://weathervio.com/` muss für `de` weiterhin **307** liefern, für `en` **200**.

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

### P0-2b — Die restlichen 27: die Scheibe **generalisiert nicht**
**Befund:** B2 · **Wirkt auf:** TBT, alle Seiten · **Aufwand:** mittel bis groß ·
**Risiko:** mittel · **Status: versucht, gemessen verworfen, Ratsche gesetzt (12.10.2026)**

P0-2 (v1.41.32) hat den **Rahmen** jeder Seite befreit und dafür `place-i18n-client` gebaut:
eine nach Sprache geschnittene Scheibe (94–127 KB brotli statt 396 KB), die `PlaceNamesLoader`
nach dem Mounten holt. 27 Client-Komponenten erreichen die Tabellen aber weiter.

**Und das kostet noch alles, nicht anteilig.** Turbopack referenziert die ganze Chunk-Gruppe,
solange **eine** Client-Komponente das Modul importiert — gemessen: nach der Shell-Migration war
`rootMainFiles` sauber und das Tabellen-Chunk stand trotzdem im HTML von `/about`. Die 396 KB
sind also erst weg, wenn **alle 27** umgehängt sind.

**Der naheliegende Weg ist versucht und verworfen.** Der Import-Tausch auf `place-i18n-client`
ist mechanisch — 27 Zeilen plus `usePlaceNames()`, der Tabellenpfad wird sofort grün. Er wäre
aber eine **SEO-Regression**:

> `place-i18n-client.localizedCity` liest eine Scheibe, die der Client erst **nach dem Mounten**
> holt. Auf dem Server ist sie leer, und der Rückfall ist der **lateinische** Name. Für die Shell
> ist das folgenlos, und ihr Kopf begründet das ausdrücklich: sie rendert serverseitig gar keinen
> echten Ortsnamen, weil `location-context` mit `resolved: false` startet. Für diese 27 gilt das
> **nicht** — sie rendern Ortslisten, die im SSR-HTML stehen.

Gemessen an `/ja/weather-cities`: **657 Stadt-Anker**, davon 237 von 400 geprüften mit
japanischem Verweistext (`ロンドンの天気`, `東京の天気`). Die fielen auf `London`, `Tokyo` zurück —
auf genau den Seiten, für die die japanische Ortsschicht gebaut wurde.

**Der richtige Weg** ist deshalb nicht die Scheibe, sondern **serverseitig aufgelöste Namen als
Prop** — oder eine serverseitig ins HTML geseedete Scheibe. Und welche der 27 überhaupt Namen
ins SSR-HTML schreiben, ist **je Komponente zu messen, nicht zu raten**: die rein
zustandsgetriebenen (`NearbyCities`, `CurrentHero`, `WeatherMap`, `OverviewRadar`, `CountryMap`)
dürfen die Scheibe nehmen, die listenrendernden nicht.

**Gesetzt wurde eine Ratsche** (`lib/place-i18n-client-pfade.guard.test.ts`): die 27 stehen
namentlich drin, eine **neue** Client-Komponente mit Tabellenpfad fällt durch, und ein Eintrag,
der nicht mehr zutrifft, fällt ebenfalls durch — die Liste kann also nur schrumpfen und muss beim
Migrieren gepflegt werden. Dazu prüft sie, dass jede Datei, die `localizedCity`/`localizedRegion`
aus der Scheibe liest, auch `usePlaceNames()` aufruft: ohne den Haken zeichnet die Komponente den
Namen des **ersten** Renders für immer, und nichts wird dabei rot.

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

#### Nachtrag 12.10.2026 — umgesetzt, aber auf einem dritten Weg

Zuerst die Bestätigung, die oben noch fehlte: **das Hero-Bild IST das LCP-Element.** Zwei lokale
Lighthouse-Läufe gegen `/weather/germany/berlin` nennen beide `img.absolute` mit
`src="/api/photo/de/berlin?w=960"`. Die beiden Läufe widersprechen sich allerdings darin, ob
seine *Bytes* den LCP tragen, und der Unterschied ist lehrreich:

| Modus | LCP | Load Time | Render Delay | `modern-image-formats` |
|---|---|---|---|---|
| `--throttling-method=simulate` (der PSI-Modus) | 26,7 s | 0 ms (0 %) | 24,1 s (90 %) | 0 B |
| `--throttling-method=devtools` (echte Drosselung) | 14,1 s | **8.435 ms (60 %)** | 121 ms (1 %) | **92.885 B** |

Der `simulate`-Lauf modelliert den Durchsatz und legt das hoch priorisierte Bild im Modell vor
den Render — dort kostet es definitionsgemäß nichts. Der `devtools`-Lauf misst den Transfer
wirklich, und dort sind es 8,4 s von 14,1 s. Für die Frage „lohnt sich ein kleineres Bild" ist
der zweite der belastbare. (Der `simulate`-Lauf war zusätzlich durch einen lokalen Virenscanner
verzerrt, der 686 KB in die Seite injizierte.)

**Beide im Plan vorgeschlagenen Wege waren falsch, und zwar aus demselben Grund: keiner wurde am
real benutzten Anbieter gemessen.** In 16 Stichproben über alle Märkte kam *jedes* Hero-Bild von
Wikimedia Commons; Pexels tritt praktisch nicht auf. Am echten Berliner Hero (960 px):

| Weg | Ergebnis | Bewertung |
|---|---|---|
| heute | `image/jpeg` 252.925 B | — |
| **Plan „kurz"** (`.webp` anhängen) | `image/webp` 243.966 B | **−3,5 %** — der Dienst kodiert WebP genauso hoch |
| **Plan „richtig"** (eigene AVIF-Stufe, q62) | 146.142 B | −42 %, aber **720 ms CPU je (Bild, Breite)** |
| **umgesetzt:** `qlow-` + Formatverhandlung | **110.075 B** | **−56,5 %**, null CPU, Anbieter-CDN |

Der große Posten liegt nicht im Format, sondern in der **Gütestufe**: Commons' dokumentiertes
`qlow-`-Präfix liefert dieselben Abmessungen (960×560, geprüft) sparsamer — über vier Dateien
und beide Breiten −56 bis −62 % als JPEG, −51 bis −69 % als WebP. Damit schlägt der Anbieter
unsere eigene AVIF-Kodierung (110 KB gegen 146 KB) bei null eigener Rechenzeit.

**Damit ist Nexts Bildoptimierer für diese Route sachlich erledigt**, nicht nur knapp unterlegen:
er kostet eine dritte Netzrunde (Besucher → `/_next/image` → `/api/photo` → Anbieter), legt sein
Ergebnis in `.next/cache/images` — also auf eine Platte im Docker-Image, die **jeder Deploy neu
baut und die zwei Replicas nicht teilen** —, und liefert bei 131.735 Sitemap-URLs und dem unter
B1 gemessenen kalten Cache für fast jeden Besucher eine 720-ms-Kodierung auf dem Renderpfad
eines Servers ohne CDN. Das Gegenargument in `variants.ts` ist durch diese Messung **stärker**
geworden, nicht schwächer.

Pexels bleibt der zweite Fall und verhält sich genau umgekehrt: dort verhandelt `Accept` (AVIF
94.158 B gegen JPEG 141.718 B bei w=960) und die Gütestufe steht in der Abfrage. Commons lässt
`Accept` völlig kalt — das Format muss in den Pfad. Einen gemeinsamen Weg gibt es nicht, und das
steht jetzt gemessen im Kopf von `variants.ts`.

**Die 640er-Stufe** war bereits da: `PEXELS_WIDTHS` führt 640, und Commons bleibt bei 960, weil
640 und 780 dort erneut mit HTTP 400 beantwortet wurden — die Messung vom 20.09.2026 gilt
unverändert.

**OFFEN GEBLIEBEN — die Route holt weiter mit `cache: "no-store"`.** Daran ändert dieser Schritt
nichts, und das ist eine bewusste Grenze: ein Bildcache bräuchte einen Ort, und keiner der
vorhandenen taugt. Redis ist auf 384 MB mit `allkeys-lru` begrenzt, liegt auf dem VPS schon zu
94 MiB im Swap und gehört dem ISR-Cache aus P0-1 — Bilder à 110–250 KB würden genau den
verdrängen, den B1 retten will. Der Platten-Cache des Containers überlebt keinen Deploy und
wird von den Replicas nicht geteilt. Ein echter Bildcache ist damit eine eigene Entscheidung
(Volume oder CDN) und gehört zu **P1-4**, wo das CDN ohnehin steht; danach übernimmt
`s-maxage=2592000` die Arbeit von selbst. Immerhin wiegt eine Runde zum Anbieter seit diesem
Schritt weniger als die Hälfte.

---

### P1-1 — Mehrsprachige Textkorpora nach Sprache schneiden
**Befund:** B3, B13 · **Wirkt auf:** `/travel-weather`, `/pollen`, `/climate`, `/uv-index` und
jede Ansichtsseite · **Aufwand:** mittel · **Risiko:** mittel

Die Erstfassung dieses Schritts war richtig gedacht, aber zu unscharf, um ihn auszuführen
(„die Schlagzeilen und die Erklärabsätze gehören serverseitig aufgelöst"). Nachgemessen am
12.10.2026 sind es **drei getrennte Lecks mit je eigenem Einstieg**, und zwei davon treffen
weit mehr Seiten als `/travel-weather` — siehe B13 für die Herleitung.

| Korpus | Quelle | Weg ins Client-Bundle (echte Pfade) | betrifft |
|---|---|---|---|
| `lib/travel-blurbs-data-*.ts` | 33 Dateien, **6,2 MB** | **1** — `travel-blurbs.ts` ← `components/travel/TravelExplorer.tsx` | `/travel-weather` |
| `lib/seo/view-seo-locales.ts` + `new-views-view-locales.ts` + `fire-view-locales.ts` | **1,1 MB** | **2** — `lib/seo/view-seo.ts` ← `components/seo/ViewIntro.tsx`, `ViewFaq.tsx` | **jede Ansichtsseite** |
| `lib/travel-data.ts` | **521 KB** | **4** — `WorldMetros`, `SeoWorldStrip`, `TravelExplorer`, `WorldAirStrip` (über `air-city-pool.ts`) | drei Ansichten |

*Die Zeile zu `travel-data.ts` stand in der Erstfassung als „u. a. ← `Sidebar.tsx`, also jede
Seite" — das war ein Werkzeugfehler (mitgezählte `import type`), siehe B13.*

**Und eine Reihenfolge, die Arbeit spart:** `TravelExplorer.tsx` steht in **allen drei** Zeilen
und zusätzlich auf der `place-i18n`-Liste. Weil Turbopack nicht anteilig rechnet (B13), misst man
dort nichts, solange auch nur ein Korpus hängen bleibt — diese eine Datei also in **einem** Zug
von allen vier Modulen lösen, nicht in vier Runden.

**Und der Grund, warum diese Komponenten überhaupt Client-Komponenten sind, ist der Kern der
Aufgabe.** `ViewIntro` rendert statische Prosa, die auch im SSR-HTML steht — `"use client"` ist
sie nur, weil sie `useLocale()` als Rückfall benutzt: auf einer un-präfixierten Ansicht
(`/climate`) lokalisiert sie den Text nach der Hydration auf die gespeicherte App-Sprache. Weil
zur Bauzeit nicht feststeht, welche Sprache das sein wird, muss **jede** mitgeliefert werden.

Daraus folgt die eigentliche Entscheidung, und sie ist keine reine Technikfrage:

* **(a) verhaltenserhaltend** — nur die aktive Sprache ausliefern, weitere bei Bedarf über eine
  API-Route nachladen, genau wie `/api/i18n/<lang>` es für die Oberfläche schon tut (15–20 KB
  brotli je Sprache, `max-age=86400, immutable`). Der deutsche Besucher auf `/climate` sieht
  weiterhin deutschen Text.
* **(b) einfacher, aber sichtbar** — die un-präfixierten Ansichten nicht mehr clientseitig
  lokalisieren. Sie sind das englische x-default (siehe B12), und `/<lang>/<view>` existiert
  nativ. Ein deutscher Besucher auf `/climate` sähe dann englische Prosa.

**(a) ist der Weg**, solange niemand (b) ausdrücklich will: (b) nimmt einem Teil des Publikums
übersetzten Text weg, und dieses Projekt hat in über zwanzig Sprachen Ortsschichten gebaut,
gerade um das nicht zu tun.

**Erwartung:** `/travel-weather` von 3.211 KB br in die Größenordnung der übrigen Ansichten;
jede Ansichtsseite −615 KB br; jede Seite überhaupt −(Anteil von) 521 KB.
**Abnahme:** die JS-Summen aus Abschnitt 1.3 erneut messen und gegenüberstellen.


#### Das Kriterium, das über das Risiko entscheidet: steht der Text im SSR-HTML?

Nachgetragen am 12.10.2026 aus der P0-2-Sitzung, die denselben Umbau für Ortsnamen gemacht hat.
Es gilt für **alle drei** Korpora und ist der Unterschied zwischen einer sauberen Entlastung und
einem SEO-Schaden:

* **Steht der Text nicht im SSR-HTML, ist faules Nachladen frei.** Bei der Shell ist das so:
  `location-context` startet mit `resolved: false` und zeigt bis zum Mounten einen Platzhalter —
  der echte Ortsname kommt ohnehin erst danach.
* **Steht er drin, ist faules Nachladen ein Fehler.** Es wäre eine Hydrations-Abweichung, und im
  SEO-Fall lieferte die Seite englischen Text aus, wo vorher der übersetzte stand. Dann muss die
  Server-Seite die Kopie auflösen und als Prop hereinreichen.

Das ist **je Komponente und je Routengruppe am ausgelieferten HTML zu prüfen**, nicht
anzunehmen — ein `curl` auf `/<lang>/<view>` und auf die un-präfixierte Fassung genügt.

#### Das Hausmuster steht bereits

P0-2 hat es für Ortsnamen gebaut, und die Korpora hier brauchen genau dasselbe:
`/api/place-names/[locale]` (je Sprache über `generateStaticParams` vorgerendert, einen Tag
`immutable`), `PlaceNamesLoader`, und ein `placeNamesStore`/`usePlaceNames()` über
`useSyncExternalStore`, damit beim Eintreffen neu gezeichnet wird. Vorbild dafür war wiederum
`/api/i18n/[locale]`.

Zwei Fallen aus derselben Runde, beide schon einmal bezahlt:

* Die Abfrage braucht **`?v=APP_VERSION`**. Ohne sie behält ein Browser die Sprachscheibe von
  gestern — bei `/api/i18n` ist genau das schon passiert.
* Eine neue API-Route zwingt in `lib/api-counter-coverage.test.ts` (META-Erlaubnisliste). Mehrere
  Sitzungen landen dort gleichzeitig; additiv auflösen, nie die fremde Zeile wegwerfen.

**Größenordnung, gemessen an P0-2:** eine Sprachscheibe kostet **94 KB** brotli (fr/de/en) bis
**127 KB** (ru) — gegen **396 KB auf jeder Seite** vorher.

### P1-2 — Code-Splitting für die schweren Ansichten
**Befund:** B4 · **Wirkt auf:** TBT, FCP · **Aufwand:** mittel · **Risiko:** niedrig

Kandidaten in dieser Reihenfolge, alle unterhalb des ersten Bildschirms oder hinter einer
Interaktion: `WeatherMap` (77 KB + maplibre-gl), `ProBoard`, `CompareView`, `LongrangeView`,
`ClimateView`, `FlugwetterView`. `next/dynamic` mit `ssr: false`, wo der Inhalt ohnehin
clientseitig entsteht.
Besonders lohnt `/weather/…/tomorrow`: dieselben 3.896 KB wie die volle Stadtseite für einen
Bruchteil des Inhalts.

### P1-3 — ~~Die Nachlade-Runde nach der Hydration streichen~~ **(zurückgezogen 12.10.2026)**
**Befund:** B7 · **Status: aufgegangen in B10.**

Der Schritt beruhte darauf, dass eine direkt geladene Seite ihre eigenen Daten noch einmal holt.
Gegengemessen tut sie das **nicht** — null `fetch`-Aufrufe nach der Hydration, in beiden
Sprachfassungen. Das Seeding in `lib/i18n.tsx` erledigt bereits genau das, was dieser Schritt
vorschlug.

Die beobachteten 112 KB entstehen erst auf dem Umleitungspfad aus B10 und verschwinden mit ihm.
Sie hier ein zweites Mal zu bekämpfen, hieße dieselbe Ursache zweimal zu behandeln.

### P1-4a — `Vary: Accept-Language` **(umgesetzt 12.10.2026, noch nicht ausgerollt)**
**Befund:** B10 · **Wirkt auf:** Richtigkeit, Voraussetzung für P1-4b · **Aufwand:** klein ·
**Risiko:** niedrig

`web/src/proxy.ts` setzt `Vary: Accept-Language` jetzt auf **genau dem einen Zweig**, dessen
Ausgang von der Sprachverhandlung abhängt (`/` und die App-Ansichten, 200 wie 307). Nicht global:
die ~131.735 Ortsseiten tragen ihre Sprache im Pfad und hängen gar nicht davon ab — ein `Vary`
auf denen würde jeden Zwischenspeicher sinnlos zersplittern.

**Das Cookie steht bewusst nicht drin**, obwohl `pick()` es zuerst liest. `Vary: Cookie` macht
eine Antwort faktisch unteilbar — jeder Besucher trägt andere Kekse. Dieselbe Unterscheidung
trifft die Kante bereits präziser: `$wv_cookie_foreign` in `deploy/nginx.conf` teilt in **zwei**
Eimer statt in tausende. Das ist eine bewusste Unvollständigkeit, keine Lücke.

**Und eine Kopplung, die man leicht übersieht:** nginx *beachtet* ein `Vary` vom Upstream und
hätte den Eintrag danach nach dem **rohen** Headerwert geschlüsselt — und davon gibt es pro
Browser einen eigenen (`de-DE,de;q=0.9,en-US;q=0.8,en;q=0.7` und tausend Abwandlungen). Das hätte
ausgerechnet die Zone zerschlagen, die P0-1 gerade vergrößert hat. `deploy/nginx.conf` trägt
`Vary` deshalb in derselben Änderung in `proxy_ignore_headers` der beiden `wv_content`-Blöcke:
die eigene Zwei-Eimer-Einteilung ist die bessere und darf nicht überstimmt werden. **Die beiden
Änderungen gehören zusammen und dürfen nie einzeln ausgerollt werden.**

### P1-4b — CDN davor
**Befund:** B9 · **Wirkt auf:** TTFB, LCP (Feld, international) · **Aufwand:** mittel ·
**Risiko:** mittel

Die `cache-control`-Kopfzeilen sind dafür schon richtig gesetzt
(`s-maxage=1800, stale-while-revalidate=31534200`) — es fehlt nur die Schicht, die sie liest.
HTTP/2 bringt es **nicht** mehr mit, das läuft bereits (B9); HTTP/3 schon.
Bemerkenswert: ein CDN würde P0-1 teilweise **überdecken** — es ist trotzdem kein Ersatz, weil
`s-maxage` 30 Minuten ist und jeder Edge-Knoten eigenständig neu anfragt. Die beiden Schichten
ergänzen sich: das CDN spart die Laufzeit, die nginx-Zone spart den Render.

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

### P2-3 — ~~`browserslist` setzen~~ **(zurückgezogen 12.10.2026)**
**Befund:** B11 · **Status: nicht machen.**

Der Schritt beruhte auf einer Annahme, die ich nicht geprüft hatte. Nexts Vorgabe ist bereits
Chrome/Edge/Firefox 111+ und Safari 16.4+; eine eigene `browserslist` kann den Korridor nur
lockern. Und die 13 KiB sind Nexts **eigenes `polyfill-nomodule`-Bündel**, byte-identisch mit
`node_modules/next/dist/build/polyfills/polyfill-nomodule.js` und korrekt mit `nomodule`
ausgeliefert — ein moderner Browser lädt es nie.

**Hier ist also gar kein Mangel.** Der Punkt steht nur noch da, damit niemand den Weg ein zweites
Mal geht.

### P2-4 — Kritisches CSS
**Befund:** B11. 174 KB roh in einer render-blockierenden Datei; Lighthouse sieht 40 ms. Lohnt
sich erst, wenn P0 und P1 stehen — vorher ist es Rauschen.

---

## 4. Reihenfolge und erwartete Wirkung

| Schritt | TTFB | LCP Feld | LCP Labor mobil | TBT | Aufwand |
|---|---|---|---|---|---|
| **P0-1** nginx-Kante | ●●● | ●●● | ○ | ○ | **klein** |
| **P0-2** `place-i18n` | ○ | ●● | ●● | ●●● | mittel |
| **P0-3** Hero AVIF/WebP | ○ | ●● | ●●● | ○ | klein |
| P1-1 Textkorpora | ○ | ● | ●● | ●● | mittel |
| P1-2 Code-Splitting | ○ | ● | ●● | ●●● | mittel |
| ~~P1-3 Nachlade-Runde~~ | ○ | ○ | ○ | ○ | **zurückgezogen (B10)** |
| P1-4a `Vary` | ○ | ○ | ○ | ○ | **klein, erledigt** |
| P1-4b CDN | ●●● | ●●● | ○ | ○ | mittel |
| P2-1 RSC-Payload | ○ | ● | ● | ●● | mittel |
| P2-2 Hintergrund-Canvas | ○ | ○ | ● | ●● | klein |
| ~~P2-3 `browserslist`~~ | ○ | ○ | ○ | ○ | **zurückgezogen** |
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
