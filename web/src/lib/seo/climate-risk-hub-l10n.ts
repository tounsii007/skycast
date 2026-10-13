// GENERATED — do not edit by hand. Native climate-risk HUB intro + FAQ per SEO language,
// assembled from scratch-i18n/hub/*.json by scripts/assemble-cr-hub-l10n.mjs. English + German
// live inline in view-seo.ts (VIEW_SEO["climate-risk"]); these are merged into VIEW_INTRO_L10N /
// VIEW_FAQ_L10N at load so /<lang>/climate-risk renders native and self-canonicalises.
// SERVER-ONLY. Dieses Korpus ist ein mehrsprachiges Textwerk und darf das Client-Buendel NICHT
// erreichen. Es stand bis zum 12.10.2026 ueber `view-seo.ts` an den Client-Komponenten
// `ViewIntro`/`ViewFaq` und ging als geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das HTML
// JEDER Ansichtsseite (docs/pagespeed-plan-2026-10-12.md, B3/B13). Der Waechter dagegen ist
// zweiteilig: dieses `import "server-only"` bricht den BUILD, sobald ein Client-Modul es zieht,
// und `view-seo-leak.guard.test.ts` verfolgt den Importgraphen rueckwaerts bis zum naechsten
// "use client" und besteht auf NULL Pfaden.
import "server-only";

import type { ViewIntroContent, ViewFaqItem } from "./view-seo-types";

