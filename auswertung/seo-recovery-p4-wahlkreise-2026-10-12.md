# P4: Wahlkreise sind keine Orte — und sie hatten indexierbare Wetterseiten

Stand: 12.10.2026 · Code auf `main`, **nicht ausgeliefert** · Vorbefund:
[seo-recovery-url-kollisionen-2026-10-11.md](seo-recovery-url-kollisionen-2026-10-11.md) § 4.2

---

## 1. Der Befund

Am 11.10. fiel auf, dass `/weather/canada/york-south-weston` eine indexierbare, selbst-kanonische
Wetterseite ist, im Sitemap geführt, mit der H1 „Weather in York South–Weston, Canada".
`York South—Weston` ist ein kanadischer **Bundeswahlkreis**. Abschnitt 3.8 des Auftrags nennt
genau diesen Fall.

**Keine der bestehenden Regeln erkennt sie.** Sie sind nicht nummeriert
(`isNumberedDistrictSlug`), nicht positional (`GENERIC_DISTRICT_SLUGS`), und die
Himmelsrichtungsregel trifft nur vier von ihnen zufällig — `scarborough-southwest` und
`scarborough-centre` fallen durch, weil die Wortliste „southwest" und „centre" gar nicht enthält.

---

## 2. Wie die Liste entstanden ist

Der Vorbericht hat das Risiko eingeschätzt: *„gering, wenn per **Liste**; **hoch**, wenn per
Namensmuster"* — ein Muster auf „Name–Name" hätte Sarrià-Sant Gervasi, Horta-Guinardó,
Sants-Montjuïc (Barcelona-Bezirke), Stoke-on-Trent und Newcastle-under-Lyme getroffen. Dies ist
die Liste, in fünf Schritten:

1. **Beide amtlichen Einteilungen** geholt — 2025 (343 Wahlkreise) *und* 2013 (338). Beide, weil
   die Ortsdatenbank die **alten** Namen trägt: `spadina-fort-york` heißt seit 2025
   „Spadina—Harbourfront", und die Seite steht unter dem alten Namen.
2. Die Namen **entfernt, die zugleich echte Orte sind** — Victoria, Halifax, Kelowna, Guelph,
   Oshawa, Delta, Milton, Sherbrooke, Québec, Gatineau, Lethbridge, Prince Albert, Charlottetown
   und rund vierzig weitere. Übrig: 307 Namen, 303 verschiedene Slugs.
3. Mit der **echten `slugify` des Repos** gegen die **359 kanadischen Slugs des Live-Sitemaps**
   geschnitten (sieben `cities`-Chunks, sequenziell geholt). → **20 Treffer**.
4. Alle 20 **live abgerufen**, Titel, H1, `robots` und Canonical gelesen.
5. Die Treffer **von Hand geprüft**.

### Was Schritt 4 ergab

| | |
|---|--:|
| indexierbar (kein `robots`-Meta) | **16** |
| schon `noindex, follow` | **4** |
| **davon im Sitemap** | **alle 20** |

Die vier schon gesperrten — `don-valley-east`, `don-valley-north`, `don-valley-west`,
`scarborough-north` — standen **trotzdem im Sitemap**. Das ist ein eigener Mangel: ein `noindex`
im Sitemap ist genau die Widersprüchlichkeit, die eine Indexprüfung bemerkt.

### Was Schritt 5 ergab: zwei der 16 sind keine Wahlkreise

```
ahuntsic-cartierville        Montrealer ARRONDISSEMENT mit eigenen Einwohnern
rosemont-la-petite-patrie    ebenso
```

Beide tragen denselben Namen als Wahlkreis **und** als Verwaltungsbezirk. Der Bezirk ist der
ältere und der, nach dem Menschen suchen. **Sie bleiben indexierbar**, und der Wächter pinnt sie
namentlich — eine Regel, die sie mitnimmt, kostet zwei richtige Seiten.

---

## 3. Was gebaut wurde

`web/src/lib/seo/electoral-districts.ts` — **18 ausdrückliche Einträge**, Schlüssel ist
`<Ländercode>/<Slug>`: die 14 indexierbaren Wahlkreise plus die vier schon gesperrten, damit auch
die aus dem Sitemap fallen.

Zwei Griffe, weil einer nicht reicht:

* **`cityIndexRobots`** prüft die Liste **zuerst** — aus demselben Grund wie bei den positionalen
  Labels: diese Zeilen tragen sechsstellige Einwohnerzahlen (die Bevölkerung des *Wahlkreises*)
  und würden jede Wertprüfung passieren.
* **Der Städte-Sitemap** filtert die Pfade. Er kommt direkt aus der Java-Seite
  (`/places/indexable-city-paths`), die die Regel nicht kennt — ohne diesen Filter blieben die
  URLs drin, genau wie heute bei den vier schon gesperrten.

### Drei bewusste Festlegungen

