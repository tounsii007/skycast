// Beschriftung des Erscheinungsbild-Umschalters, 34 Sprachen.
//
// Sie nennt den Modus, in den GEWECHSELT wird, nicht den aktiven — so hört ein Screenreader
// die Handlung und nicht den Zustand. Dieselbe Machart wie UNIT_TIP in TopBar: eine lokale
// Tabelle statt eines globalen i18n-Schlüssels, weil der Text nur an dieser einen Stelle
// vorkommt.
//
// Lag bis v1.24.18 in components/shell/ThemeToggle.tsx. Der Umschalter selbst ist mit dem
// Umbau der Kopfleiste in das eine Menü gewandert (TopBarMenu); die Tabelle steht seither
// eigenständig hier, damit sie nicht an einer Komponente hängt, die es nicht mehr gibt.

export const THEME_TIP: Record<string, { toLight: string; toDark: string }> = {
  en: { toLight: "Switch to light mode", toDark: "Switch to dark mode" },
  de: { toLight: "Zum hellen Design wechseln", toDark: "Zum dunklen Design wechseln" },
  fr: { toLight: "Passer au mode clair", toDark: "Passer au mode sombre" },
  es: { toLight: "Cambiar al modo claro", toDark: "Cambiar al modo oscuro" },
  it: { toLight: "Passa alla modalità chiara", toDark: "Passa alla modalità scura" },
  pt: { toLight: "Mudar para o modo claro", toDark: "Mudar para o modo escuro" },
  nl: { toLight: "Naar de lichte modus", toDark: "Naar de donkere modus" },
  pl: { toLight: "Przełącz na tryb jasny", toDark: "Przełącz na tryb ciemny" },
  ru: { toLight: "Включить светлую тему", toDark: "Включить тёмную тему" },
  uk: { toLight: "Увімкнути світлу тему", toDark: "Увімкнути темну тему" },
  ro: { toLight: "Comută la modul luminos", toDark: "Comută la modul întunecat" },
  el: { toLight: "Εναλλαγή σε φωτεινή λειτουργία", toDark: "Εναλλαγή σε σκοτεινή λειτουργία" },
  cs: { toLight: "Přepnout na světlý režim", toDark: "Přepnout na tmavý režim" },
  sk: { toLight: "Prepnúť na svetlý režim", toDark: "Prepnúť na tmavý režim" },
  hu: { toLight: "Váltás világos módra", toDark: "Váltás sötét módra" },
  sv: { toLight: "Byt till ljust läge", toDark: "Byt till mörkt läge" },
  da: { toLight: "Skift til lys tilstand", toDark: "Skift til mørk tilstand" },
  fi: { toLight: "Vaihda vaaleaan tilaan", toDark: "Vaihda tummaan tilaan" },
  nb: { toLight: "Bytt til lys modus", toDark: "Bytt til mørk modus" },
  bg: { toLight: "Превключи на светла тема", toDark: "Превключи на тъмна тема" },
  hr: { toLight: "Prebaci na svijetli način", toDark: "Prebaci na tamni način" },
  sl: { toLight: "Preklopi na svetli način", toDark: "Preklopi na temni način" },
  lt: { toLight: "Perjungti į šviesų režimą", toDark: "Perjungti į tamsų režimą" },
  lv: { toLight: "Pārslēgt uz gaišo režīmu", toDark: "Pārslēgt uz tumšo režīmu" },
  et: { toLight: "Lülitu heledale režiimile", toDark: "Lülitu tumedale režiimile" },
  ca: { toLight: "Canvia al mode clar", toDark: "Canvia al mode fosc" },
  is: { toLight: "Skipta yfir í ljósan ham", toDark: "Skipta yfir í dökkan ham" },
  tr: { toLight: "Açık moda geç", toDark: "Koyu moda geç" },
  ar: { toLight: "التبديل إلى الوضع الفاتح", toDark: "التبديل إلى الوضع الداكن" },
  fa: { toLight: "رفتن به حالت روشن", toDark: "رفتن به حالت تیره" },
  ja: { toLight: "ライトモードに切り替え", toDark: "ダークモードに切り替え" },
  zh: { toLight: "切换到浅色模式", toDark: "切换到深色模式" },
  ko: { toLight: "라이트 모드로 전환", toDark: "다크 모드로 전환" },
  vi: { toLight: "Chuyển sang chế độ sáng", toDark: "Chuyển sang chế độ tối" },
};

/** Der Imperativ für den Wechsel, in der Sprache `code` (Rückfall: Englisch). */
export function themeActionLabel(code: string, isDark: boolean): string {
  const tip = THEME_TIP[code] ?? THEME_TIP.en;
  return isDark ? tip.toLight : tip.toDark;
}
