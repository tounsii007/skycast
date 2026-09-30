// Zustands- und Rueckwege-Wortschatz: was die Ansichten sagen, wenn eine Messung NICHT da ist.
//
// Warum eine eigene Tabelle und nicht `t()`: diese Woerter brauchen server- UND clientseitige
// Bauteile (CountryWarningsView rendert auf dem Server, ViewRecovery im Browser). `useLocale`
// gibt es nur im Browser, `ps()` nur auf den SEO-Seiten — die Schnittmenge ist eine schlichte
// Funktion ueber eine Tabelle, wie sie `hub-i18n` und `severe-locales` schon fuehren.
//
// Die Tabelle ist als `Record<PageLang, Copy>` getippt, NICHT als `Partial<...>` mit `?? en`.
// Das ist der eigentliche Punkt: ein fehlendes Wort ist dann ein Uebersetzungsfehler, den der
// Compiler meldet, und faellt nicht still auf Englisch zurueck — der Fehler, den
// `lib/ads/adblock.ts` gemacht hat und der dort 17 von 34 Sprachen lang unbemerkt blieb.
//
// Der wichtigste Satz ist `warningsUnavailable`. Eine leere Warnliste und ein
// fehlgeschlagener Abruf sahen bis hierher gleich aus; wer daraus „keine Warnung" liest,
// liest eine Entwarnung, die niemand gegeben hat. Jede Uebersetzung muss das SAGEN.
import type { PageLang } from "@/lib/seo/i18n-seo";
import type { WarnStatus } from "@/lib/warnings/types";

const en = {
  /** Waehrend der Abruf laeuft. */
  loadingWarnings: "Checking official warnings…",
  /** Der Abruf ist fehlgeschlagen — ausdruecklich KEINE Entwarnung. */
  warningsUnavailable: "Official warnings could not be checked. This is not an all-clear.",
  /** Es gibt fuer diesen Ort gar keinen amtlichen Dienst. Anderer Satz als oben, weil der
   *  Leser anders handeln muss: Wiederholen hilft nicht, und die Abwesenheit von Warnungen
   *  sagt hier nichts ueber das Wetter. */
  warningsUnsupported: "No official warning service covers this location. That is not a forecast of calm weather.",
  /** Etikett vor dem Zeitstempel des letzten geglueckten Abrufs. */
  checked: "Last successful check",
  retry: "Try again",
  /** Allgemeiner Ausfall einer Ansicht. */
  unavailable: "Data is temporarily unavailable.",
  choosePlace: "Choose a location",
  localAlternative: "Check the forecast for your location",
  searchUnavailable: "The location directory is temporarily unavailable. Try again or use the location search above.",
};

export type StatusCopy = typeof en;

