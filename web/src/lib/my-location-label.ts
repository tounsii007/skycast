// "My location" in every SEO language. Lived inline in the header's LocateButton (mirroring the
// UNIT_TIP pattern in TopBar) so it needed no global i18n key; it is now shared with the view hubs'
// ViewMyPlace card, which offers the same "here" affordance on a page the header button cannot
// reach. One table, so the two surfaces can never drift apart.
export const MY_LOCATION_LABEL: Record<string, string> = {
  en: "My location", de: "Mein Standort", fr: "Ma position", es: "Mi ubicación",
  it: "La mia posizione", pt: "A minha localização", nl: "Mijn locatie", pl: "Moja lokalizacja",
  ru: "Моё местоположение", uk: "Моє місцезнаходження", ro: "Locația mea", el: "Η τοποθεσία μου",
  cs: "Moje poloha", sk: "Moja poloha", hu: "Saját helyem", sv: "Min plats", da: "Min placering",
  fi: "Sijaintini", nb: "Min posisjon", bg: "Моето местоположение", hr: "Moja lokacija",
  sl: "Moja lokacija", lt: "Mano vieta", lv: "Mana atrašanās vieta", et: "Minu asukoht",
  ca: "La meva ubicació", is: "Staðsetning mín", tr: "Konumum", ar: "موقعي", fa: "موقعیت من",
  ja: "現在地", zh: "我的位置", ko: "내 위치", vi: "Vị trí của tôi",
};

/** Resolve the label for a locale code, falling back to the base language then English. */
export function myLocationLabel(code: string): string {
  return MY_LOCATION_LABEL[code] ?? MY_LOCATION_LABEL[code.split("-")[0]] ?? MY_LOCATION_LABEL.en;
}
