# Deployment v1.40.94 → v1.41.21, und die Nachher-Messung zu Teil 9

Stand: 12.10.2026, 11:36 UTC · **ausgeliefert: v1.41.21** · `main`: v1.41.21

---

## 1. Das Deployment

Auf ausdrückliche Freigabe ausgeführt, mit `deploy/vps-update.sh` auf dem Server.

| | |
|---|---|
| vorher | `6060f474` · v1.40.94 |
| nachher | `4cc57291` · v1.41.21 — **37 Commits** |
| Bauzeit | **4.680 s** (78 min), Deckel 5.400 s |
| statische Seiten | **14.721 erzeugt** |
| Verfügbarkeit | durchgehend **mindestens eine Frontend-Replika**, keine Auszeit |

Der Lauf prüft sich selbst und bestand alle vier Prüfungen: ausgelieferte Version `1.41.21`
gegen `package.json`, der not-found-Wächter (erfundener Slug → 200 mit `noindex`), der
subhub-Wächter (unmöglicher Länder-Slug → echter 404 **vor** dem Streamen), und „jeder
App-Container läuft das für `4cc5729111e1` gebaute Abbild".

**Unabhängig von außen nachgeprüft** — das Skript meldet sich selbst, das zählt nicht als
Nachweis:

```
/                                 200  Version=1.41.21  cache=MISS
/weather/germany/berlin           200  Version=1.41.21  cache=MISS
/weather/united-states/cupertino  200  Version=1.41.21  cache=MISS
```

Und die drei Reparaturen von heute, auf der Live-Seite:

```
Lagesatz auf der Hauptseite   vorhanden („Read this page's hours and days … Cupertino …")
„forecast below"              0 Treffer   (Richtungswörter, v1.41.17)
„which lies" in der FAQ       0 Treffer   (doppelte Lageklausel, v1.41.17)
```

### Zwei Dinge aus dem Lauf, die festzuhalten sind

**Das Skript hat meinen ersten Startversuch abgebrochen** — meine eigene Logdatei lag im Repo
und machte den Arbeitsbaum unsauber (`ABORT: working tree is not clean`). Eine korrekte
Sicherung, und sie hat genau das getan, wofür sie da ist.

**`env-drift` meldet 7 Überschreibungen ohne Eintrag in der Erlaubnisliste** (`POSTGRES_POOL_MAX`,
`SITEMAP_MIN_POP`, `WARM_CONCURRENCY`, `WARM_INTERVAL`, `WARM_RPS`, `WARM_TOP`,
`WETTER_GETTER_REPLICAS`) **und einen widersprüchlichen Vorgabewert**: `POSTGRES_POOL_MAX` steht
in derselben Compose-Datei einmal auf `10` (Zeile 176) und einmal auf `6` (Zeile 497). Das sind
Warnungen, kein Abbruch — der widersprüchliche Vorgabewert ist aber ein echter
Konfigurationsmangel und bleibt offen.

---

## 2. Die Nachher-Messung: dieselben 18 Orte, dieselbe Methode

Gemessen vor und nach dem Deployment, identisches Skript, identische Orte — die achtzehn, die
der AdSense-Prüfcrawl vom 01.10. am Stück ablief.

### 2.1 Das Ergebnis ist gemischt, und das ist der Bericht

| | vorher (v1.40.94) | nachher (v1.41.21) | |
|---|---:|---:|---|
| roh, Median | 54,6 % | **53,1 %** | −1,5 |
| roh, Max | 73,6 % | **72,2 %** | −1,4 |
| **bereinigt, Median** | 34,5 % | **32,2 %** | **−2,3** ✔ |
| bereinigt, Max | 47,9 % | 47,9 % | ±0 |
| **Cupertino / Saratoga, bereinigt** | 42,5 % | **46,2 %** | **+3,7** ✘ |

**Der Median ist besser geworden, das vom Auftrag genannte Paar schlechter.**

### 2.2 Warum — und es bestätigt eine Lehre, die schon aufgeschrieben war

Beide Orte haben **dieselbe der drei Vorlagen** gezogen:

> **Cupertino:** „*Read this page's hours and days against where Cupertino actually sits:* at the
> foot of the peninsula ridge at the western end of the valley. The gap in that ridge lets a cool
> stream of air down into the town at dusk. *Local ground shapes an hourly forecast more than a
> place's position within California does.*"

