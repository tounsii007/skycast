import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

enum WeatherKind { clear, partly, cloudy, fog, drizzle, rain, snow, thunder }

class WeatherInfo {
  final String label;
  final String short;
  final WeatherKind kind;
  const WeatherInfo(this.label, this.short, this.kind);
}

const _table = <int, WeatherInfo>{
  0: WeatherInfo('Clear sky', 'Clear', WeatherKind.clear),
  1: WeatherInfo('Mainly clear', 'Mostly clear', WeatherKind.partly),
  2: WeatherInfo('Partly cloudy', 'Partly cloudy', WeatherKind.partly),
  3: WeatherInfo('Overcast', 'Cloudy', WeatherKind.cloudy),
  45: WeatherInfo('Fog', 'Fog', WeatherKind.fog),
  48: WeatherInfo('Rime fog', 'Rime fog', WeatherKind.fog),
  51: WeatherInfo('Light drizzle', 'Drizzle', WeatherKind.drizzle),
  53: WeatherInfo('Moderate drizzle', 'Drizzle', WeatherKind.drizzle),
  55: WeatherInfo('Dense drizzle', 'Drizzle', WeatherKind.drizzle),
  56: WeatherInfo('Freezing drizzle', 'Icy drizzle', WeatherKind.drizzle),
  57: WeatherInfo('Freezing drizzle', 'Icy drizzle', WeatherKind.drizzle),
  61: WeatherInfo('Slight rain', 'Light rain', WeatherKind.rain),
  63: WeatherInfo('Moderate rain', 'Rain', WeatherKind.rain),
  65: WeatherInfo('Heavy rain', 'Heavy rain', WeatherKind.rain),
  66: WeatherInfo('Freezing rain', 'Freezing rain', WeatherKind.rain),
  67: WeatherInfo('Freezing rain', 'Freezing rain', WeatherKind.rain),
  71: WeatherInfo('Slight snow', 'Light snow', WeatherKind.snow),
  73: WeatherInfo('Moderate snow', 'Snow', WeatherKind.snow),
  75: WeatherInfo('Heavy snow', 'Heavy snow', WeatherKind.snow),
  77: WeatherInfo('Snow grains', 'Snow grains', WeatherKind.snow),
  80: WeatherInfo('Rain showers', 'Showers', WeatherKind.rain),
  81: WeatherInfo('Rain showers', 'Showers', WeatherKind.rain),
  82: WeatherInfo('Violent showers', 'Heavy showers', WeatherKind.rain),
  85: WeatherInfo('Snow showers', 'Snow showers', WeatherKind.snow),
  86: WeatherInfo('Snow showers', 'Snow showers', WeatherKind.snow),
  95: WeatherInfo('Thunderstorm', 'Thunderstorm', WeatherKind.thunder),
  96: WeatherInfo('Thunderstorm, hail', 'Storm + hail', WeatherKind.thunder),
  99: WeatherInfo('Severe thunderstorm', 'Severe storm', WeatherKind.thunder),
};

const _fallback = WeatherInfo('Unknown', '—', WeatherKind.cloudy);

WeatherInfo weatherInfo(int code) => _table[code] ?? _fallback;
WeatherKind weatherKind(int code) => (_table[code] ?? _fallback).kind;

