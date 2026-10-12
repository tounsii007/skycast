# Weltweit, Iteration 6: Russland — und eine Regel, die ich dreimal vergessen hatte

Stand: 12.10.2026 · **nicht ausgeliefert** · Vorläufer:
[seo-recovery-weltweit-iteration5-2026-10-12.md](seo-recovery-weltweit-iteration5-2026-10-12.md)

---

## 1. Russland: 82 Subjekte, und `localizedRegion` ist dort unbrauchbar

`ru-city-facts` führt `region` als Föderationssubjekt in kyrillischer Schrift. Alle 82 Werte
einzeln geprüft — und dies ist der klarste Fall der ganzen Reihe:

```
50 von 82 bleiben KYRILLISCH        „Новосибирская область"
32 werden übersetzt, UNEINHEITLICH:
    Краснодарский край → Krasnodar Krai      Ставропольский край → Stavropol Kray
    Татарстан          → Tatarstan Republic  Дагестан            → Dagestan
    Амурская область   → Amur                            ohne Ebenenwort
```

Also eine Zeile je Subjekt — und die englischen Namen stammen **aus der Liste der
Föderationssubjekte der englischen Wikipedia**, nicht aus meiner Feder. Diese Liste steht als
**Prüfautorität im Wächter**: jeder Wert der Tabelle muss darin vorkommen, entweder genau so oder
als „⟨Eintrag⟩ Republic".

### Zwei Entscheidungen, die genannt gehören

