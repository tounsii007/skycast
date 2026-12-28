# VPS-Auslastung und Bot-Abrufe vom 12. und 13. Dezember 2026

**Bingbot war der größte messbare Crawler auf weathervio.com.** Am 12. Dezember lieferte Nginx 71.521 erfolgreiche Seiten-GETs an Bingbot aus. Darunter waren 66.533 verschiedene Pfade. 66.955 Seitenanfragen von Bingbot erreichten einen Upstream. Das waren 26,54 % aller externen Seitenanfragen, die an Next.js gingen. Über sämtliche externen Next.js-Anfragen einschließlich API, Assets und RSC betrug Bingbots Anteil 5,83 %.

## VPS und Container

Fünf Docker-Stichproben am 13. Dezember von 06:43:45 bis 06:44:30 MEZ. 100 % Docker-CPU entsprechen einem vollen vCPU-Kern. Die RAM-Angaben sind die beobachtete belegte Spanne in MiB.

| Container | CPU Median | CPU Maximum | CPU-Limit | RAM / Limit |
|---|---:|---:|---:|---:|
| weathervio-frontend-29 | 83,79 % | 163,03 % | 2 vCPU | 743–999 / 2.000 |
| weathervio-frontend-28 | 70,74 % | 104,49 % | 2 vCPU | 881–1.047 / 2.000 |
| skycast-postgres | 18,24 % | 106,26 % | 2 vCPU | 1.007–1.056 / 1.920 |
| skycast-proxy | 13,19 % | 18,72 % | 1,5 vCPU | 243–271 / 512 |
| weathervio-backend-1 | 5,09 % | 12,59 % | 0,6 vCPU | 281–304 / 960 |
| skycast-api | 4,32 % | 19,45 % | 1 vCPU | 694 / 1.638 |
| skycast-redis | 1,06 % | 4,48 % | 0,3 vCPU | 388–389 / 512 |
| weathervio-warmer-1 | 0,32 % | 0,41 % | 0,4 vCPU | 33–36 / 192 |

- **Host.** Sechs vCPUs, 3.080 von 7.854 MiB RAM verfügbar, 1.657 MiB Swap belegt und 73 GiB freier Plattenplatz. Load Average 2,17 / 2,24 / 2,26. Die historische Messung für den 12. Dezember UTC ergab im Mittel 31,24 % CPU-Zeit außerhalb von Idle und 0,21 % I/O-Wartezeit. Das stärkste gemessene Zehn-Minuten-Intervall erreichte 36,65 % außerhalb von Idle. Der freie Arbeitsspeicher einschließlich freigebbarer Caches fiel in dieser Host-Messreihe bis auf 2,26 GiB.
- **Frontends.** Beide fallen als CPU-Schwerpunkt auf. Ihre cgroups meldeten bei der Abfrage CPU-Drosselung in 3,73 % bzw. 3,79 % der Perioden seit dem letzten Start. In den letzten 24 Stunden protokollierte der Recycle-Job 31 gestaffelte Neustarts nach Laufzeit, davon null wegen seiner RSS-Schwelle. Alle Container mit Healthcheck waren gesund. Die laufenden cgroups und das Kerneljournal meldeten null OOM-Kills im jeweils geprüften Umfang.
- **Redis.** Intern waren 402.651.072 von 402.653.184 Bytes Cache-Limit belegt. Mit `allkeys-lru` wurden seit dem Betriebsstichtag am 12. Dezember rund 984.000 weitere Schlüssel verdrängt. Der Zähler stand insgesamt bei 24,41 Mio. Docker und Redis verwenden unterschiedliche Speichergrenzen.
- **PostgreSQL.** 31 von 100 Verbindungen, zum Abfragezeitpunkt null andere aktive Abfragen und null Lock-Wartefälle. Der CPU-Peak aus den Docker-Stichproben lag bei 106,26 %.

## Wie viel jeder Bot gecrawlt hat

Die Zahlen gelten für `weathervio.com`. Der 12. Dezember ist ein vollständiger Berliner Kalendertag. Der 13. Dezember reicht von Mitternacht bis 06:46:18 MEZ einschließlich. Die vollständige CSV enthält 130 Zeilen für beide Zeitfenster, Standorte und Identitätsgruppen, darunter auch einzelne Anfragen.

