# Absatz-Iteration 12 — Kuba, Guatemala, Honduras, Dominikanische Republik (263)

**13.10.2026 · v1.41.52 · `lib/seo/en-admin-copy.ts`**

    CU   1.314 Ortszeilen   16 Slugs   15 Provinzen + Isla de la Juventud   111 Seiten
    DO     722 Ortszeilen   32 Slugs   31 Provinzen + Distrito Nacional      36 Seiten
    HN     653 Ortszeilen   18 Slugs   18 Departements                       42 Seiten
    GT     235 Ortszeilen   22 Slugs   22 Departements                       74 Seiten

Alle vier treffen die amtliche Zahl.

## Die 88 Namen sind GELESEN, keiner abgeleitet

Im letzten Bericht hatte ich diese vier Länder liegen gelassen, weil 88 spanische Namen zu viel
zum Raten sind. Das ist jetzt nachgeholt, und zwar vollständig:

* **60 Einheiten** haben einen indexierbaren Regions-Hub und ließen sich direkt lesen.
* Die **28 übrigen** Hubs sind nur `noindex` — **die Seite gibt es trotzdem**, und ihre H1 nennt
  den Namen genauso. Das war der Punkt, an dem ich beim letzten Mal zu früh aufgehört hatte.

Der Speicher führt die vollen Diakritika, und **jeder Slug wirft sie ab**:

    ciego-de-avila-province    → Ciego de Ávila        camaguey      → Camagüey
    sancti-spiritus-province   → Sancti Spíritus       pinar-del-rio → Pinar del Río
    sacatepequez               → Sacatepéquez          peten         → Petén
    solola                     → Sololá                totonicapan   → Totonicapán
    francisco-morazan-dep…     → Francisco Morazán     intibuca-dep… → Intibucá
    cortes-department          → Cortés                atlantida-dep…→ Atlántida
    maria-trinidad-sanchez     → María Trinidad Sánchez  monsenor-nouel → Monseñor Nouel
    san-pedro-de-macoris       → San Pedro de Macorís  samana        → Samaná

Nachlesen war hier keine Formalie, sondern die ganze Arbeit.

## Vier Einheiten, die nicht in das Schema passen

**`isla-de-la-juventud` ist keine Provinz**, sondern Kubas Sondergemeinde.

**`bay-islands` ist ein Plural** und trägt seinen Artikel selbst — „the Bay Islands department",
nicht „the department of the Bay Islands". Derselbe Fall wie die Northwest Territories in Kanada.

**`nacional` heißt im Speicher nur „Nacional"** — das ist kein Name, sondern ein Adjektiv.
Gedruckt wird „the Distrito Nacional". Wichtig dabei: die Stadt Santo Domingo liegt **im Distrito
Nacional** und nicht in der gleichnamigen Provinz, bekommt also eine Auskunft und keine
Tautologie. Der Wächter hält beides getrennt.

**`suchitepeque` ist im Speicher beschnitten** — das Departement heißt Suchitepéquez. Hier drucke
ich die richtige Schreibung. Das ist die zweite begründete Ausnahme von der Regel „die Schreibung
des Speichers übernehmen", nach „Vysočina" in Tschechien, und aus demselben Grund: eine Seite soll
einen falschen Namen nicht an einer zweiten Stelle wiederholen.

## Das Land steht überall dabei

Die Namen wiederholen sich zwischen diesen vier Ländern — Santa Rosa, La Paz, Santiago, El
Progreso —, darum „the Cuban province of", „the Guatemalan department of", „the Honduran
department of", „the Dominican province of". Die eine Ausnahme ist Guatemalas Departement
Guatemala: „the Guatemalan department of Guatemala" wäre zirkulär, dort steht „the Guatemala
Department".

## Wächter

Sieben Zusicherungen, alle 88 Slugs einzeln aufgeführt. Sechs Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Diakritika entfernt (Camagüey) | fällt |
| Suchitepeque beschnitten übernommen | fällt |
| Isla de la Juventud als Provinz | fällt |
| Distrito Nacional als „Provinz Nacional" | fällt |
| Bay Islands mit doppeltem Artikel | fällt |
| Guatemalas Departement zirkulär benannt | fällt |

## Stand der Reihe — dreiundzwanzig Länder

    IN 2.688/36  CN 1.696/31  MX 460/32  PH 427/17  ID 425/38
    CA   341/13  IR   321/31  PK 313/ 7  UA 283/27  MY 278/16
    TH   237/77  ZA   225/ 9  NG 212/37  TZ 147/31  BE 131/ 3
    CU   111/16  HU    95/20  GR  95/13  RO  88/42  CZ  84/14
    GT    74/22  HN    42/18  DO  36/32
    ---------------------------------------------------------
    8.809 Stadt-URLs, 582 Einheiten (v1.41.41 bis .52)

**35,5 %** aller 24.843 Stadt-URLs in zwölf Iterationen, **126 Zusicherungen in dreizehn
Wächterdateien**, 54 Mutationen geprüft — alle fallen.

## Was in Mittelamerika noch offen ist

    CR  28 Seiten   NI  27   HT  26   SV  24   PA  16   PR  14   JM  9

Zusammen 144 Stadt-URLs. Dieselbe Methode, und für Haiti kommt eine Frage dazu, die die anderen
nicht hatten: die Departementsnamen sind französisch, und ob der Speicher sie französisch oder
englisch führt, muss erst gelesen werden.