**„Кузбасс" → „Kemerovo Oblast".** Кузбасс ist seit 2019 der amtliche Zweitname der Oblast
Kemerowo („Кемеровская область — Кузбасс"). Der Korpus führt die Kurzform; der englische Leser
kennt „Kemerovo Oblast", und so steht es in der Liste.

**„Якутия" → „Sakha Republic".** Die Liste schreibt „Sakha". Bloß „Sakha" ist für einen englischen
Leser kein erkennbarer Ort, und der amtliche englische Name ist „Sakha Republic" — keine
Abweichung von der Wahrheit, nur von der Kurzform. Der Wächter erlaubt diese Form ausdrücklich.

**Der Artikel** steht vor Republik und autonomem Bezirk, sonst nicht: „in Moscow Oblast" und „in
Tatarstan" tragen keinen, „in the Sakha Republic" und „in the Nenets Autonomous Okrug" schon.
Dieselbe Regel wie bei den spanischen Gemeinschaften, aus demselben Grund
([[unbestimmter-artikel-vor-platzhalter]]).

```
Sochi lies in Krasnodar Krai.
Administratively, Vidnoye belongs to Moscow Oblast.
Mirny lies in the Sakha Republic.
Birobidzhan is part of the Jewish Autonomous Oblast.
Novokuznetsk lies in Kemerovo Oblast.
```

---

## 2. Der eigentliche Befund dieser Iteration: meine eigene Regel war löchrig

Beim Prüfen der russischen Sätze stand da:

> **Kemerovo** belongs to **Kemerovo** Oblast.

Das ist dieselbe Tautologie, gegen die ich in Iteration 3 die Regel eingeführt hatte — und ich
hatte sie **nur in den Zweigen danach** gesetzt. Nachgemessen über alle Länder standen auf der
Seite:

```
Aveiro is part of the Aveiro district.                                   PT
Guadalajara lies in the province of Guadalajara, in Castilla-La Mancha.  ES
Kemerovo belongs to Kemerovo Oblast.                                     RU
Lublin lies in Lublin Voivodeship.                                       PL
Uppsala lies in Uppsala County.                                          SE
```

**Fünf Länder** — und in Spanien und Portugal ist es die **Regel**, dass die Provinz nach ihrer
Hauptstadt heißt, nicht die Ausnahme.

### Die Behebung ist keine fünfte Prüfung, sondern eine zentrale

Jeder Zweig liefert jetzt neben dem fertigen Satzteil den **blanken Namen** der Einheit mit
(`Admin.bare`, ohne Artikel und ohne Ebenenwort), und `enAdminPhrase` vergleicht **einmal**. Die
acht Einzelprüfungen in den Zweigen sind entfernt.

Der Grund steht im Code: eine Prüfung, die je Zweig zu setzen ist, wird beim nächsten Zweig
wieder vergessen — ich habe es dreimal bewiesen. Eine zentrale nicht.

Für Russland heißt das zusätzlich, dass `bare` das Ebenenwort abwerfen muss
(`Kemerovo Oblast` → `Kemerovo`), sonst greift der Vergleich nicht; dasselbe für Schweden
(`Uppsala County` → `Uppsala`). Beides ist mutationsgeprüft.

---

## 3. Das Ergebnis

| Land | Sitemap | ohne | **mit** | gewonnen |
|---|--:|--:|--:|--:|
| BR | 1.648 | 2,8 % | 99,0 % | +1.586 |
| **RU** | 813 | **0,7 %** | **78,1 %** | **+629** |
| JP | 1.043 | 68,6 % | 97,0 % | +296 |
| DE | 761 | 64,5 % | 98,3 % | +257 |
| PL | 249 | 6,0 % | 99,6 % | +233 |
| **WELTWEIT** | **24.845** | **26,9 %** | **43,2 %** | **+4.066** |

**5.998 Sätze** über 26 Länder.

Spanien fällt dabei von 97,9 auf 95,5 % und Polen von 100 auf 99,6 % — das ist die zentrale
Tautologie-Prüfung, die dort dreizehn Seiten still legt. Ein ehrlicher Tausch: dreizehn Seiten
weniger, dreizehn leere Sätze weniger.

---

## 4. Der Wächter

Von 30 auf **33** Zusicherungen. Neu: alle 82 Subjekte lateinisch **und aus der amtlichen Liste**
(kein Name aus meiner Feder), der Artikel genau vor Republik und autonomem Bezirk, und ein Test,
der die zentrale Tautologie-Regel **über alle Länder** prüft — nicht nur über die, die mir gerade
einfallen.

**Mutationsgeprüft, sechs Mutationen, fünf gefangen:**

| Mutation | gefangen von |
|---|---|
| zentrale Tautologie-Prüfung entfernt | **3 Tests** |
| RU-Artikel immer gesetzt | „setzt the vor Republik …" |
| RU `bare` **mit** Ebenenwort | „legt in JEDEM Land still" |
| ein RU-Name frei erfunden (`Kuzbass Oblast`) | 2 Tests |
| SE `bare` mit „County" | „legt in JEDEM Land still" |
| RU-Rückfall auf Kyrillisch | **nicht gefangen** |

Die sechste ist mit den heutigen Daten **unerreichbar**: die Tabelle deckt alle 82 Werte, der
Rückfall feuert nie. Den Zukunftsfall fängt die Vollzählung von zwei Seiten — ein 83. Wert ließe
`gesehen.size === 82` scheitern, und mit der Mutation zusätzlich die Kyrillisch-Prüfung.

---

## 5. Damit ist die korpusgestützte Fläche erschöpft

Alle Marktkorpora mit einem Verwaltungsfeld sind abgearbeitet:

```
DE · FR · IT · ES · NL   Iteration 1      DK · PT · SE   Iteration 2
BR · TR                  Iteration 3      MA · DZ · TN · PL   Iteration 4
JP · AO · MZ · CV · GW · ST · TL   Iteration 5      RU   Iteration 6
```

Was bleibt, ist **eine Wand und kein Rest**: IN (2.652), CN (1.585), MX (444), PH (419), ID (404),
IR (314), PK (303), MY (271), UA, VN, TH, CO, ZA, NG, ET, VE, AR und weitere — rund **13.000
Seiten in Ländern ohne Korpus**.

Für sie ist `city.regionName` aus der Ortsdatenbank der einzige Weg. admin1 ist dort nachgemessen
zu ~100 % vorhanden (`/api/map/places` liefert `region` mit), aber `regionName` steht in **keiner
lokalen Tabelle** — der gezeichnete Satz ist offline nicht lesbar.

Und das ist der Punkt, an dem ich ohne Deployment nicht weiterbauen sollte. Über sechs Iterationen
hat erst das **Lesen des gezeichneten Ergebnisses** gefunden:

```
Vienne → „Vienna"            Poitiers in der österreichischen Hauptstadt
Nord → „Northern State"      ES-Provinz Madrid → „Community of Madrid"
Beja → „Béja"                Bié → „Bíe"            Basilicata → „Basilicate"
Canarias unübersetzt         Päijät-Häme entakzentuiert    Çanakkale dito
Alger · l'Oriental · Le Kef  sechs schwedische Län in der Rohform
中国 wäre „China" geworden   und fünf Länder mit Tautologien
```

Sechzehn Fehlabbildungen und eine löchrige Regel, alle durch Lesen gefunden, keine durch einen
Wächter, der sie nicht kannte. Für 13.000 Seiten, deren Text ich **nicht** lesen kann, ist das
kein Verfahren. Dieser Schritt braucht ein Deployment und eine Stichprobe am gezeichneten Text.

---

## 6. Zur Suite: achtzehn Fehlschläge, achtzehn Zeitdeckel, null Befunde

Der Volllauf nach dieser Iteration meldet **18 Fehlschläge in 10 Dateien** — und gezählt:

```
Meldungen „Test timed out"          18
Zusicherungsfehler (AssertionError)  0
```

**Jeder einzelne ist ein Zeitdeckel.** Gegengeprüft: fünf der zehn Dateien ohne meine Iteration 6
laufen gelassen — vier fallen dort genauso, mit Laufzeiten von 28 bis 33 Sekunden gegen Deckel von
20 bzw. 30 Sekunden.

Das ist eine Verschlechterung über den Tag: heute Vormittag waren es ein bis drei, jetzt achtzehn.
Zwei Ursachen wirken zusammen — die Maschine ist deutlich langsamer geworden (Volllauf 375 s →
692 s), und `main` hat mit dem Exonym-Umbau mehr Dateien hinzugefügt, die die *scannenden* Wächter
ablaufen müssen (`cjk-punctuation` allein wandert über 788 Dateien, die größte mit 10,8 MB).

**Das gehört behoben, und zwar als eigene Arbeit:** die betroffenen Wächter sind keine
Zeitmessungen, sie *scannen* — ihr Deckel schützt vor einer Endlosschleife, nicht vor einer
langsamen Platte. Ein höherer Deckel für die scannenden Wächter oder ein gemeinsamer,
zwischengespeicherter Dateiwalk wären die zwei naheliegenden Wege. Es ist **kein** Befund über
die Verwaltungszeile, und es ist auch kein „Flattern": auf einer langsamen Maschine fallen sie
**zuverlässig**.
