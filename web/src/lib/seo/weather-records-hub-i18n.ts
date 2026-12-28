// Die Beschreibung der /weather-records-EINSTIEGSSEITE, lokalisiert.
//
// Befund vom 02.10.2026: `weatherRecordsHubMetadata` setzte sie als englisches Literal — auf
// allen 34 Sprachfassungen. Eine meta-description erscheint nicht auf der Seite, sondern in der
// Trefferliste; ein englischer Satz unter hreflang="de" ist dort dieselbe Art Leck wie im
// Seitentext, nur schlechter sichtbar.
//
// EIGENE DATEI und nicht in weather-records-locales.ts: dort stehen die Zeichenketten der
// LAENDERSEITEN, jede mit einem {country}-Platzhalter. Der Hub hat kein Land — er ist die Ebene
// darueber —, und einen Platzhalter mit „weltweit" zu fuellen ergibt in den meisten Sprachen
// keinen Satz („Wetterextreme in Weltweit").
export const WEATHER_RECORDS_HUB_DESC: Record<string, string> = {
  en: "Live weather extremes by country — the hottest, coldest, windiest and wettest cities right now, ranked. Pick a country for its current records.",
  de: "Wetterextreme nach Land, live: die heißesten, kältesten, windigsten und nassesten Städte gerade jetzt, im Ranking. Ein Land wählen für seine aktuellen Extremwerte.",
  fr: "Extrêmes météo par pays, en direct : les villes les plus chaudes, froides, venteuses et pluvieuses en ce moment, classées. Choisissez un pays pour ses records actuels.",
  es: "Extremos del tiempo por país, en directo: las ciudades más cálidas, frías, ventosas y lluviosas ahora mismo, clasificadas. Elige un país para ver sus récords actuales.",
  it: "Estremi meteo per paese, in diretta: le città più calde, fredde, ventose e piovose in questo momento, in classifica. Scegli un paese per i suoi record attuali.",
  pt: "Extremos do tempo por país, em direto: as cidades mais quentes, frias, ventosas e chuvosas neste momento, classificadas. Escolha um país para os seus recordes atuais.",
  nl: "Weerextremen per land, live: de heetste, koudste, winderigste en natste steden van dit moment, gerangschikt. Kies een land voor de actuele records.",
  pl: "Ekstrema pogodowe według kraju, na żywo: najcieplejsze, najzimniejsze, najbardziej wietrzne i deszczowe miasta teraz, w rankingu. Wybierz kraj, by zobaczyć jego rekordy.",
  ru: "Погодные экстремумы по странам в реальном времени: самые жаркие, холодные, ветреные и дождливые города прямо сейчас, в рейтинге. Выберите страну для её рекордов.",
  uk: "Погодні екстремуми за країнами в реальному часі: найтепліші, найхолодніші, найвітряніші та найдощовіші міста зараз, у рейтингу. Оберіть країну для її рекордів.",
  ro: "Extreme meteo pe țări, în direct: cele mai calde, reci, vântoase și ploioase orașe chiar acum, clasate. Alege o țară pentru recordurile ei actuale.",
  el: "Ακραίες τιμές καιρού ανά χώρα, ζωντανά: οι πιο ζεστές, κρύες, ανεμώδεις και βροχερές πόλεις αυτή τη στιγμή, σε κατάταξη. Επιλέξτε χώρα για τα τρέχοντα ρεκόρ της.",
  cs: "Teplotní a srážkové extrémy podle zemí, živě: nejteplejší, nejchladnější, největrnější a nejdeštivější města právě teď, v žebříčku. Vyberte zemi a zobrazte její rekordy.",
  sk: "Teplotné a zrážkové extrémy podľa krajín, naživo: najteplejšie, najchladnejšie, najveternejšie a najdaždivejšie mestá práve teraz. Vyberte krajinu a zobrazte jej rekordy.",
  hu: "Időjárási szélsőségek országonként, élőben: a legmelegebb, leghidegebb, legszelesebb és legcsapadékosabb városok éppen most, rangsorban. Válassz országot a rekordjaihoz.",
  sv: "Väderextremer per land, live: de varmaste, kallaste, blåsigaste och blötaste städerna just nu, rankade. Välj ett land för dess aktuella rekord.",
  da: "Vejrekstremer efter land, live: de varmeste, koldeste, mest blæsende og vådeste byer lige nu, rangeret. Vælg et land for dets aktuelle rekorder.",
  fi: "Sään ääripäät maittain, reaaliajassa: lämpimimmät, kylmimmät, tuulisimmat ja sateisimmat kaupungit juuri nyt, järjestyksessä. Valitse maa nähdäksesi sen ennätykset.",
  nb: "Værekstremer per land, direkte: de varmeste, kaldeste, mest vindfulle og våteste byene akkurat nå, rangert. Velg et land for landets aktuelle rekorder.",
  bg: "Климатични крайности по държави на живо: най-топлите, най-студените, най-ветровитите и най-влажните градове в момента, в класация. Изберете държава за нейните рекорди.",
  hr: "Vremenski ekstremi po državama, uživo: najtopliji, najhladniji, najvjetrovitiji i najkišovitiji gradovi upravo sada, na ljestvici. Odaberite državu za njezine rekorde.",
  sl: "Vremenski ekstremi po državah, v živo: najtoplejša, najhladnejša, najbolj vetrovna in najbolj namočena mesta prav zdaj, razvrščena. Izberite državo za njene rekorde.",
  lt: "Orų kraštutinumai pagal šalis realiuoju laiku: šilčiausi, šalčiausi, vėjuočiausi ir lietingiausi miestai dabar, reitinge. Pasirinkite šalį ir pamatysite jos rekordus.",
  lv: "Laikapstākļu ekstrēmi pa valstīm tiešraidē: siltākās, aukstākās, vējainākās un mitrākās pilsētas tieši tagad, sarindotas. Izvēlieties valsti, lai redzētu tās rekordus.",
  et: "Ilmaekstreemid riikide kaupa reaalajas: soojimad, külmimad, tuulisemad ja sajusemad linnad praegu, pingereas. Vali riik, et näha selle praeguseid rekordeid.",
  ca: "Extrems meteorològics per país, en directe: les ciutats més càlides, fredes, ventoses i plujoses ara mateix, classificades. Tria un país per veure els seus rècords.",
  is: "Veðuröfgar eftir löndum í rauntíma: heitustu, köldustu, hvassustu og blautustu borgirnar núna, raðað. Veldu land til að sjá núverandi met þess.",
  tr: "Ülkelere göre hava uç değerleri, canlı: şu anda en sıcak, en soğuk, en rüzgârlı ve en yağışlı şehirler sıralamada. Güncel rekorlar için bir ülke seçin.",
  ar: "أرقام الطقس القياسية حسب الدولة مباشرة: أحر المدن وأبردها وأكثرها رياحًا وأمطارًا الآن، مرتبة. اختر دولة لعرض أرقامها الحالية.",
  fa: "رکوردهای زندهٔ آب‌وهوا بر پایهٔ کشور: گرم‌ترین، سردترین، پرُبادترین و پربارش‌ترین شهرها همین حالا، رتبه‌بندی‌شده. کشوری را برای دیدن رکوردهایش برگزینید.",
  ja: "国別の気象極値をライブで表示します。いま最も暑い都市、最も寒い都市、最も風が強い都市、最も雨の多い都市をランキングで。国を選ぶと現在の記録が開きます。",
  ko: "국가별 기상 극값을 실시간으로 보여 줍니다. 지금 가장 덥고, 가장 춥고, 바람이 세고, 비가 많은 도시를 순위로 정리했습니다. 국가를 고르면 현재 기록이 열립니다.",
  vi: "Kỷ lục thời tiết theo quốc gia, trực tiếp: những thành phố nóng nhất, lạnh nhất, nhiều gió nhất và mưa nhiều nhất ngay lúc này, được xếp hạng. Chọn một quốc gia để xem.",
  zh: "按国家实时呈现天气极值：当前最热、最冷、风力最大与降水最多的城市排行榜。选择任意一个国家，即可查看它此刻的各项天气纪录。",
};

/** Die Beschreibung in der Sprache der Seite, sonst die englische Vorlage. */
export function weatherRecordsHubDesc(lang: string): string {
  return WEATHER_RECORDS_HUB_DESC[lang] ?? WEATHER_RECORDS_HUB_DESC.en;
}