| Bot | Identität | 12.12. Requests | 12.12. Seiten-GETs / verschiedene Pfade | 12.12. HTTP 429 | 13.12. Requests / Seiten-GETs |
|---|---|---:|---:|---:|---:|
| Bingbot Desktop | Anbieterpräfix | 76.394 | 71.521 / 66.533 | 0 | 21.766 / 19.848 |
| YandexBot | Anbieter-ASN und überwiegend DNS-bestätigt | 11.582 | 3.551 / 3.548 | 7.961 | 2.895 / 919 |
| Applebot | Anbieterpräfix | 3.563 | 975 / 895 | 2.139 | 1.076 / 290 |
| Googlebot Smartphone | Anbieterpräfix | 2.682 | 2.145 / 2.142 | 0 | 988 / 759 |
| ExaSearchBot | User-Agent | 2.361 | 623 / 623 | 1.735 | 167 / 46 |
| OAI-SearchBot | Anbieterpräfix | 1.996 | 69 / 69 | 1.261 | 1.360 / 61 |
| GoogleOther | Außerhalb publizierter Präfixe | 982 | 11 / 9 | 12 | 385 / 4 |
| PerplexityBot | Anbieterpräfix | 876 | 134 / 117 | 618 | 411 / 86 |
| GoogleOther | Google-ASN | 507 | 6 / 6 | 3 | 184 / 2 |
| facebookexternalhit | Meta-ASN | 359 | 105 / 2 | 247 | 88 / 30 |
| SeznamBot | User-Agent | 97 | 20 / 20 | 67 | 8 / 0 |
| GoogleOther-Image | Anbieterpräfix | 79 | 0 / 0 | 0 | 0 / 0 |
| YandexRenderResourcesBot | DNS-bestätigt | 72 | 0 / 0 | 7 | 15 / 0 |
| elevenlabscrawler | User-Agent | 57 | 15 / 14 | 41 | 379 / 140 |
| ChatGPT-User | Anbieterpräfix | 50 | 19 / 17 | 30 | 5 / 2 |
| DuckDuckBot | Anbieterpräfix | 35 | 7 / 7 | 17 | 0 / 0 |
| Qwantbot | User-Agent | 33 | 7 / 7 | 25 | 12 / 4 |
| Googlebot Desktop | Anbieterpräfix | 23 | 0 / 0 | 0 | 8 / 1 |
| AhrefsSiteAudit | Anbieterpräfix | 16 | 2 / 1 | 1 | 0 / 0 |
| Googlebot-Image | Anbieterpräfix | 9 | 0 / 0 | 0 | 0 / 0 |

### Was hinter den Zahlen steckt

- **Bingbot.** 51.617 erfolgreiche GETs entfielen auf die Pfadfamilie `weather`, 8.289 auf `weather-compare`. Unter den Seitenantworten waren 66.807 `MISS`, 2.126 `HIT`, 2.586 `STALE` und 2 `UPDATING`. Der Bot rief 38 verschiedene Sitemap-Pfade mit HTTP 200 oder 304 ab. Zusätzlich gab es 126 Sitemap-Antworten mit HTTP 410. Sein p95 über alle Antworten lag bei 3.131 ms. In der stärksten Stunde von 23:00 bis 00:00 MEZ kamen 3.427 Anfragen.
- **Googlebot.** Der mobile Bot lieferte fast das gesamte gemessene Seitenvolumen von Googlebot. Seine häufigsten Pfadfamilien am 12. Dezember waren `rain-nowcast` mit 359, `outdoor-weather` mit 308 und `solar-weather` mit 216 erfolgreichen Seiten-GETs. Die präfixbestätigten Smartphone-, Desktop- und Bildvarianten kamen zusammen auf 2.714 Anfragen. Ein weiterer Googlebot-Desktop-Request in einem Google-ASN lag außerhalb der publizierten Präfixe.
- **Yandex.** Die Vorwärts- und Rückwärtsauflösung bestätigte Quelladressen für 11.562 der 11.582 YandexBot-Anfragen vom 12. Dezember und 2.893 der 2.895 vom 13. Dezember. Alle gezählten erfolgreichen YandexBot-Seiten-GETs kamen über bestätigte Adressen. Auf YandexBot, Applebot, OAI-SearchBot und PerplexityBot entfielen am 12. Dezember 68,7 %, 60,0 %, 63,2 % beziehungsweise 70,5 % HTTP 429.
- **KI-Abrufe.** Beim OAI-SearchBot waren 525 RSC-Antworten erfolgreich und 1.075 RSC-Anfragen erhielten HTTP 429. Der Bot hatte 65 Seitenanfragen mit Upstream. PerplexityBot hatte 110 Seitenanfragen mit Upstream. ChatGPT-User wird als nutzerinitiierter Abrufdienst geführt. Für den GPTBot-User-Agent gab es in beiden Fenstern zusammen einen Request von außerhalb der veröffentlichten Präfixe, mit HTTP 403. Für ClaudeBot, Claude-SearchBot und Claude-User gab es null erkannte Anfragen.
- **HeadlessChrome und weitere Kennungen.** HeadlessChrome stellte am 12. Dezember 11.199 Anfragen, darunter 8.468 erfolgreiche Asset-Anfragen und 2.713 Seitenantworten mit HTTP 403. Es gab null erfolgreiche Seiten-GETs. Der YisouSpider-User-Agent stellte 1.098 Anfragen mit 946 erfolgreichen Asset-Antworten und null erfolgreichen Seiten-GETs. Die vollständige Tabelle weist alle erfassten Kennungen, Identitäten, Request-Arten und Statuscodes aus.

