// Short labels used both inside the app and in native notifications.
const COPY: Record<string, readonly [official: string, model: string, move: string, disable: string]> = {
  en: ["Official warning", "Forecast advisory", "Move alerts to", "Turn off"],
  de: ["Amtliche Warnung", "Modellhinweis", "Warnort wechseln zu", "Deaktivieren"],
  fr: ["Alerte officielle", "Avis issu des prévisions", "Déplacer les alertes vers", "Désactiver"],
  es: ["Alerta oficial", "Aviso del modelo", "Cambiar la ubicación a", "Desactivar"],
  it: ["Allerta ufficiale", "Avviso del modello", "Sposta le allerte a", "Disattiva"],
  pt: ["Alerta oficial", "Aviso do modelo", "Alterar localização para", "Desativar"],
  nl: ["Officiële waarschuwing", "Modeladvies", "Verplaats waarschuwingen naar", "Uitschakelen"],
  pl: ["Oficjalne ostrzeżenie", "Komunikat z modelu", "Przenieś ostrzeżenia do", "Wyłącz"],
  ru: ["Официальное предупреждение", "Рекомендация по прогнозу", "Перенести оповещения в", "Отключить"],
  uk: ["Офіційне попередження", "Рекомендація за прогнозом", "Перенести сповіщення до", "Вимкнути"],
  ro: ["Avertizare oficială", "Informare din prognoză", "Mută alertele la", "Dezactivează"],
  el: ["Επίσημη προειδοποίηση", "Ενημέρωση από την πρόγνωση", "Μεταφορά ειδοποιήσεων σε", "Απενεργοποίηση"],
  cs: ["Oficiální výstraha", "Upozornění z předpovědi", "Přesunout výstrahy do", "Vypnout"],
  sk: ["Oficiálna výstraha", "Upozornenie z predpovede", "Presunúť výstrahy do", "Vypnúť"],
  hu: ["Hivatalos riasztás", "Modell-előrejelzés", "Riasztások áthelyezése ide", "Kikapcsolás"],
  sv: ["Officiell varning", "Prognosbaserad information", "Flytta varningar till", "Stäng av"],
  da: ["Officielt varsel", "Prognosebaseret information", "Flyt varsler til", "Slå fra"],
  fi: ["Virallinen varoitus", "Ennusteeseen perustuva huomautus", "Siirrä varoitukset kohteeseen", "Poista käytöstä"],
  nb: ["Offisielt varsel", "Prognosebasert råd", "Flytt varsler til", "Slå av"],
  bg: ["Официално предупреждение", "Известие от прогнозата", "Премести известията към", "Изключи"],
  hr: ["Službeno upozorenje", "Obavijest iz prognoze", "Premjesti upozorenja u", "Isključi"],
  sl: ["Uradno opozorilo", "Obvestilo na podlagi napovedi", "Premakni opozorila v", "Izklopi"],
  lt: ["Oficialus įspėjimas", "Prognozės pranešimas", "Perkelti įspėjimus į", "Išjungti"],
  lv: ["Oficiāls brīdinājums", "Prognozes paziņojums", "Pārvietot brīdinājumus uz", "Izslēgt"],
  et: ["Ametlik hoiatus", "Prognoosipõhine teade", "Vii hoiatused üle kohta", "Lülita välja"],
  ca: ["Avís oficial", "Avís del model", "Canvia la ubicació a", "Desactiva"],
  is: ["Opinber viðvörun", "Tilkynning úr veðurspá", "Færa viðvaranir til", "Slökkva"],
  tr: ["Resmî uyarı", "Tahmin bildirimi", "Uyarıları şu konuma taşı", "Kapat"],
  ar: ["تحذير رسمي", "تنبيه مستند إلى التوقعات", "نقل التنبيهات إلى", "إيقاف"],
  fa: ["هشدار رسمی", "اطلاعیه بر اساس پیش‌بینی", "انتقال هشدارها به", "غیرفعال کردن"],
  ja: ["公式の気象警報", "予報に基づくお知らせ", "通知対象を変更", "オフにする"],
  zh: ["官方预警", "基于预报的提示", "将提醒地点更改为", "关闭"],
  ko: ["공식 기상특보", "예보 기반 알림", "알림 지역 변경", "끄기"],
  vi: ["Cảnh báo chính thức", "Thông báo từ dự báo", "Chuyển cảnh báo đến", "Tắt"],
};

export function pushCopy(code: string) {
  const lang = code.toLowerCase().split("-")[0];
  const [official, model, move, disable] = Object.hasOwn(COPY, lang) ? COPY[lang] : COPY.en;
  return { official, model, move, disable };
}
