# DB-Analyse — Rohdaten (Postgres `skycast`)

> **Historischer Datenbank-Snapshot:** Die aktuelle Freigabe nutzt 2.000 Einwohner für primäre
> Stadtseiten, 50.000 für sekundäre Stadtseiten und höchstens 20.000 Compare-Paare. Nur Englisch
> ist veröffentlicht. Die folgenden Counts sind keine aktuelle Indexprognose.

Erhoben per `docker exec skycast-postgres psql -U skycast -d skycast` gegen den laufenden
Container (`postgres:17-alpine`, healthy, `127.0.0.1:5432`). Stand: siehe Git-Commit-Datum.

**Indexierbar-Definition (Sitemap):** distinkte `(country_code, slug)`, `NOT is_shadowed`,
`population >= 1` — exakt wie `indexableCityPathCount()` in `web/src/lib/db/seo.ts` (partieller
Index `places_indexable`). **Seiten-Ebene** erlaubt zusätzlich jede Einwohnerzahl in den 229
Voll-Index-Ländern (`FULL_INDEX_COUNTRIES` in `locations.ts`, `cityIsIndexable`).

## Kern-Counts

| Kennzahl | Wert |
|---|---:|
| Orte gesamt (`places`) | 7.392.043 |
| davon shadowed (falten auf Kanonisch) | 1.944.210 |
| nicht-shadowed | 5.447.833 |
| nicht-shadowed mit Einw. ≥ 1 (Zeilen) | 427.726 |
| **Distinkte auflösbare Stadt-Seiten** `(cc,slug)`, jede Einw. | **4.516.789** |
| **Seiten-Ebene indexierbar** (Einw. ≥ 1 ODER Voll-Index-Land) | **3.683.213** |
| **Sitemap-indexierbar** (Einw. ≥ 1, dedupliziert) | **410.869** |
| noindex-Platzhalter (Einw. = 0, Nicht-Voll-Index) | 833.850 |
| Länder (`countries`) | 252 |
| Länder mit ≥ 1 indexierbarer Stadt | 248 |
| Regionen (`regions`) | 3.865 |
| Exonym-Aliase (`place_aliases`) | 87.720 |
| Voll-Index-Länder | 229 |

## Populations-Stufen (distinkte indexierbare `(cc,slug)`)

| Floor | Distinkte Städte |
|---|---:|
| Einw. ≥ 1 | 410.869 |
| Einw. ≥ 500 | 182.532 |
| Einw. ≥ 5.000 | 66.735 |
| Einw. ≥ 50.000 | 12.178 |
| Einw. ≥ 100.000 | 6.161 |
| Einw. ≥ 1.000.000 | 562 |

## Top-Länder — Sitemap-indexierbar (Einw. ≥ 1)

MX 67.799 · IT 46.984 · FR 33.206 · ES 31.508 · US 20.482 · DE 14.214 · AT 12.606 ·
AU 12.080 · RO 9.662 · PE 8.379 · YE 7.620 · TR 7.516 · UA 7.436 · IN 6.749 · HR 6.641 ·
GB 6.314 · CZ 5.900 · GR 5.821 · CI 5.742 · RU 5.718 · BR 5.385 · SI 5.344 · CH 5.012 ·
PL 4.097 · CA 3.736 · NL 3.636 · PH 3.457 · PT 3.303 · IR 3.224 · CN 3.205

## Top-Länder — Seiten-Ebene indexierbar (volle Siedlungstiefe)

FR 618.653 · ES 356.356 · DE 168.450 · IT 164.876 · MX 126.037 · PK 114.794 · US 106.486 ·
RU 100.159 · GB 99.133 · CH 58.992 · IR 56.571 · NP 54.098 · YE 48.942 · NG 46.168 ·
IE 45.412 · TH 43.255 · BR 40.187 · AT 40.075 · MA 38.941 · MM 38.625 · KR 36.683 ·
PL 34.047 · BD 33.601 · PE 32.713 · JP 32.684

## Gegatete Giganten (Einw. ≥ 1-Gate)

| Land | Seiten gesamt | indexierbar | noindex | noindex-Anteil |
|---|---:|---:|---:|---:|
| CN China | 355.104 | 3.064 | 352.040 | 99,1 % |
| IN Indien | 323.872 | 6.626 | 317.246 | 98,0 % |
| ID Indonesien | 143.273 | 520 | 142.753 | 99,6 % |

CN+IN+ID = **812.039** der 833.850 noindex-Platzhalter (**97,4 %**).

## Alle Nicht-Voll-Index-Länder mit noindex-Platzhaltern (21)

CN 352.040 · IN 317.246 · ID 142.753 · PG 10.970 · SB 2.391 · FJ 1.960 · VU 1.867 ·
GP 1.299 · MQ 1.116 · RE 680 · NC 638 · WS 226 · VI 196 · AG 136 · GU 99 · CW 83 ·
YT 76 · MP 33 · MC 16 · EH 14 · KI 11

(Neben den drei Giganten nur kleine Pazifik-/Karibik-Territorien.)
