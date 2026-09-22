/**
 * Longer `<title>` strings for the app views — snippet copy, not interface copy.
 *
 * An H1 and a search-result title have different jobs. "Hourly Forecast" is right on the page;
 * as a result it renders "Hourly Forecast — Weathervio" and leaves half of Google's ~60-character
 * window empty, carrying none of the terms someone actually typed. These strings fill that window;
 * the heading keeps its short key.
 *
 * Deliberately NOT in the UI string tables. Those are policed by a coverage gate that requires
 * every English key to exist in all 34 languages — the right rule for interface text, since a
 * missing key there leaks English into the page. A `<title>` is different: a language without an
 * entry here simply keeps its own (already translated, if shorter) title, which is correct rather
 * than degraded. Putting them in the UI table would have forced a false choice between weakening
 * that gate and inventing 165 translations in one go.
 *
 * Adding a language is therefore incremental and safe: fill in the keys you can write well, leave
 * the rest out. Target length is ~45 characters, because the root layout appends " — Weathervio".
 */
export const VIEW_META_TITLES: Record<string, Record<string, string>> = {
  en: {
    hourly: "Hourly Weather Forecast — 48 Hours by the Hour",
    copilot: "AI Weather Copilot — Ask Your Weather Questions",
    pro: "Professional Forecasts — Solar, Farm & Marine",
    severe: "Severe Weather & Warnings — Live Storm Alerts",
    flight: "Aviation Weather — METAR, TAF & Flight Category",
  },
  de: {
    hourly: "Stündliches Wetter – 48 Stunden im Überblick",
    copilot: "KI-Wetter-Copilot – Fragen zum Wetter stellen",
    pro: "Profi-Wetter – Solar, Landwirtschaft & Marine",
    severe: "Unwetter & Warnungen – aktuelle Sturmwarnungen",
    flight: "Flugwetter – METAR, TAF & Flugkategorie",
  },
  fr: {
    hourly: "Météo heure par heure — les 48 prochaines heures",
    copilot: "Copilote météo IA — posez vos questions météo",
    pro: "Prévisions pro — solaire, agriculture et marine",
    severe: "Intempéries et alertes — orages en temps réel",
    flight: "Météo aéronautique — METAR, TAF et catégorie",
  },
  es: {
    hourly: "El tiempo por horas — las próximas 48 horas",
    copilot: "Copiloto meteorológico IA — pregunta lo que sea",
    pro: "Previsiones pro — solar, agricultura y marina",
    severe: "Fenómenos adversos y avisos — alertas en directo",
    flight: "Meteorología aeronáutica — METAR y TAF",
  },
  it: {
    hourly: "Meteo ora per ora — le prossime 48 ore",
    copilot: "Copilota meteo IA — fai le tue domande sul meteo",
    pro: "Previsioni pro — solare, agricoltura e mare",
    severe: "Maltempo e allerte — avvisi temporali live",
    flight: "Meteo aeronautica — METAR, TAF, categoria di volo",
  },
  ar: {
    hourly: "الطقس ساعة بساعة — الـ48 ساعة القادمة",
    copilot: "مساعد الطقس الذكي — اسأل عمّا تشاء عن الطقس",
    pro: "تنبؤات احترافية — شمسية وزراعية وبحرية",
    severe: "طقس قاسٍ وتحذيرات — تنبيهات العواصف مباشرة",
    flight: "طقس الطيران — METAR وTAF وفئة الطيران",
  },
  bg: {
    hourly: "Времето по часове – следващите 48 часа",
    copilot: "Копилот за времето с ИИ – питайте за времето",
    pro: "Професионални прогнози – слънце, земеделие и море",
    severe: "Опасно време – предупреждения на живо",
    flight: "Авиационно време – METAR, TAF и категория",
  },
  ca: {
    hourly: "El temps hora a hora — les pròximes 48 hores",
    copilot: "Copilot meteorològic IA — pregunta el que vulguis",
    pro: "Previsions pro — solar, agrícola i marina",
    severe: "Temps violent i avisos — alertes en directe",
    flight: "Meteorologia aeronàutica — METAR i TAF",
  },
  cs: {
    hourly: "Počasí po hodinách – nejbližších 48 hodin",
    copilot: "Kopilot počasí s AI – zeptejte se na počasí",
    pro: "Profi předpovědi – solár, zemědělství, moře",
    severe: "Nebezpečné počasí – výstrahy v reálném čase",
    flight: "Letecké počasí – METAR, TAF a kategorie letu",
  },
  da: {
    hourly: "Vejr time for time – de næste 48 timer",
    copilot: "AI-vejrcopilot – stil dine vejrspørgsmål",
    pro: "Professionelle prognoser – sol, landbrug og hav",
    severe: "Uvejr og varsler – stormalarmer i realtid",
    flight: "Flyvejr – METAR, TAF og flyvekategori",
  },
  el: {
    hourly: "Καιρός ανά ώρα — οι επόμενες 48 ώρες αναλυτικά",
    copilot: "Συγκυβερνήτης καιρού AI — ρωτήστε ό,τι θέλετε",
    pro: "Επαγγελματικές προγνώσεις — ήλιος, αγρός, θάλασσα",
    severe: "Έντονα καιρικά φαινόμενα — ζωντανές ειδοποιήσεις",
    flight: "Αεροπορικός καιρός — METAR, TAF και κατηγορία",
  },
  et: {
    hourly: "Ilm tunni kaupa – järgmised 48 tundi täpselt",
    copilot: "Tehisaru ilmakaaspiloot – küsi ilma kohta",
    pro: "Profiprognoosid – päike, põllumajandus, meri",
    severe: "Ohtlik ilm – tormihoiatused reaalajas",
    flight: "Lennuilm – METAR, TAF ja lennukategooria",
  },
  fa: {
    hourly: "آب‌وهوای ساعتی — ۴۸ ساعت آینده، ساعت به ساعت",
    copilot: "دستیار هوشمند آب‌وهوا — هر چه خواستید بپرسید",
    pro: "پیش‌بینی حرفه‌ای — خورشیدی، کشاورزی، دریایی",
    severe: "هوای مخاطره‌آمیز — هشدارهای زندهٔ توفان",
    flight: "هواشناسی پرواز — METAR، TAF و ردهٔ پرواز",
  },
  fi: {
    hourly: "Sää tunneittain – seuraavat 48 tuntia",
    copilot: "Tekoälysääkopilotti – kysy säästä mitä vain",
    pro: "Ammattiennusteet – aurinkosähkö, maatalous, meri",
    severe: "Rajuilmat ja varoitukset – hälytykset heti",
    flight: "Lentosää – METAR, TAF ja lentoluokka kentittäin",
  },
  hr: {
    hourly: "Vrijeme po satima – sljedećih 48 sati uživo",
    copilot: "AI vremenski kopilot – pitajte o vremenu",
    pro: "Profesionalne prognoze – sunce, polje i more",
    severe: "Nevrijeme – upozorenja na oluje uživo",
    flight: "Zrakoplovno vrijeme – METAR, TAF, kategorija leta",
  },
  hu: {
    hourly: "Óránkénti időjárás – a következő 48 óra",
    copilot: "MI időjárás-kopilot – kérdezz az időjárásról",
    pro: "Profi előrejelzések – nap, mezőgazdaság, tenger",
    severe: "Veszélyes idő – élő viharriasztások ma",
    flight: "Repülési időjárás – METAR, TAF és kategória",
  },
  is: {
    hourly: "Veður klukkustund fyrir klukkustund – 48 tímar",
    copilot: "Gervigreindar-veðurfélagi – spurðu um veðrið",
    pro: "Fagspár – sól, landbúnaður og sjávarveður",
    severe: "Óveður og viðvaranir – viðvaranir í rauntíma",
    flight: "Flugveður – METAR, TAF og flugflokkur",
  },
  ja: {
    hourly: "時間別天気予報——48時間を1時間きざみで",
    copilot: "AI天気コパイロット——天気の疑問に答えます",
    pro: "プロ向け予報——太陽光・農業・海洋の予報",
    severe: "荒天と気象警報——リアルタイムの警報と注意報",
    flight: "航空気象——METAR・TAF・飛行カテゴリー判定",
  },
  ko: {
    hourly: "시간별 일기예보 — 앞으로 48시간 상세 예보",
    copilot: "AI 날씨 코파일럿 — 무엇이든 물어보세요",
    pro: "전문 예보 — 태양광·농업·해양 기상 예보",
    severe: "악천후와 기상특보 — 실시간 폭풍 경보 알림",
    flight: "항공 기상 — METAR, TAF, 비행 카테고리",
  },
  lt: {
    hourly: "Orai kas valandą – artimiausios 48 valandos",
    copilot: "DI orų kopilotas – klauskite apie orus",
    pro: "Profesionalios prognozės – saulė, laukai, jūra",
    severe: "Pavojingi orai – įspėjimai realiu laiku",
    flight: "Aviacijos orai – METAR, TAF ir kategorija",
  },
  lv: {
    hourly: "Laikapstākļi pa stundām – nākamās 48 stundas",
    copilot: "MI laika kopilots – jautājiet par laikapstākļiem",
    pro: "Profesionālas prognozes – saule, lauki, jūra",
    severe: "Bīstami laikapstākļi – brīdinājumi tiešraidē",
    flight: "Aviācijas laiks – METAR, TAF un kategorija",
  },
  nb: {
    hourly: "Vær time for time – de neste 48 timene",
    copilot: "AI-værcopilot – still værspørsmålene dine",
    pro: "Proffvarsler – sol, landbruk og marine",
    severe: "Uvær og farevarsler – varsler i sanntid",
    flight: "Flyvær – METAR, TAF og flykategori nå",
  },
  nl: {
    hourly: "Weer per uur – de komende 48 uur in beeld",
    copilot: "AI-weercopiloot – stel je vraag over het weer",
    pro: "Pro-weer – zon, landbouw en scheepvaart",
    severe: "Noodweer en waarschuwingen – live stormalarm",
    flight: "Luchtvaartweer – METAR, TAF en vliegcategorie",
  },
  pl: {
    hourly: "Pogoda godzinowa – najbliższe 48 godzin",
    copilot: "Copilot pogodowy AI – zapytaj o pogodę",
    pro: "Prognozy pro – solarne, rolnicze i morskie",
    severe: "Gwałtowna pogoda – ostrzeżenia na żywo",
    flight: "Pogoda lotnicza – METAR, TAF i kategoria lotu",
  },
  pt: {
    hourly: "Meteorologia hora a hora — as próximas 48 horas",
    copilot: "Copiloto meteorológico com IA — pergunte tudo",
    pro: "Previsões pro — solar, agrícola e marítima",
    severe: "Tempo severo e avisos — alertas em tempo real",
    flight: "Meteorologia aeronáutica — METAR, TAF e categoria",
  },
  ro: {
    hourly: "Vremea din oră în oră — următoarele 48 de ore",
    copilot: "Copilot meteo cu IA — întreabă orice despre vreme",
    pro: "Prognoze pro — solare, agricole și maritime",
    severe: "Vreme severă și avertizări — alerte în direct",
    flight: "Meteo aeronautică — METAR, TAF și categorie",
  },
  ru: {
    hourly: "Погода по часам — прогноз на 48 часов",
    copilot: "ИИ-копилот погоды — задайте свой вопрос",
    pro: "Профессиональные прогнозы — солнце, поле и море",
    severe: "Опасная погода — оповещения в реальном времени",
    flight: "Авиационная погода — METAR, TAF и категория",
  },
  sk: {
    hourly: "Počasie po hodinách – najbližších 48 hodín",
    copilot: "Kopilot počasia s AI – opýtajte sa na počasie",
    pro: "Profi predpovede – solár, poľnohospodárstvo",
    severe: "Nebezpečné počasie – výstrahy v reálnom čase",
    flight: "Letecké počasie – METAR, TAF a kategória letu",
  },
  sl: {
    hourly: "Vreme po urah – naslednjih 48 ur natančno",
    copilot: "Vremenski kopilot z UI – vprašajte o vremenu",
    pro: "Profesionalne napovedi – sonce, kmetijstvo, morje",
    severe: "Nevarno vreme – opozorila za nevihte v živo",
    flight: "Letalsko vreme – METAR, TAF in kategorija leta",
  },
  sv: {
    hourly: "Väder timme för timme – de närmaste 48 timmarna",
    copilot: "AI-vädercopilot – ställ dina väderfrågor",
    pro: "Proffsprognoser – sol, lantbruk och sjöfart",
    severe: "Oväder och varningar – larm i realtid",
    flight: "Flygväder – METAR, TAF och flygkategori",
  },
  tr: {
    hourly: "Saatlik hava durumu – önümüzdeki 48 saat",
    copilot: "Yapay zekâ hava asistanı – ne isterseniz sorun",
    pro: "Profesyonel tahminler – güneş, tarım, deniz",
    severe: "Şiddetli hava – canlı fırtına uyarıları",
    flight: "Havacılık meteorolojisi – METAR, TAF, kategori",
  },
  uk: {
    hourly: "Погода погодинно — найближчі 48 годин",
    copilot: "ШІ-копілот погоди — запитайте про погоду",
    pro: "Профпрогнози — сонце, поле, море та вітер",
    severe: "Небезпечна погода — сповіщення в реальному часі",
    flight: "Авіаційна погода — METAR, TAF і категорія",
  },
  vi: {
    hourly: "Thời tiết theo giờ — 48 giờ tới chi tiết",
    copilot: "Trợ lý thời tiết AI — hỏi gì cũng được",
    pro: "Dự báo pro — mặt trời, nông nghiệp, biển",
    severe: "Thời tiết nguy hiểm — cảnh báo thời gian thực",
    flight: "Thời tiết hàng không — METAR, TAF và phân loại",
  },
  zh: {
    hourly: "逐小时天气预报——未来48小时逐时详细预报",
    copilot: "AI天气助手——随时提问任何与天气相关的问题",
    pro: "专业预报——光伏、农业与海洋的实时专业气象",
    severe: "恶劣天气与预警——实时风暴与大风警报提示",
    flight: "航空气象——METAR、TAF与实时飞行类别判定",
  },
};

/**
 * The snippet title for a view in a language, or null when that language has none — in which
 * case the caller keeps the view's own translated title rather than falling back to English.
 */
export function viewMetaTitle(lang: string, view: string): string | null {
  return VIEW_META_TITLES[lang]?.[view] ?? null;
}
