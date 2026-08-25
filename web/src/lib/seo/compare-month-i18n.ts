// Local i18n for the compare-page "When to go?" (Wann & Wo) month-by-month block — the
// Destination × Destination × travel-month long-tail ("Wo ist es im November wärmer: Mallorca oder
// Teneriffa?"). Month NAMES come from Intl (no table needed); only these few framing strings are
// localized here. Same local-table pattern as compare-qa-i18n. {month} = localized month name,
// {w} = winner, {a}/{b} = the two places. Missing languages fall back to English.
export interface CompareMonthStrings {
  heading: string;
  subtitle: string;
  avgTemp: string;
  rainfall: string;
  pick: string;
  pickTie: string;
}

const L: Record<string, CompareMonthStrings> = {
  en: { heading: "When to go? Month by month", subtitle: "Long-term average climate — pick your travel month.", avgTemp: "Avg. temperature", rainfall: "Rainfall", pick: "Best pick for {month}: {w}", pickTie: "{a} and {b} are similar in {month}." },
  de: { heading: "Wann reisen? Monat für Monat", subtitle: "Langjähriges Klimamittel – wähle deinen Reisemonat.", avgTemp: "Ø Temperatur", rainfall: "Niederschlag", pick: "Beste Wahl für {month}: {w}", pickTie: "{a} und {b} sind im {month} ähnlich." },
  fr: { heading: "Quand partir\u00a0? Mois par mois", subtitle: "Climat moyen sur le long terme — choisissez votre mois de voyage.", avgTemp: "Temp. moyenne", rainfall: "Précipitations", pick: "Meilleur choix pour {month}\u00a0: {w}", pickTie: "{a} et {b} se ressemblent en {month}." },
  es: { heading: "¿Cuándo ir? Mes a mes", subtitle: "Clima medio a largo plazo — elige tu mes de viaje.", avgTemp: "Temp. media", rainfall: "Precipitaciones", pick: "Mejor opción para {month}: {w}", pickTie: "{a} y {b} son similares en {month}." },
  it: { heading: "Quando andare? Mese per mese", subtitle: "Clima medio a lungo termine — scegli il mese del tuo viaggio.", avgTemp: "Temp. media", rainfall: "Precipitazioni", pick: "Scelta migliore per {month}: {w}", pickTie: "{a} e {b} sono simili a {month}." },
  pt: { heading: "Quando ir? Mês a mês", subtitle: "Clima médio de longo prazo — escolha o mês da sua viagem.", avgTemp: "Temp. média", rainfall: "Precipitação", pick: "Melhor escolha para {month}: {w}", pickTie: "{a} e {b} são semelhantes em {month}." },
  nl: { heading: "Wanneer gaan? Maand voor maand", subtitle: "Langjarig gemiddeld klimaat – kies je reismaand.", avgTemp: "Gem. temperatuur", rainfall: "Neerslag", pick: "Beste keuze voor {month}: {w}", pickTie: "{a} en {b} zijn vergelijkbaar in {month}." },
  pl: { heading: "Kiedy jechać? Miesiąc po miesiącu", subtitle: "Wieloletnia średnia klimatyczna – wybierz miesiąc podróży.", avgTemp: "Śr. temperatura", rainfall: "Opady", pick: "Najlepszy wybór na {month}: {w}", pickTie: "{a} i {b} są podobne w {month}." },
  ru: { heading: "Когда ехать? Месяц за месяцем", subtitle: "Многолетняя средняя климатическая норма — выберите месяц поездки.", avgTemp: "Ср. температура", rainfall: "Осадки", pick: "Лучший выбор для {month}: {w}", pickTie: "{a} и {b} схожи в {month}." },
  uk: { heading: "Коли їхати? Місяць за місяцем", subtitle: "Багаторічна кліматична норма — виберіть місяць подорожі.", avgTemp: "Сер. температура", rainfall: "Опади", pick: "Найкращий вибір для {month}: {w}", pickTie: "{a} і {b} схожі в {month}." },
  ro: { heading: "Când să mergi? Lună cu lună", subtitle: "Climat mediu pe termen lung — alege luna călătoriei tale.", avgTemp: "Temp. medie", rainfall: "Precipitații", pick: "Cea mai bună alegere pentru {month}: {w}", pickTie: "{a} și {b} sunt similare în {month}." },
  el: { heading: "Πότε να πάτε; Μήνα με μήνα", subtitle: "Μακροχρόνιος κλιματικός μέσος όρος — επιλέξτε τον μήνα του ταξιδιού σας.", avgTemp: "Μέση θερμοκρασία", rainfall: "Βροχόπτωση", pick: "Καλύτερη επιλογή για {month}: {w}", pickTie: "{a} και {b} είναι παρόμοιοι τον {month}." },
  cs: { heading: "Kdy vyrazit? Měsíc po měsíci", subtitle: "Dlouhodobý průměr klimatu – vyberte si měsíc cesty.", avgTemp: "Prům. teplota", rainfall: "Srážky", pick: "Nejlepší volba na {month}: {w}", pickTie: "{a} a {b} jsou v {month} podobné." },
  sk: { heading: "Kedy vyraziť? Mesiac po mesiaci", subtitle: "Dlhodobý priemer klímy – vyberte si mesiac cesty.", avgTemp: "Prim. teplota", rainfall: "Zrážky", pick: "Najlepšia voľba na {month}: {w}", pickTie: "{a} a {b} sú v {month} podobné." },
  hu: { heading: "Mikor menjünk? Hónapról hónapra", subtitle: "Hosszú távú éghajlati átlag – válassza ki az utazás hónapját.", avgTemp: "Átl. hőmérséklet", rainfall: "Csapadék", pick: "Legjobb választás {month} hónapra: {w}", pickTie: "{a} és {b} hasonló {month} hónapban." },
  sv: { heading: "När ska man åka? Månad för månad", subtitle: "Långsiktigt genomsnittligt klimat – välj din resemånad.", avgTemp: "Medeltemp.", rainfall: "Nederbörd", pick: "Bästa valet för {month}: {w}", pickTie: "{a} och {b} är likvärdiga i {month}." },
  da: { heading: "Hvornår skal man rejse? Måned for måned", subtitle: "Langsigtet gennemsnitligt klima – vælg din rejsemåned.", avgTemp: "Gns. temperatur", rainfall: "Nedbør", pick: "Bedste valg for {month}: {w}", pickTie: "{a} og {b} ligner hinanden i {month}." },
  fi: { heading: "Milloin kannattaa matkustaa? Kuukausi kuukaudelta", subtitle: "Pitkän aikavälin keskimääräinen ilmasto – valitse matkakuukautesi.", avgTemp: "Keskilämpötila", rainfall: "Sademäärä", pick: "Paras valinta kuukaudelle {month}: {w}", pickTie: "{a} ja {b} ovat samankaltaisia kuukautena {month}." },
  nb: { heading: "Når bør du reise? Måned for måned", subtitle: "Langsiktig gjennomsnittlig klima – velg reisemåneden din.", avgTemp: "Gj.sn. temperatur", rainfall: "Nedbør", pick: "Beste valg for {month}: {w}", pickTie: "{a} og {b} er like i {month}." },
  bg: { heading: "Кога да пътувате? Месец по месец", subtitle: "Дългосрочна климатична норма – изберете месец за пътуване.", avgTemp: "Ср. температура", rainfall: "Валежи", pick: "Най-добър избор за {month}: {w}", pickTie: "{a} и {b} са сходни през {month}." },
  hr: { heading: "Kada krenuti? Iz mjeseca u mjesec", subtitle: "Dugoročni klimatski prosjek – odaberite mjesec putovanja.", avgTemp: "Pros. temperatura", rainfall: "Oborine", pick: "Najbolji izbor za {month}: {w}", pickTie: "{a} i {b} slični su u {month}." },
  sl: { heading: "Kdaj na pot? Mesec za mesecem", subtitle: "Dolgoletno podnebno povprečje – izberite mesec potovanja.", avgTemp: "Povpr. temperatura", rainfall: "Padavine", pick: "Najboljša izbira za {month}: {w}", pickTie: "{a} in {b} sta v mesecu {month} podobna." },
  lt: { heading: "Kada vykti? Mėnuo po mėnesio", subtitle: "Ilgalaikis klimato vidurkis – pasirinkite kelionės mėnesį.", avgTemp: "Vid. temperatūra", rainfall: "Krituliai", pick: "Geriausias pasirinkimas {month}: {w}", pickTie: "{a} ir {b} {month} yra panašūs." },
  lv: { heading: "Kad doties? Mēnesi pēc mēneša", subtitle: "Ilggadējā klimata vidējā norma – izvēlieties ceļojuma mēnesi.", avgTemp: "Vid. temperatūra", rainfall: "Nokrišņi", pick: "Labākā izvēle mēnesim {month}: {w}", pickTie: "{a} un {b} mēnesī {month} ir līdzīgi." },
  et: { heading: "Millal minna? Kuu kaupa", subtitle: "Pikaajaline kliima keskmine – vali reisikuu.", avgTemp: "Keskm. temperatuur", rainfall: "Sademed", pick: "Parim valik kuul {month}: {w}", pickTie: "{a} ja {b} on kuul {month} sarnased." },
  ca: { heading: "Quan anar-hi? Mes a mes", subtitle: "Clima mitjà a llarg termini — tria el mes del teu viatge.", avgTemp: "Temp. mitjana", rainfall: "Precipitació", pick: "Millor opció per al {month}: {w}", pickTie: "{a} i {b} són similars al {month}." },
  is: { heading: "Hvenær á að fara? Mánuð fyrir mánuð", subtitle: "Langtíma meðalveðurfar – veldu ferðamánuðinn þinn.", avgTemp: "Meðalhiti", rainfall: "Úrkoma", pick: "Besti kosturinn fyrir {month}: {w}", pickTie: "{a} og {b} eru svipaðir í {month}." },
  tr: { heading: "Ne zaman gitmeli? Aydan aya", subtitle: "Uzun vadeli ortalama iklim – seyahat ayınızı seçin.", avgTemp: "Ort. sıcaklık", rainfall: "Yağış", pick: "{month} için en iyi seçim: {w}", pickTie: "{a} ve {b}, {month} ayında benzer." },
  ar: { heading: "متى تذهب؟ شهرًا بشهر", subtitle: "متوسط المناخ على المدى الطويل — اختر شهر سفرك.", avgTemp: "متوسط الحرارة", rainfall: "هطول الأمطار", pick: "أفضل اختيار لـ {month}: {w}", pickTie: "{a} و{b} متشابهتان في {month}." },
  fa: { heading: "چه زمانی برویم؟ ماه به ماه", subtitle: "میانگین آب‌وهوای بلندمدت — ماه سفر خود را انتخاب کنید.", avgTemp: "میانگین دما", rainfall: "بارش", pick: "بهترین انتخاب برای {month}: {w}", pickTie: "{a} و {b} در {month} مشابه‌اند." },
  ja: { heading: "いつ行く？月別ガイド", subtitle: "長期平均の気候：旅行する月を選びましょう。", avgTemp: "平均気温", rainfall: "降水量", pick: "{month}のおすすめ: {w}", pickTie: "{month}は{a}と{b}が似ています。" },
  zh: { heading: "何时出行？逐月了解", subtitle: "长期平均气候——选择你的旅行月份。", avgTemp: "平均气温", rainfall: "降水量", pick: "{month}的最佳选择: {w}", pickTie: "{month}的{a}和{b}相近。" },
  ko: { heading: "언제 갈까요? 월별 안내", subtitle: "장기 평균 기후: 여행할 달을 골라보세요.", avgTemp: "평균 기온", rainfall: "강수량", pick: "{month} 최고의 선택: {w}", pickTie: "{month}에는 {a}, {b} 두 곳이 비슷합니다." },
  vi: { heading: "Nên đi khi nào? Từng tháng một", subtitle: "Khí hậu trung bình dài hạn — chọn tháng du lịch của bạn.", avgTemp: "Nhiệt độ TB", rainfall: "Lượng mưa", pick: "Lựa chọn tốt nhất cho {month}: {w}", pickTie: "{a} và {b} tương tự nhau vào {month}." },
};

/** Compare-month strings for a language, falling back to English. */
export function compareMonth(lang?: string): CompareMonthStrings {
  return (lang && L[lang]) || L.en;
}