**Kein Feature-Code.** Die Himmelsrichtungs- und die Generikregel verlangen `PPLX`, weil ihre
Namen ambig sind („Old Town" ist eine Stadt in Maine). Hier ist der Schlüssel Land **plus** Slug
und jeder Eintrag handgeprüft. Das ist die sicherere Konstruktion, und zwar messbar: der
Feature-Code ist von außen **nicht prüfbar** — `/api/map/places` liefert ihn nicht (gemessen:
`name, countryCode, lat, lon, pop, region`, kein `featureCode`, kein `slug`). Eine Regel, die
still an ihm hängt, wäre nicht nachprüfbar.

**Keine Umleitung.** 301 wäre endgültiger als `noindex` und müsste auf ein Ziel zeigen, das es
nicht gibt — ein Wahlkreis hat keinen Ort, der ihn ersetzt.

**Ohne Ländercode greift die Regel nicht.** Fail-**open**, und das ist hier richtig: ein Aufrufer
ohne Ländercode weiß nicht, welchen Ort er meint.

---

## 4. Der Wächter

`electoral-districts.guard.test.ts`, 11 Zusicherungen in fünf Blöcken. Er prüft ausdrücklich die
drei Arten, auf die diese Regel grün aussehen und trotzdem wirkungslos sein kann:

* **die Kette, nicht das Prädikat**: `primaryCityRobots` → `cityDataRobots` → `cityIndexRobots`.
  Verliert sie den Ländercode unterwegs, ist `isElectoralDistrict` richtig und die Seite trotzdem
  indexierbar.
* **die zwei Arrondissements** namentlich als indexierbar.
* **die Verdrahtung im Sitemap-Weg** am Namen, nicht an der Aufrufzeile (die festgenagelte
  Klammerform hat in diesem Repo schon zweimal eine Erweiterung als Defekt gemeldet).

**Mutationsgeprüft:**

| Mutation | gefangen von |
|---|---|
| Tor in `robots.ts` entfernt | „über primaryCityRobots noindex" + „sechsstellige Einwohnerzahl" |
| Ländercode ignoriert, nur Slug verglichen | „greift nicht in anderen Ländern" |
| Sitemap-Filter nicht angewandt | „ist im Sitemap-Weg wirklich verdrahtet" |
| die zwei Arrondissements mit in die Liste | „genau die achtzehn" + „lässt die zwei … indexierbar" |

---

## 5. Zwei weitere P4-Punkte, geprüft und richtiggestellt

### 5.1 `POSTGRES_POOL_MAX` ist **kein** widersprüchlicher Vorgabewert

Mein Deploy-Bericht von heute Vormittag schrieb: „`POSTGRES_POOL_MAX` steht in derselben
Compose-Datei einmal auf `10` (Zeile 176) und einmal auf `6` (Zeile 497)". Nachgelesen sind das
**zwei verschiedene Dienste**:

| Zeile | Dienst | Vorgabe | passend zu |
|---|---|--:|---|
| 176 | `api` (Java, Hikari) | 10 | `application.yml` `${POSTGRES_POOL_MAX:10}` |
| 497 | `wetter-getter` (eigenes Produkt, node-pg) | 6 | `db.ts` `?? 6` |

Beide Vorgaben sind für ihren Dienst richtig. **Der echte Mangel ist ein anderer:** eine einzige
Variable steuert zwei Dienste mit verschiedenem Bedarf, und die Produktion setzt sie (sie ist eine
der sieben `env-drift`-Überschreibungen ohne Erlaubnislisteneintrag) — also gilt **ein** Wert für
beide. Dazu kommt, dass `.env.example` 40 nennt und `web/.env.example` 24.

**Nicht geändert, und zwar bewusst:** getrennte Namen (`API_POSTGRES_POOL_MAX` /
`WETTERGETTER_POSTGRES_POOL_MAX`) bräuchten eine Rückfallkette, damit die bestehende
Produktionseinstellung nicht still aufhört zu wirken — und das ist eine Änderung, deren Wirkung
sich erst beim Deployment zeigt. Das gehört angesagt, nicht nebenbei gemacht.

### 5.2 Der Sitemap-Wächter, der nie gelaufen ist

`deploy/sitemap-watch.py` prüft „bietet das Live-Sitemap weiterhin nur indexierbare,
selbst-kanonische 200er?" — und hätte die vier `noindex`-Wahlkreise im Sitemap genau so gemeldet.
Er ist nach dem Deployment nicht gelaufen (steht im Deploy-Bericht als offen). Dieser Befund ist
der Beleg, dass er gebraucht wird.

---

## 6. Offen

* **Die anderen Länder sind nicht geprüft.** Kanada fiel auf, weil ein Fall im Auftrag stand.
  Dieselbe Frage gilt für britische Wahlkreise, französische Kantone, deutsche Wahlkreise — jeweils
  dieselbe Methode: amtliche Liste, Schnitt gegen die Sitemap-Slugs, Handprüfung. Das ist je Land
  eine Iteration.
* **Die Wirkung ist erst nach einem Deployment messbar**, und die URLs verschwinden erst aus dem
  Index, wenn Google sie neu crawlt.
