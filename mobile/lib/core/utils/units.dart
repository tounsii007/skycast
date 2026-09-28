import 'dart:math' as math;
import 'dart:ui';
import '../theme/app_colors.dart';
// The rose moved to compass.dart, per language: an English `N` printed to a Greek
// reader whose own Ν means south pointed 180 degrees the wrong way. The re-export keeps
// the five call sites importing what they already imported.
export 'compass.dart' show compass, compassAxis, compassCardinal, compassLtr, compassRose;

enum UnitSystem { metric, imperial }

double toTemp(double c, UnitSystem u) => u == UnitSystem.imperial ? c * 1.8 + 32 : c;
double toSpeed(double kmh, UnitSystem u) => u == UnitSystem.imperial ? kmh * 0.621371 : kmh;
double toDistance(double km, UnitSystem u) => u == UnitSystem.imperial ? km * 0.621371 : km;

String tempUnit(UnitSystem u) => u == UnitSystem.imperial ? '°F' : '°C';
String speedUnit(UnitSystem u) => u == UnitSystem.imperial ? 'mph' : 'km/h';
String distUnit(UnitSystem u) => u == UnitSystem.imperial ? 'mi' : 'km';

String fmtTemp(double c, UnitSystem u, {bool deg = true}) {
  final v = toTemp(c, u).round();
  return deg ? '$v°' : '$v';
}

String fmtSpeed(double kmh, UnitSystem u) => toSpeed(kmh, u).round().toString();

String fmtDist(double km, UnitSystem u) => toDistance(km, u).toStringAsFixed(1);

double toPrecip(double mm, UnitSystem u) => u == UnitSystem.imperial ? mm / 25.4 : mm;
String precipUnit(UnitSystem u) => u == UnitSystem.imperial ? 'in' : 'mm';
String fmtPrecip(double mm, UnitSystem u) =>
    u == UnitSystem.imperial ? toPrecip(mm, u).toStringAsFixed(2) : mm.toStringAsFixed(1);

/// Magnus-formula dew point (°C) from temperature (°C) and relative humidity (%).
double dewPoint(double t, int rh) {
  if (rh <= 0) return t;
  const a = 17.625, b = 243.04;
  final alpha = math.log(rh / 100) + (a * t) / (b + t);
  return (b * alpha) / (a - alpha);
}

class Band {
  final String label;
  final Color color;
  const Band(this.label, this.color);
}

Band aqiBand(double aqi) => switch (aqi) {
      <= 50 => Band('Good', AppColors.success),
      <= 100 => Band('Moderate', AppColors.warning),
      <= 150 => const Band('Unhealthy (sensitive)', Color(0xFFFF9F43)),
      <= 200 => Band('Unhealthy', AppColors.danger),
      <= 300 => Band('Very unhealthy', AppColors.violet),
      _ => const Band('Hazardous', Color(0xFFA23B4E)),
    };

Band uvBand(double uv) => switch (uv) {
      <= 2 => Band('Low', AppColors.success),
      <= 5 => Band('Moderate', AppColors.warning),
      <= 7 => const Band('High', Color(0xFFFF9F43)),
      <= 10 => Band('Very high', AppColors.danger),
      _ => Band('Extreme', AppColors.violet),
    };

