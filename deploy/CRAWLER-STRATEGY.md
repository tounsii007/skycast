# Weathervio · Crawler, SEO, GEO und AEO

Stand 13. Dezember 2026. Der Änderungskandidat liegt im Arbeitsbaum. Die Produktionsprüfungen lesen den öffentlich ausgelieferten Stand. Dieser Bericht erteilt keine Freigabe zur Veröffentlichung.

## Ausgangslage und Änderungen

| Schicht | Vorher | Änderung |
| --- | --- | --- |
| robots.txt | Next und Nginx enthielten getrennte, manuell gepflegte Kopien. Die Wildcard sperrte die gesamte API einschließlich der Bildressourcen. Einige Gruppen wurden im HTTP-Filter anders behandelt. | Der [Crawler-Katalog](../web/src/lib/seo/crawler-policy.json) steuert beide Fassungen. Die Edge-Datei bleibt bei einem App-Ausfall erreichbar. Die API und Suchparameter bleiben ausgeschlossen. Öffentliche Fotos unter `/api/photo/` sind abrufbar. Der Sitemap-Verweis bleibt auf `/sitemap.xml`. |
| Next.js Proxy | Die Middleware regelte Sprachpfade und Weiterleitungen. Next verwendete eine eigene UA-Liste für das Streaming der Metadaten. | Sprachrouting, Kanonisierung, Indexierungsregeln, Sitemap-Routen und strukturierte Daten behalten ihre bisherigen Pfade. Next liefert Titel, Canonical, hreflang, Open Graph und Twitter Cards im initialen Head jeder HTML-Variante aus. Damit enthält auch eine von einem Browser gefüllte Nginx-Cachekopie die Vorschau-Metadaten. |
| Nginx UA-Regeln | `$heavy_bot`, `$block_ua`, `$aiopen_key`, `$applebot_key`, `$ahrefs_key` und Headless-Regeln bezogen sich auf unterschiedliche Namenslisten. Generische Teilstrings und eine registrierte Claude-Kontaktadresse konnten mit Produkttokens kollidieren. Einzelne gesperrte robots-Tokens fehlten in HTTP-Sperren. | Die generierten Maps erkennen den Produktnamen an Grenzen und geben Trainings- und Sammelkennungen Vorrang. `Claude-SearchBot` und `Claude-User` sind auch mit Kontaktadresse erreichbar. Unbekannte Bot-Kennungen werden gedrosselt. Teilstrings wie `GPT`, `AI` oder `Claude` lösen allein keine Sperre aus. |
| Nginx Netzregeln | Microsoft- und Google-Sammelnetze erhielten eine Ausnahme von Teilen des Lastschutzes. Microsofts Renderer-Liste war statisch. Cloud-Netz- und Langzeitregeln galten zusätzlich. | Die Google-Ausnahme für HTML und Sitemaps setzt eine passende Bot-Kennung und einen Treffer in veröffentlichten Crawler-Präfixen voraus. Die Headless-Ausnahme für Google, Bing und Ahrefs setzt deren Feed voraus. Die CDN- und Browser-Header liefern keinen Identitätsnachweis. Die vorhandenen Netzsperren, Scannerregeln, Cloud-Drossel und Langzeitregeln bleiben aktiv. Verifizierte Bots überspringen die unspezifische Cloud-Drossel und die Content-Netzsperre, während die separaten Scannerregeln weiterhin greifen. |
| Wetter- und private APIs | Die Edge verbarg Spring-Stammrouten für `places`, `push`, `seo`, `stats`, `vitals` und `feedback`. Der öffentliche Proxy reichte weitere Spring-Routen an die API durch. Der Spring-Bucket pro IP, der interne Token-Filter, die LLM-Authentifizierung und die Node-Kostenbudgets waren bereits vorhanden. | Am öffentlichen Proxy liefern auch `/api/v1/{om,ext,tiles,llm,hero-images}` unmittelbar 404. Die SSR-Dienste nutzen die bestehenden privaten Docker-Pfade. Die regulären Wetter-APIs und die öffentlichen App-Funktionen bleiben erreichbar und erhalten IP- und Bot-Budgets. Copilot erhält die Edge-API-Drossel zusätzlich zu seinen App-internen Guards. |
| Docker, CDN, WAF | Compose veröffentlicht den TLS-Proxy und nutzt private Netze für die Anwendungsdienste. Nginx überschreibt die Client-IP-Header. Der Scan-Schutz arbeitet mit Pfaden, UA-Mustern, Netzlisten und Fail2ban-Konfiguration im Repository. | Das Compose-Netzwerk bleibt bestehen. Der VPS-Konfigurationstest lädt die tatsächlich gemounteten Laufzeitlisten mit. CI verwendet das gebaute Proxy-Image mit Brotli. Im Repository liegt keine verwaltete externe CDN- oder WAF-Konfiguration vor, und Kontoregeln wurden nicht geprüft. |
| GEO und AEO | Die Seite bietet SSR-Wetterdaten, Quellenhinweise, JSON-LD, ein Sprachalternativen-Netz und `/llms.txt`. | `/llms.txt` ergänzt die stabilen Einstiege für Reise-, Strand-, Ski-, Berg- und Surf-Wetter sowie deutsche und französische Berlin-Prognosen. Der Verweis dient der Orientierung. Für Google-Suchantworten bleiben crawlbare HTML-Inhalte und vorhandene Suchsignale maßgeblich. [Google-Leitfaden für generative Suchfunktionen](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) |