const TABLE: Record<PageLang, StatusCopy> = {
  en,
  de: {
    loadingWarnings: "Amtliche Warnungen werden geprüft…",
    warningsUnavailable: "Amtliche Warnungen konnten nicht geprüft werden. Das ist keine Entwarnung.",
    warningsUnsupported: "Für diesen Ort gibt es keinen amtlichen Warndienst. Das ist keine Vorhersage von ruhigem Wetter.",
    checked: "Letzter erfolgreicher Abruf",
    retry: "Erneut versuchen",
    unavailable: "Die Daten sind vorübergehend nicht verfügbar.",
    choosePlace: "Ort auswählen",
    localAlternative: "Vorhersage für deinen Ort ansehen",
    searchUnavailable: "Das Ortsverzeichnis ist vorübergehend nicht verfügbar. Versuche es erneut oder nutze die Ortssuche oben.",
  },
  fr: {
    loadingWarnings: "Vérification des alertes officielles…",
    warningsUnavailable: "Les alertes officielles n'ont pas pu être vérifiées. Ce n'est pas une levée d'alerte.",
    warningsUnsupported: "Aucun service d'alerte officiel ne couvre ce lieu. Ce n'est pas une prévision de temps calme.",
    checked: "Dernière vérification réussie",
    retry: "Réessayer",
    unavailable: "Les données sont temporairement indisponibles.",
    choosePlace: "Choisir un lieu",
    localAlternative: "Voir les prévisions pour votre position",
    searchUnavailable: "L'annuaire des lieux est temporairement indisponible. Réessayez ou utilisez la recherche de lieu ci-dessus.",
  },
  es: {
    loadingWarnings: "Comprobando los avisos oficiales…",
    warningsUnavailable: "No se han podido comprobar los avisos oficiales. Esto no significa que el peligro haya pasado.",
    warningsUnsupported: "Ningún servicio oficial de avisos cubre esta ubicación. Eso no es una previsión de tiempo tranquilo.",
    checked: "Última comprobación correcta",
    retry: "Reintentar",
    unavailable: "Los datos no están disponibles temporalmente.",
    choosePlace: "Elegir una ubicación",
    localAlternative: "Ver la previsión para tu ubicación",
    searchUnavailable: "El directorio de lugares no está disponible temporalmente. Vuelve a intentarlo o usa el buscador de lugares de arriba.",
  },
  it: {
    loadingWarnings: "Verifica degli avvisi ufficiali…",
    warningsUnavailable: "Non è stato possibile verificare gli avvisi ufficiali. Questo non significa cessato allarme.",
    warningsUnsupported: "Nessun servizio ufficiale di allerta copre questa località. Non è una previsione di tempo tranquillo.",
    checked: "Ultima verifica riuscita",
    retry: "Riprova",
    unavailable: "I dati non sono temporaneamente disponibili.",
    choosePlace: "Scegli una località",
    localAlternative: "Vedi le previsioni per la tua posizione",
    searchUnavailable: "L'elenco delle località non è temporaneamente disponibile. Riprova o usa la ricerca di località qui sopra.",
  },
  pt: {
    loadingWarnings: "A verificar os avisos oficiais…",
    warningsUnavailable: "Não foi possível verificar os avisos oficiais. Isto não significa que o perigo tenha passado.",
    warningsUnsupported: "Nenhum serviço oficial de avisos cobre este local. Isso não é uma previsão de tempo calmo.",
    checked: "Última verificação bem-sucedida",
    retry: "Tentar novamente",
    unavailable: "Os dados estão temporariamente indisponíveis.",
    choosePlace: "Escolher um local",
    localAlternative: "Ver a previsão para a sua localização",
    searchUnavailable: "O diretório de locais está temporariamente indisponível. Tente novamente ou use a pesquisa de locais acima.",
  },
  nl: {
    loadingWarnings: "Officiële waarschuwingen worden gecontroleerd…",
    warningsUnavailable: "Officiële waarschuwingen konden niet worden gecontroleerd. Dit betekent niet dat het gevaar voorbij is.",
    warningsUnsupported: "Geen officiële waarschuwingsdienst dekt deze locatie. Dat is geen voorspelling van rustig weer.",
    checked: "Laatste geslaagde controle",
    retry: "Opnieuw proberen",
    unavailable: "De gegevens zijn tijdelijk niet beschikbaar.",
    choosePlace: "Kies een locatie",
    localAlternative: "Bekijk de verwachting voor jouw locatie",
    searchUnavailable: "De plaatsenlijst is tijdelijk niet beschikbaar. Probeer het opnieuw of gebruik de locatiezoeker hierboven.",
  },
  pl: {
    loadingWarnings: "Sprawdzanie ostrzeżeń urzędowych…",
    warningsUnavailable: "Nie udało się sprawdzić ostrzeżeń urzędowych. To nie oznacza, że zagrożenie minęło.",
    warningsUnsupported: "Żadna urzędowa służba ostrzegawcza nie obejmuje tego miejsca. To nie jest prognoza spokojnej pogody.",
    checked: "Ostatnie udane sprawdzenie",
    retry: "Spróbuj ponownie",
    unavailable: "Dane są tymczasowo niedostępne.",
    choosePlace: "Wybierz miejsce",
    localAlternative: "Zobacz prognozę dla swojej lokalizacji",
    searchUnavailable: "Katalog miejscowości jest tymczasowo niedostępny. Spróbuj ponownie lub skorzystaj z wyszukiwarki miejsc powyżej.",
  },
  ru: {
    loadingWarnings: "Проверка официальных предупреждений…",
    warningsUnavailable: "Не удалось проверить официальные предупреждения. Это не означает, что опасность миновала.",
    warningsUnsupported: "Официальная служба предупреждений не охватывает это место. Это не прогноз спокойной погоды.",
    checked: "Последняя успешная проверка",
    retry: "Повторить",
    unavailable: "Данные временно недоступны.",
    choosePlace: "Выберите место",
    localAlternative: "Посмотреть прогноз для вашего местоположения",
    searchUnavailable: "Справочник мест временно недоступен. Повторите попытку или воспользуйтесь поиском места выше.",
  },
  uk: {
    loadingWarnings: "Перевірка офіційних попереджень…",
    warningsUnavailable: "Не вдалося перевірити офіційні попередження. Це не означає, що небезпека минула.",
    warningsUnsupported: "Офіційна служба попереджень не охоплює це місце. Це не прогноз спокійної погоди.",
    checked: "Остання успішна перевірка",
    retry: "Повторити",
    unavailable: "Дані тимчасово недоступні.",
    choosePlace: "Виберіть місце",
    localAlternative: "Переглянути прогноз для вашого місцезнаходження",
    searchUnavailable: "Довідник місць тимчасово недоступний. Повторіть спробу або скористайтеся пошуком місця вище.",
  },
  ro: {
    loadingWarnings: "Se verifică avertizările oficiale…",
    warningsUnavailable: "Avertizările oficiale nu au putut fi verificate. Aceasta nu înseamnă că pericolul a trecut.",
    warningsUnsupported: "Niciun serviciu oficial de avertizare nu acoperă această localitate. Aceasta nu este o prognoză de vreme calmă.",
    checked: "Ultima verificare reușită",
    retry: "Încearcă din nou",
    unavailable: "Datele sunt temporar indisponibile.",
    choosePlace: "Alege o localitate",
    localAlternative: "Vezi prognoza pentru locația ta",
    searchUnavailable: "Catalogul de localități este temporar indisponibil. Încearcă din nou sau folosește căutarea de localități de mai sus.",
  },
  el: {
    loadingWarnings: "Έλεγχος επίσημων προειδοποιήσεων…",
    warningsUnavailable: "Δεν ήταν δυνατός ο έλεγχος των επίσημων προειδοποιήσεων. Αυτό δεν σημαίνει ότι ο κίνδυνος πέρασε.",
    warningsUnsupported: "Καμία επίσημη υπηρεσία προειδοποιήσεων δεν καλύπτει αυτήν την τοποθεσία. Αυτό δεν είναι πρόγνωση ήρεμου καιρού.",
    checked: "Τελευταίος επιτυχής έλεγχος",
    retry: "Δοκιμάστε ξανά",
    unavailable: "Τα δεδομένα δεν είναι προσωρινά διαθέσιμα.",
    choosePlace: "Επιλέξτε τοποθεσία",
    localAlternative: "Δείτε την πρόγνωση για την τοποθεσία σας",
    searchUnavailable: "Ο κατάλογος τοποθεσιών δεν είναι προσωρινά διαθέσιμος. Δοκιμάστε ξανά ή χρησιμοποιήστε την αναζήτηση τοποθεσίας παραπάνω.",
  },
  cs: {
    loadingWarnings: "Ověřují se úřední výstrahy…",
    warningsUnavailable: "Úřední výstrahy se nepodařilo ověřit. Neznamená to, že nebezpečí pominulo.",
    warningsUnsupported: "Tuto lokalitu nepokrývá žádná úřední výstražná služba. Není to předpověď klidného počasí.",
    checked: "Poslední úspěšné ověření",
    retry: "Zkusit znovu",
    unavailable: "Data jsou dočasně nedostupná.",
    choosePlace: "Vyberte místo",
    localAlternative: "Zobrazit předpověď pro vaši polohu",
    searchUnavailable: "Seznam míst je dočasně nedostupný. Zkuste to znovu nebo použijte vyhledávání místa výše.",
  },
  sk: {
    loadingWarnings: "Overujú sa úradné výstrahy…",
    warningsUnavailable: "Úradné výstrahy sa nepodarilo overiť. Neznamená to, že nebezpečenstvo pominulo.",
    warningsUnsupported: "Túto lokalitu nepokrýva žiadna úradná výstražná služba. Nie je to predpoveď pokojného počasia.",
    checked: "Posledné úspešné overenie",
    retry: "Skúsiť znova",
    unavailable: "Údaje sú dočasne nedostupné.",
    choosePlace: "Vyberte miesto",
    localAlternative: "Zobraziť predpoveď pre vašu polohu",
    searchUnavailable: "Zoznam miest je dočasne nedostupný. Skúste to znova alebo použite vyhľadávanie miesta vyššie.",
  },
  hu: {
    loadingWarnings: "Hivatalos riasztások ellenőrzése…",
    warningsUnavailable: "A hivatalos riasztásokat nem sikerült ellenőrizni. Ez nem jelenti azt, hogy elmúlt a veszély.",
    warningsUnsupported: "Ezt a helyet egyetlen hivatalos riasztási szolgálat sem fedi le. Ez nem nyugodt időjárás előrejelzése.",
    checked: "Utolsó sikeres ellenőrzés",
    retry: "Próbáld újra",
    unavailable: "Az adatok átmenetileg nem érhetők el.",
    choosePlace: "Válassz helyet",
    localAlternative: "Nézd meg a saját helyed előrejelzését",
    searchUnavailable: "A helynévjegyzék átmenetileg nem érhető el. Próbáld újra, vagy használd a fenti helykeresőt.",
  },
  sv: {
    loadingWarnings: "Officiella varningar kontrolleras…",
    warningsUnavailable: "Officiella varningar kunde inte kontrolleras. Det betyder inte att faran är över.",
    warningsUnsupported: "Ingen officiell varningstjänst täcker den här platsen. Det är inte en prognos om lugnt väder.",
    checked: "Senaste lyckade kontroll",
    retry: "Försök igen",
    unavailable: "Uppgifterna är tillfälligt otillgängliga.",
    choosePlace: "Välj en plats",
    localAlternative: "Se prognosen för din plats",
    searchUnavailable: "Platsregistret är tillfälligt otillgängligt. Försök igen eller använd platssökningen ovan.",
  },
  da: {
    loadingWarnings: "Officielle varsler tjekkes…",
    warningsUnavailable: "Officielle varsler kunne ikke tjekkes. Det betyder ikke, at faren er ovre.",
    warningsUnsupported: "Ingen officiel varslingstjeneste dækker dette sted. Det er ikke en prognose om roligt vejr.",
    checked: "Seneste vellykkede tjek",
    retry: "Prøv igen",
    unavailable: "Dataene er midlertidigt utilgængelige.",
    choosePlace: "Vælg et sted",
    localAlternative: "Se prognosen for dit sted",
    searchUnavailable: "Stedregistret er midlertidigt utilgængeligt. Prøv igen, eller brug stedsøgningen ovenfor.",
  },
  fi: {
    loadingWarnings: "Tarkistetaan viranomaisvaroituksia…",
    warningsUnavailable: "Viranomaisvaroituksia ei voitu tarkistaa. Tämä ei tarkoita, että vaara olisi ohi.",
    warningsUnsupported: "Mikään viranomaisten varoituspalvelu ei kata tätä paikkaa. Tämä ei ole ennuste rauhallisesta säästä.",
    checked: "Viimeisin onnistunut tarkistus",
    retry: "Yritä uudelleen",
    unavailable: "Tiedot eivät ole tilapäisesti saatavilla.",
    choosePlace: "Valitse paikka",
    localAlternative: "Katso oman sijaintisi ennuste",
    searchUnavailable: "Paikkahakemisto ei ole tilapäisesti käytettävissä. Yritä uudelleen tai käytä yllä olevaa paikkahakua.",
  },
  nb: {
    loadingWarnings: "Sjekker offisielle varsler…",
    warningsUnavailable: "Offisielle varsler kunne ikke sjekkes. Det betyr ikke at faren er over.",
    warningsUnsupported: "Ingen offisiell varslingstjeneste dekker dette stedet. Det er ikke et varsel om rolig vær.",
    checked: "Siste vellykkede sjekk",
    retry: "Prøv igjen",
    unavailable: "Dataene er midlertidig utilgjengelige.",
    choosePlace: "Velg et sted",
    localAlternative: "Se værvarselet for stedet ditt",
    searchUnavailable: "Stedsregisteret er midlertidig utilgjengelig. Prøv igjen eller bruk stedssøket ovenfor.",
  },
  bg: {
    loadingWarnings: "Проверка на официалните предупреждения…",
    warningsUnavailable: "Официалните предупреждения не можаха да бъдат проверени. Това не означава, че опасността е отминала.",
    warningsUnsupported: "Никоя официална предупредителна служба не покрива това място. Това не е прогноза за спокойно време.",
    checked: "Последна успешна проверка",
    retry: "Опитайте отново",
    unavailable: "Данните са временно недостъпни.",
    choosePlace: "Изберете място",
    localAlternative: "Вижте прогнозата за вашето местоположение",
    searchUnavailable: "Указателят на местата е временно недостъпен. Опитайте отново или използвайте търсенето на място по-горе.",
  },
  hr: {
    loadingWarnings: "Provjera službenih upozorenja…",
    warningsUnavailable: "Službena upozorenja nije bilo moguće provjeriti. To ne znači da je opasnost prošla.",
    warningsUnsupported: "Ovu lokaciju ne pokriva nijedna službena služba upozorenja. To nije prognoza mirnog vremena.",
    checked: "Posljednja uspješna provjera",
    retry: "Pokušaj ponovno",
    unavailable: "Podaci su privremeno nedostupni.",
    choosePlace: "Odaberite mjesto",
    localAlternative: "Pogledajte prognozu za svoju lokaciju",
    searchUnavailable: "Popis mjesta privremeno nije dostupan. Pokušajte ponovno ili upotrijebite pretraživanje mjesta iznad.",
  },
  sl: {
    loadingWarnings: "Preverjanje uradnih opozoril…",
    warningsUnavailable: "Uradnih opozoril ni bilo mogoče preveriti. To ne pomeni, da je nevarnost minila.",
    warningsUnsupported: "Te lokacije ne pokriva nobena uradna opozorilna služba. To ni napoved mirnega vremena.",
    checked: "Zadnje uspešno preverjanje",
    retry: "Poskusi znova",
    unavailable: "Podatki trenutno niso na voljo.",
    choosePlace: "Izberite kraj",
    localAlternative: "Oglejte si napoved za svojo lokacijo",
    searchUnavailable: "Seznam krajev trenutno ni na voljo. Poskusite znova ali uporabite iskanje kraja zgoraj.",
  },
  lt: {
    loadingWarnings: "Tikrinami oficialūs įspėjimai…",
    warningsUnavailable: "Nepavyko patikrinti oficialių įspėjimų. Tai nereiškia, kad pavojus praėjo.",
    warningsUnsupported: "Šios vietos neapima jokia oficiali įspėjimų tarnyba. Tai nėra ramaus oro prognozė.",
    checked: "Paskutinis sėkmingas patikrinimas",
    retry: "Bandyti dar kartą",
    unavailable: "Duomenys laikinai nepasiekiami.",
    choosePlace: "Pasirinkite vietą",
    localAlternative: "Peržiūrėkite savo vietos prognozę",
    searchUnavailable: "Vietovių sąrašas laikinai nepasiekiamas. Bandykite dar kartą arba naudokite vietos paiešką viršuje.",
  },
  lv: {
    loadingWarnings: "Notiek oficiālo brīdinājumu pārbaude…",
    warningsUnavailable: "Oficiālos brīdinājumus neizdevās pārbaudīt. Tas nenozīmē, ka apdraudējums ir beidzies.",
    warningsUnsupported: "Šo vietu neaptver neviens oficiāls brīdinājumu dienests. Tā nav mierīga laika prognoze.",
    checked: "Pēdējā veiksmīgā pārbaude",
    retry: "Mēģināt vēlreiz",
    unavailable: "Dati īslaicīgi nav pieejami.",
    choosePlace: "Izvēlieties vietu",
    localAlternative: "Skatīt prognozi savai atrašanās vietai",
    searchUnavailable: "Vietu katalogs īslaicīgi nav pieejams. Mēģiniet vēlreiz vai izmantojiet vietu meklēšanu augstāk.",
  },
  et: {
    loadingWarnings: "Ametlike hoiatuste kontrollimine…",
    warningsUnavailable: "Ametlikke hoiatusi ei õnnestunud kontrollida. See ei tähenda, et oht oleks möödas.",
    warningsUnsupported: "Seda asukohta ei kata ükski ametlik hoiatusteenistus. See ei ole vaikse ilma prognoos.",
    checked: "Viimane õnnestunud kontroll",
    retry: "Proovi uuesti",
    unavailable: "Andmed on ajutiselt kättesaamatud.",
    choosePlace: "Vali asukoht",
    localAlternative: "Vaata oma asukoha prognoosi",
    searchUnavailable: "Kohtade kataloog on ajutiselt kättesaamatu. Proovi uuesti või kasuta ülal olevat kohaotsingut.",
  },
  ca: {
    loadingWarnings: "S'estan comprovant els avisos oficials…",
    warningsUnavailable: "No s'han pogut comprovar els avisos oficials. Això no vol dir que el perill hagi passat.",
    warningsUnsupported: "Cap servei oficial d'avisos no cobreix aquesta ubicació. Això no és una previsió de temps tranquil.",
    checked: "Última comprovació correcta",
    retry: "Torna-ho a provar",
    unavailable: "Les dades no estan disponibles temporalment.",
    choosePlace: "Tria una ubicació",
    localAlternative: "Mira la previsió per a la teva ubicació",
    searchUnavailable: "El directori d'ubicacions no està disponible temporalment. Torna-ho a provar o fes servir el cercador d'ubicacions de dalt.",
  },
  is: {
    loadingWarnings: "Athuga opinberar viðvaranir…",
    warningsUnavailable: "Ekki tókst að athuga opinberar viðvaranir. Það þýðir ekki að hættan sé liðin hjá.",
    warningsUnsupported: "Engin opinber viðvörunarþjónusta nær yfir þennan stað. Það er ekki spá um rólegt veður.",
    checked: "Síðasta vel heppnaða athugun",
    retry: "Reyna aftur",
    unavailable: "Gögnin eru tímabundið ófáanleg.",
    choosePlace: "Veldu stað",
    localAlternative: "Sjá spána fyrir staðsetninguna þína",
    searchUnavailable: "Staðaskráin er tímabundið ófáanleg. Reyndu aftur eða notaðu staðaleitina hér fyrir ofan.",
  },
  tr: {
    loadingWarnings: "Resmî uyarılar denetleniyor…",
    warningsUnavailable: "Resmî uyarılar denetlenemedi. Bu, tehlikenin geçtiği anlamına gelmez.",
    warningsUnsupported: "Bu konumu hiçbir resmî uyarı hizmeti kapsamıyor. Bu, sakin hava tahmini değildir.",
    checked: "Son başarılı denetim",
    retry: "Yeniden dene",
    unavailable: "Veriler geçici olarak kullanılamıyor.",
    choosePlace: "Bir konum seçin",
    localAlternative: "Konumunuzun tahminini görün",
    searchUnavailable: "Konum dizini geçici olarak kullanılamıyor. Yeniden deneyin veya yukarıdaki konum aramasını kullanın.",
  },
  ar: {
    loadingWarnings: "جارٍ التحقق من التحذيرات الرسمية…",
    warningsUnavailable: "تعذّر التحقق من التحذيرات الرسمية. هذا لا يعني زوال الخطر.",
    warningsUnsupported: "لا تغطي هذا الموقع أي خدمة تحذيرات رسمية. وهذا ليس توقعًا بطقس هادئ.",
    checked: "آخر تحقق ناجح",
    retry: "أعد المحاولة",
    unavailable: "البيانات غير متاحة مؤقتًا.",
    choosePlace: "اختر موقعًا",
    localAlternative: "اطّلع على توقعات موقعك",
    searchUnavailable: "دليل المواقع غير متاح مؤقتًا. أعد المحاولة أو استخدم البحث عن موقع أعلاه.",
  },
  fa: {
    loadingWarnings: "در حال بررسی هشدارهای رسمی…",
    warningsUnavailable: "بررسی هشدارهای رسمی ممکن نشد. این به معنای رفع خطر نیست.",
    warningsUnsupported: "هیچ سرویس هشدار رسمی این مکان را پوشش نمی‌دهد. این پیش‌بینی هوای آرام نیست.",
    checked: "آخرین بررسی موفق",
    retry: "تلاش دوباره",
    unavailable: "داده‌ها موقتاً در دسترس نیستند.",
    choosePlace: "یک مکان انتخاب کنید",
    localAlternative: "پیش‌بینی مکان خود را ببینید",
    searchUnavailable: "فهرست مکان‌ها موقتاً در دسترس نیست. دوباره تلاش کنید یا از جست‌وجوی مکان در بالا استفاده کنید.",
  },
  ja: {
    loadingWarnings: "公式の警報を確認しています…",
    warningsUnavailable: "公式の警報を確認できませんでした。危険がないという意味ではありません。",
    warningsUnsupported: "この地点を対象とする公式の警報サービスはありません。穏やかな天気の予報ではありません。",
    checked: "最後に確認できた時刻",
    retry: "再試行",
    unavailable: "データは一時的に利用できません。",
    choosePlace: "地点を選択",
    localAlternative: "現在地の予報を見る",
    searchUnavailable: "地点一覧は一時的に利用できません。再試行するか、上の地点検索をご利用ください。",
  },
  zh: {
    loadingWarnings: "正在查询官方预警…",
    warningsUnavailable: "无法查询官方预警。这并不代表危险已经解除。",
    warningsUnsupported: "没有官方预警服务覆盖该地点。这并不是天气平静的预报。",
    checked: "最近一次成功查询",
    retry: "重试",
    unavailable: "数据暂时不可用。",
    choosePlace: "选择地点",
    localAlternative: "查看你所在位置的预报",
    searchUnavailable: "地点目录暂时不可用。请重试或使用上方的地点搜索。",
  },
  ko: {
    loadingWarnings: "공식 특보를 확인하는 중…",
    warningsUnavailable: "공식 특보를 확인하지 못했습니다. 위험이 해제되었다는 뜻은 아닙니다.",
    warningsUnsupported: "이 지역을 담당하는 공식 특보 서비스가 없습니다. 날씨가 평온하다는 예보가 아닙니다.",
    checked: "마지막으로 확인한 시각",
    retry: "다시 시도",
    unavailable: "데이터를 일시적으로 사용할 수 없습니다.",
    choosePlace: "장소 선택",
    localAlternative: "내 위치의 예보 보기",
    searchUnavailable: "장소 목록을 일시적으로 사용할 수 없습니다. 다시 시도하거나 위의 장소 검색을 이용하세요.",
  },
  vi: {
    loadingWarnings: "Đang kiểm tra cảnh báo chính thức…",
    warningsUnavailable: "Không kiểm tra được cảnh báo chính thức. Điều này không có nghĩa là nguy hiểm đã qua.",
    warningsUnsupported: "Không có dịch vụ cảnh báo chính thức nào bao phủ địa điểm này. Đây không phải là dự báo thời tiết yên ả.",
    checked: "Lần kiểm tra thành công gần nhất",
    retry: "Thử lại",
    unavailable: "Dữ liệu tạm thời không khả dụng.",
    choosePlace: "Chọn một địa điểm",
    localAlternative: "Xem dự báo cho vị trí của bạn",
    searchUnavailable: "Danh mục địa điểm tạm thời không khả dụng. Hãy thử lại hoặc dùng ô tìm kiếm địa điểm ở trên.",
  },
};

/** Die Zustandswoerter der Seitensprache. `lang` darf ein voller Tag sein („de-AT"). */
export function statusCopy(lang: string): StatusCopy {
  return TABLE[lang.split("-")[0] as PageLang] ?? en;
}

/**
 * Der Satz zu einem Warnungs-Zustand, oder `null`, wenn es nichts zu sagen gibt (`ok`).
 *
 * An EINER Stelle, weil zwei Orte denselben Zustand in Worte fassen: der Statuskasten
 * (WarningStatus) und die Zusammenfassung der Laenderseite (CountryWarningsView). Solange
 * jeder von ihnen selbst `status !== "ok"` auf einen festen Satz abbildete, sagte der eine
 * „konnte nicht geprueft werden", waehrend der andere schon zwischen fehlender Deckung und
 * Fehlschlag unterschied — und niemand haette es gemerkt.
 */
export function statusSentence(status: "loading" | WarnStatus, lang: string): string | null {
  const c = statusCopy(lang);
  if (status === "ok") return null;
  if (status === "loading") return c.loadingWarnings;
  return status === "unsupported" ? c.warningsUnsupported : c.warningsUnavailable;
}
