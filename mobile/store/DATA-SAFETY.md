# Weathervio — Play Data Safety & Content Rating

Verbindliche Antworten für das Play-Console-Formular „Datensicherheit" und den
Inhaltsbewertungs-Fragebogen. Grundlage ist die tatsächliche App (siehe
`mobile/SECURITY.md`, `AndroidManifest.xml`, Netzwerk-Layer).

## Datensicherheit (Data Safety)

**Grundhaltung:** Datenminimierung. Nur grober Standort, keine Konten, keine
Werbe-IDs, kein Tracking über Apps/Websites hinweg.

| Datentyp | Erhoben? | Geteilt? | Zweck | Verpflichtend? |
|----------|----------|----------|-------|----------------|
| Ungefährer Standort | Ja (optional) | Nein | App-Funktion (Wetter am Ort) | Nein — manuelle Suche möglich |
| Genauer Standort | **Nein** (nur `ACCESS_COARSE_LOCATION`) | — | — | — |
| Persönliche Infos (Name, E-Mail) | Nein | Nein | — | — |
| App-Aktivität / Interaktionen | Nein (kein Analytics-SDK) | Nein | — | — |
| Geräte-/Werbe-IDs | Nein | Nein | — | — |
| Absturz-/Diagnosedaten | Nein (kein Crash-SDK gebündelt) | Nein | — | — |

**Sicherheitspraktiken:**
- Daten bei Übertragung verschlüsselt (**HTTPS-only**, `networkSecurityConfig`).
- Nutzer kann Standortfreigabe jederzeit widerrufen (System-Berechtigung).
- Keine Datenlöschanfrage nötig, da keine personenbezogenen Daten serverseitig
  an ein Weathervio-Konto gebunden werden.
- Standort verlässt das Gerät nur als Koordinate zum Laden der Vorhersage über
  das eigene Backend (Keys serverseitig).

**Datenschutzerklärung:** https://weathervio.com/privacy

## Content Rating (IARC-Fragebogen)
- Gewalt / Schrecken: **Nein** · Sexuelle Inhalte: **Nein** · Schimpfwörter: **Nein**
- Kontrollierte Substanzen / Glücksspiel: **Nein**
- Nutzergenerierte Inhalte / Kommunikation: **Nein**
- Standortfreigabe: **Ja** (grob, App-Funktion)
- **Erwartetes Rating:** Everyone / PEGI 3 / USK 0 / „Für alle Altersstufen".

## Zielgruppe & Inhalte
- Zielgruppe: allgemein (nicht primär auf Kinder ausgerichtet) → **keine**
  „Designed for Families"-Pflichten, aber kinderfreundlich.

## Werbung
- Enthält die App Werbung? **Nein** (keine Ad-SDKs im Mobile-Bundle).