const _conditionLabels = <String, Map<WeatherKind, String>>{
  'en': {WeatherKind.clear: 'Clear', WeatherKind.partly: 'Partly cloudy', WeatherKind.cloudy: 'Cloudy', WeatherKind.fog: 'Fog', WeatherKind.drizzle: 'Drizzle', WeatherKind.rain: 'Rain', WeatherKind.snow: 'Snow', WeatherKind.thunder: 'Thunderstorm'},
  'de': {WeatherKind.clear: 'Klar', WeatherKind.partly: 'Teils bewölkt', WeatherKind.cloudy: 'Bewölkt', WeatherKind.fog: 'Nebel', WeatherKind.drizzle: 'Nieselregen', WeatherKind.rain: 'Regen', WeatherKind.snow: 'Schnee', WeatherKind.thunder: 'Gewitter'},
  'fr': {WeatherKind.clear: 'Dégagé', WeatherKind.partly: 'Partiellement nuageux', WeatherKind.cloudy: 'Nuageux', WeatherKind.fog: 'Brouillard', WeatherKind.drizzle: 'Bruine', WeatherKind.rain: 'Pluie', WeatherKind.snow: 'Neige', WeatherKind.thunder: 'Orage'},
  'es': {WeatherKind.clear: 'Despejado', WeatherKind.partly: 'Parcialmente nublado', WeatherKind.cloudy: 'Nublado', WeatherKind.fog: 'Niebla', WeatherKind.drizzle: 'Llovizna', WeatherKind.rain: 'Lluvia', WeatherKind.snow: 'Nieve', WeatherKind.thunder: 'Tormenta'},
  'it': {WeatherKind.clear: 'Sereno', WeatherKind.partly: 'Parzialmente nuvoloso', WeatherKind.cloudy: 'Nuvoloso', WeatherKind.fog: 'Nebbia', WeatherKind.drizzle: 'Pioggerella', WeatherKind.rain: 'Pioggia', WeatherKind.snow: 'Neve', WeatherKind.thunder: 'Temporale'},
  'pt': {WeatherKind.clear: 'Céu limpo', WeatherKind.partly: 'Parcialmente nublado', WeatherKind.cloudy: 'Nublado', WeatherKind.fog: 'Nevoeiro', WeatherKind.drizzle: 'Chuvisco', WeatherKind.rain: 'Chuva', WeatherKind.snow: 'Neve', WeatherKind.thunder: 'Trovoada'},
  'nl': {WeatherKind.clear: 'Helder', WeatherKind.partly: 'Half bewolkt', WeatherKind.cloudy: 'Bewolkt', WeatherKind.fog: 'Mist', WeatherKind.drizzle: 'Motregen', WeatherKind.rain: 'Regen', WeatherKind.snow: 'Sneeuw', WeatherKind.thunder: 'Onweer'},
  'pl': {WeatherKind.clear: 'Bezchmurnie', WeatherKind.partly: 'Częściowe zachmurzenie', WeatherKind.cloudy: 'Pochmurno', WeatherKind.fog: 'Mgła', WeatherKind.drizzle: 'Mżawka', WeatherKind.rain: 'Deszcz', WeatherKind.snow: 'Śnieg', WeatherKind.thunder: 'Burza'},
  'ru': {WeatherKind.clear: 'Ясно', WeatherKind.partly: 'Переменная облачность', WeatherKind.cloudy: 'Облачно', WeatherKind.fog: 'Туман', WeatherKind.drizzle: 'Морось', WeatherKind.rain: 'Дождь', WeatherKind.snow: 'Снег', WeatherKind.thunder: 'Гроза'},
  'uk': {WeatherKind.clear: 'Ясно', WeatherKind.partly: 'Мінлива хмарність', WeatherKind.cloudy: 'Хмарно', WeatherKind.fog: 'Туман', WeatherKind.drizzle: 'Мряка', WeatherKind.rain: 'Дощ', WeatherKind.snow: 'Сніг', WeatherKind.thunder: 'Гроза'},
  'ro': {WeatherKind.clear: 'Senin', WeatherKind.partly: 'Parțial înnorat', WeatherKind.cloudy: 'Înnorat', WeatherKind.fog: 'Ceață', WeatherKind.drizzle: 'Burniță', WeatherKind.rain: 'Ploaie', WeatherKind.snow: 'Ninsoare', WeatherKind.thunder: 'Furtună'},
  'el': {WeatherKind.clear: 'Αίθριος', WeatherKind.partly: 'Μερική συννεφιά', WeatherKind.cloudy: 'Συννεφιά', WeatherKind.fog: 'Ομίχλη', WeatherKind.drizzle: 'Ψιχάλα', WeatherKind.rain: 'Βροχή', WeatherKind.snow: 'Χιόνι', WeatherKind.thunder: 'Καταιγίδα'},
  'cs': {WeatherKind.clear: 'Jasno', WeatherKind.partly: 'Polojasno', WeatherKind.cloudy: 'Zataženo', WeatherKind.fog: 'Mlha', WeatherKind.drizzle: 'Mrholení', WeatherKind.rain: 'Déšť', WeatherKind.snow: 'Sníh', WeatherKind.thunder: 'Bouřka'},
  'sk': {WeatherKind.clear: 'Jasno', WeatherKind.partly: 'Polojasno', WeatherKind.cloudy: 'Zamračené', WeatherKind.fog: 'Hmla', WeatherKind.drizzle: 'Mrholenie', WeatherKind.rain: 'Dážď', WeatherKind.snow: 'Sneh', WeatherKind.thunder: 'Búrka'},
  'hu': {WeatherKind.clear: 'Derült', WeatherKind.partly: 'Részben felhős', WeatherKind.cloudy: 'Felhős', WeatherKind.fog: 'Köd', WeatherKind.drizzle: 'Szitálás', WeatherKind.rain: 'Eső', WeatherKind.snow: 'Hó', WeatherKind.thunder: 'Zivatar'},
  'sv': {WeatherKind.clear: 'Klart', WeatherKind.partly: 'Halvklart', WeatherKind.cloudy: 'Molnigt', WeatherKind.fog: 'Dimma', WeatherKind.drizzle: 'Duggregn', WeatherKind.rain: 'Regn', WeatherKind.snow: 'Snö', WeatherKind.thunder: 'Åska'},
  'da': {WeatherKind.clear: 'Klart', WeatherKind.partly: 'Delvist skyet', WeatherKind.cloudy: 'Skyet', WeatherKind.fog: 'Tåge', WeatherKind.drizzle: 'Støvregn', WeatherKind.rain: 'Regn', WeatherKind.snow: 'Sne', WeatherKind.thunder: 'Tordenvejr'},
  'fi': {WeatherKind.clear: 'Selkeää', WeatherKind.partly: 'Puolipilvistä', WeatherKind.cloudy: 'Pilvistä', WeatherKind.fog: 'Sumua', WeatherKind.drizzle: 'Tihkusadetta', WeatherKind.rain: 'Sade', WeatherKind.snow: 'Lumi', WeatherKind.thunder: 'Ukkonen'},
  'nb': {WeatherKind.clear: 'Klart', WeatherKind.partly: 'Delvis skyet', WeatherKind.cloudy: 'Skyet', WeatherKind.fog: 'Tåke', WeatherKind.drizzle: 'Yr', WeatherKind.rain: 'Regn', WeatherKind.snow: 'Snø', WeatherKind.thunder: 'Tordenvær'},
  'bg': {WeatherKind.clear: 'Ясно', WeatherKind.partly: 'Променлива облачност', WeatherKind.cloudy: 'Облачно', WeatherKind.fog: 'Мъгла', WeatherKind.drizzle: 'Ръмеж', WeatherKind.rain: 'Дъжд', WeatherKind.snow: 'Сняг', WeatherKind.thunder: 'Гръмотевична буря'},
  'hr': {WeatherKind.clear: 'Vedro', WeatherKind.partly: 'Djelomično oblačno', WeatherKind.cloudy: 'Oblačno', WeatherKind.fog: 'Magla', WeatherKind.drizzle: 'Rosulja', WeatherKind.rain: 'Kiša', WeatherKind.snow: 'Snijeg', WeatherKind.thunder: 'Grmljavina'},
  'sl': {WeatherKind.clear: 'Jasno', WeatherKind.partly: 'Delno oblačno', WeatherKind.cloudy: 'Oblačno', WeatherKind.fog: 'Megla', WeatherKind.drizzle: 'Rosenje', WeatherKind.rain: 'Dež', WeatherKind.snow: 'Sneg', WeatherKind.thunder: 'Nevihta'},
  'lt': {WeatherKind.clear: 'Giedra', WeatherKind.partly: 'Mažai debesuota', WeatherKind.cloudy: 'Debesuota', WeatherKind.fog: 'Rūkas', WeatherKind.drizzle: 'Dulksna', WeatherKind.rain: 'Lietus', WeatherKind.snow: 'Sniegas', WeatherKind.thunder: 'Perkūnija'},
  'lv': {WeatherKind.clear: 'Skaidrs', WeatherKind.partly: 'Daļēji mākoņains', WeatherKind.cloudy: 'Mākoņains', WeatherKind.fog: 'Migla', WeatherKind.drizzle: 'Smidzināšana', WeatherKind.rain: 'Lietus', WeatherKind.snow: 'Sniegs', WeatherKind.thunder: 'Pērkona negaiss'},
  'et': {WeatherKind.clear: 'Selge', WeatherKind.partly: 'Vahelduv pilvisus', WeatherKind.cloudy: 'Pilvine', WeatherKind.fog: 'Udu', WeatherKind.drizzle: 'Uduvihm', WeatherKind.rain: 'Vihm', WeatherKind.snow: 'Lumi', WeatherKind.thunder: 'Äike'},
  'ca': {WeatherKind.clear: 'Serè', WeatherKind.partly: 'Parcialment ennuvolat', WeatherKind.cloudy: 'Ennuvolat', WeatherKind.fog: 'Boira', WeatherKind.drizzle: 'Plugim', WeatherKind.rain: 'Pluja', WeatherKind.snow: 'Neu', WeatherKind.thunder: 'Tempesta'},
  'is': {WeatherKind.clear: 'Heiðskírt', WeatherKind.partly: 'Skýjað með köflum', WeatherKind.cloudy: 'Skýjað', WeatherKind.fog: 'Þoka', WeatherKind.drizzle: 'Súld', WeatherKind.rain: 'Rigning', WeatherKind.snow: 'Snjór', WeatherKind.thunder: 'Þrumuveður'},
  'tr': {WeatherKind.clear: 'Açık', WeatherKind.partly: 'Parçalı bulutlu', WeatherKind.cloudy: 'Bulutlu', WeatherKind.fog: 'Sis', WeatherKind.drizzle: 'Çiseleme', WeatherKind.rain: 'Yağmur', WeatherKind.snow: 'Kar', WeatherKind.thunder: 'Gök gürültülü fırtına'},
  'ar': {WeatherKind.clear: 'صافٍ', WeatherKind.partly: 'غائم جزئيًا', WeatherKind.cloudy: 'غائم', WeatherKind.fog: 'ضباب', WeatherKind.drizzle: 'رذاذ', WeatherKind.rain: 'مطر', WeatherKind.snow: 'ثلج', WeatherKind.thunder: 'عاصفة رعدية'},
  'fa': {WeatherKind.clear: 'صاف', WeatherKind.partly: 'کمی ابری', WeatherKind.cloudy: 'ابری', WeatherKind.fog: 'مه', WeatherKind.drizzle: 'نم‌نم باران', WeatherKind.rain: 'باران', WeatherKind.snow: 'برف', WeatherKind.thunder: 'رعد و برق'},
  'ja': {WeatherKind.clear: '快晴', WeatherKind.partly: '晴れ時々曇り', WeatherKind.cloudy: '曇り', WeatherKind.fog: '霧', WeatherKind.drizzle: '霧雨', WeatherKind.rain: '雨', WeatherKind.snow: '雪', WeatherKind.thunder: '雷雨'},
  'zh': {WeatherKind.clear: '晴', WeatherKind.partly: '晴间多云', WeatherKind.cloudy: '多云', WeatherKind.fog: '雾', WeatherKind.drizzle: '毛毛雨', WeatherKind.rain: '雨', WeatherKind.snow: '雪', WeatherKind.thunder: '雷暴'},
  'ko': {WeatherKind.clear: '맑음', WeatherKind.partly: '구름 조금', WeatherKind.cloudy: '흐림', WeatherKind.fog: '안개', WeatherKind.drizzle: '이슬비', WeatherKind.rain: '비', WeatherKind.snow: '눈', WeatherKind.thunder: '뇌우'},
  'vi': {WeatherKind.clear: 'Quang đãng', WeatherKind.partly: 'Có mây rải rác', WeatherKind.cloudy: 'Nhiều mây', WeatherKind.fog: 'Sương mù', WeatherKind.drizzle: 'Mưa phùn', WeatherKind.rain: 'Mưa', WeatherKind.snow: 'Tuyết', WeatherKind.thunder: 'Dông'},
};

