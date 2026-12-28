# Absatz-Iteration 2 — China, 1.696 Seiten

**13.10.2026 · v1.41.42 · `lib/seo/en-admin-copy.ts`**

Dieselbe Methode wie bei Indien: die Verwaltungseinheit kommt aus dem **Slug** des Ortes, und die
Menge der Slugs wird gemessen, nicht aufgeschrieben.

    66 Kacheln (73-135° Ost, 18-54° Nord)
    5.899 Ortszeilen  ·  31 verschiedene admin1-Slugs  ·  2 Zeilen ohne Region

**31 ist genau Chinas Zahl auf Provinzebene** — 22 Provinzen, 5 autonome Gebiete, 4
regierungsunmittelbare Städte. Hongkong, Macau und Taiwan tragen eigene Ländercodes (HK, MO, TW)
und kommen hier gar nicht vor; das erklärt, warum 31 und nicht 34 herauskommen.

## Was an China anders ist als an Indien

**Shanxi und Shaanxi sind zwei Provinzen**, ein Buchstabe Unterschied, und beide stehen in der
Messung (Taiyuan bzw. Xi'an). Wer hier eine Zeile spart, verwechselt 60 mit 58 Orten. Der Wächter
prüft genau dieses Paar.

**Die fünf autonomen Gebiete tragen ihren amtlichen englischen Namen**, nicht die Umschreibung:

    the Inner Mongolia Autonomous Region        statt  the autonomous region of Inner Mongolia
    the Guangxi Zhuang Autonomous Region
    the Ningxia Hui Autonomous Region
    the Tibet Autonomous Region
    the Xinjiang Uygur Autonomous Region

Der amtliche Name ist der, unter dem ein englischer Leser sie kennt, und er nennt die
Nationalität mit — eine Auskunft, die die Umschreibung weglässt.

**Alle vier regierungsunmittelbaren Städte sind Stadt UND Einheit** (Peking, Chongqing, Shanghai,
Tianjin). Dort schweigt die Schicht über die zentrale Tautologie-Prüfung; ein anderer Ort in
derselben Einheit — Jiading in Shanghai — bekommt den Satz. Bei Indien waren es drei solche Fälle,
hier vier von 31.

## Gemessene Wirkung und Wächter

Alle 31 Einheiten sind gedeckt: **5.897 von 5.899** gemessenen Ortszeilen tragen eine Einheit, die
die Schicht kennt, minus die vier Tautologiefälle.

`en-admin-china.guard.test.ts`, fünf Zusicherungen, die 31 Slugs einzeln aufgeführt. Vier
Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Shaanxi auf „Shanxi" gesetzt | fällt |
| autonome Gebiete als Provinzen bezeichnet | fällt |
| Städte als Provinzen bezeichnet | fällt |
| Hongkong fälschlich in die Provinztabelle | fällt (2 Tests) |