## Last und Fehler im Verhältnis zum Gesamttraffic

| Messwert für weathervio.com | 12.12. | 13.12. bis 06:46 MEZ |
|---|---:|---:|
| Nginx-Anfragen gesamt | 2.944.705 | 838.462 |
| Erkannte externe Bots und Tools | 114.294 | 33.356 |
| Requests mit passendem offiziellem Präfix | 85.725 | 25.615 |
| Erfolgreiche Seiten-GETs der erkannten Bots und Tools | 79.233 | 22.197 |
| Externe Seitenanfragen mit Next.js-Upstream | 252.240 | 71.242 |
| HTTP 429 gesamt | 1.085.797 | 292.279 |
| HTTP 429 für erkannte Bots und Tools | 14.246 | 4.209 |
| HTTP 5xx gesamt | 53.702 | 14.487 |
| HTTP 5xx auf externen Anfragen | 1.773 | 739 |

Von den 53.702 HTTP-5xx-Antworten am 12. Dezember waren 51.649 interne `/api/climate`-Antworten mit HTTP 503 und weitere 280 interne `/api/v1/om/forecast`-Antworten mit HTTP 503. Die externen Fehler lagen überwiegend bei `/api/grid` und `/api/air`. 1.025.263 externe 429-Antworten am 12. Dezember trugen eine Nginx-Ablehnungsmarkierung. Auf erkannte Bots und Tools entfielen 1,31 % aller 429-Antworten.

## Messumfang

Die Auswertung las die Nginx-Access-Logs vom 11., 12. und 13. Dezember UTC über die passenden Zeitgrenzen. Insgesamt waren 3.891.634 Zeilen auswertbar. Bei 229 weiteren Zeilen passte das erwartete Format nicht vollständig. Die öffentlichen Alias-Domains von Weathervio trugen 493 bzw. 150 erkannte Bot- oder Tool-Anfragen bei. Für die konfigurierten WetterGetter-Produktionshosts enthielt das Zeitfenster null Requests.

Als erfolgreicher Seiten-GET zählt ein GET mit HTTP 200 und Antwortdaten auf einem Seitenpfad. Die Ermittlung nutzt URL und RSC-Markierung aus dem Access-Log. Der Content-Type steht im Produktionslog nicht zur Verfügung. 304, Sitemaps, Assets, API und RSC sind separat erfasst. Unterschiedliche Seitenpfade werden ohne Query gezählt. Identität basiert auf passenden User-Agents und den dokumentierten Anbieterpräfixen, auf DNS bei Yandex oder auf den in der Tabelle angegebenen schwächeren Signalen. Automatisierter Traffic mit gewöhnlichen Browser-Kennungen bleibt in den allgemeinen Traffic-Zahlen enthalten und lässt sich aus dieser Quelle keinem einzelnen Bot sicher zuordnen. Die CPU-Anteile je Container sind Stichproben. Nginx-Upstream-Zähler messen Anfragen und erlauben keine direkte Zuordnung von CPU-Zeit zu einem Bot.

[Bot-Tabelle für Excel](bots.csv) · [Nginx-Aggregate](nginx-bots.json) · [Fehler, Upstreams und Yandex-DNS-Prüfung](nginx-last-und-fehler.json)
