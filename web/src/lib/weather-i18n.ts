// AUTO-PORTED from weathervio_mobile (weather_codes.dart _conditionLabels, units.dart
// _uvLabels/_aqiLabels). Kind-level conditions + UV/AQI band labels for the core
// languages, reused verbatim from the Flutter app for mobile<->web parity. The
// machine-first languages (ja/zh/ko/vi) are merged in from i18n-locales at the end.
import { LOCALE_CONDITIONS, LOCALE_UV, LOCALE_AQI } from "./i18n-locales";

export const CONDITIONS: Record<string, Record<string, string>> = {
  'en': {'clear': 'Clear', 'partly': 'Partly cloudy', 'cloudy': 'Cloudy', 'fog': 'Fog', 'drizzle': 'Drizzle', 'rain': 'Rain', 'snow': 'Snow', 'thunder': 'Thunderstorm'},
  'de': {'clear': 'Klar', 'partly': 'Teils bewölkt', 'cloudy': 'Bewölkt', 'fog': 'Nebel', 'drizzle': 'Nieselregen', 'rain': 'Regen', 'snow': 'Schnee', 'thunder': 'Gewitter'},
  'fr': {'clear': 'Dégagé', 'partly': 'Partiellement nuageux', 'cloudy': 'Nuageux', 'fog': 'Brouillard', 'drizzle': 'Bruine', 'rain': 'Pluie', 'snow': 'Neige', 'thunder': 'Orage'},
  'es': {'clear': 'Despejado', 'partly': 'Parcialmente nublado', 'cloudy': 'Nublado', 'fog': 'Niebla', 'drizzle': 'Llovizna', 'rain': 'Lluvia', 'snow': 'Nieve', 'thunder': 'Tormenta'},
  'it': {'clear': 'Sereno', 'partly': 'Parzialmente nuvoloso', 'cloudy': 'Nuvoloso', 'fog': 'Nebbia', 'drizzle': 'Pioggerella', 'rain': 'Pioggia', 'snow': 'Neve', 'thunder': 'Temporale'},
  'pt': {'clear': 'Céu limpo', 'partly': 'Parcialmente nublado', 'cloudy': 'Nublado', 'fog': 'Nevoeiro', 'drizzle': 'Chuvisco', 'rain': 'Chuva', 'snow': 'Neve', 'thunder': 'Trovoada'},
  'nl': {'clear': 'Helder', 'partly': 'Half bewolkt', 'cloudy': 'Bewolkt', 'fog': 'Mist', 'drizzle': 'Motregen', 'rain': 'Regen', 'snow': 'Sneeuw', 'thunder': 'Onweer'},
  'pl': {'clear': 'Bezchmurnie', 'partly': 'Częściowe zachmurzenie', 'cloudy': 'Pochmurno', 'fog': 'Mgła', 'drizzle': 'Mżawka', 'rain': 'Deszcz', 'snow': 'Śnieg', 'thunder': 'Burza'},
  'ru': {'clear': 'Ясно', 'partly': 'Переменная облачность', 'cloudy': 'Облачно', 'fog': 'Туман', 'drizzle': 'Морось', 'rain': 'Дождь', 'snow': 'Снег', 'thunder': 'Гроза'},
  'uk': {'clear': 'Ясно', 'partly': 'Мінлива хмарність', 'cloudy': 'Хмарно', 'fog': 'Туман', 'drizzle': 'Мряка', 'rain': 'Дощ', 'snow': 'Сніг', 'thunder': 'Гроза'},
  'ro': {'clear': 'Senin', 'partly': 'Parțial înnorat', 'cloudy': 'Înnorat', 'fog': 'Ceață', 'drizzle': 'Burniță', 'rain': 'Ploaie', 'snow': 'Ninsoare', 'thunder': 'Furtună'},
  'el': {'clear': 'Αίθριος', 'partly': 'Μερική συννεφιά', 'cloudy': 'Συννεφιά', 'fog': 'Ομίχλη', 'drizzle': 'Ψιχάλα', 'rain': 'Βροχή', 'snow': 'Χιόνι', 'thunder': 'Καταιγίδα'},
  'cs': {'clear': 'Jasno', 'partly': 'Polojasno', 'cloudy': 'Zataženo', 'fog': 'Mlha', 'drizzle': 'Mrholení', 'rain': 'Déšť', 'snow': 'Sníh', 'thunder': 'Bouřka'},
  'sk': {'clear': 'Jasno', 'partly': 'Polojasno', 'cloudy': 'Zamračené', 'fog': 'Hmla', 'drizzle': 'Mrholenie', 'rain': 'Dážď', 'snow': 'Sneh', 'thunder': 'Búrka'},
  'hu': {'clear': 'Derült', 'partly': 'Részben felhős', 'cloudy': 'Felhős', 'fog': 'Köd', 'drizzle': 'Szitálás', 'rain': 'Eső', 'snow': 'Hó', 'thunder': 'Zivatar'},
  'sv': {'clear': 'Klart', 'partly': 'Halvklart', 'cloudy': 'Molnigt', 'fog': 'Dimma', 'drizzle': 'Duggregn', 'rain': 'Regn', 'snow': 'Snö', 'thunder': 'Åska'},
  'da': {'clear': 'Klart', 'partly': 'Delvist skyet', 'cloudy': 'Skyet', 'fog': 'Tåge', 'drizzle': 'Støvregn', 'rain': 'Regn', 'snow': 'Sne', 'thunder': 'Tordenvejr'},
  'fi': {'clear': 'Selkeää', 'partly': 'Puolipilvistä', 'cloudy': 'Pilvistä', 'fog': 'Sumua', 'drizzle': 'Tihkusadetta', 'rain': 'Sade', 'snow': 'Lumi', 'thunder': 'Ukkonen'},
  'nb': {'clear': 'Klart', 'partly': 'Delvis skyet', 'cloudy': 'Skyet', 'fog': 'Tåke', 'drizzle': 'Yr', 'rain': 'Regn', 'snow': 'Snø', 'thunder': 'Tordenvær'},
  'bg': {'clear': 'Ясно', 'partly': 'Променлива облачност', 'cloudy': 'Облачно', 'fog': 'Мъгла', 'drizzle': 'Ръмеж', 'rain': 'Дъжд', 'snow': 'Сняг', 'thunder': 'Гръмотевична буря'},
  'hr': {'clear': 'Vedro', 'partly': 'Djelomično oblačno', 'cloudy': 'Oblačno', 'fog': 'Magla', 'drizzle': 'Rosulja', 'rain': 'Kiša', 'snow': 'Snijeg', 'thunder': 'Grmljavina'},
  'sl': {'clear': 'Jasno', 'partly': 'Delno oblačno', 'cloudy': 'Oblačno', 'fog': 'Megla', 'drizzle': 'Rosenje', 'rain': 'Dež', 'snow': 'Sneg', 'thunder': 'Nevihta'},
  'lt': {'clear': 'Giedra', 'partly': 'Mažai debesuota', 'cloudy': 'Debesuota', 'fog': 'Rūkas', 'drizzle': 'Dulksna', 'rain': 'Lietus', 'snow': 'Sniegas', 'thunder': 'Perkūnija'},
  'lv': {'clear': 'Skaidrs', 'partly': 'Daļēji mākoņains', 'cloudy': 'Mākoņains', 'fog': 'Migla', 'drizzle': 'Smidzināšana', 'rain': 'Lietus', 'snow': 'Sniegs', 'thunder': 'Pērkona negaiss'},
  'et': {'clear': 'Selge', 'partly': 'Vahelduv pilvisus', 'cloudy': 'Pilvine', 'fog': 'Udu', 'drizzle': 'Uduvihm', 'rain': 'Vihm', 'snow': 'Lumi', 'thunder': 'Äike'},
  'ca': {'clear': 'Serè', 'partly': 'Parcialment ennuvolat', 'cloudy': 'Ennuvolat', 'fog': 'Boira', 'drizzle': 'Plugim', 'rain': 'Pluja', 'snow': 'Neu', 'thunder': 'Tempesta'},
  'is': {'clear': 'Heiðskírt', 'partly': 'Skýjað með köflum', 'cloudy': 'Skýjað', 'fog': 'Þoka', 'drizzle': 'Súld', 'rain': 'Rigning', 'snow': 'Snjór', 'thunder': 'Þrumuveður'},
  'tr': {'clear': 'Açık', 'partly': 'Parçalı bulutlu', 'cloudy': 'Bulutlu', 'fog': 'Sis', 'drizzle': 'Çiseleme', 'rain': 'Yağmur', 'snow': 'Kar', 'thunder': 'Gök gürültülü fırtına'},
  'ar': {'clear': 'صافٍ', 'partly': 'غائم جزئيًا', 'cloudy': 'غائم', 'fog': 'ضباب', 'drizzle': 'رذاذ', 'rain': 'مطر', 'snow': 'ثلج', 'thunder': 'عاصفة رعدية'},
  'fa': {'clear': 'صاف', 'partly': 'نیمه‌ابری', 'cloudy': 'ابری', 'fog': 'مه', 'drizzle': 'نم‌نم باران', 'rain': 'باران', 'snow': 'برف', 'thunder': 'رعد و برق'},
};
export const UV_LABELS: Record<string, string[]> = {
  'en': ['Low', 'Moderate', 'High', 'Very high', 'Extreme'],
  'de': ['Niedrig', 'Mäßig', 'Hoch', 'Sehr hoch', 'Extrem'],
  'fr': ['Faible', 'Modéré', 'Élevé', 'Très élevé', 'Extrême'],
  'es': ['Bajo', 'Moderado', 'Alto', 'Muy alto', 'Extremo'],
  'it': ['Basso', 'Moderato', 'Alto', 'Molto alto', 'Estremo'],
  'pt': ['Baixo', 'Moderado', 'Alto', 'Muito alto', 'Extremo'],
  'nl': ['Laag', 'Matig', 'Hoog', 'Zeer hoog', 'Extreem'],
  'pl': ['Niski', 'Umiarkowany', 'Wysoki', 'Bardzo wysoki', 'Ekstremalny'],
  'ru': ['Низкий', 'Умеренный', 'Высокий', 'Очень высокий', 'Экстремальный'],
  'uk': ['Низький', 'Помірний', 'Високий', 'Дуже високий', 'Екстремальний'],
  'ro': ['Scăzut', 'Moderat', 'Ridicat', 'Foarte ridicat', 'Extrem'],
  'el': ['Χαμηλός', 'Μέτριος', 'Υψηλός', 'Πολύ υψηλός', 'Ακραίος'],
  'cs': ['Nízký', 'Střední', 'Vysoký', 'Velmi vysoký', 'Extrémní'],
  'sk': ['Nízky', 'Stredný', 'Vysoký', 'Veľmi vysoký', 'Extrémny'],
  'hu': ['Alacsony', 'Mérsékelt', 'Magas', 'Nagyon magas', 'Extrém'],
  'sv': ['Låg', 'Måttlig', 'Hög', 'Mycket hög', 'Extrem'],
  'da': ['Lav', 'Moderat', 'Høj', 'Meget høj', 'Ekstrem'],
  'fi': ['Matala', 'Kohtalainen', 'Korkea', 'Hyvin korkea', 'Äärimmäinen'],
  'nb': ['Lav', 'Moderat', 'Høy', 'Svært høy', 'Ekstrem'],
  'bg': ['Нисък', 'Умерен', 'Висок', 'Много висок', 'Екстремен'],
  'hr': ['Nizak', 'Umjeren', 'Visok', 'Vrlo visok', 'Ekstreman'],
  'sl': ['Nizek', 'Zmeren', 'Visok', 'Zelo visok', 'Ekstremen'],
  'lt': ['Žemas', 'Vidutinis', 'Aukštas', 'Labai aukštas', 'Ekstremalus'],
  'lv': ['Zems', 'Mērens', 'Augsts', 'Ļoti augsts', 'Ekstremāls'],
  'et': ['Madal', 'Mõõdukas', 'Kõrge', 'Väga kõrge', 'Äärmuslik'],
  'ca': ['Baix', 'Moderat', 'Alt', 'Molt alt', 'Extrem'],
  'is': ['Lágur', 'Í meðallagi', 'Hár', 'Mjög hár', 'Öfgakenndur'],
  'tr': ['Düşük', 'Orta', 'Yüksek', 'Çok yüksek', 'Aşırı'],
  'ar': ['منخفض', 'متوسط', 'مرتفع', 'مرتفع جدًا', 'شديد'],
  'fa': ['کم', 'متوسط', 'زیاد', 'خیلی زیاد', 'بسیار شدید'],
};
export const AQI_LABELS: Record<string, string[]> = {
  'en': ['Good', 'Moderate', 'Unhealthy (sens.)', 'Unhealthy', 'Very unhealthy', 'Hazardous'],
  'de': ['Gut', 'Mäßig', 'Ungesund (empf.)', 'Ungesund', 'Sehr ungesund', 'Gefährlich'],
  'fr': ['Bonne', 'Modérée', 'Malsaine (sens.)', 'Malsaine', 'Très malsaine', 'Dangereuse'],
  'es': ['Buena', 'Moderada', 'Insalubre (sens.)', 'Insalubre', 'Muy insalubre', 'Peligrosa'],
  'it': ['Buona', 'Moderata', 'Malsana (sens.)', 'Malsana', 'Molto malsana', 'Pericolosa'],
  'pt': ['Boa', 'Moderada', 'Insalubre (sens.)', 'Insalubre', 'Muito insalubre', 'Perigosa'],
  'nl': ['Goed', 'Matig', 'Ongezond (gev.)', 'Ongezond', 'Zeer ongezond', 'Gevaarlijk'],
  'pl': ['Dobra', 'Umiarkowana', 'Niezdrowa (wraż.)', 'Niezdrowa', 'Bardzo niezdrowa', 'Niebezpieczna'],
  'ru': ['Хорошее', 'Умеренное', 'Вредно (чувств.)', 'Вредно', 'Очень вредно', 'Опасно'],
  'uk': ['Добре', 'Помірне', 'Шкідливо (чутл.)', 'Шкідливо', 'Дуже шкідливо', 'Небезпечно'],
  'ro': ['Bună', 'Moderată', 'Nesănătoasă (sens.)', 'Nesănătoasă', 'Foarte nesănătoasă', 'Periculoasă'],
  'el': ['Καλή', 'Μέτρια', 'Ανθυγιεινή (ευαίσθ.)', 'Ανθυγιεινή', 'Πολύ ανθυγιεινή', 'Επικίνδυνη'],
  'cs': ['Dobrá', 'Mírná', 'Nezdravá (citl.)', 'Nezdravá', 'Velmi nezdravá', 'Nebezpečná'],
  'sk': ['Dobrá', 'Mierna', 'Nezdravá (citl.)', 'Nezdravá', 'Veľmi nezdravá', 'Nebezpečná'],
  'hu': ['Jó', 'Mérsékelt', 'Egészségtelen (érz.)', 'Egészségtelen', 'Nagyon egészségtelen', 'Veszélyes'],
  'sv': ['God', 'Måttlig', 'Ohälsosam (känsl.)', 'Ohälsosam', 'Mycket ohälsosam', 'Farlig'],
  'da': ['God', 'Moderat', 'Usund (føls.)', 'Usund', 'Meget usund', 'Farlig'],
  'fi': ['Hyvä', 'Kohtalainen', 'Epäterveellinen (herkät)', 'Epäterveellinen', 'Hyvin epäterveellinen', 'Vaarallinen'],
  'nb': ['God', 'Moderat', 'Usunn (føls.)', 'Usunn', 'Svært usunn', 'Farlig'],
  'bg': ['Добро', 'Умерено', 'Нездравословно (чувств.)', 'Нездравословно', 'Много нездравословно', 'Опасно'],
  'hr': ['Dobra', 'Umjerena', 'Nezdrava (osjetlj.)', 'Nezdrava', 'Vrlo nezdrava', 'Opasna'],
  'sl': ['Dobra', 'Zmerna', 'Nezdrava (občutlj.)', 'Nezdrava', 'Zelo nezdrava', 'Nevarna'],
  'lt': ['Gera', 'Vidutinė', 'Nesveika (jautr.)', 'Nesveika', 'Labai nesveika', 'Pavojinga'],
  'lv': ['Laba', 'Mērena', 'Neveselīga (jutīg.)', 'Neveselīga', 'Ļoti neveselīga', 'Bīstama'],
  'et': ['Hea', 'Mõõdukas', 'Ebatervislik (tundl.)', 'Ebatervislik', 'Väga ebatervislik', 'Ohtlik'],
  'ca': ['Bona', 'Moderada', 'Insalubre (sens.)', 'Insalubre', 'Molt insalubre', 'Perillosa'],
  'is': ['Góð', 'Hófleg', 'Óholl (viðkv.)', 'Óholl', 'Mjög óholl', 'Hættuleg'],
  'tr': ['İyi', 'Orta', 'Sağlıksız (hass.)', 'Sağlıksız', 'Çok sağlıksız', 'Tehlikeli'],
  'ar': ['جيدة', 'متوسطة', 'غير صحية (للفئات الحسّاسة)', 'غير صحية', 'غير صحية جدًا', 'خطيرة'],
  'fa': ['خوب', 'متوسط', 'ناسالم (حساس)', 'ناسالم', 'بسیار ناسالم', 'خطرناک'],
};

// en-US reuses US English's weather labels (= English).
CONDITIONS["en-US"] = CONDITIONS.en;
UV_LABELS["en-US"] = UV_LABELS.en;
AQI_LABELS["en-US"] = AQI_LABELS.en;

// Machine-first languages (ja, zh, ko, vi, …) from the i18n-locales modules.
for (const [loc, d] of Object.entries(LOCALE_CONDITIONS)) CONDITIONS[loc] = d;
for (const [loc, d] of Object.entries(LOCALE_UV)) UV_LABELS[loc] = d;
for (const [loc, d] of Object.entries(LOCALE_AQI)) AQI_LABELS[loc] = d;