export const CR_HUB_INTRO: Record<string, ViewIntroContent> = {
  "ar": {
    "lead": "عرض المخاطر المناخية هو ملف استشرافي للمدينة: فبدلًا من العقود الماضية، يُظهر كيف يُتوقع أن يتغير المناخ اليومي بحلول عام 2050. يقارن فترة مرجعية 1991–2020 بإسقاط للفترة 2021–2050 مستمدّ من نموذج مناخي CMIP6 مُصغَّر المقياس، ويصنّف كل مؤشر — لصالح المسافرين ومشتري العقارات والبستانيين وتخطيط الطاقة ومقارنات المدن. ثلاثة محاور:",
    "groups": [
      {
        "label": "الحرارة والراحة",
        "text": "الأيام الحارة والليالي المدارية والطلب على التبريد مقابل التدفئة — كم سترتفع درجات الحرارة، وكيف يميل ميزان الطاقة الموسمي من التدفئة نحو التبريد."
      },
      {
        "label": "المياه والجفاف",
        "text": "التساقط السنوي، وأطول فترة جفاف، وأيام الأمطار الغزيرة، ورطوبة التربة السطحية — التأرجح بين قلة المياه وفرطها."
      },
      {
        "label": "الصقيع وموسم النمو",
        "text": "أيام الصقيع وطول موسم النمو، وهما التحولان الأكثر تأثيرًا في البستنة والزراعة والآفات."
      }
    ]
  },
  "bg": {
    "lead": "Изгледът за климатичен риск е прогнозен профил на един град: вместо последните десетилетия той показва как всекидневният климат се очаква да се промени до 2050 г. Сравнява референтен период 1991–2020 г. с проекция за 2021–2050 г. от регионализиран (downscaled) климатичен модел CMIP6 и оценява всеки показател – за пътуващи, купувачи на жилища, градинари, енергийно планиране и сравнения между градове. Три теми:",
    "groups": [
      {
        "label": "Топлина и комфорт",
        "text": "Горещи дни, тропически нощи и потребност от охлаждане спрямо отопление – с колко ще стане по-горещо и как сезонният енергиен баланс се измества от отопление към охлаждане."
      },
      {
        "label": "Вода и засуха",
        "text": "Годишни валежи, най-дългият сух период, дни с проливен дъжд и влажност на повърхностния почвен слой – колебанието между твърде малко и твърде много вода."
      },
      {
        "label": "Мраз и вегетационен период",
        "text": "Дни с мраз и продължителността на вегетационния период – двете промени, които най-силно засягат градинарството, земеделието и вредителите."
      }
    ]
  },
  "ca": {
    "lead": "La vista de risc climàtic és un perfil prospectiu d'una ciutat: en lloc de les darreres dècades, mostra com es preveu que canviï el clima quotidià d'aquí a 2050. Compara un període de referència 1991–2020 amb una projecció 2021–2050 d'un model climàtic CMIP6 regionalitzat i qualifica cada indicador — per a viatgers, compradors d'habitatge, jardiners, planificació energètica i comparacions entre ciutats. Tres temes:",
    "groups": [
      {
        "label": "Calor i confort",
        "text": "Dies calorosos, nits tropicals i demanda de refrigeració enfront de calefacció — quant més calor farà i com el balanç energètic estacional bascula de la calefacció cap a la refrigeració."
      },
      {
        "label": "Aigua i sequera",
        "text": "Precipitació anual, el període sec més llarg, dies de pluja intensa i humitat del sòl superficial — l'oscil·lació entre massa poca i massa aigua."
      },
      {
        "label": "Gelada i període vegetatiu",
        "text": "Dies de gelada i la durada del període vegetatiu, els dos canvis que més transformen la jardineria, l'agricultura i les plagues."
      }
    ]
  },
  "cs": {
    "lead": "Pohled na klimatická rizika je výhledový profil města: místo posledních desetiletí ukazuje, jak se každodenní klima pravděpodobně změní do roku 2050. Porovnává referenční období 1991–2020 s projekcí 2021–2050 z downscalovaného klimatického modelu CMIP6 a hodnotí každý ukazatel – pro cestovatele, zájemce o nemovitosti, zahrádkáře, energetické plánování a srovnávání měst. Tři témata:",
    "groups": [
      {
        "label": "Horko a komfort",
        "text": "Tropické dny, tropické noci a potřeba chlazení oproti vytápění – o kolik bude tepleji a jak se sezónní energetická bilance překlápí od vytápění k chlazení."
      },
      {
        "label": "Voda a sucho",
        "text": "Roční úhrn srážek, nejdelší období sucha, dny s přívalovými srážkami a vlhkost svrchní vrstvy půdy – kolísání mezi nedostatkem a přebytkem vody."
      },
      {
        "label": "Mráz a vegetační období",
        "text": "Mrazové dny a délka vegetačního období, dva posuny, které nejvíce mění zahradničení, zemědělství a výskyt škůdců."
      }
    ]
  },
  "da": {
    "lead": "Klimarisiko-visningen er en fremadskuende profil for en by: i stedet for de seneste årtier viser den, hvordan hverdagsklimaet forventes at ændre sig frem mod 2050. Den sammenligner en referenceperiode 1991–2020 med en fremskrivning for 2021–2050 fra en nedskaleret CMIP6-klimamodel og giver hver indikator en karakter – for rejsende, boligkøbere, havefolk, energiplanlægning og sammenligning af byer. Tre temaer:",
    "groups": [
      {
        "label": "Varme & komfort",
        "text": "Varme dage, tropenætter og køle- kontra varmebehov – hvor meget varmere det bliver, og hvordan den sæsonmæssige energibalance tipper fra opvarmning mod køling."
      },
      {
        "label": "Vand & tørke",
        "text": "Årsnedbør, den længste tørkeperiode, dage med kraftig regn og fugtighed i det øverste jordlag – udsvinget mellem for lidt og for meget vand."
      },
      {
        "label": "Frost & vækstsæson",
        "text": "Frostdage og vækstsæsonens længde, de to forskydninger, der ændrer havebrug, landbrug og skadedyr mest."
      }
    ]
  },
  "el": {
    "lead": "Η προβολή κλιματικού κινδύνου είναι ένα προγνωστικό προφίλ για μια πόλη: αντί για τις τελευταίες δεκαετίες, δείχνει πώς προβλέπεται να μεταβληθεί το καθημερινό κλίμα έως το 2050. Συγκρίνει μια περίοδο αναφοράς 1991–2020 με μια προβολή 2021–2050 από ένα υποκλιμακωμένο κλιματικό μοντέλο CMIP6 και βαθμολογεί κάθε δείκτη — για ταξιδιώτες, υποψήφιους αγοραστές κατοικίας, κηπουρούς, τον ενεργειακό σχεδιασμό και τις συγκρίσεις πόλεων. Τρεις θεματικές ενότητες:",
    "groups": [
      {
        "label": "Ζέστη & άνεση",
        "text": "Θερμές ημέρες, τροπικές νύχτες και ζήτηση ψύξης έναντι θέρμανσης — πόσο θερμότερα θα γίνει και πώς το εποχικό ενεργειακό ισοζύγιο μετατοπίζεται από τη θέρμανση προς την ψύξη."
      },
      {
        "label": "Νερό & ξηρασία",
        "text": "Ετήσια βροχόπτωση, η μεγαλύτερη ξηρή περίοδος, ημέρες έντονης βροχόπτωσης και υγρασία του επιφανειακού εδάφους — η ταλάντωση ανάμεσα σε πολύ λίγο και πάρα πολύ νερό."
      },
      {
        "label": "Παγετός & βλαστική περίοδος",
        "text": "Ημέρες παγετού και η διάρκεια της βλαστικής περιόδου, οι δύο μεταβολές που αλλάζουν περισσότερο την κηπουρική, τη γεωργία και τα επιβλαβή έντομα."
      }
    ]
  },
  "es": {
    "lead": "La vista de riesgo climático es un perfil prospectivo de una ciudad: en lugar de las últimas décadas, muestra cómo se prevé que cambie el clima cotidiano de aquí a 2050. Compara un periodo de referencia de 1991–2020 con una proyección de 2021–2050 procedente de un modelo climático CMIP6 con reducción de escala y califica cada indicador — para viajeros, compradores de vivienda, jardineros, planificación energética y comparaciones entre ciudades. Tres temas:",
    "groups": [
      {
        "label": "Calor y confort",
        "text": "Días calurosos, noches tropicales y demanda de refrigeración frente a calefacción — cuánto más calor hará y cómo el balance energético estacional bascula de la calefacción hacia la refrigeración."
      },
      {
        "label": "Agua y sequía",
        "text": "Precipitación anual, la racha seca más larga, días de lluvia intensa y humedad del suelo superficial — el vaivén entre la escasez y el exceso de agua."
      },
      {
        "label": "Heladas y periodo vegetativo",
        "text": "Días de helada y la duración del periodo vegetativo, los dos cambios que más alteran la jardinería, la agricultura y las plagas."
      }
    ]
  },
  "et": {
    "lead": "Kliimariski vaade on linna tulevikku suunatud profiil: viimaste aastakümnete asemel näitab see, kuidas igapäevane kliima 2050. aastaks eeldatavasti muutub. See võrdleb võrdlusperioodi 1991–2020 projektsiooniga 2021–2050, mis pärineb allamastaabitud CMIP6 kliimamudelist, ning hindab iga näitajat – reisijate, kinnisvarahuviliste, aednike, energiaplaneerimise ja linnade võrdluse tarbeks. Kolm teemat:",
    "groups": [
      {
        "label": "Kuumus ja mugavus",
        "text": "Kuumad päevad, troopilised ööd ning jahutusvajadus võrreldes küttevajadusega – kui palju kuumemaks läheb ja kuidas hooajaline energiabilanss kütmiselt jahutamisele kaldub."
      },
      {
        "label": "Vesi ja põud",
        "text": "Aastane sademehulk, pikim põuaperiood, paduvihmapäevad ja pinnase pealmise kihi niiskus – kõikumine liiga vähese ja liiga suure veehulga vahel."
      },
      {
        "label": "Külm ja kasvuperiood",
        "text": "Külmapäevad ja kasvuperioodi pikkus – kaks nihet, mis muudavad aiandust, põllumajandust ja kahjureid kõige enam."
      }
    ]
  },
  "fa": {
    "lead": "نمای خطر اقلیمی یک نمای آینده‌نگرانه برای هر شهر است: به‌جای دهه‌های گذشته، نشان می‌دهد که اقلیم روزمره تا سال 2050 چگونه تغییر خواهد کرد. این نما یک دورهٔ مرجع 1991–2020 را با یک پیش‌نگری 2021–2050 برگرفته از یک مدل اقلیمی ریزمقیاس‌شدهٔ CMIP6 مقایسه می‌کند و هر شاخص را درجه‌بندی می‌نماید — برای مسافران، خریداران مسکن، باغبانان، برنامه‌ریزی انرژی و مقایسهٔ شهرها. سه محور:",
    "groups": [
      {
        "label": "گرما و آسایش",
        "text": "روزهای گرم، شب‌های حاره‌ای و نیاز به سرمایش در برابر گرمایش — اینکه هوا چقدر گرم‌تر می‌شود و چگونه توازن فصلی انرژی از گرمایش به‌سوی سرمایش می‌چرخد."
      },
      {
        "label": "آب و خشکسالی",
        "text": "بارش سالانه، طولانی‌ترین دورهٔ خشک، روزهای بارش شدید و رطوبت خاک سطحی — نوسان میان کمبود و فزونی آب."
      },
      {
        "label": "یخبندان و فصل رویش",
        "text": "روزهای یخبندان و طول فصل رویش، دو تغییری که بیش از همه باغبانی، کشاورزی و آفات را دگرگون می‌کنند."
      }
    ]
  },
  "fi": {
    "lead": "Ilmastoriskinäkymä on kaupungin tulevaisuuteen katsova profiili: viime vuosikymmenten sijaan se näyttää, miten arjen ilmaston ennustetaan muuttuvan vuoteen 2050 mennessä. Se vertaa vertailujaksoa 1991–2020 alaskaalatun CMIP6-ilmastomallin projektioon 2021–2050 ja arvioi jokaisen indikaattorin – matkailijoille, asunnonostajille, puutarhureille, energiasuunnitteluun ja kaupunkien vertailuun. Kolme teemaa:",
    "groups": [
      {
        "label": "Helle ja mukavuus",
        "text": "Hellepäivät, trooppiset yöt sekä jäähdytys- ja lämmitystarve – kuinka paljon kuumemmaksi käy ja miten kausittainen energiatase kallistuu lämmityksestä jäähdytykseen."
      },
      {
        "label": "Vesi ja kuivuus",
        "text": "Vuotuinen sademäärä, pisin poutajakso, rankkasadepäivät ja pintamaan kosteus – vaihtelu liian vähäisen ja liian runsaan veden välillä."
      },
      {
        "label": "Pakkanen ja kasvukausi",
        "text": "Pakkaspäivät ja kasvukauden pituus, ne kaksi muutosta, jotka vaikuttavat eniten puutarhanhoitoon, maatalouteen ja tuholaisiin."
      }
    ]
  },
  "fr": {
    "lead": "La vue «\u00a0risque climatique\u00a0» est un profil prospectif pour une ville\u00a0: non pas les dernières décennies, mais la manière dont le climat quotidien devrait évoluer d'ici 2050. Elle compare une période de référence 1991–2020 à une projection 2021–2050 issue d'un modèle climatique CMIP6 régionalisé, et évalue chaque indicateur — pour les voyageurs, les acquéreurs immobiliers, les jardiniers, la planification énergétique et la comparaison entre villes. Trois thèmes\u00a0:",
    "groups": [
      {
        "label": "Chaleur & confort",
        "text": "Journées chaudes, nuits tropicales et besoins de climatisation par rapport au chauffage — de combien il fera plus chaud et comment le bilan énergétique saisonnier bascule du chauffage vers le refroidissement."
      },
      {
        "label": "Eau & sécheresse",
        "text": "Précipitations annuelles, plus longue période sèche, jours de fortes pluies et humidité superficielle du sol — l'oscillation entre trop peu et trop d'eau."
      },
      {
        "label": "Gel & saison de végétation",
        "text": "Jours de gel et longueur de la saison de végétation, les deux évolutions qui transforment le plus le jardinage, l'agriculture et les ravageurs."
      }
    ]
  },
  "hr": {
    "lead": "Prikaz klimatskog rizika je profil grada usmjeren u budućnost: umjesto proteklih desetljeća pokazuje kako će se svakodnevna klima prema projekcijama promijeniti do 2050. Uspoređuje referentno razdoblje 1991.–2020. s projekcijom 2021.–2050. iz regionaliziranog klimatskog modela CMIP6 i ocjenjuje svaki pokazatelj – za putnike, kupce nekretnina, vrtlare, energetsko planiranje i usporedbu gradova. Tri teme:",
    "groups": [
      {
        "label": "Toplina i udobnost",
        "text": "Vrući dani, tropske noći te potreba za hlađenjem naspram grijanja – koliko će biti toplije i kako se sezonska energetska bilanca preokreće s grijanja prema hlađenju."
      },
      {
        "label": "Voda i suša",
        "text": "Godišnja količina oborina, najduže sušno razdoblje, dani s obilnom kišom i vlažnost površinskog sloja tla – kolebanje između premalo i previše vode."
      },
      {
        "label": "Mraz i vegetacijsko razdoblje",
        "text": "Dani s mrazom i duljina vegetacijskog razdoblja, dvije promjene koje najviše mijenjaju vrtlarstvo, poljoprivredu i štetnike."
      }
    ]
  },
  "hu": {
    "lead": "A klímakockázati nézet egy előretekintő profil egy városról: nem az elmúlt évtizedeket mutatja, hanem azt, hogyan változik előreláthatóan a hétköznapi éghajlat 2050-ig. Egy 1991–2020-as referencia-időszakot vet össze egy 2021–2050-es projekcióval, amely egy leskálázott CMIP6 klímamodellből származik, és minden mutatót osztályoz – utazóknak, ingatlanvásárlóknak, kertészeknek, energiatervezéshez és városok összehasonlításához. Három téma:",
    "groups": [
      {
        "label": "Hőség és komfort",
        "text": "Hőségnapok, trópusi éjszakák, valamint a hűtési és fűtési igény – mennyivel lesz melegebb, és hogyan billen át a szezonális energiamérleg a fűtésről a hűtésre."
      },
      {
        "label": "Víz és aszály",
        "text": "Éves csapadékmennyiség, a leghosszabb száraz időszak, a heves esőzéses napok és a felső talajréteg nedvessége – az ingadozás a túl kevés és a túl sok víz között."
      },
      {
        "label": "Fagy és tenyészidőszak",
        "text": "Fagyos napok és a tenyészidőszak hossza – ez az a két eltolódás, amely a legjobban átalakítja a kertészkedést, a mezőgazdaságot és a kártevők helyzetét."
      }
    ]
  },
  "is": {
    "lead": "Loftslagsáhættu-yfirlitið er framsýnt snið fyrir borg: í stað síðustu áratuga sýnir það hvernig spáð er að hversdagsloftslagið breytist fram til 2050. Það ber saman viðmiðunartímabilið 1991–2020 við spá fyrir 2021–2050 úr niðurkvörðuðu CMIP6-loftslagslíkani og gefur hverjum mælikvarða einkunn – fyrir ferðalanga, húsnæðiskaupendur, garðyrkjufólk, orkuáætlanir og samanburð borga. Þrjú viðfangsefni:",
    "groups": [
      {
        "label": "Hiti og vellíðan",
        "text": "Hitadagar, hitabeltisnætur og kæli- á móti kyndiþörf – hversu miklu heitara verður og hvernig árstíðabundið orkujafnvægi hallast frá kyndingu yfir í kælingu."
      },
      {
        "label": "Vatn og þurrkar",
        "text": "Ársúrkoma, lengsta þurrkatímabil, ákafarigningardagar og jarðvegsraki í efsta lagi – sveiflan milli of lítils og of mikils vatns."
      },
      {
        "label": "Frost og sprettutími",
        "text": "Frostdagar og lengd sprettutímans, þær tvær breytingar sem hafa mest áhrif á garðyrkju, landbúnað og meindýr."
      }
    ]
  },
  "it": {
    "lead": "La vista rischio climatico è un profilo previsionale per una città: non gli ultimi decenni, ma come si prevede che il clima quotidiano cambierà entro il 2050. Confronta un periodo di riferimento 1991–2020 con una proiezione 2021–2050 tratta da un modello climatico CMIP6 regionalizzato e valuta ogni indicatore — per chi viaggia, chi acquista casa, chi coltiva un giardino, per la pianificazione energetica e i confronti tra città. Tre temi:",
    "groups": [
      {
        "label": "Caldo e comfort",
        "text": "Giorni caldi, notti tropicali e fabbisogno di raffrescamento rispetto a quello di riscaldamento — quanto farà più caldo e come il bilancio energetico stagionale si sposta dal riscaldamento verso il raffrescamento."
      },
      {
        "label": "Acqua e siccità",
        "text": "Precipitazione annua, periodo secco più lungo, giorni di pioggia intensa e umidità del suolo superficiale — l'oscillazione tra troppo poca e troppa acqua."
      },
      {
        "label": "Gelo e stagione vegetativa",
        "text": "Giorni di gelo e durata della stagione vegetativa, i due cambiamenti che più incidono su giardinaggio, agricoltura e parassiti."
      }
    ]
  },
  "ja": {
    "lead": "気候リスクビューは、都市の将来を見据えたプロファイルです。過去数十年ではなく、2050年までに日常の気候がどのように変化すると予測されるかを示します。1991〜2020年の基準期間と、ダウンスケーリングしたCMIP6気候モデルによる2021〜2050年の予測を比較し、各指標を評価します。旅行者、住宅購入者、園芸愛好家、エネルギー計画、都市比較のために役立ちます。3つのテーマがあります。",
    "groups": [
      {
        "label": "暑熱と快適性",
        "text": "真夏日、熱帯夜、そして冷房と暖房の需要——どれだけ暑くなるか、そして季節ごとのエネルギー収支が暖房から冷房へどのように傾いていくか。"
      },
      {
        "label": "水と干ばつ",
        "text": "年間降水量、最長の乾燥期間、大雨日数、表層土壌の水分——水が少なすぎる状態と多すぎる状態のあいだの振れ幅。"
      },
      {
        "label": "霜と生育期間",
        "text": "霜日数と生育期間の長さ。園芸、農業、そして病害虫を最も大きく左右する2つの変化。"
      }
    ]
  },
  "ko": {
    "lead": "기후 리스크 화면은 도시의 미래 지향적 프로필입니다. 지난 수십 년이 아니라, 일상 기후가 2050년까지 어떻게 변할 것으로 전망되는지를 보여줍니다. 다운스케일링된 CMIP6 기후 모델을 바탕으로 1991~2020년 기준 기간과 2021~2050년 전망을 비교하고 각 지표에 등급을 매깁니다. 여행자, 주택 구매자, 정원 관리자, 에너지 계획, 도시 간 비교를 위해서입니다. 세 가지 주제:",
    "groups": [
      {
        "label": "더위와 쾌적성",
        "text": "폭염일, 열대야, 그리고 난방 대비 냉방 수요. 얼마나 더워지는지, 그리고 계절별 에너지 균형이 난방에서 냉방으로 어떻게 기우는지를 다룹니다."
      },
      {
        "label": "물과 가뭄",
        "text": "연강수량, 최장 무강수 기간, 호우일, 표토 수분: 물이 너무 적을 때와 너무 많을 때 사이의 진폭을 다룹니다."
      },
      {
        "label": "서리와 생육 기간",
        "text": "서리일과 생육 기간의 길이: 원예, 농업, 병해충을 가장 크게 바꾸는 두 가지 변화입니다."
      }
    ]
  },
  "lt": {
    "lead": "Klimato rizikos rodinys yra į ateitį orientuotas miesto profilis: vietoj pastarųjų dešimtmečių jis rodo, kaip kasdienis klimatas, prognozuojama, pasikeis iki 2050 m. Jis palygina 1991–2020 m. bazinį laikotarpį su 2021–2050 m. projekcija iš detalizuoto (angl. downscaled) CMIP6 klimato modelio ir įvertina kiekvieną rodiklį – keliautojams, būsto pirkėjams, sodininkams, energetikos planavimui ir miestų palyginimams. Trys temos:",
    "groups": [
      {
        "label": "Karštis ir komfortas",
        "text": "Karštos dienos, tropinės naktys ir vėsinimo bei šildymo poreikis – kiek karščiau bus ir kaip sezoninis energijos balansas persislenka nuo šildymo link vėsinimo."
      },
      {
        "label": "Vanduo ir sausra",
        "text": "Metinis kritulių kiekis, ilgiausias sausas laikotarpis, gausių liūčių dienos ir viršutinio dirvožemio drėgmė – svyravimas tarp per mažo ir per didelio vandens kiekio."
      },
      {
        "label": "Šalna ir vegetacijos sezonas",
        "text": "Šalnų dienos ir vegetacijos sezono trukmė – du poslinkiai, kurie labiausiai keičia sodininkystę, žemės ūkį ir kenkėjų plitimą."
      }
    ]
  },
  "lv": {
    "lead": "Klimata riska skats ir uz nākotni vērsts pilsētas profils: nevis pēdējās desmitgades, bet gan tas, kā ikdienas klimats prognozēti mainīsies līdz 2050. gadam. Tas salīdzina 1991.–2020. gada atsauces periodu ar 2021.–2050. gada projekciju no lejupmērogota CMIP6 klimata modeļa un novērtē katru rādītāju – ceļotājiem, nekustamā īpašuma pircējiem, dārzkopjiem, enerģētikas plānošanai un pilsētu salīdzināšanai. Trīs tēmas:",
    "groups": [
      {
        "label": "Karstums un komforts",
        "text": "Karstās dienas, tropiskās naktis un dzesēšanas pieprasījums pret apkures pieprasījumu – cik daudz karstāks kļūs un kā sezonālais enerģijas bilances līdzsvars nosveras no apkures uz dzesēšanu."
      },
      {
        "label": "Ūdens un sausums",
        "text": "Gada nokrišņu daudzums, garākais sausuma periods, stipru lietavu dienas un augsnes virskārtas mitrums – svārstības starp pārāk maz un pārāk daudz ūdens."
      },
      {
        "label": "Salna un veģetācijas periods",
        "text": "Salnas dienas un veģetācijas perioda ilgums – abas pārmaiņas, kas visvairāk ietekmē dārzkopību, lauksaimniecību un kaitēkļus."
      }
    ]
  },
  "nb": {
    "lead": "Klimarisiko-visningen er en fremtidsrettet profil for en by: ikke de siste tiårene, men hvordan hverdagsklimaet ventes å endre seg fram mot 2050. Den sammenligner en referanseperiode 1991–2020 med en framskrivning for 2021–2050 fra en nedskalert CMIP6-klimamodell og gir hver indikator en karakter – for reisende, boligkjøpere, hageeiere, energiplanlegging og sammenligning av byer. Tre temaer:",
    "groups": [
      {
        "label": "Varme og komfort",
        "text": "Varme dager, tropenetter og kjøle- kontra oppvarmingsbehov – hvor mye varmere det blir, og hvordan den sesongmessige energibalansen tipper fra oppvarming mot kjøling."
      },
      {
        "label": "Vann og tørke",
        "text": "Årsnedbør, den lengste tørkeperioden, dager med kraftig nedbør og fuktighet i det øverste jordlaget – svingningen mellom for lite og for mye vann."
      },
      {
        "label": "Frost og vekstsesong",
        "text": "Frostdager og vekstsesongens lengde, de to endringene som i størst grad påvirker hagebruk, jordbruk og skadedyr."
      }
    ]
  },
  "nl": {
    "lead": "De klimaatrisico-weergave is een vooruitblikkend profiel voor een stad: niet de afgelopen decennia, maar hoe het dagelijkse klimaat naar verwachting tot 2050 verandert. Ze vergelijkt een referentieperiode 1991–2020 met een projectie 2021–2050 uit een neergeschaald CMIP6-klimaatmodel en beoordeelt elke indicator – voor reizigers, woningkopers, tuinliefhebbers, energieplanning en stedenvergelijkingen. Drie thema's:",
    "groups": [
      {
        "label": "Hitte & comfort",
        "text": "Hete dagen, tropennachten en koel- versus verwarmingsbehoefte – hoeveel warmer het wordt en hoe de seizoensgebonden energiebalans van verwarmen naar koelen omslaat."
      },
      {
        "label": "Water & droogte",
        "text": "Jaarlijkse neerslag, de langste droge periode, dagen met zware regen en bodemvocht in de toplaag – het schommelen tussen te weinig en te veel water."
      },
      {
        "label": "Vorst & groeiseizoen",
        "text": "Vorstdagen en de lengte van het groeiseizoen, de twee verschuivingen die tuinieren, landbouw en plagen het sterkst veranderen."
      }
    ]
  },
  "pl": {
    "lead": "Widok ryzyka klimatycznego to prognostyczny profil miasta: zamiast ostatnich dekad pokazuje, jak codzienny klimat ma się zmienić do roku 2050. Porównuje okres bazowy 1991–2020 z projekcją 2021–2050 pochodzącą z modelu klimatycznego CMIP6 poddanego downscalingowi i ocenia każdy wskaźnik – z myślą o podróżnych, kupujących nieruchomości, ogrodnikach, planowaniu energetycznym i porównaniach miast. Trzy obszary:",
    "groups": [
      {
        "label": "Upał i komfort",
        "text": "Dni upalne, noce tropikalne oraz zapotrzebowanie na chłodzenie w porównaniu z ogrzewaniem – o ile będzie cieplej i jak sezonowy bilans energetyczny przechyla się od ogrzewania ku chłodzeniu."
      },
      {
        "label": "Woda i susza",
        "text": "Roczna suma opadów, najdłuższy okres bezopadowy, dni z ulewnym deszczem i wilgotność wierzchniej warstwy gleby – wahania między niedoborem a nadmiarem wody."
      },
      {
        "label": "Mróz i okres wegetacyjny",
        "text": "Dni z przymrozkiem i długość okresu wegetacyjnego – dwie zmiany, które najsilniej wpływają na ogrodnictwo, rolnictwo i szkodniki."
      }
    ]
  },
  "pt": {
    "lead": "A vista de risco climático é um perfil prospetivo de uma cidade: em vez das últimas décadas, mostra como se prevê que o clima do dia a dia se altere até 2050. Compara um período de referência de 1991–2020 com uma projeção de 2021–2050 de um modelo climático CMIP6 regionalizado e classifica cada indicador — para viajantes, compradores de casa, jardineiros, planeamento energético e comparações entre cidades. Três temas:",
    "groups": [
      {
        "label": "Calor e conforto",
        "text": "Dias quentes, noites tropicais e procura de arrefecimento face à de aquecimento — quanto mais quente fica e como o balanço energético sazonal pende do aquecimento para o arrefecimento."
      },
      {
        "label": "Água e seca",
        "text": "Precipitação anual, o período seco mais longo, dias de chuva forte e humidade do solo superficial — a oscilação entre água a menos e água a mais."
      },
      {
        "label": "Geada e estação de crescimento",
        "text": "Dias de geada e a duração da estação de crescimento, as duas mudanças que mais alteram a jardinagem, a agricultura e as pragas."
      }
    ]
  },
  "ro": {
    "lead": "Pagina de risc climatic este un profil orientat spre viitor al unui oraș: în loc de ultimele decenii, arată cum se preconizează că se va schimba clima cotidiană până în 2050. Compară o perioadă de referință 1991–2020 cu o proiecție 2021–2050 dintr-un model climatic CMIP6 regionalizat și notează fiecare indicator — pentru călători, cumpărători de locuințe, grădinari, planificarea energetică și comparațiile între orașe. Trei teme:",
    "groups": [
      {
        "label": "Căldură și confort",
        "text": "Zile caniculare, nopți tropicale și necesarul de răcire față de cel de încălzire — cu cât se încălzește și cum se înclină bilanțul energetic sezonier de la încălzire spre răcire."
      },
      {
        "label": "Apă și secetă",
        "text": "Precipitațiile anuale, cea mai lungă perioadă secetoasă, zilele cu ploi abundente și umiditatea solului de suprafață — oscilația între prea puțină și prea multă apă."
      },
      {
        "label": "Îngheț și sezon de vegetație",
        "text": "Zilele cu îngheț și durata sezonului de vegetație, cele două schimbări care modifică cel mai mult grădinăritul, agricultura și dăunătorii."
      }
    ]
  },
  "ru": {
    "lead": "Раздел «Климатические риски» — это прогнозный профиль города: вместо последних десятилетий он показывает, как повседневный климат предположительно изменится к 2050 году. Он сравнивает базовый период 1991–2020 годов с проекцией 2021–2050 годов из детализированной климатической модели CMIP6 и оценивает каждый показатель — для путешественников, покупателей жилья, садоводов, планирования энергопотребления и сравнения городов. Три темы:",
    "groups": [
      {
        "label": "Жара и комфорт",
        "text": "Жаркие дни, тропические ночи и потребность в охлаждении в сравнении с отоплением — насколько станет жарче и как сезонный энергобаланс смещается от отопления к охлаждению."
      },
      {
        "label": "Вода и засуха",
        "text": "Годовое количество осадков, самый длительный засушливый период, дни с ливнями и влажность верхнего слоя почвы — колебания между нехваткой и избытком воды."
      },
      {
        "label": "Заморозки и вегетационный период",
        "text": "Дни с заморозками и продолжительность вегетационного периода — два сдвига, которые сильнее всего меняют садоводство, сельское хозяйство и распространение вредителей."
      }
    ]
  },
  "sk": {
    "lead": "Zobrazenie klimatického rizika je výhľadový profil mesta: namiesto posledných desaťročí ukazuje, ako sa má bežná klíma pravdepodobne zmeniť do roku 2050. Porovnáva referenčné obdobie 1991 – 2020 s projekciou 2021 – 2050 zo štatisticky spresneného (downscaled) klimatického modelu CMIP6 a hodnotí každý ukazovateľ – pre cestovateľov, záujemcov o kúpu nehnuteľnosti, záhradkárov, energetické plánovanie a porovnávanie miest. Tri okruhy:",
    "groups": [
      {
        "label": "Horúčava a komfort",
        "text": "Horúce dni, tropické noci a potreba chladenia oproti vykurovaniu – o koľko bude teplejšie a ako sa sezónna energetická bilancia prekláňa od vykurovania k chladeniu."
      },
      {
        "label": "Voda a sucho",
        "text": "Ročné zrážky, najdlhšie suché obdobie, dni s prívalovým dažďom a vlhkosť vrchnej vrstvy pôdy – kolísanie medzi nedostatkom a nadbytkom vody."
      },
      {
        "label": "Mráz a vegetačné obdobie",
        "text": "Mrazové dni a dĺžka vegetačného obdobia, dve zmeny, ktoré najviac ovplyvňujú záhradkárstvo, poľnohospodárstvo a škodcov."
      }
    ]
  },
  "sl": {
    "lead": "Pogled na podnebno tveganje je v prihodnost usmerjen profil mesta: namesto zadnjih desetletij prikazuje, kako naj bi se vsakdanje podnebje predvidoma spremenilo do leta 2050. Primerja referenčno obdobje 1991–2020 s projekcijo 2021–2050 iz prostorsko razčlenjenega (downscaled) podnebnega modela CMIP6 in oceni vsak kazalnik – za popotnike, kupce nepremičnin, vrtnarje, načrtovanje energije in primerjave med mesti. Tri teme:",
    "groups": [
      {
        "label": "Vročina in udobje",
        "text": "Vroči dnevi, tropske noči ter potreba po hlajenju v primerjavi z ogrevanjem – koliko bolj vroče bo in kako se sezonska energijska bilanca prevesi z ogrevanja na hlajenje."
      },
      {
        "label": "Voda in suša",
        "text": "Letne padavine, najdaljše sušno obdobje, dnevi z močnim dežjem in vlažnost površinske plasti tal – nihanje med premalo in preveč vode."
      },
      {
        "label": "Zmrzal in rastna doba",
        "text": "Dnevi z zmrzaljo in dolžina rastne dobe, dve spremembi, ki najbolj vplivata na vrtnarjenje, kmetijstvo in škodljivce."
      }
    ]
  },
  "sv": {
    "lead": "Klimatriskvyn är en framåtblickande profil för en stad: i stället för de senaste decennierna visar den hur vardagsklimatet väntas förändras fram till 2050. Den jämför en referensperiod 1991–2020 med en projektion för 2021–2050 från en nedskalad CMIP6-klimatmodell och betygsätter varje indikator – för resenärer, bostadsköpare, trädgårdsodlare, energiplanering och jämförelser mellan städer. Tre teman:",
    "groups": [
      {
        "label": "Värme & komfort",
        "text": "Varma dagar, tropiska nätter och kyl- kontra värmebehov – hur mycket varmare det blir och hur den säsongsmässiga energibalansen tippar från uppvärmning mot kylning."
      },
      {
        "label": "Vatten & torka",
        "text": "Årsnederbörd, längsta torrperiod, dygn med kraftig nederbörd och markfuktighet i ytskiktet – pendlingen mellan för lite och för mycket vatten."
      },
      {
        "label": "Frost & växtsäsong",
        "text": "Frostdagar och växtsäsongens längd, de två förskjutningar som mest förändrar trädgårdsodling, jordbruk och skadegörare."
      }
    ]
  },
  "tr": {
    "lead": "İklim riski görünümü, bir şehir için ileriye dönük bir profildir: son birkaç on yıl yerine, günlük iklimin 2050'ye kadar nasıl değişeceğinin öngörüsünü gösterir. 1991–2020 referans dönemini, ölçeği küçültülmüş bir CMIP6 iklim modelinden elde edilen 2021–2050 projeksiyonuyla karşılaştırır ve her göstergeyi notlandırır – gezginler, ev alacaklar, bahçıvanlar, enerji planlaması ve şehir karşılaştırmaları için. Üç tema:",
    "groups": [
      {
        "label": "Sıcaklık ve konfor",
        "text": "Sıcak günler, tropikal geceler ve soğutma ile ısıtma talebi – ne kadar daha sıcak olacağı ve mevsimlik enerji dengesinin ısıtmadan soğutmaya nasıl kaydığı."
      },
      {
        "label": "Su ve kuraklık",
        "text": "Yıllık yağış, en uzun kurak dönem, şiddetli yağış günleri ve üst toprak nemi – çok az ile çok fazla su arasındaki gidiş geliş."
      },
      {
        "label": "Don ve büyüme mevsimi",
        "text": "Don günleri ve büyüme mevsiminin uzunluğu; bahçeciliği, tarımı ve zararlıları en çok değiştiren iki kayma."
      }
    ]
  },
  "uk": {
    "lead": "Ансамбль кліматичного ризику — це орієнтований на майбутнє профіль міста: замість останніх десятиліть він показує, як повсякденний клімат зміниться до 2050 року. Він порівнює базовий період 1991–2020 років із проєкцією на 2021–2050 роки з масштабованої кліматичної моделі CMIP6 та оцінює кожен показник — для мандрівників, покупців житла, садівників, планування енергоспоживання та порівняння міст. Три теми:",
    "groups": [
      {
        "label": "Спека та комфорт",
        "text": "Спекотні дні, тропічні ночі та потреба в охолодженні порівняно з опаленням — наскільки стане спекотніше і як сезонний енергетичний баланс зміщується від опалення до охолодження."
      },
      {
        "label": "Вода та посуха",
        "text": "Річна кількість опадів, найтриваліший бездощовий період, дні з сильними зливами та вологість верхнього шару ґрунту — коливання між нестачею та надлишком води."
      },
      {
        "label": "Заморозки та вегетаційний період",
        "text": "Дні із заморозками та тривалість вегетаційного періоду — дві зміни, які найбільше впливають на садівництво, сільське господарство та шкідників."
      }
    ]
  },
  "vi": {
    "lead": "Chế độ xem rủi ro khí hậu là hồ sơ hướng tới tương lai của một thành phố: thay vì vài thập kỷ vừa qua, nó cho thấy khí hậu thường nhật được dự kiến sẽ thay đổi thế nào đến năm 2050. Nó so sánh thời kỳ nền 1991–2020 với dự tính 2021–2050 từ một mô hình khí hậu CMIP6 đã hạ quy mô và xếp hạng từng chỉ số — dành cho khách du lịch, người mua nhà, người làm vườn, việc quy hoạch năng lượng và so sánh giữa các thành phố. Ba chủ đề:",
    "groups": [
      {
        "label": "Nắng nóng & tiện nghi",
        "text": "Số ngày nóng, số đêm nhiệt đới cùng nhu cầu làm mát so với sưởi ấm — nóng lên bao nhiêu và cán cân năng lượng theo mùa nghiêng từ sưởi ấm sang làm mát ra sao."
      },
      {
        "label": "Nước & hạn hán",
        "text": "Lượng mưa hằng năm, đợt khô hạn dài nhất, số ngày mưa lớn và độ ẩm lớp đất mặt — sự dao động giữa quá ít và quá nhiều nước."
      },
      {
        "label": "Sương giá & mùa sinh trưởng",
        "text": "Số ngày sương giá và độ dài mùa sinh trưởng, hai biến chuyển tác động mạnh nhất đến làm vườn, nông nghiệp và sâu bệnh."
      }
    ]
  },
  "zh": {
    "lead": "气候风险视图是针对某座城市的前瞻性概况：它展示的不是过去数十年，而是当地日常气候预计到 2050 年将如何变化。它以 1991–2020 年为基准期，与来自降尺度 CMIP6 气候模型的 2021–2050 年预估情景相比较，并为每项指标评级——服务于旅行者、购房者、园艺爱好者、能源规划以及城市间比较。三大主题：",
    "groups": [
      {
        "label": "高温与舒适度",
        "text": "高温日、热带夜以及制冷相对于供暖的需求——气温将升高多少，以及季节性能源平衡如何从供暖倾向转为制冷。"
      },
      {
        "label": "水与干旱",
        "text": "年降水量、最长连续干旱期、强降水日与表层土壤湿度——在水量过少与过多之间的摆动。"
      },
      {
        "label": "霜冻与生长季",
        "text": "霜冻日与生长季长度，这两项变化对园艺、农业和病虫害的影响最为深远。"
      }
    ]
  },
};

