# Absatz-Iteration 3 — Iran (321) und Pakistan (313)

**13.10.2026 · v1.41.43 · `lib/seo/en-admin-copy.ts`**

    IR   20 Kacheln (44-64° O, 25-40° N)   2.559 Ortszeilen   31 Slugs   6 ohne Region
    PK   20 Kacheln (60-78° O, 23-37° N)   1.767 Ortszeilen    7 Slugs   0 ohne Region

Beide treffen die amtliche Zahl: Iran hat **31 Provinzen**, Pakistan **4 Provinzen + 3
Territorien**.

## Iran: die Slugs sind uneinheitlich

**Zwölf der 31 Slugs tragen ein `-province`-Suffix, neunzehn nicht** — `gilan-province` neben
`kerman`, `qom-province` neben `fars`. Wer den Slug durchreicht, druckt „the Iranian province of
Gilan **Province**". Der Wächter prüft genau das, für alle zwölf.

**Zehn iranische Provinzen heißen wie ihre Hauptstadt** (Teheran, Buschehr, Yazd, Qazvin, Zanjan,
Qom, Kermanshah, Hamadan, Ardabil, Ilam). Dort schweigt die Schicht über die zentrale
Tautologie-Prüfung — und die normalisiert dabei die Diakritika weg, sonst griffe sie bei
„Hamadān" gegen „Hamadan" nicht. Ein *anderer* Ort in derselben Provinz bekommt den Satz.

## Pakistan: Punjab braucht das Land

„the province of Punjab" ist für einen Leser **nicht entscheidbar** — Indien hat ein Punjab
gleichen Namens, und beide stehen im Sitemap (IN 82 Orte, PK 303). Die Zeile nennt darum das
Land, wie schon bei Indien und China:

    the Pakistani province of Punjab        gegen        the Indian state of Punjab

Der Wächter stellt die zwei Sätze gegeneinander und verlangt, dass sie sich unterscheiden.

**Drei der sieben Einheiten sind keine Provinz**, und das ist eine Tatsache:

    the territory of Gilgit-Baltistan
    the territory of Azad Kashmir
    the Islamabad Capital Territory

Islamabad ist Stadt und Territorium und schweigt über die Tautologie-Prüfung.

## Wächter

`en-admin-iran-pakistan.guard.test.ts`, acht Zusicherungen, alle 38 Slugs einzeln aufgeführt.
Vier Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| `-province`-Suffix durchgereicht („Gilan Province") | fällt |
| Pakistan ohne Landeswort (Punjab nicht unterscheidbar) | fällt |
| Territorien als Provinzen bezeichnet | fällt |
| eine iranische Provinz fällt aus der Tabelle | fällt |

## Stand der Reihe

    IN  2.688 Seiten   36 Einheiten   v1.41.41
    CN  1.696 Seiten   31 Einheiten   v1.41.42
    IR    321 Seiten   31 Einheiten   v1.41.43
    PK    313 Seiten    7 Einheiten   v1.41.43

Als nächstes: Indonesien (425 Seiten, 38 Provinzen) und die Philippinen (427, 17 Regionen) — die
Slugs sind gemessen und liegen bereit.
