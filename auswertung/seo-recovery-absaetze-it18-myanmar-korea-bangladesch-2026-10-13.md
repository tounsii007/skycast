# Absatz-Iteration 18 — Myanmar (154), Südkorea (142), Bangladesch (133)

**13.10.2026 · v1.41.58 · `lib/seo/en-admin-copy.ts`**

    MM 1.230 Ortszeilen   15 Slugs   7 Regionen + 7 Staaten + Hauptstadtterritorium
    KR   708 Ortszeilen   17 Slugs   9 Provinzen + 6 Metropolen + Seoul + Sejong
    BD   357 Ortszeilen    8 Slugs   8 Divisionen

Alle drei treffen die amtliche Zahl. 40 Namen, alle am gezeichneten Text gelesen — einer erst im
zweiten Anlauf, weil `myanmar-burma/rakhine` in einen Netzwerkfehler lief. Dass ein `FEHLER fetch
failed` in der Tabelle steht und nicht ein leerer Name, hat ihn sichtbar gemacht.

## Myanmar: wer sich auf das Suffix verlässt, irrt bei vier Einheiten

Das ist der Fund dieser Iteration. Der Speicher wirft das Ebenenwort ganz ab („Shan", „Kachin"),
und die **Slugs tragen es nur zur Hälfte**:

    shan-state · tanintharyi-region · kachin-state …   Suffix da
    ayeyarwady · yangon · magway                       REGIONEN ohne Suffix
    rakhine · mon                                      STAATEN ohne Suffix

Vier Einheiten würden also die falsche Art bekommen. Die Zuordnung ist darum ausgeschrieben, und
sie ist eine Tatsache: **Ayeyarwady, Bago, Magway, Mandalay, Sagaing, Tanintharyi und Yangon sind
Regionen; Chin, Kachin, Kayah, Kayin, Mon, Rakhine und Shan sind Staaten; Nay Pyi Taw ist
Hauptstadtterritorium.** Der Wächter prüft beide Gruppen gegeneinander — keine Region darf „State"
heißen und umgekehrt.

## Südkorea: das Ebenenwort steht koreanisch im Namen

Der Speicher führt „Jeju-do", „Gangwon-do", „Sejong-si". **„-do" ist das koreanische Wort für
Provinz**, „-si" das für Stadt — „the province of Jeju-do" hieße „die Provinz Jeju-Provinz". Das
Suffix wird abgeworfen und das Ebenenwort einmal auf Englisch gesetzt, dieselbe Entscheidung wie bei
Belarus' „Homyel' Voblasc'".

**Eine der neun Provinzen bricht das Muster:** `north-chungcheong` heißt im Speicher „North
Chungcheong", in englischer Form und ohne Suffix, während ihre Schwester `chungcheongnam-do`
koreanisch steht. Beide bekommen ihr „the province of"; die Ungleichmäßigkeit bleibt sichtbar — sie
ist die des Speichers.

## Bangladesch: eine von acht trägt ihr Ebenenwort schon

`dhaka-division` druckt „Dhaka Division", die anderen sieben nur „Rangpur", „Khulna". Eine einzige
Vorlage ergäbe „the Dhaka **Division** Division". Darum der ganze Satzteil je Zeile — und `bare`
trägt den Namen **ohne** das Ebenenwort, damit die Stadt Dhaka über die Tautologie-Prüfung
schweigt. Ein eigener Test hält genau das fest.

## Wächter

Zehn Zusicherungen, alle 40 Slugs einzeln. Sechs Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Rakhine als Region (Slug ohne Suffix) | fällt |
| Ayeyarwady als Staat | fällt |
| koreanisches `-do` durchgereicht | fällt |
| Seoul mit Ebenenwort | fällt |
| „Dhaka Division Division" | fällt |
| `bare` bei Dhaka mit Ebenenwort | fällt |

## Stand der Reihe — einundvierzig Länder

    10.808 Stadt-URLs, 934 Einheiten (v1.41.41 bis .58)
    = 43,5 % aller 24.843 Stadt-URLs, in achtzehn Iterationen
    167 Zusicherungen in achtzehn Wächterdateien, 89 Mutationen — alle fallen

Als nächstes nach Größe: Kongo-Kinshasa (110), Peru (108), Côte d'Ivoire (106), Kenia (99),
Usbekistan (95), Irak (94), Uganda (93), Ghana (91).
