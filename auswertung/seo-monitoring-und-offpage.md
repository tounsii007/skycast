# SEO-Monitoring, Messung & Off-Page-Readiness

Diese Datei schließt die **prozess-/betriebsseitigen** Lücken aus dem SEO-Audit
(`seo-audit.html`), die sich nicht rein im Code lösen lassen — Dimension 10
(Off-Page/Autorität) und Dimension 14 (Messung & Prozess). Sie ist die operative
Checkliste für beide Apps (weathervio, wettergetter.de).

> **Ehrlichkeitshinweis:** Einige Signale (echte Backlinks, ein real registrierter
> Impressum-Adresse, ein benannter menschlicher Meteorologe, echte Social-Profile)
> werden bewusst **nicht im Code fingiert** — gefälschte E-E-A-T-Signale werden von
> Google abgestraft. Der Code stellt die *Aufnahmefähigkeit* bereit (env-gesteuerte
> `sameAs`/Adresse/Contact, `publisher`/`author`-Entität, linkfähige Assets); die
> Werte müssen vom Betreiber gesetzt bzw. verdient werden. Diese Datei sagt exakt, wo.

---

## 1. Messung & Monitoring (Dim 14)

### 1.1 Search Console / Bing Webmaster Tools — einmalig einrichten
- **Google Search Console**: beide Domains (bzw. Domain-Property) verifizieren.
  Sitemap-Index einreichen:
  - weathervio: `https://<domain>/sitemap-index.xml`
  - wettergetter: `https://wettergetter.de/sitemap-index.xml`
- **Bing Webmaster Tools**: gleiche Sitemaps; GSC-Import nutzen.
- Wöchentlich prüfen: **„Crawled – currently not indexed"** und **„Discovered – not
  indexed"**. Steigt das stark, greift entweder das noindex-Gating zu breit oder es
  entsteht Thin-/Duplicate-Content — beide Apps haben aktives Quality-Gating, daher
  ist ein plötzlicher Anstieg ein echtes Frühwarnsignal.

### 1.2 Core-Web-Vitals-Feld­daten
- Beide Apps senden First-Party-Web-Vitals (`/api/vitals` bzw. Vitals-Beacon);
  wettergetter zusätzlich **INP-Attribution** (langsamste Interaktion).
- Zusätzlich den **CrUX-/GSC-CWV-Bericht** als Feldwahrheit gegen die First-Party-
  Telemetrie abgleichen (Labor ≠ Feld).

### 1.3 DB-Down-Alerting an die Resilienz koppeln (wettergetter)
- Seit Resilienz-Fix liefern DB-Ausfälle **503** (nicht 404) und Sitemaps werfen
  statt „leer" einen Fehler (`DbUnavailableError`) — Google dedeindexiert damit
  **nicht** massenhaft.
- `server_errors`-Tabelle (Instrumentierung) auf `DbUnavailableError`-Spikes
  alarmieren (z. B. Grafana/Cron-Query) → Ausfall wird sofort sichtbar.

### 1.4 Rank-Tracking
- Ein kleines Set repräsentativer Head-/Torso-/Longtail-Queries je Kernmarkt
  wöchentlich tracken (z. B. „Wetter <Großstadt>", „16-Tage-Trend <Stadt>",
  „air quality <city>"). Trend > Absolutwert.

---

## 2. Off-Page / Autorität — On-Site-Readiness (Dim 10)

Der Code liefert die **Verdienst-Basis**; Backlinks entstehen extern.

### 2.1 Linkfähige Assets (bereits vorhanden — aktiv bewerben)
- **wettergetter**: Embed-/Widget-Builder → eingebettete Widgets erzeugen
  **natürliche Backlinks**. Das ist der stärkste organische Link-Motor; auf einer
  „Widget/Embed"-Landingpage prominent bewerben. (Deshalb darf `X-Frame-Options`
  **nicht** global auf `DENY` — die Embed-Route muss frame-bar bleiben.)
- **weathervio**: Copilot, Pro-Prognosen, Städte-Vergleiche, Wetterrekorde =
  zitierfähige Data-Assets. Als „linkable data studies" (z. B. „heißester Ort
  heute", Rekord-Serien) für Digital-PR aufbereiten.

### 2.2 Entitäts-/Marken-Signale — env setzen (nicht fingiert)
Sobald reale Profile existieren, folgende Variablen setzen; sie fließen automatisch
in `Organization.sameAs`, `contactPoint` und Impressum:

| Zweck | weathervio (env) | wettergetter (env) |
|---|---|---|
| Social-Profile → `sameAs` | `NEXT_PUBLIC_SOCIAL_*` | `NEXT_PUBLIC_SOCIAL_TWITTER/_FACEBOOK/_INSTAGRAM/_LINKEDIN/_YOUTUBE/_GITHUB` |
| Kontakt-E-Mail → `contactPoint` | (site-Config) | `NEXT_PUBLIC_CONTACT_EMAIL` |
| Impressum-Adresse | `NEXT_PUBLIC_SITE_ADDRESS` | `NEXT_PUBLIC_IMPRINT_*` |

- **Wikidata/Wikipedia**: langfristig eine Entität für die Marke aufbauen →
  stärkste Entitäts-Disambiguierung für Google **und** LLMs (`sameAs` → Wikidata).

### 2.3 Digital-PR / thematische Links
- Saisonale Daten-Stories (Hitzerekorde, Pollen-Saisonstart, Unwetter-Rückblick)
  an Lokal-/Fachmedien; jeweils auf die passende linkfähige Seite verlinken lassen.

---

## 3. Betreiber-Checkliste vor „sehr gut" (die ehrlichen Rest-Posten)

Diese Posten sind **nicht** Code — sie schließen die letzten Audit-Lücken:

1. **Impressum-Adresse** real setzen (`NEXT_PUBLIC_SITE_ADDRESS` / `NEXT_PUBLIC_IMPRINT_*`)
   → Recht + Trust (Dim 6, 11).
2. **Reale Social-Profile** anlegen und `sameAs`-envs setzen (Dim 9, 10).
3. **Benannter menschlicher Experte** (Meteorologe/Redaktion) mit `Person`-Schema,
   sobald eine reale Person verantwortet — **nicht fingieren** (Dim 6).
4. **GSC/Bing** verifizieren + Sitemaps einreichen (Dim 14).
5. **Backlinks verdienen** über Embed-Widgets + Digital-PR (Dim 10).