### Suchzugriff und Trainingssteuerung

- Googlebot einschließlich Bilder, News und Video, Bing, DuckDuckGo, Qwant, Seznam, Yandex und Apple bleiben für öffentliche Inhalte zugelassen. DuckAssistBot erhält das KI-Suchbudget. Brave dokumentiert eine Websuche ohne eindeutig ausgezeichneten Crawler-UA. Die beobachtete Kennung `Bravebot` erhält deshalb begrenzten, unverifizierten Zugriff. [Google-Crawler](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers), [Brave Search](https://search.brave.com/help/brave-search-crawler), [DuckAssistBot](https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot)
- OpenAI, Anthropic, Perplexity und Amazon haben eigene Such- und Nutzerabruffunktionen. Die bekannten Trainingsprodukte werden abgewiesen. Nutzerabrufer können robots-Regeln anders behandeln als automatische Crawler. Die HTTP-Zugriffskontrollen und Rate Limits gelten für beide. [OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler), [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers), [Amazon](https://developer.amazon.com/docs/amazonbot/amazonbot)
- `Applebot-Extended` und `Google-Extended` erhalten eigene `Disallow: /`-Gruppen. Sie sind Richtlinientokens. Die HTTP-Suche bleibt erreichbar. Google-Extended steuert Training und Grounding außerhalb der Google-Suche. Für generative Funktionen innerhalb der Suche gibt es eine eigene Search-Console-Einstellung. Das Google-Extended-Opt-out reduziert entsprechend die Eignung als Quelle für andere Google-KI-Produkte wie die Gemini-App. [Applebot](https://support.apple.com/en-sg/119829), [Google-Extended](https://developers.google.com/crawling/docs/google-extended), [Google-KI-Nutzungseinstellungen](https://developers.google.com/search/docs/fundamentals/gen-ai-controls)
- Exa bestätigt die Rolle von `ExaSearchBot` als Suchcrawler. Exa dokumentiert HTTP-Message-Signaturen nach RFC 9421. Die aktuelle Edge prüft diese Signaturen noch nicht und hält alle Exa-Kennungen bei einem eigenen Budget von fünf Requests pro Minute. [Exa Crawler](https://crawler.exa.ai/)
- Meta-Linkvorschauen bleiben erreichbar. `Meta-ExternalFetcher` ist separat als Nutzerabruf erfasst. FacebookBot und Meta-ExternalAgent fallen unter die Datensammel- und Trainingssperre. [Meta-Webcrawler](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/)

### Lastschutz

| Anfragen | Dauerbudget | Zusatzregeln |
| --- | --- | --- |
| Klassische Suche | 120 HTML-Anfragen pro Minute pro Anbieter und Identitätsstufe, Burst 20 | Verifiziertes Google behält die bestehenden HTML- und Sitemap-Ausnahmen. |
| KI-Suche und Nutzerabrufe | 15 pro Minute pro Anbieter und Identitätsstufe, Burst 8 | Amazon und Exa teilen sich je Anbieter ein eigenes engeres Kontingent von 5 pro Minute, Burst 5. |
| Applebot | 5 pro Minute pro Identitätsstufe, Burst 5 | Bewusst niedrig wegen der im alten Nginx dokumentierten hohen Crawl- und Renderlast. |
| Linkvorschauen | 60 pro Minute pro Anbieter, Burst 12 | Öffentliche Seiten und Vorschauressourcen. |
| Ahrefs-Audit und -Index | Gemeinsam 10 pro Minute pro Identitätsstufe, Burst 10 | AhrefsSiteAudit bleibt für das eigene Audit erreichbar. AhrefsBot wird mit demselben Budget behandelt. |
| Unbekannte deklarierte Automation | Gemeinsam 30 pro Minute, Burst 8 | Weitere 60 pro Minute pro IP für nicht verifizierte Kennungen, auch beim Wechsel der Bot-Namen. |
| Öffentliche Wetter-API in Spring und kostenträchtige Next-Endpunkte | Zusätzlich 12 pro Minute pro Bot-IP und 24 pro Minute pro Anbieter und Identitätsstufe | Allgemeine IP-, Anwendungs- und Kostenbudgets gelten weiterhin. Die privaten Provider-Relays werden vorher abgefangen. |
| HTML-Rendering | Zusätzlicher Deckel von zwölf gleichzeitigen Anfragen pro IP | Der gemeinsame bestehende Renderdeckel, der Cloud-Deckel und der Langzeitschutz bleiben als übergreifende Schutzmaßnahmen bestehen. |

Der alte HTML-Ansatz verwendete 2 Anfragen pro Sekunde für mehrere Crawler-Gruppen, zusätzlich 30 pro Minute für erlaubte KI-Familien, 10 pro Minute für Ahrefs und 5 pro Minute für Apple. Je nach UA galten allgemeine Edge- und HTML-IP-Limits von 30 beziehungsweise 60 pro Sekunde. Die neuen Schlüssel trennen Anbieter und verifizierte Identitäten von behaupteten User-Agents. Alle neu erzeugten temporären Edge-Ablehnungen liefern HTTP 429 mit `Retry-After: 15` Sekunden. Eine vom Upstream angegebene Wartezeit hat Vorrang.

Der gemeinsame Edge-Cache mit Cache-Lock und Stale-Verhalten nutzt dieselben Schlüssel für Browser und Bots. Die vorhandenen Redis-, ISR-, Daten-, JVM- und Provider-Caches werden weiterhin genutzt. Es gibt keinen Bot-spezifischen Wetter-Fetch und keinen zusätzlichen Cache-Key pro User-Agent. Initiales Rendern bei Cache-Miss wartet jetzt auf den Head. Eine belastbare TTFB-Auswirkung unter Produktionslast ist erst mit einem Vergleich der Produktionsfenster messbar.

## Verifizierung und Betrieb

Die Installationsbasis nutzt 18 Identitätsgruppen mit veröffentlichten Anbieterlisten, einschließlich Qwant, Seznam und CCBot. Google und Anthropic enthalten mehrere Produktrollen. Ein Präfixtreffer weist den Anbieternetzbezug nach. Bei einem gemeinsamen Feed bleibt die genaue Produktrolle anhand des UA deklariert. Yandex wird offline per PTR, exakter Domain-Grenze und anschließendem A- oder AAAA-Rückweg verifiziert. Exa, Brave und Linkvorschau-Kennungen ohne integrierten Nachweis bleiben im begrenzten UA-Kontingent. [Google-Präfixe](https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests), [Bing-Präfixe](https://www.bing.com/webmasters/help/how-to-verify-bingbot-3905dc26), [Qwant](https://help.qwant.com/hc/en-us/articles/51146433634833-The-Qwant-bot-QwantBot-and-the-robots-txt-file), [Seznam](https://o-seznam.cz/napoveda/vyhledavani/en/seznambot-crawler/), [Yandex](https://yandex.ru/support/webmaster/en/robot-workings/check-yandex-robots.html?lang=en), [Ahrefs](https://ahrefs.com/robot/), [Common Crawl](https://commoncrawl.org/ccbot)

```bash
python3 deploy/crawler-policy.py --check
python3 deploy/crawler-identities.py --directory ./runtime
python3 deploy/crawler-identities.py --directory ./runtime --dns-only --yandex-ip OBSERVED_CLIENT_IP
docker exec skycast-proxy nginx -t
```

Der Import validiert die HTTPS-Quellen und die Präfixgröße. Jede Liste wird atomar ersetzt. Fehlerhafte oder stark geschrumpfte Feeds behalten ihre letzte gültige Fassung. Der Import meldet Fehler über einen Exitcode und lädt Nginx nicht selbst neu. Der optionale Yandex-Aufruf ersetzt seine geprüfte Adressmenge durch die übergebenen Kandidaten. Übergebe bei einer Aktualisierung alle aktuell beobachteten Yandex-Adressen. Halte die Feed-Aktualisierung und den Nginx-Reload im selben Wartungsablauf. Der vorhandene Google-Job verwendet ebenfalls `google-nets.map`. Lege beim Einrichten des regelmäßigen Imports je Feed einen verantwortlichen Schreibjob fest.

### Monitoring

```bash
python3 deploy/crawler-report.py \
  --start 2026-12-13T00:00:00+00:00 --end 2026-12-14T00:00:00+00:00 \
  --edge logs/nginx/access-2026-12-13.log \
  --provider-logs logs/api/app-2026-12-13.log
```

Das JSON enthält je Bot-Kennung, Kategorie und Identitätsstufe die Anfragen, Statuscodes, Blockierungen, 429-Ereignisse, Rate- oder Verbindungsablehnungen am Edge, Cache-Hits, Cache-Wiederverwendung, mittlere Latenz, p95, Edge-Upstream-Versuche und direkte Spring-Requests. Die Liste `direct_spring_provider_calls` verbindet Provider-Logs über eine vom Edge gesetzte Korrelations-ID. Die bestehende Spring-Protokollierung enthält standardmäßig langsame und fehlgeschlagene Provider-Aufrufe. Für ein kurzes Messfenster mit vollständiger Spring-Provider-Protokollierung kann der Logger `com.weathervio.api.observability.UpstreamLatencyInterceptor` auf DEBUG gestellt werden. Verwende dann `--provider-debug`. `--provider-timezone` setzt bei Bedarf die Logzeitzone. Transportrückversuche unterhalb des Interceptors und Next-SSR-Aufrufe ohne durchgängige Korrelation sind pro Bot nicht vollständig messbar.

Die KI-Referral-Zählung umfasst erfolgreiche HTML-GETs mit erkanntem Referer-Host, etwa ChatGPT, Claude, Perplexity oder Gemini. Sie zählt Requests. Fehlt der Referer oder lässt er sich wegen einer Weiterleitung nicht mehr zuordnen, bleibt die Quelle offen. Das Zugriffslog speichert dafür lediglich den Anbieternamen.

### Rollback

1. Sichere vor einer Freigabe die aktive vollständige Nginx-Konfiguration, den bereitgestellten Release-Commit und die laufenden Web-Image-Digests. Lege eine Kopie der Runtime-Maps außerhalb des Include-Verzeichnisses ab. Vor der lokalen Bearbeitung wurden die Ausgangsdateien und SHA-256-Prüfsummen unter `.validation-cache/crawler-strategy-baseline` gesichert.
2. Prüfe den Kandidaten mit dem gebauten Linux-Proxy-Image, den real eingesetzten Volumes und einer Testinstanz. Halte für Google und Bing gültige Listen bereit. Prüfe dort HTML 200, robots.txt, zentrale Weiterleitungen, Sitemap-Dateien, öffentliche Wetterseite, Bild und den privaten 404-Pfad.
3. Verwende für eine freigegebene Änderung den bestehenden Deploy-Ablauf mit `nginx -t` und Proxy-Recreate. Durch das dateiweise Bind-Mount kann ein Reload nach einem Git-Dateiaustausch die alte Inode lesen. Prüfe anschließend die öffentliche Smoke-Matrix und `verified`-Zeilen im Zugriffslog.
4. Rolle bei reproduzierbaren Crawl-Sperren, steigenden 5xx-Raten oder höherer Origin-Last Edge-Konfiguration und Web-Image gemeinsam auf die gesicherte Version zurück. Stelle die Laufzeitlisten aus der Sicherung wieder her, validiere Nginx und erstelle den Proxy aus den wiederhergestellten Mounts neu. Prüfe danach erneut robots.txt, XML, 200/404 und Cache-Hit. Bereits von Crawlern gecachte robots-Antworten können verzögert auslaufen.

## Ergebnisse und offene Punkte

```bash
node deploy/crawler-smoke.mjs --origin https://localhost:8080 --local-ca deploy/certs/fullchain.pem --matrix
node deploy/crawler-smoke.mjs --origin https://weathervio.com --baseline
```

| Prüfung | Beobachtung |
| --- | --- |
| Lokaler Kandidat | 104 von 104 Crawler-Zeilen und 49 von 49 HTTP- und Inhaltsprüfungen erfolgreich. Enthalten sind drei Berlin-Sprachvarianten, fünf Themen-Hubs und ihre Detailbeispiele, Sitemap-Index und Stichproben aus Core-, Reise- und Berg-Sitemaps, JavaScript, CSS, Bilder, Canonical und hreflang, noindex, Weiterleitung sowie die sieben Linkvorschau-Dienste. |
| Lokale Regressionen | 372 Vitest-Tests in 20 Dateien und fünf Python-Tests erfolgreich. TypeScript, Lint, Compose-Validierung und der Generator-Abgleich wurden geprüft. |
| Cache und Last | Die deutsche Berlin-Seite lieferte 200 bei MISS und danach 200 bei HIT für Twitterbot. Der Edge meldete beim MISS einen Web-Upstream und beim HIT keinen Upstream. Im isolierten Lauf lagen zwischen Anfragebeginn und Headern rund 6,3 Sekunden beim MISS und 2 ms beim HIT. Diese Werte enthalten lokale Next-Entwicklungskompilierung. Die Produktions-Performance bleibt separat zu messen. |
| Schutz und Spoofing | Die acht internen URLs lieferten 404. Ein Googlebot-String mit gefälschten IP-Headern und Browser-Cookie blieb in der Stufe `claimed` und erhielt nach dem Burst neun 429 mit `Retry-After: 15`. In einem separaten Loopback-Prüfixtest lieferten 24 von 24 Google-Requests 200 mit `verified` im Log. Der unbekannte Testcrawler erhielt fünf 429 und die gemischte Googlebot/GPTBot-Kennung 403. Die Adresse dieses Prüfixtests gehört zur isolierten Testvorrichtung. |
| Anbieterlisten | Alle 18 Identitätsgruppen wurden erfolgreich geladen. Die Yandex-PTR/A-Prüfung bestätigte eine Beispieladresse des Anbieters. Im Sandbox-Proxy wurde das lokal verfügbare Windows-Nginx 1.28 mit aufgelösten Include-Pfaden und ohne Brotli-Modul getestet. Das gepinnte Linux-Image 1.30.4 steht im CI-Gate und konnte hier wegen des fehlenden Docker-Daemons nicht ausgeführt werden. |
| Produktions-Smoke | 42 von 44 Prüfungen erfüllten die Probe. Der veröffentlichte Hero-Image-API-Pfad antwortete mit 200. Der geplante Kandidat gibt dort 404 zurück. Das veröffentlichte `/llms.txt` war mit 200 erreichbar und enthielt die bisherige Fassung. HTML, die sieben Linkvorschau-UAs, Canonical, hreflang, Sitemaps, JS, CSS und Bilder waren erreichbar. `www.weathervio.com` leitete mit 301 auf die kanonische Domain weiter. CNAME und Header zeigten keinen externen CDN-Proxy. |
| Unterschiede in Produktion | Die Stichprobe mit 16 Kennungen umfasste HTTP 403 für `Claude-User` mit Kontaktadresse, HTTP 200 für `FacebookBot` trotz REP-Sperre und eine offene Google-Extended-Regel. Der alte robots-Stand schloss Fotos unter `/api/photo/` aus. Die vier alten internen Stammrouten ergaben 404. Die zusätzlichen Sperrpfade antworteten mit 503, 400, 503 beziehungsweise 200. Burst-Tests sind in der [Testmatrix](crawler-smoke.mjs) auf Loopback-Adressen beschränkt. |

Offen bleiben Produktionsmesswerte für den Kandidaten, aktiv verifizierte Anfragen realer Crawler, Exas Signaturprüfung und die Zuordnung aller Next-SSR-Provider-Aufrufe je Bot. Die HTTP-Baseline enthält ausschließlich simulierte Kennungen vom Testsystem. Der produktive Stand wurde dabei nicht geändert. Browserähnliche verteilte Scraper können sich der Produktklassifizierung entziehen. IP-, Cloud-, Langzeit- und Anwendungsbudgets begrenzen ihre jeweilige Last. Ausfälle oder Änderungen von Anbieterlisten können Crawler vorübergehend in das engere UA-Kontingent verschieben.

## Crawler-Matrix

`Öffentlich` bedeutet die gemeinsamen Regeln mit Ausnahmen für öffentliche Fotos und Ausschlüssen für API und Suchparameter. `Disallow: /` sperrt das Crawling vollständig. Erwartete HTTP-Statuscodes beziehen sich auf einen öffentlichen GET auf `/about` innerhalb des Budgets. Jede Kennung wurde als Produkt im User-Agent simuliert. Für REP-Tokens wird ausschließlich die robots-Regel ausgewertet.

| Kennung | Kategorie | Zweck | robots.txt neu | HTTP erwartet | Lokal simuliert | Live-Bestand simuliert | Begründung |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `Googlebot` | Suche | Google-Websuche | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 200 | Suchsichtbarkeit mit Lastschutz |
| `Googlebot-Image` | Suche | Google-Bildsuche | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Googlebot-News` | Suche | Google News, robots-Token | Öffentlich | REP-Token | REP erlaubt | — | Google-News-Produktregel |
| `Googlebot-Video` | Suche | Google-Videosuche | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Google-InspectionTool` | Suche | Search Console und Rich Results | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Storebot-Google` | Suche | Google Shopping | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `AdsBot-Google` | Suche | Prüfung von Anzeigenzielen | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `AdsBot-Google-Mobile` | Suche | Prüfung von Anzeigenzielen | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Mediapartners-Google` | Suche | AdSense | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `GoogleOther` | Suche | Allgemeine Google-Produktabrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `GoogleOther-Image` | Suche | Allgemeine Google-Produktabrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `GoogleOther-Video` | Suche | Allgemeine Google-Produktabrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Google-Safety` | Suche | Google-Verifikation, Darstellung und nutzerinitiierte Abrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Google-Display-Ads-Bot` | Suche | Google-Verifikation, Darstellung und nutzerinitiierte Abrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Google-Read-Aloud` | Suche | Google-Verifikation, Darstellung und nutzerinitiierte Abrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Google-Site-Verification` | Suche | Google-Verifikation, Darstellung und nutzerinitiierte Abrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `APIs-Google` | Suche | Google-Verifikation, Darstellung und nutzerinitiierte Abrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `FeedFetcher-Google` | Suche | Google-Verifikation, Darstellung und nutzerinitiierte Abrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Google Favicon` | Suche | Google-Verifikation, Darstellung und nutzerinitiierte Abrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `GoogleProducer` | Suche | Google-Verifikation, Darstellung und nutzerinitiierte Abrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Google-PageRenderer` | Suche | Google-Verifikation, Darstellung und nutzerinitiierte Abrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Google-Firebase` | Suche | Google-Verifikation, Darstellung und nutzerinitiierte Abrufe | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Bingbot` | Suche | Bing und Darstellung von Suchergebnissen | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 200 | Suchsichtbarkeit mit Lastschutz |
| `BingPreview` | Suche | Bing und Darstellung von Suchergebnissen | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `DuckDuckBot` | Suche | DuckDuckGo-Suche | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `DuckAssistBot` | KI-Suche | DuckDuckGo-Antworten mit Quellen | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Bravebot` | Suche | Brave Search | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Qwantbot` | Suche | Qwant-Suche und Qwant News | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Qwantbot-news` | Suche | Qwant-Suche und Qwant News | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `SeznamBot` | Suche | Seznam-Suche | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `YandexBot` | Suche | Yandex-Suche, Rendering und Verifikation | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `YandexRenderResourcesBot` | Suche | Yandex-Suche, Rendering und Verifikation | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `YandexWebmaster` | Suche | Yandex-Suche, Rendering und Verifikation | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `YandexVerify` | Suche | Yandex-Suche, Rendering und Verifikation | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Slurp` | Suche | Yahoo-Suche | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Applebot` | Suche | Apple-Suche, Spotlight, Siri und Safari | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 200 | Eigenes Budget von 5/min |
| `OAI-SearchBot` | KI-Suche | ChatGPT-Suchindex | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 200 | Suchsichtbarkeit mit Lastschutz |
| `ChatGPT-User` | Nutzerabruf | Nutzerinitiierter ChatGPT-Abruf | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Öffentliche Nutzerabfragen |
| `Claude-SearchBot` | KI-Suche | Claude-Suchindex | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 200 | Suchsichtbarkeit mit Lastschutz |
| `Claude-User` | Nutzerabruf | Nutzerinitiierter Claude-Abruf | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 403 | Öffentliche Nutzerabfragen |
| `PerplexityBot` | KI-Suche | Perplexity-Suchindex | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Suchsichtbarkeit mit Lastschutz |
| `Perplexity-User` | Nutzerabruf | Nutzerinitiierter Perplexity-Abruf | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Öffentliche Nutzerabfragen |
| `Amzn-SearchBot` | KI-Suche | Alexa und Amazon-Suche | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 200 | Eigenes Budget von 5/min |
| `Amzn-User` | Nutzerabruf | Nutzerinitiierter Alexa-Abruf | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Eigenes Budget von 5/min |
| `ExaSearchBot` | KI-Suche | Exa-Index und zitierfähige Websuche | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 200 | Eigenes Budget von 5/min |
| `Meta-ExternalFetcher` | Nutzerabruf | Nutzerinitiierter Meta-Abruf | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Öffentliche Nutzerabfragen |
| `facebookexternalhit` | Linkvorschau | Facebook- und Meta-Linkvorschau | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Vorschau-Metadaten zugänglich |
| `Facebot` | Linkvorschau | Facebook- und Meta-Linkvorschau | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Vorschau-Metadaten zugänglich |
| `TelegramBot` | Linkvorschau | Telegram-Linkvorschau | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Vorschau-Metadaten zugänglich |
| `LinkedInBot` | Linkvorschau | LinkedIn-Linkvorschau | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Vorschau-Metadaten zugänglich |
| `Twitterbot` | Linkvorschau | X Cards | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 200 | Vorschau-Metadaten zugänglich |
| `Discordbot` | Linkvorschau | Discord-Linkvorschau | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Vorschau-Metadaten zugänglich |
| `Slackbot-LinkExpanding` | Linkvorschau | Slack-Link- und Bildvorschau | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Vorschau-Metadaten zugänglich |
| `Slackbot` | Linkvorschau | Slack-Link- und Bildvorschau | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Vorschau-Metadaten zugänglich |
| `Slack-ImgProxy` | Linkvorschau | Slack-Link- und Bildvorschau | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Vorschau-Metadaten zugänglich |
| `Pinterestbot` | Linkvorschau | Pinterest- und Rich-Pin-Vorschau | Öffentlich | 200 | REP erlaubt, HTTP 200 | — | Vorschau-Metadaten zugänglich |
| `AhrefsBot` | SEO-Audit | Backlink-Index und Yep-Suche | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 200 | Gemeinsames Ahrefs-Budget |
| `AhrefsSiteAudit` | SEO-Audit | Eigenes technisches SEO-Audit | Öffentlich | 200 | REP erlaubt, HTTP 200 | REP erlaubt, HTTP 200 | Gemeinsames Ahrefs-Budget |
| `GPTBot` | Training | OpenAI-Modelltraining | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | REP gesperrt, HTTP 403 | Sammelzugriff begrenzen |
| `ClaudeBot` | Training | Anthropic-Modelltraining | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Amazonbot` | Training | Amazon-Produktdaten und mögliches Modelltraining | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `CCBot` | Training | Common-Crawl-Datensatz | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | REP gesperrt, HTTP 403 | Sammelzugriff begrenzen |
| `cohere-training-data-crawler` | Training | Cohere-Trainingsdaten und Altsignal | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `cohere-ai` | Training | Cohere-Trainingsdaten und Altsignal | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Meta-ExternalAgent` | Training | Meta-Datensammlung und Training | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `FacebookBot` | Training | Meta-Datensammlung und Training | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | REP gesperrt, HTTP 200 | Sammelzugriff begrenzen |
| `Google-CloudVertexBot` | Datensammlung | Vertex AI Website-Datenaufnahme | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Applebot-Extended` | Training | Apple-Trainingsopt-out | `Disallow: /` | REP-Token | REP gesperrt | REP gesperrt | Eigene robots-Gruppe |
| `Google-Extended` | Training | Gemini-Trainings- und separates Grounding-Opt-out | `Disallow: /` | REP-Token | REP gesperrt | REP erlaubt | Eigene robots-Gruppe |
| `Omgili` | Datensammlung | Webz.io-Datensammlung | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Omgilibot` | Datensammlung | Webz.io-Datensammlung | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Webzio-Extended` | Datensammlung | Webz.io-Datensammlung | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `anthropic-ai` | Datensammlung | Historische Anthropic-Kennungen | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Claude-Web` | Datensammlung | Historische Anthropic-Kennungen | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Bytespider` | Datensammlung | ByteDance-Datensammlung | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `MistralAI-Training` | Training | Mistral-Trainingscrawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `meta-webindexer` | Datensammlung | Historisch gesperrter Meta-Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `AI2Bot` | Datensammlung | Datensammlung und bisher gesperrte Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `PanguBot` | Datensammlung | Datensammlung und bisher gesperrte Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Diffbot` | Datensammlung | Datensammlung und bisher gesperrte Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `ImagesiftBot` | Datensammlung | Datensammlung und bisher gesperrte Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Timpibot` | Datensammlung | Datensammlung und bisher gesperrte Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `VelenPublicWebCrawler` | Datensammlung | Datensammlung und bisher gesperrte Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Scrapy` | Datensammlung | Datensammlung und bisher gesperrte Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `ShapBot` | Datensammlung | Datensammlung und bisher gesperrte Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `AionBot` | Datensammlung | Datensammlung und bisher gesperrte Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `Kangaroo Bot` | Datensammlung | Datensammlung und bisher gesperrte Crawler | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `SemrushBot` | SEO-Index | Kommerzielle Daten- und Backlink-Indizes | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `MJ12bot` | SEO-Index | Kommerzielle Daten- und Backlink-Indizes | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `DotBot` | SEO-Index | Kommerzielle Daten- und Backlink-Indizes | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `DataForSeoBot` | SEO-Index | Kommerzielle Daten- und Backlink-Indizes | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `serpstatbot` | SEO-Index | Kommerzielle Daten- und Backlink-Indizes | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `ABEvalBot` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `HanaleiBot` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `jscrawler` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `WebatlaBot` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `AtlasBot` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `YORXENBot` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `TalarionSearchBot` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `wpbot` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `keys-so-bot` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `SleepBot` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `osentix-crawler` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |
| `PisarBot` | Datensammlung | Crawler aus dem bisherigen Missbrauchsprotokoll | `Disallow: /` | 403 | REP gesperrt, HTTP 403 | — | Sammelzugriff begrenzen |

Zusätzlich begrenzt der Edge unbekannte deklarierte Crawler und sperrt unverifizierte HeadlessChrome-Abrufe auf den HTML-Pfaden. Die separaten Scanner-Regeln gelten für CensysInspect, zgrab, masscan, nmap, l9explore, InternetMeasurement, NetSystemsResearch, paloaltonetworks, expanse, Odin, GenomeCrawler, CyberConvoyScout, FlowIQLabsBot, wp-admin-Kennungen und Anfragen ohne UA. Deren HTTP-444-Policy ist dem Crawler-Katalog vorgelagert.
