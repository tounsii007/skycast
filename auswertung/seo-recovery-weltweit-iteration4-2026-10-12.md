# Weltweit, Iteration 4: der Maghreb und Polen — und warum Russland und Japan warten

Stand: 12.10.2026 · **nicht ausgeliefert** · Vorläufer:
[seo-recovery-weltweit-verwaltung-2026-10-12.md](seo-recovery-weltweit-verwaltung-2026-10-12.md)

---

## 1. Vier Korpora geprüft, zwei genommen

Die verbleibenden korpusgestützten Lücken sind RU (807), JP (327), DZ+MA+TN (~430) und PL (234).
Vor der Arbeit habe ich für alle vier **jeden Wert** durch die englische Abbildung geschickt — und
das Ergebnis entscheidet, welche zwei hier stehen und welche zwei eine eigene Iteration brauchen:

| Korpus | Werte | Zustand | Entscheidung |
|---|--:|---|---|
| **MAGHREB** `adm` | 78 | **französisch — und das ist die englische Schreibung.** `localizedRegion` entfernt bei 12 nur Diakritika (`Fès-Meknès` → `Fes-Meknes`) | **wörtlich, 3 Ausnahmen** |
| **PL** `woj` | 16 | polnische **Adjektivform** („mazowieckie"); 6 übersetzt, und zwar **inkonsistent**, 10 bleiben polnisch | **kuratierte 16er-Tabelle** |
| **RU** `region` | 82 | **50 bleiben kyrillisch** („Новосибирская область"); die 32 übersetzten uneinheitlich: „Krasnodar Krai" gegen „Stavropol Kray", „Bashkortostan Republic" gegen „Dagestan", „Амурская область" → „Amur" ohne Ebenenwort | **eigene Iteration** |
| **JP** `pref` | 47 | **46 bleiben japanisch** („宮城県"); nur 北海道 → Hokkaido | **eigene Iteration** |

Die zwei Verschobenen sind keine Verlegenheit, sondern eine Aufwandsfrage: jede braucht eine
**kuratierte Tabelle mit einer Namenskonvention**, die erst zu entscheiden ist (Krai oder Kray?
Republik im Namen oder nicht? „Prefecture" an jeder japanischen Präfektur oder nur bei 県?). Beide
nützen dann **jeder** Seite des Landes, nicht nur diesem Satz — also gehören sie als eigener
Schritt gemacht und nicht nebenbei.

---

## 2. Der Maghreb: 78 Werte, drei Ausnahmen, und die hat nur das Lesen gezeigt

Die französischen Namen marokkanischer Regionen, algerischer Wilayas und tunesischer Gouvernorate
**sind** die englische Schreibung (Annaba, Batna, Béjaïa, Sétif, Tizi Ouzou, Ariana, Sfax,
Casablanca-Settat). Die Tabelle würde bei zwölf nur die Diakritika entfernen, was keine
Verbesserung ist.

Drei sind es nicht — und **zwei davon tragen den französischen Artikel**, der im Satz zu „the the"
geführt hätte:

```
Alger       → Algiers     die englische Form der Provinz
l'Oriental  → Oriental    sonst „the l'Oriental region"
Le Kef      → Kef         sonst „Le Kef Governorate"
```

Das Ebenenwort je Land, englisch, parallel zu `SUBDIVISION` im Korpus (région / wilaya /
gouvernorat):

```
Oujda is part of the Oriental region.
Administratively, Bab Ezzouar belongs to Algiers Province.
El Kef lies in Kef Governorate.
Sukrah lies in Ariana Governorate.
```

Und **Algier selbst schweigt** — es heißt wie seine Provinz, also greift die Tautologie-Regel aus
Iteration 3.

---

## 3. Polen: 249 von 249

`pl-city-facts` führt `woj` in der polnischen Adjektivform. `localizedRegion` löst sechs der
sechzehn auf, diese sechs **uneinheitlich**: „Warmia-Masuria" (ohne Ebenenwort),
„Kujawsko-Pomorskie" (polnisch gelassen), „Opole Voivodeship" (mit Ebenenwort), „Lubusz",
„Podlasie", „Świętokrzyskie". Zehn bleiben polnisch.

Deshalb eine **kuratierte Zeile je Woiwodschaft**, in der Form englischer Nachschlagewerke, und
das Ebenenwort einheitlich am Satz. Kein Rückfall auf die polnische Form: „Rybnik lies in the
śląskie Voivodeship" wäre halb englisch — fehlt eine Zeile, schweigt die Schicht, und der Wächter
zählt alle 16 durch.

```
Warsaw lies in Masovian Voivodeship.
Administratively, Krakow belongs to Lesser Poland Voivodeship.
Wroclaw is part of Lower Silesian Voivodeship.
Lodz is part of Łódź Voivodeship.
```

**Alle 249 polnischen Sitemap-Adressen sind gedeckt** — die einzige vollständige Fläche neben
Frankreich, Dänemark und Schweden.

---

## 4. Das Ergebnis

| Land | Sitemap | ohne | **mit** | gewonnen |
|---|--:|--:|--:|--:|
| **PL** | 249 | 6,0 % | **100,0 %** | **+234** |
| **MA** | 142 | 14,8 % | **57,0 %** | +60 |
| **DZ** | 282 | 3,9 % | **22,7 %** | +53 |
| **TN** | 102 | 48,0 % | **50,0 %** | +2 |
| **WELTWEIT** | **24.845** | **26,9 %** | **39,0 %** | **+3.013** |

Die Decke im Maghreb ist die Fiche: von 282 algerischen Sitemap-Orten trägt sie 55, von 142
marokkanischen 80. Das ist eine Korpusfrage, keine Abbildungsfrage.

---

## 5. Der Wächter

Von 21 auf **24** Zusicherungen. Die drei neuen zählen voll durch: **alle 78** Maghreb-Einheiten
(49 DZ / 10 MA / 19 TN) mit dem richtigen Ebenenwort, die drei Ausnahmen namentlich, und **alle
16** Woiwodschaften gegen eine geprüfte englische Liste. Zusätzlich geprüft: kein französischer
Artikel im Satz, kein „the the", und die Diakritika bleiben.

**Mutationsgeprüft, sechs Mutationen, fünf gefangen:**

| Mutation | gefangen von |
|---|---|
| Maghreb-Ausnahmen entfernt | 2 Tests |
| alle drei Länder als „région" | 2 Tests |
| DZ und TN vertauscht | 2 Tests |
| Maghreb durch die Exonymtabelle | 2 Tests |
| eine PL-Zeile falsch (`Masovian` → `Mazowieckie`) | „alle 16 … auf Englisch" |
| **PL fällt auf die polnische Form zurück** | **nicht gefangen** |

Die sechste ist **mit den heutigen Daten unerreichbar**: die Tabelle deckt alle 16 Werte, die der
Korpus führt, also feuert der Rückfall nie. Den Zukunftsfall — eine siebzehnte Woiwodschaft nach
einer Reform — fängt die Vollzählung („unbekannte Woiwodschaft"). Das ist kein Loch im Wächter,
sondern eine Mutation ohne Wirkung, und sie steht hier, damit die Lücke benannt ist.

### Zwei eigene Fehler, beide in der Probe

**Mein Maghreb-Finder griff Algier selbst.** Er verglich den Slug mit der **französischen** Form
(„algiers" gegen „Alger": ungleich) und hielt Algier damit für einen Ort, der anders heißt als
seine Einheit — während die Schicht ihn korrekt verschweigt, weil die *englische* Form „Algiers"
ist. „expected undefined to be truthy" war ein Fehler in der Probe, nicht im Satz. Der Finder
fragt jetzt **die Funktion**, statt den Vergleich nachzubauen.

**Und eine Zusicherung aus Iteration 1 war veraltet:** sie verlangte, dass Polen schweigt. Polen
ist seit dieser Iteration gedeckt — der Test war veraltet, nicht falsch. Dasselbe war in
Iteration 2 mit Dänemark passiert. Ein Test, der die *Abwesenheit* einer Fläche festschreibt,
veraltet mit jeder Iteration; er nennt jetzt Indien, wo es kein Korpus gibt.

---

## 6. Was bleibt

| | Seiten | Weg |
|---|--:|---|
| **RU** | 807 | kuratierte 82er-Tabelle, Namenskonvention zu entscheiden |
| **JP** | 327 | kuratierte 47er-Tabelle |
| **lusofone Länder** | ~90 | `div` + `divTipo`, klein |
| **Länder ohne Korpus** | **~13.500** | `city.regionName` aus der Ortsdatenbank |

Die letzte Zeile ist die Wand: IN (2.652), CN (1.585), MX (444), PH (419), ID (404), IR, PK, MY,
UA, VN, TH, CO, ZA, NG, ET, VE, AR und weitere haben **kein** Korpus. admin1 ist für sie
nachgemessen zu ~100 % vorhanden (`/api/map/places` liefert `region` mit), aber `regionName` steht
in **keiner lokalen Tabelle** — der gezeichnete Satz ist offline nicht lesbar.

Nach vier Iterationen, in denen erst das **Lesen des gezeichneten Ergebnisses** zwölf
Fehlabbildungen gefunden hat (Vienne → Vienna, Beja → Béja, Nord → Northern State, ES-Provinz
Madrid → Community of Madrid, Basilicata → Basilicate, Canarias unübersetzt, Päijät-Häme
entakzentuiert, Çanakkale entakzentuiert, Alger, l'Oriental, Le Kef, und sechs schwedische Län in
der Rohform), ist ein Blindflug über 13.500 Seiten nicht zu verantworten. Dieser Schritt braucht
ein Deployment und eine Stichprobe am gezeichneten Text.
