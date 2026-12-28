# Primärquellen

Abgerufen am 7. Dezember 2026. Rechtliche und vertragliche Aussagen für Weathervio benötigen die tatsächlich vereinbarten Anbieterbedingungen und die Nutzung im jeweiligen Markt.

| Quelle | Verwendung im Audit |
|---|---|
| [Google Search Essentials](https://developers.google.com/search/docs/essentials) und [Spam Policies](https://developers.google.com/search/docs/essentials/spam-policies) | Technische Voraussetzungen, skalierte Inhalte und Linkpraktiken. |
| [Google AI Optimization Guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) | Sichtbarkeit und Qualität in generativer Suche. Eine llms.txt oder proprietäre Markups werden nicht als eigene Rankingmaßnahme vorausgesetzt. |
| [Google Sitemap Documentation](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) | 50.000 URLs, 50 MB unkomprimiert, Genauigkeit von lastmod, Umgang mit priority und changefreq. |
| [Google International SEO](https://developers.google.com/search/docs/specialty/international/localized-versions) | Hreflang, Alternates, Self-Links und Rückverweise. |
| [Google Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals) | LCP bis 2,5 s, INP bis 200 ms und CLS bis 0,1. Feldwerte auf dem 75. Perzentil. |
| [Google Crawler Verification](https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests) und [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309) | IP-/DNS-Nachweise und Regeln für robots.txt. |
| [OpenAI Crawlers](https://developers.openai.com/api/docs/bots) und [Perplexity Crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) | Unterscheidung Suche, Training und nutzerinitiierter Abruf. |
| [Bing Webmaster Tools](https://www.bing.com/webmasters/about), [AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) und [IndexNow](https://www.indexnow.org/documentation) | Reporting von Zitaten und Grounding Queries, gezielte Übermittlung von relevanten URL-Änderungen. Die Bing-Startseite und Bingbot-Hilfeseite waren abrufbar, die Web-Ansicht lieferte jeweils fast keinen auswertbaren Inhalt. |
| [Google Search Analytics API](https://developers.google.com/webmaster-tools/v1/searchanalytics/query) und [Generative-AI-Berichte](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights) | Abfragedimensionen, Reporting-Abgrenzung und aktuelle Berichte. |
| [Schema.org](https://schema.org/), [Next Metadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), [Next not-found](https://nextjs.org/docs/app/api-reference/file-conventions/not-found) und [JSON-LD](https://nextjs.org/docs/app/guides/json-ld) | Metadaten, SSR-Streaming, Statuscode-Verhalten und sichere strukturierte Daten. Lokale Next-16.5-Dokumentation wurde ergänzend gelesen. |
| [Open-Meteo Forecast API](https://open-meteo.com/en/docs) und [Terms](https://open-meteo.com/en/terms) | Vorhersagefelder, Datenprodukt, Abdeckung und Nutzungsmodell. |
| [MET Norway Forecast Guide](https://docs.api.met.no/doc/locationforecast/HowTO.html) und [Terms](https://api.met.no/doc/TermsOfService) | Vorhersageintervalle, Attribution und korrekte API-Nutzung. |
| [Nginx limit_req](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html), [PostgreSQL 17](https://www.postgresql.org/docs/17/index.html), [Spring Boot Actuator](https://docs.spring.io/spring-boot/reference/actuator/index.html) | Edge-Drosselung, aktuelle Datenbank-Hauptversion laut Compose und interne Betriebsmetriken. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) und [AdSense Placement Policies](https://support.google.com/adsense/answer/1346295) | Accessibility-Grenzen, Anzeigenplatzierung und versehentliche Klicks. |

Der Web-Browserzugang des Recherchetools konnte die beiden Weathervio-Stadtseiten und robots.txt beim ersten Versuch nicht abrufen. Der separate Node-HTTP-Lauf hat diese öffentlichen Ressourcen erfolgreich gemessen. Die direkte Chromium-HTTP-Verbindung für zwei No-JavaScript-Checks wurde zurückgesetzt. Die Wiederholung prüfte dieselben öffentlichen Response-Bodies lokal im Browser.

Am 8. Dezember 2026 für den SSR-Pilot erneut geprüft. [Next.js zu Loading und Streaming](https://nextjs.org/docs/app/api-reference/file-conventions/loading) · [Next.js zu Route Groups](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups)