const _uvLabels = {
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
  'is': ['Lágur', 'Í meðallagi', 'Hár', 'Mjög hár', 'Afar hár'],
  'tr': ['Düşük', 'Orta', 'Yüksek', 'Çok yüksek', 'Aşırı'],
  'ar': ['منخفض', 'متوسط', 'مرتفع', 'مرتفع جدًا', 'شديد'],
  'fa': ['کم', 'متوسط', 'زیاد', 'خیلی زیاد', 'شدید'],
  'ja': ['弱い', '中程度', '強い', '非常に強い', '極端'],
  'zh': ['低', '中等', '高', '很高', '极高'],
  'ko': ['낮음', '보통', '높음', '매우 높음', '위험'],
  'vi': ['Thấp', 'Trung bình', 'Cao', 'Rất cao', 'Cực cao'],
};
const _aqiLabels = {
  'en': ['Good', 'Moderate', 'Unhealthy (sens.)', 'Unhealthy', 'Very unhealthy', 'Hazardous'],
  'de': ['Gut', 'Mäßig', 'Ungesund (empf.)', 'Ungesund', 'Sehr ungesund', 'Gefährlich'],
  'fr': ['Bonne', 'Modérée', 'Malsaine (sens.)', 'Malsaine', 'Très malsaine', 'Dangereuse'],
  'es': ['Buena', 'Moderada', 'Insalubre (sens.)', 'Insalubre', 'Muy insalubre', 'Peligrosa'],
  'it': ['Buona', 'Moderata', 'Malsana (sens.)', 'Malsana', 'Molto malsana', 'Pericolosa'],
  'pt': ['Boa', 'Moderada', 'Insalubre (sens.)', 'Insalubre', 'Muito insalubre', 'Perigosa'],
  'nl': ['Goed', 'Matig', 'Ongezond (gev.)', 'Ongezond', 'Zeer ongezond', 'Gevaarlijk'],
  'pl': ['Dobra', 'Umiarkowana', 'Niezdrowa (wraż.)', 'Niezdrowa', 'Bardzo niezdrowa', 'Niebezpieczna'],
  'ru': ['Хорошее', 'Умеренное', 'Вредное (чувств.)', 'Вредное', 'Очень вредное', 'Опасное'],
  'uk': ['Добре', 'Помірне', 'Шкідливо (чутл.)', 'Шкідливо', 'Дуже шкідливо', 'Небезпечно'],
  'ro': ['Bună', 'Moderată', 'Nesănătoasă (sens.)', 'Nesănătoasă', 'Foarte nesănătoasă', 'Periculoasă'],
  'el': ['Καλή', 'Μέτρια', 'Ανθυγιεινή (ευαίσθ.)', 'Ανθυγιεινή', 'Πολύ ανθυγιεινή', 'Επικίνδυνη'],
  'cs': ['Dobrá', 'Mírná', 'Nezdravá (citl.)', 'Nezdravá', 'Velmi nezdravá', 'Nebezpečná'],
  'sk': ['Dobrá', 'Mierna', 'Nezdravá (citl.)', 'Nezdravá', 'Veľmi nezdravá', 'Nebezpečná'],
  'hu': ['Jó', 'Mérsékelt', 'Egészségtelen (érz.)', 'Egészségtelen', 'Nagyon egészségtelen', 'Veszélyes'],
  'sv': ['God', 'Måttlig', 'Ohälsosam (känsl.)', 'Ohälsosam', 'Mycket ohälsosam', 'Farlig'],
  'da': ['God', 'Moderat', 'Usund (føls.)', 'Usund', 'Meget usund', 'Farlig'],
  'fi': ['Hyvä', 'Kohtalainen', 'Epäterveellinen herkille', 'Epäterveellinen', 'Hyvin epäterveellinen', 'Vaarallinen'],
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
  'ar': ['جيدة', 'متوسطة', 'غير صحية (للفئات الحساسة)', 'غير صحية', 'غير صحية جدًا', 'خطيرة'],
  'fa': ['خوب', 'متوسط', 'ناسالم (حساس)', 'ناسالم', 'بسیار ناسالم', 'خطرناک'],
  'ja': ['良好', '中程度', '敏感な人に不健康', '不健康', '非常に不健康', '危険'],
  'zh': ['优', '中等', '对敏感人群不健康', '不健康', '非常不健康', '有害'],
  'ko': ['좋음', '보통', '민감군 주의', '나쁨', '매우 나쁨', '위험'],
  'vi': ['Tốt', 'Trung bình', 'Không tốt (nhạy cảm)', 'Không tốt', 'Rất không tốt', 'Nguy hại'],
};

String localizedUvBand(double uv, String lang) {
  final i = uv <= 2 ? 0 : uv <= 5 ? 1 : uv <= 7 ? 2 : uv <= 10 ? 3 : 4;
  return (_uvLabels[lang] ?? _uvLabels['en']!)[i];
}

String localizedAqiBand(double aqi, String lang) {
  final i = aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 150 ? 2 : aqi <= 200 ? 3 : aqi <= 300 ? 4 : 5;
  return (_aqiLabels[lang] ?? _aqiLabels['en']!)[i];
}

const _stops = <List<dynamic>>[
  [-15.0, Color(0xFF7C5CFF)],
  [-5.0, Color(0xFF4C7BFF)],
  [3.0, Color(0xFF3FB6FF)],
  [10.0, Color(0xFF39E0D0)],
  [17.0, Color(0xFF7EE06A)],
  [24.0, Color(0xFFFFD24C)],
  [31.0, Color(0xFFFF9F43)],
  [38.0, Color(0xFFFF5D6C)],
];

Color tempColor(double c) {
  if (c <= _stops.first[0]) return _stops.first[1] as Color;
  if (c >= _stops.last[0]) return _stops.last[1] as Color;
  for (var i = 0; i < _stops.length - 1; i++) {
    final a = _stops[i][0] as double;
    final b = _stops[i + 1][0] as double;
    if (c >= a && c <= b) {
      return Color.lerp(_stops[i][1] as Color, _stops[i + 1][1] as Color, (c - a) / (b - a))!;
    }
  }
  return _stops.last[1] as Color;
}

// Bold "broadcast" temperature ramp (outlook heatmap + cities field), quantized
// to 4°C isotherm bands. Mirrors the web outlook-layers ramp.
const _bStops = <List<double>>[
  [-10, 124, 92, 255], [0, 76, 123, 255], [8, 57, 224, 208], [16, 126, 224, 106],
  [22, 255, 210, 76], [28, 255, 138, 56], [34, 246, 56, 56], [40, 190, 16, 30],
];

int _bli(double a, double b, double t) => (a + (b - a) * t).round();

/// Temperature → colour, quantized to 4°C bands (broadcast banding).
Color broadcastTempColor(double c) {
  final q = (c / 4).round() * 4.0;
  final first = _bStops.first, last = _bStops.last;
  if (q <= first[0]) return Color.fromARGB(255, first[1].toInt(), first[2].toInt(), first[3].toInt());
  if (q >= last[0]) return Color.fromARGB(255, last[1].toInt(), last[2].toInt(), last[3].toInt());
  for (var i = 0; i < _bStops.length - 1; i++) {
    final a = _bStops[i], b = _bStops[i + 1];
    if (q >= a[0] && q <= b[0]) {
      final t = (q - a[0]) / (b[0] - a[0]);
      return Color.fromARGB(255, _bli(a[1], b[1], t), _bli(a[2], b[2], t), _bli(a[3], b[3], t));
    }
  }
  return const Color(0x00000000);
}