> **Saratoga:** „*Read this page's hours and days against where Saratoga actually sits:* on the
> alluvial fans where the Santa Cruz Mountains meet the valley floor. The canyon mouths above
> send a cool draught down into the town after dark. *Local ground shapes an hourly forecast more
> than a place's position within California does.*"

Kursiv ist identisch — rund 150 Zeichen Rahmen. Der eigene Teil ist rund 160 Zeichen. In einer
Dreiergruppen-Ähnlichkeit wiegt der geteilte Rahmen schwerer als der eigene Inhalt ihn
aufwiegt, **wenn zwei Nachbarn dieselbe Fassung ziehen**.

Das ist keine Überraschung, sondern die empirische Bestätigung dessen, was der v1.41.11-Lauf
bereits notiert hatte: *„bei drei Fassungen teilt IMMER ein Drittel der Nachbarn den Rahmen.
Rahmenvielfalt kann Nachbarähnlichkeit nicht lösen, nur unterschiedlicher INHALT kann das."*
Hier ist der Fall eingetreten, und zwar ausgerechnet bei dem Paar, das im Auftrag steht.

### 2.3 Was eindeutig besser wurde: der eigene Text

Zeichen, die auf **keiner** der anderen siebzehn Seiten vorkommen:

| Ort | vorher | nachher | |
|---|---:|---:|---:|
| campbell | 2.167 | 2.465 | **+298** |
| cupertino | 2.609 | 2.830 | +221 |
| saratoga | 2.625 | 2.859 | +234 |
| los-altos | 2.634 | 2.868 | +234 |
| santa-clara | 2.658 | 2.886 | +228 |
| san-bruno | 2.673 | 2.915 | +242 |
| redwood-city | 2.731 | 2.957 | +226 |
| south-san-francisco | 2.864 | 3.123 | +259 |
| … | | | |
| **fremont** | 3.165 | 3.173 | **+8** |
| **san-jose** | 3.207 | 3.203 | **−4** |

**Sechzehn von achtzehn gewinnen 217 bis 298 Zeichen eigenen Text.** Die beiden Ausnahmen sind
kein Fehler: Fremont und San Jose tragen ein **handgeschriebenes Portrait**
(`cityDescOverride`), und das steht in der Kette vor der US-Fiche — sie bekamen den Satz nicht,
weil sie schon einen besseren hatten. Genau so ist die Kette gebaut.

---

## 3. Was daraus folgt

**Für den Auftrag:** die Zahl „88 % Wortgleichheit" ist weder vorher noch nachher reproduzierbar
(63,0 % roh vorher, 68,7 % nachher für dasselbe Paar). Und ein Prozentwert ist kein
Richtlinienverstoß — der Auftrag sagt das selbst. Die belastbare Aussage ist die andere: **jede
der achtzehn Seiten trägt jetzt rund 2.900 statt 2.650 Zeichen, die es nur auf ihr gibt.**

**Für die nächste Iteration, und das ist der eigentliche Gewinn dieser Messung:** wenn zwei
benachbarte Orte dieselbe Vorlagenfassung ziehen, verschlechtert der Zusatz ihre paarweise
Ähnlichkeit, obwohl er eigenen Inhalt bringt. Der Hebel dagegen ist **nicht** mehr Vorlagen
(drei gegen vier ändert das Drittel in ein Viertel), sondern **die Nachbarschaft in die Wahl
einzubeziehen**: zwei Orte unter zehn Kilometern sollten nicht dieselbe Fassung ziehen. Das ist
machbar — `nearCandidates` liegt auf der Seite ohnehin vor, das Anzeigen-Tor benutzt es bereits.

**Vorgelegt, nicht umgesetzt:** es ist ein Eingriff in die Textauswahl von 1.944 US-Seiten und
gehört gemessen, bevor er ausgeliefert wird.

---

## 4. Offen

* Der **widersprüchliche `POSTGRES_POOL_MAX`-Vorgabewert** und die 7 nicht erlaubten
  `.env`-Überschreibungen.
* Die **nachbarschaftsbewusste Fassungswahl** (Abschnitt 3).
* Teil 15 (Prüfer-Simulation) ist **jetzt erst sinnvoll** — sie misst ab sofort den Stand nach
  der Recovery-Arbeit.
* Das Skript empfiehlt nach ~10 Minuten `python3 deploy/sitemap-watch.py` — „bietet das
  Live-Sitemap weiterhin nur indexierbare, selbst-kanonische 200er?". Noch nicht gelaufen.
