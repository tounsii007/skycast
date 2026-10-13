# Absatz-Iteration 5 — Ukraine (283) und Malaysia (278)

**13.10.2026 · v1.41.45 · `lib/seo/en-admin-copy.ts`**

    UA   15 Kacheln (22-41° O, 44-53° N)   1.267 Ortszeilen   27 Slugs   0 ohne Region
    MY   12 Kacheln (99-120° O, 0-8° N)      953 Ortszeilen   16 Slugs   1 ohne Region

Beide treffen die amtliche Zahl: Ukraine **24 Oblaste + Krim + zwei Städte mit Sonderstatus**,
Malaysia **13 Staaten + 3 Bundesterritorien**.

## Ukraine: zwei Slugs, die man nicht verwechseln darf

`kyiv-city` steht neben `kyiv-oblast`, und das ist kein Schönheitsfehler: **die Stadt Kyjiw ist
kein Teil des gleichnamigen Oblasts.** Die Stadt schweigt über die Tautologie-Prüfung, Bila Zerkwa
im Oblast bekommt „lies in the Kyiv oblast", und ein Ort innerhalb der Stadt bekommt „the city of
Kyiv". Der Wächter prüft alle drei Fälle gegeneinander.

Dasselbe Suffix-Muster wie in Iran: **vier** der Slugs tragen `-oblast`, zwanzig nicht. Wer den
Slug durchreicht, druckt „the Chernihiv **Oblast** oblast" — der Wächter zählt das Wort und
verlangt genau eins.

Krim und Sewastopol sind keine Oblaste:

    the Autonomous Republic of Crimea
    the city of Sevastopol

## Malaysia: alle drei Bundesterritorien sind auch Stadt

Kuala Lumpur, Putrajaya und Labuan sind Einheit **und** Ort. Für diesen Ort schweigt die Schicht;
Cheras in Kuala Lumpur bekommt „the federal territory of Kuala Lumpur". Die Ebene steht trotzdem in
der Tabelle, weil die übrigen Orte sie brauchen.

**„Melaka" statt „Malacca"**: der Platzspeicher führt die amtliche Schreibung und die Seite druckt
sie im Breadcrumb. Zwei Schreibungen desselben Namens auf einer Seite wären schlimmer als die
weniger traditionelle — dieselbe Regel wie bei den französischen Departements.

## Was ich bewusst NICHT gemacht habe: Vietnam

Vietnam (262 Seiten) ist gemessen — **674 Ortszeilen, 34 admin1-Slugs** —, und 34 ist die Zahl
**nach der Reform von 2025** (vorher 63). Die Messung ist also aktuell. Aber mindestens ein Slug
trägt noch den alten Namen: `thua-thien-hue-province`, während die Einheit heute die
Municipality Huế ist. Würde die Zeile „Huế" drucken, während der Breadcrumb derselben Seite
„Thua Thien-Hue" zeigt, stünden zwei Namen für dieselbe Einheit auf einer Seite.

Das ist dieselbe Frage wie bei der philippinischen ARMM — dort habe ich den heutigen Namen
gedruckt, weil der Slug eindeutig dasselbe Gebiet bezeichnet. Bei Vietnam betrifft es aber die
**Ebene** (Provinz → Municipality) und möglicherweise mehrere Einheiten, und das lässt sich erst
am gezeichneten Text entscheiden. **Eigene Iteration, nach einem Deployment.**

## Wächter

Acht Zusicherungen, alle 43 Slugs einzeln. Fünf Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| `-oblast`-Suffix durchgereicht | fällt |
| `kyiv-city` auf das Oblast gelegt | fällt (2 Tests) |
| Krim als Oblast | fällt |
| Bundesterritorien als Staaten | fällt |
| ein Oblast fällt aus der Tabelle | fällt |

## Stand der Reihe

    IN 2.688 / 36   CN 1.696 / 31   ID 425 / 38   PH 427 / 17
    IR   321 / 31   PK   313 /  7   UA 283 / 27   MY 278 / 16
    ---------------------------------------------------------
    6.431 Stadt-URLs, 203 Einheiten, acht Länder (v1.41.41-.45)

Das sind **25,9 %** aller 24.843 Stadt-URLs. Als nächstes Thailand (237 Seiten, 77 Provinzen +
Bangkok, gemessen) und dann der afrikanische Block.