export const CR_HUB_FAQ: Record<string, ViewFaqItem[]> = {
  "ar": [
    {
      "q": "ماذا يعرض ملف المخاطر المناخية؟",
      "a": "يقارن نافذتين مناخيتين مدة كل منهما 30 عامًا لموقع ما — فترة مرجعية 1991–2020 وإسقاطًا للفترة 2021–2050 — ويصنّف كيف ستتحول مؤشرات رئيسية (الحرارة، والليالي المدارية، والجفاف، والأمطار الغزيرة، والصقيع، والطلب على التبريد والتدفئة، وموسم النمو، ورطوبة التربة) بحلول منتصف القرن."
    },
    {
      "q": "هل هذا تنبؤ جوي؟",
      "a": "لا. إنه إسقاط مناخي، وليس تنبؤًا جويًا. يعرض سيناريو معقولًا لمنتصف القرن مستمدًا من نموذج مناخي فيزيائي؛ اقرأ اتجاه كل تحوّل وقوّته النسبية بوصفهما الإشارة الفعلية، لا الرقم الدقيق لسنة بعينها."
    },
    {
      "q": "من أين تأتي البيانات؟",
      "a": "من واجهة برمجة CMIP6 المناخية المُصغَّرة المقياس لدى Open-Meteo — نماذج مناخية إقليمية عالية الدقة (نحو 20 كم) تمتد من 1950 إلى 2050. وتتّبع المؤشرات تعريفات ETCCDI القياسية لأيام العتبة وتعريفات WMO لدرجات الأيام."
    },
    {
      "q": "لمن يفيد هذا؟",
      "a": "للمسافرين الذين يقيّمون صيف الوجهة في المستقبل، ولمشتري العقارات والمستأجرين لتقييم موقع ما، وللبستانيين والمزارعين الذين يخططون لموسم أطول، ولكل من يحدّد حجم التدفئة أو التبريد للعقود المقبلة."
    }
  ],
  "bg": [
    {
      "q": "Какво показва профилът за климатичен риск?",
      "a": "Той сравнява два 30-годишни климатични периода за дадено място – референтен период 1991–2020 г. и проекция за 2021–2050 г. – и оценява как ключови показатели (топлина, тропически нощи, засуха, проливен дъжд, мраз, потребност от охлаждане и отопление, вегетационен период и почвена влажност) се очаква да се изместят до средата на века."
    },
    {
      "q": "Това прогноза ли е?",
      "a": "Не. Това е климатична проекция, а не метеорологична прогноза. Тя показва правдоподобен сценарий за средата на века от физичен климатичен модел; четете посоката и относителната сила на всяка промяна като сигнал, а не точната стойност за конкретна година."
    },
    {
      "q": "Откъде идват данните?",
      "a": "От регионализирания CMIP6 климатичен API на Open-Meteo – регионални климатични модели с висока разделителна способност (~20 км), обхващащи периода от 1950 до 2050 г. Показателите следват утвърдените дефиниции на ETCCDI за прагови дни и на WMO за градусо-дни."
    },
    {
      "q": "За кого е полезно това?",
      "a": "За пътуващи, които преценяват бъдещите лета на дадена дестинация, за купувачи и наематели, оценяващи местоположение, за градинари и производители, планиращи по-дълъг сезон, както и за всеки, който оразмерява отопление или охлаждане за десетилетията напред."
    }
  ],
  "ca": [
    {
      "q": "Què mostra el perfil de risc climàtic?",
      "a": "Compara dues finestres climàtiques de 30 anys d'un lloc — un període de referència 1991–2020 i una projecció 2021–2050 — i qualifica com es preveu que es desplacin els indicadors clau (calor, nits tropicals, sequera, pluja intensa, glaçada, demanda de refrigeració i calefacció, període vegetatiu i humitat del sòl) cap a mitjan segle."
    },
    {
      "q": "És una previsió?",
      "a": "No. És una projecció climàtica, no una previsió meteorològica. Mostra un escenari plausible de mitjan segle a partir d'un model climàtic físic; interpreta la direcció i la força relativa de cada canvi com el senyal, no la xifra exacta d'un any concret."
    },
    {
      "q": "D'on provenen les dades?",
      "a": "De l'API climàtica CMIP6 regionalitzada d'Open-Meteo — models climàtics regionals d'alta resolució (~20 km) que abasten de 1950 a 2050. Els indicadors segueixen les definicions estàndard de dies-llindar de l'ETCCDI i de graus-dia de l'OMM."
    },
    {
      "q": "Per a qui és útil?",
      "a": "Per a viatgers que sospesen els estius futurs d'una destinació, compradors i llogaters que avaluen una ubicació, jardiners i productors que planifiquen una temporada més llarga, i qualsevol que dimensioni la calefacció o la refrigeració per a les dècades vinents."
    }
  ],
  "cs": [
    {
      "q": "Co profil klimatického rizika ukazuje?",
      "a": "Porovnává dvě třicetiletá klimatická období daného místa – referenční období 1991–2020 a projekci 2021–2050 – a hodnotí, jak se klíčové ukazatele (horko, tropické noci, sucho, přívalové srážky, mráz, potřeba chlazení a vytápění, vegetační období a vlhkost půdy) mají do poloviny století posunout."
    },
    {
      "q": "Jde o předpověď?",
      "a": "Ne. Jde o klimatickou projekci, nikoli o předpověď počasí. Ukazuje věrohodný scénář poloviny století z fyzikálního klimatického modelu; jako signál čtěte směr a relativní sílu každého posunu, nikoli přesné číslo pro konkrétní rok."
    },
    {
      "q": "Odkud data pocházejí?",
      "a": "Z downscalovaného klimatického rozhraní CMIP6 od Open-Meteo – regionálních klimatických modelů s vysokým rozlišením (~20 km) běžících od roku 1950 do roku 2050. Ukazatele vycházejí ze standardních definic prahových dnů podle ETCCDI a denostupňů podle WMO."
    },
    {
      "q": "Komu je to užitečné?",
      "a": "Cestovatelům zvažujícím budoucí léta v cílové destinaci, kupujícím a nájemcům při posuzování lokality, zahrádkářům a pěstitelům plánujícím delší sezónu a všem, kdo dimenzují vytápění či chlazení na desetiletí dopředu."
    }
  ],
  "da": [
    {
      "q": "Hvad viser klimarisiko-profilen?",
      "a": "Den sammenligner to 30-årige klimaperioder for et sted – en referenceperiode 1991–2020 og en fremskrivning 2021–2050 – og vurderer, hvordan centrale indikatorer (varme, tropenætter, tørke, kraftig regn, frost, køle- og varmebehov, vækstsæson og jordfugtighed) forventes at forskyde sig frem mod midten af århundredet."
    },
    {
      "q": "Er dette en vejrudsigt?",
      "a": "Nej. Det er en klimafremskrivning, ikke en vejrudsigt. Den viser et sandsynligt scenarie for midten af århundredet fra en fysisk klimamodel; læs retningen og den relative styrke af hver forskydning som signalet, ikke det præcise tal for et bestemt år."
    },
    {
      "q": "Hvor kommer dataene fra?",
      "a": "Fra Open-Meteos nedskalerede CMIP6-klima-API – regionale klimamodeller i høj opløsning (~20 km), der kører fra 1950 til 2050. Indikatorerne følger de etablerede ETCCDI-tærskeldags- og WMO-graddagsdefinitioner."
    },
    {
      "q": "Hvem er dette nyttigt for?",
      "a": "Rejsende, der overvejer et rejsemåls fremtidige somre, boligkøbere og lejere, der vurderer et sted, havefolk og avlere, der planlægger efter en længere sæson, og alle, der skal dimensionere opvarmning eller køling for de kommende årtier."
    }
  ],
  "el": [
    {
      "q": "Τι δείχνει το προφίλ κλιματικού κινδύνου;",
      "a": "Συγκρίνει δύο τριακονταετείς κλιματικές περιόδους ενός τόπου — μια περίοδο αναφοράς 1991–2020 και μια προβολή 2021–2050 — και βαθμολογεί το πώς πρόκειται να μετατοπιστούν οι βασικοί δείκτες (ζέστη, τροπικές νύχτες, ξηρασία, έντονη βροχόπτωση, παγετός, ζήτηση ψύξης και θέρμανσης, βλαστική περίοδος και εδαφική υγρασία) έως τα μέσα του αιώνα."
    },
    {
      "q": "Πρόκειται για πρόγνωση;",
      "a": "Όχι. Είναι κλιματική προβολή, όχι πρόγνωση καιρού. Δείχνει ένα εύλογο σενάριο των μέσων του αιώνα από ένα φυσικό κλιματικό μοντέλο· σημασία έχουν η κατεύθυνση και η σχετική ένταση κάθε μεταβολής, όχι ο ακριβής αριθμός για ένα συγκεκριμένο έτος."
    },
    {
      "q": "Από πού προέρχονται τα δεδομένα;",
      "a": "Από το υποκλιμακωμένο κλιματικό API CMIP6 του Open-Meteo — περιφερειακά κλιματικά μοντέλα υψηλής ανάλυσης (~20 km) που εκτελούνται από το 1950 έως το 2050. Οι δείκτες ακολουθούν τους καθιερωμένους ορισμούς ημερών κατωφλίου ETCCDI και βαθμοημερών του WMO."
    },
    {
      "q": "Σε ποιους είναι χρήσιμο;",
      "a": "Σε ταξιδιώτες που σταθμίζουν τα μελλοντικά καλοκαίρια ενός προορισμού, σε υποψήφιους αγοραστές και ενοικιαστές κατοικίας που αξιολογούν μια τοποθεσία, σε κηπουρούς και καλλιεργητές που σχεδιάζουν για μια μεγαλύτερη περίοδο, καθώς και σε όποιον διαστασιολογεί συστήματα θέρμανσης ή ψύξης για τις επόμενες δεκαετίες."
    }
  ],
  "es": [
    {
      "q": "¿Qué muestra el perfil de riesgo climático?",
      "a": "Compara dos ventanas climáticas de 30 años para un lugar — un periodo de referencia de 1991–2020 y una proyección de 2021–2050 — y califica cómo se prevé que varíen los indicadores clave (calor, noches tropicales, sequía, lluvia intensa, heladas, demanda de refrigeración y calefacción, periodo vegetativo y humedad del suelo) a mediados de siglo."
    },
    {
      "q": "¿Es esto un pronóstico?",
      "a": "No. Es una proyección climática, no un pronóstico meteorológico. Muestra un escenario plausible de mediados de siglo a partir de un modelo climático físico; interpreta la dirección y la intensidad relativa de cada cambio como la señal, no la cifra exacta de un año concreto."
    },
    {
      "q": "¿De dónde proceden los datos?",
      "a": "De la API climática CMIP6 con reducción de escala de Open-Meteo — modelos climáticos regionales de alta resolución (~20 km) que abarcan de 1950 a 2050. Los indicadores siguen las definiciones estándar de días umbral del ETCCDI y de grados-día de la OMM."
    },
    {
      "q": "¿Para quién resulta útil?",
      "a": "Para viajeros que sopesan los veranos futuros de un destino, compradores de vivienda e inquilinos que evalúan una ubicación, jardineros y agricultores que planifican una temporada más larga, y cualquiera que dimensione la calefacción o la refrigeración para las décadas venideras."
    }
  ],
  "et": [
    {
      "q": "Mida kliimariski profiil näitab?",
      "a": "See võrdleb koha kahte 30-aastast kliimaperioodi – võrdlusperioodi 1991–2020 ja projektsiooni 2021–2050 – ning hindab, kuidas põhinäitajad (kuumus, troopilised ööd, põud, paduvihm, külm, jahutus- ja küttevajadus, kasvuperiood ja pinnaseniiskus) sajandi keskpaigaks nihkuvad."
    },
    {
      "q": "Kas see on prognoos?",
      "a": "Ei. Tegemist on kliimaprojektsiooni, mitte ilmaprognoosiga. See näitab füüsikalisel kliimamudelil põhinevat usutavat sajandi keskpaiga stsenaariumi; loe iga nihke suunda ja suhtelist tugevust signaalina, mitte konkreetse aasta täpse arvuna."
    },
    {
      "q": "Kust andmed pärinevad?",
      "a": "Open-Meteo allamastaabitud CMIP6 kliima-API-st – suure lahutusvõimega (~20 km) piirkondlikud kliimamudelid, mis hõlmavad aastaid 1950 kuni 2050. Näitajad järgivad standardseid ETCCDI läviväärtuspäevade ja WMO kraadpäevade definitsioone."
    },
    {
      "q": "Kellele on see kasulik?",
      "a": "Reisijatele, kes kaaluvad sihtkoha tulevasi suvesid, kinnisvaraostjatele ja üürnikele asukoha hindamiseks, aednikele ja kasvatajatele, kes plaanivad pikemat hooaega, ning kõigile, kes mõõdavad kütte- või jahutusvajadust eelolevateks aastakümneteks."
    }
  ],
  "fa": [
    {
      "q": "نمای خطر اقلیمی چه چیزی را نشان می‌دهد؟",
      "a": "این نما دو پنجرهٔ اقلیمی سی‌ساله برای یک مکان را مقایسه می‌کند — یک دورهٔ مرجع 1991–2020 و یک پیش‌نگری 2021–2050 — و درجه‌بندی می‌کند که شاخص‌های کلیدی (گرما، شب‌های حاره‌ای، خشکسالی، بارش شدید، یخبندان، نیاز به سرمایش و گرمایش، فصل رویش و رطوبت خاک) تا میانهٔ سده چگونه تغییر خواهند کرد."
    },
    {
      "q": "آیا این یک پیش‌بینی است؟",
      "a": "خیر. این یک پیش‌نگری اقلیمی است، نه پیش‌بینی هواشناسی. سناریویی محتمل برای میانهٔ سده را از یک مدل اقلیمی فیزیکی نشان می‌دهد؛ جهت و شدت نسبی هر تغییر را به‌عنوان سیگنال بخوانید، نه عدد دقیق برای یک سال معیّن."
    },
    {
      "q": "داده‌ها از کجا می‌آیند؟",
      "a": "از رابط برنامه‌نویسی اقلیمی CMIP6 ریزمقیاس‌شدهٔ Open-Meteo — مدل‌های اقلیمی منطقه‌ای با تفکیک‌پذیری بالا (حدود 20 کیلومتر) که از سال 1950 تا 2050 اجرا می‌شوند. شاخص‌ها از تعریف‌های استاندارد روزهای آستانه‌ای ETCCDI و درجه‌روزهای WMO پیروی می‌کنند."
    },
    {
      "q": "این نما برای چه کسانی سودمند است؟",
      "a": "برای مسافرانی که تابستان‌های آیندهٔ یک مقصد را می‌سنجند، خریداران و مستأجران مسکن که یک موقعیت مکانی را ارزیابی می‌کنند، باغبانان و کشاورزانی که برای فصل رویش بلندتر برنامه‌ریزی می‌کنند، و هر کسی که ظرفیت گرمایش یا سرمایش را برای دهه‌های پیشِ رو تعیین می‌کند."
    }
  ],
  "fi": [
    {
      "q": "Mitä ilmastoriskiprofiili näyttää?",
      "a": "Se vertaa paikan kahta 30-vuotista ilmastojaksoa – vertailujaksoa 1991–2020 ja projektiota 2021–2050 – ja arvioi, miten keskeiset indikaattorit (helle, trooppiset yöt, kuivuus, rankkasateet, halla, jäähdytys- ja lämmitystarve, kasvukausi ja maaperän kosteus) siirtyvät vuosisadan puoliväliin mennessä."
    },
    {
      "q": "Onko tämä ennuste?",
      "a": "Ei. Kyseessä on ilmastoprojektio, ei sääennuste. Se esittää uskottavan vuosisadan puolivälin skenaarion fysikaalisesta ilmastomallista; lue kunkin muutoksen suunta ja suhteellinen voimakkuus signaalina, ei tietyn vuoden tarkkana lukuna."
    },
    {
      "q": "Mistä tiedot ovat peräisin?",
      "a": "Open-Meteon alaskaalatusta CMIP6-ilmastorajapinnasta – korkean erotuskyvyn (~20 km) alueellisista ilmastomalleista vuosilta 1950–2050. Indikaattorit noudattavat vakiintuneita ETCCDI-kynnyspäivä- ja WMO-astepäivämääritelmiä."
    },
    {
      "q": "Kenelle tästä on hyötyä?",
      "a": "Matkailijoille, jotka punnitsevat kohteen tulevia kesiä, asunnonostajille ja vuokralaisille sijainnin arviointiin, puutarhureille ja viljelijöille, jotka suunnittelevat pidempää kasvukautta, sekä kaikille, jotka mitoittavat lämmitystä tai jäähdytystä tuleville vuosikymmenille."
    }
  ],
  "fr": [
    {
      "q": "Que montre le profil de risque climatique\u00a0?",
      "a": "Il compare deux fenêtres climatiques de 30 ans pour un lieu — une période de référence 1991–2020 et une projection 2021–2050 — et évalue comment les indicateurs clés (chaleur, nuits tropicales, sécheresse, fortes pluies, gel, besoins de climatisation et de chauffage, saison de végétation et humidité du sol) devraient évoluer d'ici le milieu du siècle."
    },
    {
      "q": "S'agit-il d'une prévision\u00a0?",
      "a": "Non. Il s'agit d'une projection climatique, et non d'une prévision météorologique. Elle présente un scénario plausible du milieu du siècle issu d'un modèle climatique physique\u00a0; lisez la direction et l'intensité relative de chaque évolution comme le signal, et non le chiffre exact d'une année donnée."
    },
    {
      "q": "D'où proviennent les données\u00a0?",
      "a": "De l'API climatique CMIP6 régionalisée d'Open-Meteo — des modèles climatiques régionaux à haute résolution (~20 km) couvrant la période de 1950 à 2050. Les indicateurs suivent les définitions établies des jours-seuils ETCCDI et des degrés-jours de l'OMM."
    },
    {
      "q": "À qui cela est-il utile\u00a0?",
      "a": "Aux voyageurs qui évaluent les étés futurs d'une destination, aux acquéreurs et locataires appréciant un emplacement, aux jardiniers et cultivateurs qui anticipent une saison plus longue, et à quiconque dimensionne un chauffage ou une climatisation pour les décennies à venir."
    }
  ],
  "hr": [
    {
      "q": "Što prikazuje profil klimatskog rizika?",
      "a": "Uspoređuje dva 30-godišnja klimatska razdoblja za neko mjesto – referentno razdoblje 1991.–2020. i projekciju 2021.–2050. – te ocjenjuje kako će se ključni pokazatelji (toplina, tropske noći, suša, obilna kiša, mraz, potreba za hlađenjem i grijanjem, vegetacijsko razdoblje i vlažnost tla) pomaknuti do sredine stoljeća."
    },
    {
      "q": "Je li ovo prognoza?",
      "a": "Ne. Riječ je o klimatskoj projekciji, a ne o vremenskoj prognozi. Prikazuje moguć scenarij za sredinu stoljeća iz fizikalnog klimatskog modela; kao signal čitajte smjer i relativnu jačinu svake promjene, a ne točan broj za pojedinu godinu."
    },
    {
      "q": "Odakle potječu podaci?",
      "a": "Iz regionaliziranog CMIP6 klimatskog API-ja Open-Meteo – visokorezolucijskih (~20 km) regionalnih klimatskih modela koji obuhvaćaju razdoblje od 1950. do 2050. Pokazatelji slijede standardne ETCCDI definicije pragova dana i WMO definicije stupanj-dana."
    },
    {
      "q": "Kome je ovo korisno?",
      "a": "Putnicima koji procjenjuju buduća ljeta odredišta, kupcima i najmoprimcima nekretnina koji ocjenjuju lokaciju, vrtlarima i uzgajivačima koji planiraju dulju sezonu te svima koji dimenzioniraju grijanje ili hlađenje za desetljeća koja dolaze."
    }
  ],
  "hu": [
    {
      "q": "Mit mutat a klímakockázati profil?",
      "a": "Egy hely két 30 éves éghajlati időablakát hasonlítja össze – egy 1991–2020-as referencia-időszakot és egy 2021–2050-es projekciót –, és osztályozza, hogyan tolódnak el a század közepére a kulcsfontosságú mutatók (hőség, trópusi éjszakák, aszály, heves esőzés, fagy, hűtési és fűtési igény, tenyészidőszak és talajnedvesség)."
    },
    {
      "q": "Előrejelzés ez?",
      "a": "Nem. Ez éghajlati projekció, nem időjárás-előrejelzés. Egy fizikai klímamodellből származó, hihető század közepi forgatókönyvet mutat; az egyes eltolódások irányát és relatív erősségét olvasd jelzésként, ne pedig egy adott év pontos számértékét."
    },
    {
      "q": "Honnan származnak az adatok?",
      "a": "Az Open-Meteo leskálázott CMIP6 klíma-API-jából – nagy felbontású (~20 km), 1950-től 2050-ig futó regionális klímamodellekből. A mutatók a szabványos ETCCDI küszöbnap- és WMO foknap-definíciókat követik."
    },
    {
      "q": "Kinek hasznos ez?",
      "a": "Utazóknak, akik egy úti cél jövőbeli nyarait mérlegelik, ingatlanvásárlóknak és bérlőknek egy helyszín értékeléséhez, kertészeknek és termelőknek, akik hosszabb szezonra terveznek, és mindenkinek, aki a következő évtizedekre méretezi a fűtést vagy a hűtést."
    }
  ],
  "is": [
    {
      "q": "Hvað sýnir loftslagsáhættu-sniðið?",
      "a": "Það ber saman tvö 30 ára loftslagstímabil fyrir stað – viðmiðunartímabilið 1991–2020 og spá fyrir 2021–2050 – og gefur einkunn fyrir hvernig lykilmælikvarðar (hiti, hitabeltisnætur, þurrkar, ákafarigning, frost, kæli- og kyndiþörf, sprettutími og jarðvegsraki) munu breytast fram að miðri öld."
    },
    {
      "q": "Er þetta veðurspá?",
      "a": "Nei. Þetta er loftslagsspá, ekki veðurspá. Hún sýnir sennilega sviðsmynd um miðja öld úr eðlisfræðilegu loftslagslíkani; lestu stefnu og hlutfallslegan styrk hverrar breytingar sem merkið, ekki nákvæmu töluna fyrir tiltekið ár."
    },
    {
      "q": "Hvaðan koma gögnin?",
      "a": "Úr niðurkvörðuðu CMIP6-loftslags-API frá Open-Meteo – háupplausnar (~20 km) svæðisbundnum loftslagslíkönum sem ná frá 1950 til 2050. Mælikvarðarnir fylgja stöðluðum ETCCDI-viðmiðunardaga- og WMO-gráðudagaskilgreiningum."
    },
    {
      "q": "Fyrir hverja gagnast þetta?",
      "a": "Fyrir ferðalanga sem meta framtíðarsumur áfangastaðar, húsnæðiskaupendur og leigjendur sem meta staðsetningu, garðyrkjufólk og ræktendur sem skipuleggja lengra sprettutímabil, og alla sem stærðarákvarða kyndingu eða kælingu fyrir komandi áratugi."
    }
  ],
  "it": [
    {
      "q": "Cosa mostra il profilo di rischio climatico?",
      "a": "Confronta due periodi climatici trentennali per una località — un periodo di riferimento 1991–2020 e una proiezione 2021–2050 — e valuta come indicatori chiave (caldo, notti tropicali, siccità, pioggia intensa, gelo, fabbisogno di raffrescamento e riscaldamento, stagione vegetativa e umidità del suolo) si sposteranno entro la metà del secolo."
    },
    {
      "q": "È una previsione meteo?",
      "a": "No. È una proiezione climatica, non una previsione meteorologica. Mostra uno scenario plausibile di metà secolo tratto da un modello climatico fisico; leggi la direzione e l'intensità relativa di ciascun cambiamento come segnale, non il valore esatto di un singolo anno."
    },
    {
      "q": "Da dove provengono i dati?",
      "a": "Dall'API climatica CMIP6 regionalizzata di Open-Meteo — modelli climatici regionali ad alta risoluzione (~20 km) che coprono il periodo dal 1950 al 2050. Gli indicatori seguono le definizioni consolidate dei giorni-soglia ETCCDI e dei gradi-giorno WMO."
    },
    {
      "q": "A chi è utile?",
      "a": "A chi viaggia e valuta le estati future di una destinazione, a chi acquista o affitta casa per valutare una località, a chi coltiva un giardino o l'orto e pianifica una stagione più lunga, e a chiunque debba dimensionare il riscaldamento o il raffrescamento per i decenni a venire."
    }
  ],
  "ja": [
    {
      "q": "気候リスクプロファイルは何を示しますか？",
      "a": "ある地点について2つの30年気候期間——1991〜2020年の基準期間と2021〜2050年の予測——を比較し、主要な指標（暑熱、熱帯夜、干ばつ、大雨、霜、冷房・暖房需要、生育期間、土壌水分）が今世紀半ばまでにどのように変化する見込みかを評価します。"
    },
    {
      "q": "これは予報ですか？",
      "a": "いいえ。これは天気予報ではなく気候予測です。物理気候モデルによる今世紀半ばのもっともらしいシナリオを示すものです。各変化の方向と相対的な強さをシグナルとして読み取り、特定の年の正確な数値としては受け取らないでください。"
    },
    {
      "q": "データはどこから取得していますか？",
      "a": "Open-MeteoのダウンスケーリングしたCMIP6気候APIから取得しています——1950年から2050年まで動作する高解像度（約20km）の地域気候モデルです。指標は、標準的なETCCDIの閾値日数およびWMOの度日（デグリーデー）の定義に従っています。"
    },
    {
      "q": "これは誰に役立ちますか？",
      "a": "旅行先の将来の夏を見極めたい旅行者、立地を評価する住宅購入者や賃借人、より長い生育期間を見込んで計画を立てる園芸家や生産者、そして今後数十年を見据えて暖房や冷房の規模を検討するすべての方に役立ちます。"
    }
  ],
  "ko": [
    {
      "q": "기후 리스크 프로필은 무엇을 보여주나요?",
      "a": "한 지역의 두 30년 기후 구간 — 1991~2020년 기준 기간과 2021~2050년 전망 — 을 비교하고, 주요 지표(더위, 열대야, 가뭄, 호우, 서리, 냉방 및 난방 수요, 생육 기간, 토양 수분)가 금세기 중반까지 어떻게 변할지 등급을 매깁니다."
    },
    {
      "q": "이것은 예보인가요?",
      "a": "아닙니다. 이것은 기상 예보가 아니라 기후 전망입니다. 물리 기반 기후 모델에서 도출한 개연성 있는 금세기 중반 시나리오를 보여줍니다. 특정 연도의 정확한 수치가 아니라, 각 변화의 방향과 상대적 강도를 신호로 읽으십시오."
    },
    {
      "q": "데이터는 어디서 오나요?",
      "a": "Open-Meteo의 다운스케일링된 CMIP6 기후 API에서 제공됩니다 — 1950년부터 2050년까지 구동되는 고해상도(~20km) 지역 기후 모델입니다. 지표는 표준 ETCCDI 임계일 및 WMO 도일(degree-day) 정의를 따릅니다."
    },
    {
      "q": "누구에게 유용한가요?",
      "a": "목적지의 미래 여름을 가늠하려는 여행자, 입지를 평가하는 주택 구매자와 세입자, 길어진 생육 기간에 맞춰 계획하는 정원 관리자와 재배자, 그리고 앞으로 수십 년을 내다보며 난방이나 냉방 용량을 산정하려는 모든 이에게 유용합니다."
    }
  ],
  "lt": [
    {
      "q": "Ką rodo klimato rizikos profilis?",
      "a": "Jis palygina du 30 metų klimato laikotarpius konkrečioje vietoje – 1991–2020 m. bazinį laikotarpį ir 2021–2050 m. projekciją – ir įvertina, kaip pagrindiniai rodikliai (karštis, tropinės naktys, sausra, gausios liūtys, šalna, vėsinimo ir šildymo poreikis, vegetacijos sezonas ir dirvožemio drėgmė) keisis iki amžiaus vidurio."
    },
    {
      "q": "Ar tai prognozė?",
      "a": "Ne. Tai klimato projekcija, o ne orų prognozė. Ji rodo tikėtiną amžiaus vidurio scenarijų iš fizinio klimato modelio; kiekvieno poslinkio kryptį ir santykinį stiprumą laikykite signalu, o ne tikslia konkrečių metų reikšme."
    },
    {
      "q": "Iš kur gaunami duomenys?",
      "a": "Iš Open-Meteo detalizuotos CMIP6 klimato API – didelės skiriamosios gebos (~20 km) regioninių klimato modelių, veikiančių nuo 1950 iki 2050 m. Rodikliai atitinka standartines ETCCDI slenkstinių dienų ir WMO laipsnių-dienų apibrėžtis."
    },
    {
      "q": "Kam tai naudinga?",
      "a": "Keliautojams, vertinantiems būsimas kelionės tikslo vasaras, būsto pirkėjams ir nuomininkams, vertinantiems vietovę, sodininkams ir augintojams, planuojantiems ilgesnį sezoną, bei visiems, kurie parenka šildymo ar vėsinimo pajėgumą ateinantiems dešimtmečiams."
    }
  ],
  "lv": [
    {
      "q": "Ko rāda klimata riska profils?",
      "a": "Tas salīdzina divus vietas 30 gadu klimata logus – 1991.–2020. gada atsauces periodu un 2021.–2050. gada projekciju – un novērtē, kā galvenie rādītāji (karstums, tropiskās naktis, sausums, stipras lietavas, salna, dzesēšanas un apkures pieprasījums, veģetācijas periods un augsnes mitrums) mainīsies līdz gadsimta vidum."
    },
    {
      "q": "Vai tā ir prognoze?",
      "a": "Nē. Tā ir klimata projekcija, nevis laikapstākļu prognoze. Tā parāda ticamu gadsimta vidus scenāriju no fizikāla klimata modeļa; lasiet katras pārmaiņas virzienu un relatīvo stiprumu kā signālu, nevis precīzu skaitli konkrētam gadam."
    },
    {
      "q": "No kurienes nāk dati?",
      "a": "No Open-Meteo lejupmērogotās CMIP6 klimata API – augstas izšķirtspējas (~20 km) reģionālajiem klimata modeļiem, kas aptver laiku no 1950. līdz 2050. gadam. Rādītāji atbilst standarta ETCCDI sliekšņa dienu un WMO grādu dienu definīcijām."
    },
    {
      "q": "Kam tas ir noderīgs?",
      "a": "Ceļotājiem, kas izsver galamērķa nākotnes vasaras, mājokļu pircējiem un īrniekiem, kas novērtē atrašanās vietu, dārzkopjiem un audzētājiem, kas plāno garāku sezonu, un ikvienam, kas plāno apkuri vai dzesēšanu tuvākajām desmitgadēm."
    }
  ],
  "nb": [
    {
      "q": "Hva viser klimarisikoprofilen?",
      "a": "Den sammenligner to 30-årige klimaperioder for et sted – en referanseperiode 1991–2020 og en framskrivning 2021–2050 – og vurderer hvordan sentrale indikatorer (varme, tropenetter, tørke, kraftig nedbør, frost, kjøle- og oppvarmingsbehov, vekstsesong og jordfuktighet) ventes å endre seg fram mot midten av århundret."
    },
    {
      "q": "Er dette et værvarsel?",
      "a": "Nei. Det er en klimaframskrivning, ikke et værvarsel. Den viser et plausibelt scenario for midten av århundret fra en fysisk klimamodell; les retningen og den relative styrken i hver endring som signalet, ikke det eksakte tallet for et gitt år."
    },
    {
      "q": "Hvor kommer dataene fra?",
      "a": "Fra Open-Meteos nedskalerte CMIP6-klima-API – høyoppløselige (~20 km) regionale klimamodeller som går fra 1950 til 2050. Indikatorene følger de etablerte ETCCDI-definisjonene for terskeldager og WMOs graddagsdefinisjoner."
    },
    {
      "q": "Hvem er dette nyttig for?",
      "a": "For reisende som vurderer et reisemåls framtidige somre, for boligkjøpere og leietakere som vurderer et sted, for hageeiere og dyrkere som planlegger for en lengre sesong, og for alle som skal dimensjonere oppvarming eller kjøling for tiårene som kommer."
    }
  ],
  "nl": [
    {
      "q": "Wat toont het klimaatrisicoprofiel?",
      "a": "Het vergelijkt twee klimaatperioden van 30 jaar voor een plaats – een referentieperiode 1991–2020 en een projectie 2021–2050 – en beoordeelt hoe centrale indicatoren (hitte, tropennachten, droogte, zware regen, vorst, koel- en verwarmingsbehoefte, groeiseizoen en bodemvocht) zich tegen het midden van de eeuw verschuiven."
    },
    {
      "q": "Is dit een voorspelling?",
      "a": "Nee. Het is een klimaatprojectie, geen weersverwachting. Ze toont een plausibel scenario voor het midden van de eeuw uit een fysisch klimaatmodel; lees de richting en de relatieve sterkte van elke verschuiving als het signaal, niet het exacte getal voor een bepaald jaar."
    },
    {
      "q": "Waar komen de gegevens vandaan?",
      "a": "Uit de neergeschaalde CMIP6-klimaat-API van Open-Meteo – regionale klimaatmodellen met hoge resolutie (~20 km) die van 1950 tot 2050 lopen. De indicatoren volgen de gangbare ETCCDI-drempeldag- en WMO-graaddagdefinities."
    },
    {
      "q": "Voor wie is dit nuttig?",
      "a": "Voor reizigers die de toekomstige zomers van een bestemming afwegen, voor woningkopers en huurders die een locatie beoordelen, voor tuinliefhebbers en telers die met een langer seizoen plannen, en voor iedereen die verwarming of koeling voor de komende decennia dimensioneert."
    }
  ],
  "pl": [
    {
      "q": "Co pokazuje profil ryzyka klimatycznego?",
      "a": "Porównuje dwa 30-letnie okna klimatyczne danego miejsca – okres bazowy 1991–2020 i projekcję 2021–2050 – i ocenia, jak kluczowe wskaźniki (upał, noce tropikalne, susza, ulewne deszcze, mróz, zapotrzebowanie na chłodzenie i ogrzewanie, okres wegetacyjny oraz wilgotność gleby) mają się zmienić do połowy stulecia."
    },
    {
      "q": "Czy to prognoza?",
      "a": "Nie. To projekcja klimatyczna, a nie prognoza pogody. Pokazuje prawdopodobny scenariusz dla połowy stulecia z fizycznego modelu klimatycznego; jako sygnał należy odczytywać kierunek i względną siłę każdej zmiany, a nie dokładną wartość dla konkretnego roku."
    },
    {
      "q": "Skąd pochodzą dane?",
      "a": "Z poddanego downscalingowi API klimatycznego CMIP6 od Open-Meteo – wysokorozdzielczych (~20 km) regionalnych modeli klimatycznych obejmujących lata 1950–2050. Wskaźniki opierają się na standardowych definicjach dni progowych ETCCDI oraz stopniodni według WMO."
    },
    {
      "q": "Komu się to przyda?",
      "a": "Podróżnym rozważającym, jak będą wyglądać przyszłe lata w danym miejscu, kupującym i najemcom oceniającym lokalizację, ogrodnikom i sadownikom planującym pod kątem dłuższego sezonu oraz każdemu, kto dobiera ogrzewanie lub chłodzenie na nadchodzące dekady."
    }
  ],
  "pt": [
    {
      "q": "O que mostra o perfil de risco climático?",
      "a": "Compara dois períodos climáticos de 30 anos de um local — um período de referência de 1991–2020 e uma projeção de 2021–2050 — e classifica como os indicadores essenciais (calor, noites tropicais, seca, chuva forte, geada, procura de arrefecimento e aquecimento, estação de crescimento e humidade do solo) tenderão a mudar até meados do século."
    },
    {
      "q": "Isto é uma previsão?",
      "a": "Não. É uma projeção climática, não uma previsão meteorológica. Mostra um cenário plausível para meados do século a partir de um modelo climático físico; leia a direção e a intensidade relativa de cada mudança como o sinal, e não o valor exato para um dado ano."
    },
    {
      "q": "De onde vêm os dados?",
      "a": "Da API climática CMIP6 regionalizada da Open-Meteo — modelos climáticos regionais de alta resolução (~20 km) que abrangem de 1950 a 2050. Os indicadores seguem as definições padrão de dias por limiar da ETCCDI e de graus-dia da WMO."
    },
    {
      "q": "Para quem é útil?",
      "a": "Para viajantes que ponderam os verões futuros de um destino, para compradores de casa e arrendatários que avaliam uma localização, para jardineiros e produtores que planeiam uma época mais longa, e para quem dimensiona aquecimento ou arrefecimento para as próximas décadas."
    }
  ],
  "ro": [
    {
      "q": "Ce arată profilul de risc climatic?",
      "a": "Compară două perioade climatice de 30 de ani pentru o localitate — o perioadă de referință 1991–2020 și o proiecție 2021–2050 — și notează cum se vor deplasa indicatorii cheie (căldura, nopțile tropicale, seceta, ploile abundente, înghețul, necesarul de răcire și de încălzire, sezonul de vegetație și umiditatea solului) până la mijlocul secolului."
    },
    {
      "q": "Este aceasta o prognoză?",
      "a": "Nu. Este o proiecție climatică, nu o prognoză meteo. Arată un scenariu plauzibil pentru mijlocul secolului, provenit dintr-un model climatic fizic; citește direcția și intensitatea relativă a fiecărei schimbări ca semnal, nu cifra exactă pentru un anumit an."
    },
    {
      "q": "De unde provin datele?",
      "a": "Din API-ul climatic CMIP6 regionalizat al Open-Meteo — modele climatice regionale de înaltă rezoluție (~20 km) care rulează din 1950 până în 2050. Indicatorii respectă definițiile standard ETCCDI privind zilele-prag și definițiile WMO privind grade-zile."
    },
    {
      "q": "Cui îi este util?",
      "a": "Călătorilor care cântăresc verile viitoare ale unei destinații, cumpărătorilor și chiriașilor care evaluează o locație, grădinarilor și cultivatorilor care planifică un sezon mai lung și oricui dimensionează încălzirea sau răcirea pentru deceniile ce vin."
    }
  ],
  "ru": [
    {
      "q": "Что показывает профиль климатических рисков?",
      "a": "Он сравнивает два 30-летних климатических периода для места — базовый период 1991–2020 годов и проекцию 2021–2050 годов — и оценивает, как ключевые показатели (жара, тропические ночи, засуха, ливни, заморозки, потребность в охлаждении и отоплении, вегетационный период и влажность почвы) сместятся к середине века."
    },
    {
      "q": "Это прогноз погоды?",
      "a": "Нет. Это климатическая проекция, а не прогноз погоды. Она показывает правдоподобный сценарий середины века на основе физической климатической модели; воспринимайте направление и относительную силу каждого сдвига как сигнал, а не как точное значение для конкретного года."
    },
    {
      "q": "Откуда берутся данные?",
      "a": "Из детализированного климатического API CMIP6 от Open-Meteo — региональных климатических моделей высокого разрешения (~20 км), охватывающих период с 1950 по 2050 год. Показатели соответствуют общепринятым определениям пороговых дней ETCCDI и градусо-дней ВМО."
    },
    {
      "q": "Кому это полезно?",
      "a": "Путешественникам, оценивающим будущее лето того или иного направления, покупателям и арендаторам жилья при выборе места, садоводам и растениеводам, планирующим более длинный сезон, а также всем, кто рассчитывает мощность отопления или охлаждения на десятилетия вперёд."
    }
  ],
  "sk": [
    {
      "q": "Čo ukazuje profil klimatického rizika?",
      "a": "Porovnáva dve 30-ročné klimatické obdobia pre dané miesto – referenčné obdobie 1991 – 2020 a projekciu 2021 – 2050 – a hodnotí, ako sa majú do polovice storočia posunúť kľúčové ukazovatele (horúčava, tropické noci, sucho, prívalový dážď, mráz, potreba chladenia a vykurovania, vegetačné obdobie a vlhkosť pôdy)."
    },
    {
      "q": "Je to predpoveď?",
      "a": "Nie. Ide o klimatickú projekciu, nie o predpoveď počasia. Ukazuje pravdepodobný scenár polovice storočia z fyzikálneho klimatického modelu; ako signál čítajte smer a relatívnu silu každého posunu, nie presné číslo pre konkrétny rok."
    },
    {
      "q": "Odkiaľ pochádzajú údaje?",
      "a": "Zo štatisticky spresneného klimatického rozhrania CMIP6 od Open-Meteo – regionálnych klimatických modelov s vysokým rozlíšením (~20 km), ktoré pokrývajú obdobie od roku 1950 do roku 2050. Ukazovatele sa riadia štandardnými definíciami prahových dní podľa ETCCDI a dennostupňov podľa WMO."
    },
    {
      "q": "Pre koho je to užitočné?",
      "a": "Pre cestovateľov zvažujúcich budúce letá cieľovej destinácie, pre záujemcov o kúpu a nájomcov pri hodnotení lokality, pre záhradkárov a pestovateľov plánujúcich s dlhšou sezónou a pre každého, kto dimenzuje vykurovanie alebo chladenie na nadchádzajúce desaťročia."
    }
  ],
  "sl": [
    {
      "q": "Kaj prikazuje profil podnebnega tveganja?",
      "a": "Primerja dve 30-letni podnebni obdobji za kraj – referenčno obdobje 1991–2020 in projekcijo 2021–2050 – ter oceni, kako naj bi se ključni kazalniki (vročina, tropske noči, suša, močan dež, zmrzal, potreba po hlajenju in ogrevanju, rastna doba in vlažnost tal) premaknili do sredine stoletja."
    },
    {
      "q": "Ali je to napoved?",
      "a": "Ne. Gre za podnebno projekcijo, ne za vremensko napoved. Prikazuje verjeten scenarij sredine stoletja iz fizikalnega podnebnega modela; smer in relativno moč vsake spremembe berite kot signal, ne kot natančno vrednost za posamezno leto."
    },
    {
      "q": "Od kod izvirajo podatki?",
      "a": "Iz razmerno prilagojenega (downscaled) podnebnega API-ja CMIP6 podjetja Open-Meteo – visokoločljivih (~20 km) regionalnih podnebnih modelov, ki tečejo od leta 1950 do 2050. Kazalniki sledijo uveljavljenim definicijam pragovnih dni ETCCDI in stopinjskih dni WMO."
    },
    {
      "q": "Komu je to koristno?",
      "a": "Popotnikom, ki tehtajo prihodnja poletja neke destinacije, kupcem in najemnikom nepremičnin pri oceni lokacije, vrtnarjem in pridelovalcem, ki načrtujejo daljšo sezono, ter vsem, ki dimenzionirajo ogrevanje ali hlajenje za prihodnja desetletja."
    }
  ],
  "sv": [
    {
      "q": "Vad visar klimatriskprofilen?",
      "a": "Den jämför två 30-årsperioder för en plats – en referensperiod 1991–2020 och en projektion 2021–2050 – och betygsätter hur centrala indikatorer (värme, tropiska nätter, torka, skyfall, frost, kyl- och värmebehov, växtsäsong och markfuktighet) väntas förskjutas fram till mitten av seklet."
    },
    {
      "q": "Är detta en prognos?",
      "a": "Nej. Det är en klimatprojektion, inte en väderprognos. Den visar ett rimligt scenario för mitten av seklet från en fysikalisk klimatmodell; läs riktningen och den relativa styrkan i varje förskjutning som signalen, inte den exakta siffran för ett enskilt år."
    },
    {
      "q": "Varifrån kommer datan?",
      "a": "Från Open-Meteos nedskalade CMIP6-klimat-API – högupplösta (~20 km) regionala klimatmodeller som körs från 1950 till 2050. Indikatorerna följer etablerade definitioner för ETCCDI-tröskeldagar och WMO-graddagar."
    },
    {
      "q": "Vem har nytta av detta?",
      "a": "Resenärer som väger in ett resmåls framtida somrar, bostadsköpare och hyresgäster som bedömer en plats, trädgårdsodlare och odlare som planerar för en längre säsong, och alla som dimensionerar uppvärmning eller kylning för decennierna framöver."
    }
  ],
  "tr": [
    {
      "q": "İklim riski profili neyi gösterir?",
      "a": "Bir yer için iki adet 30 yıllık iklim dönemini – 1991–2020 referans dönemi ile 2021–2050 projeksiyonunu – karşılaştırır ve temel göstergelerin (sıcaklık, tropikal geceler, kuraklık, şiddetli yağış, don, soğutma ile ısıtma talebi, büyüme mevsimi ve toprak nemi) yüzyıl ortasına kadar nasıl kayacağını notlandırır."
    },
    {
      "q": "Bu bir tahmin mi?",
      "a": "Hayır. Bu bir hava tahmini değil, bir iklim projeksiyonudur. Fiziksel bir iklim modelinden yüzyıl ortasına ilişkin makul bir senaryo gösterir; her kaymanın yönünü ve göreli gücünü sinyal olarak okuyun, belirli bir yıla ait kesin sayı olarak değil."
    },
    {
      "q": "Veriler nereden geliyor?",
      "a": "Open-Meteo'nun ölçeği küçültülmüş CMIP6 iklim API'sinden – 1950'den 2050'ye kadar uzanan yüksek çözünürlüklü (~20 km) bölgesel iklim modelleri. Göstergeler, standart ETCCDI eşik gün ve WMO derece-gün tanımlarını izler."
    },
    {
      "q": "Bu kimler için yararlı?",
      "a": "Bir varış noktasının gelecekteki yazlarını değerlendiren gezginler, bir konumu inceleyen ev alacaklar ve kiracılar, daha uzun bir mevsim için plan yapan bahçıvanlar ve yetiştiriciler ve önümüzdeki on yıllara yönelik ısıtma veya soğutma sistemlerini boyutlandıran herkes için."
    }
  ],
  "uk": [
    {
      "q": "Що показує профіль кліматичного ризику?",
      "a": "Він порівнює два 30-річні кліматичні періоди для місцевості — базовий період 1991–2020 років і проєкцію на 2021–2050 роки — та оцінює, як ключові показники (спека, тропічні ночі, посуха, сильні зливи, заморозки, потреба в охолодженні й опаленні, вегетаційний період і вологість ґрунту) зміняться до середини століття."
    },
    {
      "q": "Це прогноз погоди?",
      "a": "Ні. Це кліматична проєкція, а не прогноз погоди. Вона показує ймовірний сценарій середини століття з фізичної кліматичної моделі; сприймайте напрямок і відносну силу кожної зміни як сигнал, а не точне значення для окремого року."
    },
    {
      "q": "Звідки беруться дані?",
      "a": "З масштабованого кліматичного API CMIP6 від Open-Meteo — регіональних кліматичних моделей високої роздільної здатності (~20 км), що охоплюють період з 1950 до 2050 року. Показники відповідають стандартним визначенням порогових днів ETCCDI та градусо-днів ВМО."
    },
    {
      "q": "Кому це корисно?",
      "a": "Мандрівникам, які оцінюють майбутнє літо в місці призначення, покупцям і орендарям житла для оцінки локації, садівникам і фермерам, які планують довший сезон, а також усім, хто розраховує потужність опалення чи охолодження на десятиліття вперед."
    }
  ],
  "vi": [
    {
      "q": "Hồ sơ rủi ro khí hậu cho thấy điều gì?",
      "a": "Nó so sánh hai khung khí hậu 30 năm của một địa điểm — thời kỳ nền 1991–2020 và dự tính 2021–2050 — rồi xếp hạng mức độ dịch chuyển đến giữa thế kỷ của các chỉ số then chốt (nắng nóng, đêm nhiệt đới, hạn hán, mưa lớn, sương giá, nhu cầu làm mát và sưởi ấm, mùa sinh trưởng và độ ẩm đất)."
    },
    {
      "q": "Đây có phải là dự báo không?",
      "a": "Không. Đây là dự tính khí hậu, không phải dự báo thời tiết. Nó cho thấy một kịch bản giữa thế kỷ hợp lý từ một mô hình khí hậu vật lý; hãy đọc chiều hướng và cường độ tương đối của mỗi biến chuyển như một tín hiệu, chứ không phải con số chính xác cho một năm cụ thể."
    },
    {
      "q": "Dữ liệu đến từ đâu?",
      "a": "Từ API khí hậu CMIP6 đã hạ quy mô của Open-Meteo — các mô hình khí hậu khu vực độ phân giải cao (~20 km) chạy từ 1950 đến 2050. Các chỉ số tuân theo những định nghĩa chuẩn về ngày ngưỡng ETCCDI và độ-ngày WMO."
    },
    {
      "q": "Điều này hữu ích cho ai?",
      "a": "Cho khách du lịch cân nhắc những mùa hè tương lai của một điểm đến, người mua và người thuê nhà đánh giá một địa điểm, người làm vườn và nhà nông hoạch định cho một mùa vụ dài hơn, cùng bất kỳ ai tính toán công suất sưởi ấm hay làm mát cho những thập kỷ sắp tới."
    }
  ],
  "zh": [
    {
      "q": "气候风险概况展示什么？",
      "a": "它比较某地两个 30 年气候时段——1991–2020 年基准期与 2021–2050 年预估情景——并评估关键指标（高温、热带夜、干旱、暴雨、霜冻、制冷与供暖需求、生长季与土壤湿度）到本世纪中叶将如何变化。"
    },
    {
      "q": "这是天气预报吗？",
      "a": "不是。这是气候预估，而非天气预报。它展示的是来自物理气候模型的一种合理的本世纪中叶情景；请将每项变化的方向和相对幅度作为信号来解读，而不要视其为某一特定年份的精确数值。"
    },
    {
      "q": "数据来自哪里？",
      "a": "来自 Open-Meteo 的降尺度 CMIP6 气候 API——运行时段为 1950 至 2050 年的高分辨率（约 20 公里）区域气候模型。各项指标遵循标准的 ETCCDI 阈值日定义与 WMO 度日定义。"
    },
    {
      "q": "这对哪些人有用？",
      "a": "适用于权衡目的地未来夏季的旅行者、评估某地的购房者与租房者、为更长生长季做规划的园艺与种植者，以及任何需要为未来数十年确定供暖或制冷规模的人。"
    }
  ],
};