/// Localized condition label for UI display (single source of truth).
String localizedCondition(WeatherKind kind, String lang) =>
    (_conditionLabels[lang] ?? _conditionLabels['en']!)[kind] ?? _conditionLabels['en']![kind]!;

/// Material/Cupertino-style icon for a condition.
IconData weatherIconData(int code, {bool isDay = true}) {
  switch (weatherKind(code)) {
    case WeatherKind.clear:
      return isDay ? Icons.wb_sunny_rounded : Icons.nightlight_round;
    case WeatherKind.partly:
      return isDay ? Icons.wb_cloudy_rounded : Icons.nights_stay_rounded;
    case WeatherKind.cloudy:
      return Icons.cloud_rounded;
    case WeatherKind.fog:
      return Icons.foggy;
    case WeatherKind.drizzle:
      return Icons.grain_rounded;
    case WeatherKind.rain:
      return Icons.water_drop_rounded;
    case WeatherKind.snow:
      return Icons.ac_unit_rounded;
    case WeatherKind.thunder:
      return Icons.thunderstorm_rounded;
  }
}

Color kindAccent(WeatherKind kind, {bool isDay = true}) {
  switch (kind) {
    case WeatherKind.clear:
      return isDay ? const Color(0xFFFFD36B) : const Color(0xFF7AA2FF);
    case WeatherKind.partly:
      return isDay ? const Color(0xFF8FD3FF) : const Color(0xFF8AA0FF);
    case WeatherKind.cloudy:
      return const Color(0xFF9FB2D6);
    case WeatherKind.fog:
      return const Color(0xFFB9C4DC);
    case WeatherKind.drizzle:
      return const Color(0xFF6FB6FF);
    case WeatherKind.rain:
      return AppColors.primary;
    case WeatherKind.snow:
      return const Color(0xFFBFE6FF);
    case WeatherKind.thunder:
      return AppColors.violet;
  }
}
