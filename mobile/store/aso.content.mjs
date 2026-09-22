// Weathervio — per-locale ASO marketing copy.
//
// Each locale is a structured object; `build-listing.mjs` assembles the Play
// `full_description.txt` from the pieces so keyword placement and structure stay
// consistent across every language. Fields:
//   title       ≤30 chars — brand + primary keyword
//   short       ≤80 chars — hook + keyword + implicit CTA
//   tagline     one-line hook (first line of the full description — weighted)
//   intro       1–2 sentence positioning paragraph
//   featuresHdr section header for the feature list
//   features    8–14 "Name — benefit" bullets (rendered with a leading glyph)
//   globalHdr   section header for reach/coverage
//   global      2–4 coverage bullets (global data, languages, free, offline…)
//   privacy     one privacy/trust line
//   cta         closing call to action
//   keywords    ASO keyword set (kept out of the visible copy on iOS-style
//               stores; used for the strategy report + optional footer)
//   changelog   current "What's new" (≤500 chars)
//
// Locales inherit missing fields from English (see DEFAULT_LOCALE).

export const CONTENT = {
  en: {
    title: 'Weathervio: Weather Radar',
    short: 'Live weather radar, hourly & 15-day forecast, air quality & AI weather.',
    tagline: 'The forecast that thinks ahead — live radar, AI insight, pro-grade accuracy.',
    intro:
      'Weathervio turns raw weather data into decisions you can act on. Get a hyper-local hourly and 15-day forecast, a full-screen animated rain radar, air-quality and pollen, severe-weather alerts, and an AI copilot that explains what the sky is about to do — anywhere on Earth, in 34 languages, free.',
    featuresHdr: 'EVERYTHING THE SKY CAN TELL YOU',
    features: [
      'Live weather radar — animated rain, clouds, temperature & wind on 8 map styles',
      'Hourly & 15-day forecast — precise, hyper-local, with feels-like and rain chance',
      'Minute-by-minute nowcast — “rain starts in 12 min”, right where you stand',
      'AI weather copilot — ask anything; get a clear, human answer',
      'Air quality & pollen — EU AQI, 24-hour trend and a 4-day pollen outlook',
      'Severe-weather alerts — official warnings + smart push notifications',
      'Travel & explore — find the best weather in cities, beaches and ski resorts',
      'Compare cities — see two places side by side before you go',
      'Pro forecasts — solar, wind energy, aviation, agriculture, fire & storm risk',
      'Historical climate & long-range outlook — trends, records and the season ahead',
      'Home-screen widget — your weather at a glance, always current',
      'Beautiful by design — glassmorphism UI, light & dark, weather-reactive backgrounds',
    ],
    globalHdr: 'BUILT FOR EVERYONE, EVERYWHERE',
    global: [
      'Worldwide coverage — millions of places, from capital cities to your village',
      '34 languages, including full right-to-left support',
      '100% free — no account required to check the weather',
    ],
    privacy:
      'Privacy first: coarse location only, no tracking, no ads following you around. Your location never leaves the app except to fetch your forecast.',
    cta: 'Download Weathervio and never be surprised by the sky again.',
    keywords: [
      'weather', 'weather radar', 'weather forecast', 'hourly forecast', 'rain radar',
      'weather map', 'air quality', 'pollen', 'AI weather', 'weather widget',
      'severe weather alerts', 'storm radar', 'travel weather', '15 day forecast',
      'live radar',
    ],
    changelog:
      'New in this release:\n• Minute-by-minute rain nowcast — see exactly when rain starts and stops\n• Faster, more resilient forecasts with smarter retries\n• Refined glass UI, smoother motion and better accessibility\n• 34 languages and countless fixes\nThank you for using Weathervio!',
  },

  de: {
    title: 'Weathervio: Wetter Radar',
    short: 'Live-Wetterradar, Stunden- & 15-Tage-Vorhersage, Luftqualität & KI-Wetter.',
    tagline: 'Die Vorhersage, die mitdenkt – Live-Radar, KI-Einblick, Profi-Genauigkeit.',
    intro:
      'Weathervio macht aus rohen Wetterdaten Entscheidungen, auf die du dich verlassen kannst. Hyperlokale Stunden- und 15-Tage-Vorhersage, ein bildschirmfüllendes animiertes Regenradar, Luftqualität und Pollen, Unwetterwarnungen und ein KI-Copilot, der erklärt, was der Himmel als Nächstes vorhat – überall auf der Welt, in 34 Sprachen, kostenlos.',
    featuresHdr: 'ALLES, WAS DER HIMMEL DIR SAGEN KANN',
    features: [
      'Live-Wetterradar – animierter Regen, Wolken, Temperatur & Wind auf 8 Kartenstilen',
      'Stunden- & 15-Tage-Vorhersage – präzise, hyperlokal, mit gefühlter Temperatur & Regenwahrscheinlichkeit',
      'Minutengenauer Nowcast – „Regen beginnt in 12 Min.“ genau an deinem Standort',
      'KI-Wetter-Copilot – frag alles, erhalte eine klare, menschliche Antwort',
      'Luftqualität & Pollen – EU-AQI, 24-Stunden-Trend und 4-Tage-Pollenausblick',
      'Unwetterwarnungen – amtliche Warnungen + smarte Push-Benachrichtigungen',
      'Reisen & Entdecken – bestes Wetter in Städten, an Stränden und in Skigebieten finden',
      'Städte vergleichen – zwei Orte nebeneinander sehen, bevor du losfährst',
      'Profi-Vorhersagen – Solar, Windenergie, Luftfahrt, Landwirtschaft, Brand- & Sturmrisiko',
      'Klima-Historie & Langfrist-Ausblick – Trends, Rekorde und die kommende Saison',
      'Startbildschirm-Widget – dein Wetter auf einen Blick, immer aktuell',
      'Schön gestaltet – Glasmorphismus-UI, hell & dunkel, wetterreaktive Hintergründe',
    ],
    globalHdr: 'FÜR ALLE, ÜBERALL GEMACHT',
    global: [
      'Weltweite Abdeckung – Millionen Orte, von der Hauptstadt bis zu deinem Dorf',
      '34 Sprachen, inklusive vollständiger Rechts-nach-links-Unterstützung',
      '100 % kostenlos – kein Konto nötig, um das Wetter zu prüfen',
    ],
    privacy:
      'Datenschutz zuerst: nur grober Standort, kein Tracking, keine dich verfolgende Werbung. Dein Standort verlässt die App nur, um deine Vorhersage zu laden.',
    cta: 'Lade Weathervio und lass dich vom Himmel nie wieder überraschen.',
    keywords: [
      'Wetter', 'Wetterradar', 'Wettervorhersage', 'Regenradar', 'Wetter App',
      'Wetterkarte', 'Luftqualität', 'Pollen', 'KI Wetter', 'Wetter Widget',
      'Unwetterwarnung', 'Sturm Radar', 'Reisewetter', '15 Tage Wetter', 'Live Radar',
    ],
    changelog:
      'Neu in dieser Version:\n• Minutengenauer Regen-Nowcast – sieh genau, wann Regen beginnt und aufhört\n• Schnellere, robustere Vorhersagen mit smarteren Wiederholungen\n• Verfeinerte Glas-Oberfläche, flüssigere Animationen, bessere Barrierefreiheit\n• 34 Sprachen und zahlreiche Fehlerbehebungen\nDanke, dass du Weathervio nutzt!',
  },

  fr: {
    title: 'Weathervio : Radar Météo',
    short: 'Radar météo en direct, prévisions horaires & 15 j, qualité de l\'air & IA.',
    tagline: 'La météo qui anticipe — radar en direct, IA et précision professionnelle.',
    intro:
      'Weathervio transforme les données météo brutes en décisions concrètes. Prévisions horaires et sur 15 jours hyper-locales, radar de pluie animé plein écran, qualité de l\'air et pollen, alertes d\'intempéries et un copilote IA qui explique ce que le ciel s\'apprête à faire — partout dans le monde, en 34 langues, gratuitement.',
    featuresHdr: 'TOUT CE QUE LE CIEL PEUT VOUS DIRE',
    features: [
      'Radar météo en direct — pluie, nuages, température et vent animés sur 8 styles de carte',
      'Prévisions horaires & 15 jours — précises, hyper-locales, avec ressenti et risque de pluie',
      'Nowcast à la minute — « pluie dans 12 min », exactement là où vous êtes',
      'Copilote météo IA — posez n\'importe quelle question, obtenez une réponse claire',
      'Qualité de l\'air & pollen — indice AQI (UE), tendance sur 24 h et prévision pollen sur 4 jours',
      'Alertes d\'intempéries — avertissements officiels + notifications push intelligentes',
      'Voyage & exploration — trouvez la meilleure météo : villes, plages et stations de ski',
      'Comparer des villes — deux lieux côte à côte avant de partir',
      'Prévisions Pro — solaire, éolien, aviation, agriculture, risque incendie & orage',
      'Climat historique & tendance longue durée — records et saison à venir',
      'Widget d\'écran d\'accueil — votre météo en un coup d\'œil, toujours à jour',
      'Un design soigné — interface glassmorphism, clair & sombre, fonds réactifs à la météo',
    ],
    globalHdr: 'CONÇU POUR TOUS, PARTOUT',
    global: [
      'Couverture mondiale — des millions de lieux, de la capitale à votre village',
      '34 langues, avec prise en charge complète de l\'écriture de droite à gauche',
      '100 % gratuit — aucun compte requis pour consulter la météo',
    ],
    privacy:
      'La confidentialité d\'abord : localisation approximative uniquement, aucun suivi, aucune publicité qui vous poursuit. Votre position ne quitte l\'app que pour récupérer votre prévision.',
    cta: 'Téléchargez Weathervio et ne soyez plus jamais surpris par le ciel.',
    keywords: [
      'météo', 'radar météo', 'prévisions météo', 'radar pluie', 'carte météo',
      'qualité de l\'air', 'pollen', 'météo IA', 'widget météo', 'alerte intempéries',
      'météo voyage', 'prévision 15 jours', 'radar en direct',
    ],
    changelog:
      'Nouveautés de cette version :\n• Nowcast pluie à la minute — voyez quand la pluie commence et s\'arrête\n• Prévisions plus rapides et plus fiables\n• Interface affinée, animations plus fluides, meilleure accessibilité\n• 34 langues et de nombreuses corrections\nMerci d\'utiliser Weathervio !',
  },

  es: {
    title: 'Weathervio: Radar del Tiempo',
    short: 'Radar del tiempo en vivo, pronóstico por horas y 15 días, aire y clima con IA.',
    tagline: 'El pronóstico que se adelanta — radar en vivo, IA y precisión profesional.',
    intro:
      'Weathervio convierte los datos meteorológicos en decisiones que puedes tomar. Pronóstico hiperlocal por horas y a 15 días, radar de lluvia animado a pantalla completa, calidad del aire y polen, alertas de fenómenos adversos y un copiloto de IA que explica lo que va a hacer el cielo — en todo el mundo, en 34 idiomas, gratis.',
    featuresHdr: 'TODO LO QUE EL CIELO PUEDE DECIRTE',
    features: [
      'Radar del tiempo en vivo — lluvia, nubes, temperatura y viento animados en 8 estilos de mapa',
      'Pronóstico por horas y a 15 días — preciso, hiperlocal, con sensación térmica y probabilidad de lluvia',
      'Previsión minuto a minuto — «lluvia en 12 min», justo donde estás',
      'Copiloto del tiempo con IA — pregunta lo que quieras y obtén una respuesta clara',
      'Calidad del aire y polen — AQI (UE), tendencia de 24 h y previsión de polen a 4 días',
      'Alertas de fenómenos adversos — avisos oficiales + notificaciones push inteligentes',
      'Viajar y explorar — encuentra el mejor tiempo en ciudades, playas y estaciones de esquí',
      'Comparar ciudades — dos lugares lado a lado antes de salir',
      'Pronósticos Pro — solar, eólica, aviación, agricultura, riesgo de incendio y tormenta',
      'Clima histórico y perspectiva a largo plazo — récords y la temporada que viene',
      'Widget en la pantalla de inicio — tu tiempo de un vistazo, siempre al día',
      'Diseño cuidado — interfaz glassmorphism, claro y oscuro, fondos que reaccionan al clima',
    ],
    globalHdr: 'HECHO PARA TODOS, EN TODAS PARTES',
    global: [
      'Cobertura mundial — millones de lugares, de la capital a tu pueblo',
      '34 idiomas, con soporte completo de escritura de derecha a izquierda',
      '100 % gratis — sin cuenta para consultar el tiempo',
    ],
    privacy:
      'La privacidad, lo primero: solo ubicación aproximada, sin rastreo, sin anuncios que te persigan. Tu ubicación solo sale de la app para obtener tu pronóstico.',
    cta: 'Descarga Weathervio y no vuelvas a sorprenderte con el cielo.',
    keywords: [
      'tiempo', 'radar del tiempo', 'pronóstico del tiempo', 'radar de lluvia', 'mapa del tiempo',
      'calidad del aire', 'polen', 'clima IA', 'widget del tiempo', 'alerta meteorológica',
      'tiempo viaje', 'pronóstico 15 días', 'radar en vivo',
    ],
    changelog:
      'Novedades de esta versión:\n• Previsión de lluvia minuto a minuto — mira cuándo empieza y termina la lluvia\n• Pronósticos más rápidos y fiables\n• Interfaz refinada, animaciones más suaves, mejor accesibilidad\n• 34 idiomas y muchas correcciones\n¡Gracias por usar Weathervio!',
  },

  it: {
    title: 'Weathervio: Radar Meteo',
    short: 'Radar meteo live, previsioni orarie e a 15 giorni, qualità dell\'aria e IA.',
    tagline: 'Le previsioni che anticipano — radar live, IA e precisione professionale.',
    intro:
      'Weathervio trasforma i dati meteo grezzi in decisioni concrete. Previsioni orarie e a 15 giorni iperlocali, radar della pioggia animato a schermo intero, qualità dell\'aria e pollini, allerte meteo e un copilota IA che spiega cosa sta per fare il cielo — ovunque nel mondo, in 34 lingue, gratis.',
    featuresHdr: 'TUTTO QUELLO CHE IL CIELO PUÒ DIRTI',
    features: [
      'Radar meteo live — pioggia, nuvole, temperatura e vento animati su 8 stili di mappa',
      'Previsioni orarie e a 15 giorni — precise, iperlocali, con temperatura percepita e probabilità di pioggia',
      'Nowcast al minuto — «pioggia tra 12 min», proprio dove sei',
      'Copilota meteo IA — chiedi qualsiasi cosa e ottieni una risposta chiara',
      'Qualità dell\'aria e pollini — AQI (UE), andamento 24 h e previsione pollini a 4 giorni',
      'Allerte meteo — avvisi ufficiali + notifiche push intelligenti',
      'Viaggi ed esplorazione — trova il meteo migliore tra città, spiagge e piste da sci',
      'Confronta città — due luoghi affiancati prima di partire',
      'Previsioni Pro — solare, eolico, aviazione, agricoltura, rischio incendi e temporali',
      'Clima storico e tendenza a lungo termine — record e la stagione in arrivo',
      'Widget nella schermata Home — il tuo meteo a colpo d\'occhio, sempre aggiornato',
      'Design curato — interfaccia glassmorphism, chiaro e scuro, sfondi che reagiscono al meteo',
    ],
    globalHdr: 'PENSATO PER TUTTI, OVUNQUE',
    global: [
      'Copertura mondiale — milioni di luoghi, dalla capitale al tuo paese',
      '34 lingue, con pieno supporto per la scrittura da destra a sinistra',
      '100 % gratis — nessun account necessario per consultare il meteo',
    ],
    privacy:
      'Privacy prima di tutto: solo posizione approssimativa, nessun tracciamento, nessuna pubblicità che ti insegue. La tua posizione lascia l\'app solo per scaricare le previsioni.',
    cta: 'Scarica Weathervio e non farti più sorprendere dal cielo.',
    keywords: [
      'meteo', 'radar meteo', 'previsioni meteo', 'radar pioggia', 'mappa meteo',
      'qualità dell\'aria', 'pollini', 'meteo IA', 'widget meteo', 'allerta meteo',
      'meteo viaggio', 'previsioni 15 giorni', 'radar live',
    ],
    changelog:
      'Novità di questa versione:\n• Nowcast pioggia al minuto — vedi quando inizia e finisce la pioggia\n• Previsioni più veloci e affidabili\n• Interfaccia rifinita, animazioni più fluide, migliore accessibilità\n• 34 lingue e molte correzioni\nGrazie per aver scelto Weathervio!',
  },

  pt: {
    title: 'Weathervio: Radar Meteo',
    short: 'Radar meteorológico ao vivo, previsão horária e a 15 dias, qualidade do ar e IA.',
    tagline: 'A previsão que se antecipa — radar ao vivo, IA e precisão profissional.',
    intro:
      'O Weathervio transforma dados meteorológicos em decisões concretas. Previsão horária e a 15 dias hiperlocal, radar de chuva animado em ecrã inteiro, qualidade do ar e pólen, alertas de tempo severo e um copiloto de IA que explica o que o céu vai fazer — em todo o mundo, em 34 idiomas, grátis.',
    featuresHdr: 'TUDO O QUE O CÉU LHE PODE DIZER',
    features: [
      'Radar meteorológico ao vivo — chuva, nuvens, temperatura e vento animados em 8 estilos de mapa',
      'Previsão horária e a 15 dias — precisa, hiperlocal, com sensação térmica e probabilidade de chuva',
      'Nowcast ao minuto — «chuva em 12 min», exatamente onde está',
      'Copiloto meteorológico com IA — pergunte o que quiser e receba uma resposta clara',
      'Qualidade do ar e pólen — AQI (UE), tendência de 24 h e previsão de pólen a 4 dias',
      'Alertas de tempo severo — avisos oficiais + notificações push inteligentes',
      'Viajar e explorar — encontre o melhor tempo em cidades, praias e estâncias de esqui',
      'Comparar cidades — dois locais lado a lado antes de partir',
      'Previsões Pro — solar, eólica, aviação, agricultura, risco de incêndio e trovoada',
      'Clima histórico e perspetiva de longo prazo — recordes e a estação que aí vem',
      'Widget no ecrã inicial — o seu tempo num relance, sempre atual',
      'Design cuidado — interface glassmorphism, claro e escuro, fundos que reagem ao tempo',
    ],
    globalHdr: 'FEITO PARA TODOS, EM TODO O LADO',
    global: [
      'Cobertura mundial — milhões de locais, da capital à sua aldeia',
      '34 idiomas, com suporte total para escrita da direita para a esquerda',
      '100 % grátis — sem conta para consultar o tempo',
    ],
    privacy:
      'Privacidade em primeiro lugar: apenas localização aproximada, sem rastreio, sem anúncios que o persigam. A sua localização só sai da app para obter a previsão.',
    cta: 'Descarregue o Weathervio e nunca mais seja surpreendido pelo céu.',
    keywords: [
      'tempo', 'radar meteorológico', 'previsão do tempo', 'radar de chuva', 'mapa do tempo',
      'qualidade do ar', 'pólen', 'clima IA', 'widget do tempo', 'alerta meteorológico',
      'tempo viagem', 'previsão 15 dias', 'radar ao vivo',
    ],
    changelog:
      'Novidades desta versão:\n• Nowcast de chuva ao minuto — veja quando a chuva começa e para\n• Previsões mais rápidas e fiáveis\n• Interface refinada, animações mais suaves, melhor acessibilidade\n• 34 idiomas e muitas correções\nObrigado por usar o Weathervio!',
  },

  nl: {
    title: 'Weathervio: Weerradar',
    short: 'Live weerradar, uur- en 15-daagse verwachting, luchtkwaliteit & AI-weer.',
    tagline: 'De weersverwachting die vooruitdenkt – live radar, AI en professionele precisie.',
    intro:
      'Weathervio maakt van ruwe weerdata beslissingen waar je op kunt bouwen. Hyperlokale uur- en 15-daagse verwachting, een schermvullende geanimeerde regenradar, luchtkwaliteit en pollen, waarschuwingen voor zwaar weer en een AI-copiloot die uitlegt wat de lucht gaat doen – overal ter wereld, in 34 talen, gratis.',
    featuresHdr: 'ALLES WAT DE LUCHT JE KAN VERTELLEN',
    features: [
      'Live weerradar – geanimeerde regen, wolken, temperatuur en wind op 8 kaartstijlen',
      'Uur- en 15-daagse verwachting – nauwkeurig, hyperlokaal, met gevoelstemperatuur en regenkans',
      'Nowcast per minuut – “regen over 12 min”, precies waar je staat',
      'AI-weercopiloot – vraag wat je wilt en krijg een helder antwoord',
      'Luchtkwaliteit en pollen – EU-AQI, 24-uurstrend en 4-daagse pollenverwachting',
      'Waarschuwingen voor zwaar weer – officiële waarschuwingen + slimme pushmeldingen',
      'Reizen en ontdekken – vind het beste weer in steden, aan stranden en in skigebieden',
      'Steden vergelijken – twee plaatsen naast elkaar voordat je vertrekt',
      'Pro-verwachtingen – zon, windenergie, luchtvaart, landbouw, brand- en onweersrisico',
      'Historisch klimaat en langetermijnvooruitzicht – records en het komende seizoen',
      'Startscherm-widget – je weer in één oogopslag, altijd actueel',
      'Mooi ontworpen – glassmorphism-interface, licht en donker, weerreactieve achtergronden',
    ],
    globalHdr: 'GEMAAKT VOOR IEDEREEN, OVERAL',
    global: [
      'Wereldwijde dekking – miljoenen plaatsen, van hoofdstad tot jouw dorp',
      '34 talen, met volledige ondersteuning voor rechts-naar-links',
      '100 % gratis – geen account nodig om het weer te bekijken',
    ],
    privacy:
      'Privacy voorop: alleen globale locatie, geen tracking, geen advertenties die je volgen. Je locatie verlaat de app alleen om je verwachting op te halen.',
    cta: 'Download Weathervio en word nooit meer verrast door de lucht.',
    keywords: [
      'weer', 'weerradar', 'weersverwachting', 'regenradar', 'weerkaart',
      'luchtkwaliteit', 'pollen', 'AI weer', 'weerwidget', 'weeralarm',
      'reisweer', '15-daagse verwachting', 'live radar',
    ],
    changelog:
      'Nieuw in deze versie:\n• Regen-nowcast per minuut – zie wanneer regen begint en stopt\n• Snellere, betrouwbaardere verwachtingen\n• Verfijnde interface, vloeiendere animaties, betere toegankelijkheid\n• 34 talen en veel verbeteringen\nBedankt dat je Weathervio gebruikt!',
  },

  pl: {
    title: 'Weathervio: Radar pogody',
    short: 'Radar pogody na żywo, prognoza godzinowa i 15-dniowa, jakość powietrza, AI.',
    tagline: 'Prognoza, która myśli naprzód – radar na żywo, AI i profesjonalna dokładność.',
    intro:
      'Weathervio zamienia surowe dane pogodowe w decyzje, na których możesz polegać. Hiperlokalna prognoza godzinowa i 15-dniowa, pełnoekranowy animowany radar deszczu, jakość powietrza i pyłki, ostrzeżenia o groźnej pogodzie oraz asystent AI, który wyjaśnia, co zamierza zrobić niebo – na całym świecie, w 34 językach, za darmo.',
    featuresHdr: 'WSZYSTKO, CO NIEBO MOŻE CI POWIEDZIEĆ',
    features: [
      'Radar pogody na żywo – animowany deszcz, chmury, temperatura i wiatr w 8 stylach mapy',
      'Prognoza godzinowa i 15-dniowa – precyzyjna, hiperlokalna, z temperaturą odczuwalną i szansą na deszcz',
      'Nowcast co do minuty – „deszcz za 12 min”, dokładnie tam, gdzie jesteś',
      'Asystent pogodowy AI – zapytaj o cokolwiek i uzyskaj jasną odpowiedź',
      'Jakość powietrza i pyłki – AQI (UE), trend 24-godzinny i 4-dniowa prognoza pyłków',
      'Ostrzeżenia o groźnej pogodzie – oficjalne alerty + inteligentne powiadomienia push',
      'Podróże i odkrywanie – najlepsza pogoda w miastach, na plażach i w ośrodkach narciarskich',
      'Porównaj miasta – dwa miejsca obok siebie, zanim wyruszysz',
      'Prognozy Pro – energia słoneczna i wiatrowa, lotnictwo, rolnictwo, ryzyko pożaru i burzy',
      'Klimat historyczny i prognoza długoterminowa – trendy, rekordy i nadchodząca pora roku',
      'Widżet na ekranie głównym – pogoda na pierwszy rzut oka, zawsze aktualna',
      'Piękny wygląd – interfejs glassmorphism, jasny i ciemny, tła reagujące na pogodę',
    ],
    globalHdr: 'STWORZONY DLA WSZYSTKICH, WSZĘDZIE',
    global: [
      'Zasięg światowy – miliony miejsc, od stolicy po Twoją wieś',
      '34 języki, z pełną obsługą pisma od prawej do lewej',
      '100 % za darmo – do sprawdzenia pogody nie potrzeba konta',
    ],
    privacy:
      'Prywatność przede wszystkim: tylko przybliżona lokalizacja, brak śledzenia, brak reklam, które podążają za Tobą po sieci. Twoja lokalizacja opuszcza aplikację tylko po to, by pobrać prognozę.',
    cta: 'Pobierz Weathervio i nigdy więcej nie daj się zaskoczyć niebu.',
    keywords: [
      'pogoda', 'radar pogody', 'prognoza pogody', 'radar deszczu', 'mapa pogody',
      'jakość powietrza', 'pyłki', 'pogoda AI', 'widżet pogody', 'ostrzeżenie pogodowe',
      'pogoda podróż', 'prognoza 15 dni', 'radar na żywo',
    ],
    changelog:
      'Nowości w tej wersji:\n• Nowcast deszczu co do minuty – zobacz, kiedy zacznie i przestanie padać\n• Szybsze, bardziej niezawodne prognozy\n• Dopracowany interfejs, płynniejsze animacje, lepsza dostępność\n• 34 języki i wiele poprawek\nDziękujemy za korzystanie z Weathervio!',
  },

  ru: {
    title: 'Weathervio: Радар погоды',
    short: 'Радар погоды онлайн, почасовой и 15-дневный прогноз, качество воздуха, ИИ.',
    tagline: 'Прогноз, который думает наперёд — радар онлайн, ИИ и профессиональная точность.',
    intro:
      'Weathervio превращает необработанные данные о погоде в решения, на которые можно положиться. Гиперлокальный почасовой и 15-дневный прогноз, полноэкранный анимированный радар осадков, качество воздуха и пыльца, предупреждения об опасной погоде и ИИ-помощник, который объясняет, чего ждать от погоды в ближайшее время, — по всему миру, на 34 языках, бесплатно.',
    featuresHdr: 'ВСЁ, ЧТО НЕБО МОЖЕТ ВАМ РАССКАЗАТЬ',
    features: [
      'Радар погоды онлайн — анимированные дождь, облака, температура и ветер в 8 стилях карты',
      'Почасовой и 15-дневный прогноз — точный, гиперлокальный, с ощущаемой температурой и вероятностью дождя',
      'Наукастинг по минутам — «дождь через 12 мин» именно там, где вы находитесь',
      'ИИ-помощник по погоде — спросите что угодно и получите понятный ответ',
      'Качество воздуха и пыльца — AQI (ЕС), тренд за 24 ч и прогноз пыльцы на 4 дня',
      'Предупреждения об опасной погоде — официальные оповещения + умные push-уведомления',
      'Путешествия и исследование — лучшая погода в городах, на пляжах и на горнолыжных курортах',
      'Сравнение городов — сопоставьте два места перед поездкой',
      'Прогнозы Pro — солнце, ветроэнергетика, авиация, сельское хозяйство, риск пожаров и гроз',
      'История климата и долгосрочный прогноз — рекорды и грядущий сезон',
      'Виджет на главном экране — погода с первого взгляда, всегда актуальная',
      'Красивый дизайн — интерфейс glassmorphism, светлая и тёмная темы, фоны, реагирующие на погоду',
    ],
    globalHdr: 'СОЗДАН ДЛЯ ВСЕХ И ВЕЗДЕ',
    global: [
      'Мировое покрытие — миллионы мест, от столицы до вашей деревни',
      '34 языка, с полной поддержкой письма справа налево',
      '100 % бесплатно — не нужен аккаунт, чтобы узнать погоду',
    ],
    privacy:
      'Конфиденциальность прежде всего: только приблизительное местоположение, без слежки и навязчивой рекламы. Ваше местоположение покидает приложение только для получения прогноза.',
    cta: 'Скачайте Weathervio — и небо больше вас не застанет врасплох.',
    keywords: [
      'погода', 'радар погоды', 'прогноз погоды', 'радар дождя', 'карта погоды',
      'качество воздуха', 'пыльца', 'погода ИИ', 'виджет погоды', 'штормовое предупреждение',
      'погода в путешествии', 'прогноз на 15 дней', 'живой радар',
    ],
    changelog:
      'Что нового в этой версии:\n• Поминутный наукастинг дождя — видно, когда дождь начнётся и закончится\n• Более быстрые и надёжные прогнозы\n• Отточенный интерфейс, плавнее анимации, лучше доступность\n• 34 языка и множество исправлений\nСпасибо, что пользуетесь Weathervio!',
  },

  tr: {
    title: 'Weathervio: Hava Radarı',
    short: 'Canlı hava radarı, saatlik ve 15 günlük tahmin, hava kalitesi ve yapay zekâ.',
    tagline: 'İleriyi gören tahmin – canlı radar, yapay zekâ ve profesyonel doğruluk.',
    intro:
      'Weathervio, ham hava durumu verilerini güvenebileceğiniz kararlara dönüştürür. Hiper yerel saatlik ve 15 günlük tahmin, tam ekran animasyonlu yağmur radarı, hava kalitesi ve polen, şiddetli hava uyarıları ve gökyüzünün ne yapacağını açıklayan bir yapay zekâ yardımcısı – dünyanın her yerinde, 34 dilde, ücretsiz.',
    featuresHdr: 'GÖKYÜZÜNÜN SİZE SÖYLEYEBİLECEĞİ HER ŞEY',
    features: [
      'Canlı hava radarı – 8 harita stilinde animasyonlu yağmur, bulut, sıcaklık ve rüzgâr',
      'Saatlik ve 15 günlük tahmin – hassas, hiper yerel, hissedilen sıcaklık ve yağmur olasılığıyla',
      'Dakika dakika anlık tahmin – tam bulunduğunuz yerde “12 dk sonra yağmur”',
      'Yapay zekâ hava asistanı – her şeyi sorun, net bir yanıt alın',
      'Hava kalitesi ve polen – AQI (AB), 24 saatlik eğilim ve 4 günlük polen tahmini',
      'Şiddetli hava uyarıları – resmi uyarılar + akıllı anlık bildirimler',
      'Seyahat ve keşif – şehirlerde, plajlarda ve kayak merkezlerinde en iyi havayı bulun',
      'Şehir karşılaştırma – yola çıkmadan önce iki yeri yan yana görün',
      'Pro tahminler – güneş, rüzgâr enerjisi, havacılık, tarım, yangın ve fırtına riski',
      'Tarihsel iklim ve uzun vadeli görünüm – eğilimler, rekorlar ve önümüzdeki mevsim',
      'Ana ekran widget\'ı – hava durumu bir bakışta, her zaman güncel',
      'Şık tasarım – glassmorphism arayüz, açık ve koyu tema, havaya tepki veren arka planlar',
    ],
    globalHdr: 'HERKES İÇİN, HER YERDE',
    global: [
      'Dünya çapında kapsam – başkentten köyünüze milyonlarca yer',
      '34 dil, sağdan sola yazım için tam destekle',
      '%100 ücretsiz – hava durumuna bakmak için hesap gerekmez',
    ],
    privacy:
      'Önce gizlilik: yalnızca yaklaşık konum, izleme yok, peşinizden gelen reklam yok. Konumunuz yalnızca tahmininizi almak için uygulamadan çıkar.',
    cta: 'Weathervio\'yu indirin, gökyüzü sizi bir daha asla şaşırtmasın.',
    keywords: [
      'hava durumu', 'hava radarı', 'hava tahmini', 'yağmur radarı', 'hava haritası',
      'hava kalitesi', 'polen', 'yapay zekâ hava', 'hava widget', 'hava uyarısı',
      'seyahat havası', '15 günlük tahmin', 'canlı radar',
    ],
    changelog:
      'Bu sürümde yenilikler:\n• Dakika dakika yağmur tahmini – yağmurun ne zaman başlayıp biteceğini görün\n• Daha hızlı, daha sağlam tahminler\n• İyileştirilmiş arayüz, daha akıcı animasyonlar, daha iyi erişilebilirlik\n• 34 dil ve birçok düzeltme\nWeathervio\'yu kullandığınız için teşekkürler!',
  },

  ar: {
    title: 'Weathervio: رادار الطقس',
    short: 'رادار طقس مباشر، توقعات بالساعة و15 يومًا، جودة الهواء والذكاء الاصطناعي.',
    tagline: 'التوقعات التي تفكر مسبقًا — رادار مباشر وذكاء اصطناعي ودقة احترافية.',
    intro:
      'يحوّل Weathervio بيانات الطقس الخام إلى قرارات يمكنك الاعتماد عليها. توقعات بالساعة ولـ15 يومًا فائقة المحلية، ورادار مطر متحرك بملء الشاشة، وجودة الهواء وحبوب اللقاح، وتنبيهات الطقس القاسي، ومساعد ذكاء اصطناعي يشرح ما ستفعله السماء — في كل مكان في العالم، بـ34 لغة، مجانًا.',
    featuresHdr: 'كل ما يمكن للسماء أن تخبرك به',
    features: [
      'رادار طقس مباشر — مطر وسحب ودرجة حرارة ورياح متحركة على 8 أنماط خرائط',
      'توقعات بالساعة ولـ15 يومًا — دقيقة وفائقة المحلية، مع الحرارة المحسوسة واحتمال المطر',
      'تنبؤ لحظي بالدقيقة — «المطر خلال 12 دقيقة» في مكانك تمامًا',
      'مساعد طقس بالذكاء الاصطناعي — اسأل أي شيء واحصل على إجابة واضحة',
      'جودة الهواء وحبوب اللقاح — مؤشر AQI (الاتحاد الأوروبي)، اتجاه 24 ساعة وتوقع حبوب اللقاح لـ4 أيام',
      'تنبيهات الطقس القاسي — تحذيرات رسمية + إشعارات ذكية',
      'السفر والاستكشاف — اعثر على أفضل طقس في المدن والشواطئ ومنتجعات التزلج',
      'قارن المدن — مكانان جنبًا إلى جنب قبل أن تنطلق',
      'توقعات Pro — الطاقة الشمسية وطاقة الرياح والطيران والزراعة وخطر الحرائق والعواصف',
      'المناخ التاريخي والتوقعات بعيدة المدى — الأرقام القياسية والموسم القادم',
      'أداة الشاشة الرئيسية — طقسك بلمحة، محدّث دائمًا',
      'تصميم أنيق — واجهة زجاجية، فاتح وداكن، خلفيات تتفاعل مع الطقس',
    ],
    globalHdr: 'صُمم للجميع، في كل مكان',
    global: [
      'تغطية عالمية — ملايين الأماكن، من العاصمة إلى قريتك',
      '34 لغة، مع دعم كامل للكتابة من اليمين إلى اليسار',
      'مجاني 100% — لا حاجة لحساب لمعرفة الطقس',
    ],
    privacy:
      'الخصوصية أولًا: موقع تقريبي فقط، بلا تتبّع، بلا إعلانات تلاحقك. لا يغادر موقعك التطبيق إلا لجلب توقعاتك.',
    cta: 'حمّل Weathervio ولا تدع السماء تفاجئك مجددًا.',
    keywords: [
      'الطقس', 'رادار الطقس', 'توقعات الطقس', 'رادار المطر', 'خريطة الطقس',
      'جودة الهواء', 'حبوب اللقاح', 'طقس الذكاء الاصطناعي', 'أداة الطقس', 'تنبيه الطقس',
      'طقس السفر', 'توقعات 15 يومًا', 'رادار مباشر',
    ],
    changelog:
      'الجديد في هذا الإصدار:\n• تنبؤ لحظي بالمطر بالدقيقة — شاهد متى يبدأ المطر ويتوقف\n• توقعات أسرع وأكثر موثوقية\n• واجهة محسّنة، حركات أنعم، وإمكانية وصول أفضل\n• 34 لغة والعديد من الإصلاحات\nشكرًا لاستخدامك Weathervio!',
  },

  ja: {
    title: 'Weathervio 天気レーダー',
    short: 'ライブ天気レーダー、毎時・15日予報、大気質、AI天気を1つのアプリで。',
    tagline: '先を読む天気予報——ライブレーダー、AI、プロ級の精度。',
    intro:
      'Weathervioは生の気象データを、行動に移せる判断へと変えます。超ローカルな毎時・15日予報、全画面のアニメーション雨雲レーダー、大気質と花粉、悪天候アラート、そして空がこれから何をするかを説明するAIコパイロット——世界中どこでも、34言語で、無料。',
    featuresHdr: '空が教えてくれるすべてを',
    features: [
      'ライブ天気レーダー——8種のマップスタイルで雨・雲・気温・風をアニメーション表示',
      '毎時・15日予報——正確で超ローカル、体感温度と降水確率つき',
      '分単位のナウキャスト——今いる場所で「あと12分で雨」',
      'AI天気コパイロット——何でも尋ねて、わかりやすい答えを',
      '大気質と花粉——EU AQI、24時間トレンド、4日間の花粉予報',
      '悪天候アラート——公式警報＋スマートなプッシュ通知',
      '旅行と探索——都市・ビーチ・スキー場でいちばん良い天気を見つける',
      '都市を比較——出発前に2つの場所を並べて確認',
      'プロ予報——太陽光・風力・航空・農業・火災＆雷雨リスク',
      '過去の気候と長期見通し——記録と次のシーズン',
      'ホーム画面ウィジェット——天気をひと目で、常に最新',
      '美しいデザイン——グラスモーフィズムUI、ライト＆ダーク、天気に反応する背景',
    ],
    globalHdr: 'すべての人に、どこでも',
    global: [
      '世界規模のカバー——首都からあなたの町まで数百万地点',
      '34言語、右横書き（RTL）に完全対応',
      '100%無料——天気を見るのにアカウント不要',
    ],
    privacy:
      'プライバシー第一：おおまかな位置のみ、追跡なし、追いかけてくる広告なし。位置情報は予報の取得以外でアプリの外に出ません。',
    cta: 'Weathervioをダウンロードして、もう空に驚かされない毎日を。',
    keywords: [
      '天気', '天気レーダー', '天気予報', '雨雲レーダー', '天気マップ',
      '大気質', '花粉', 'AI天気', '天気ウィジェット', '気象警報',
      '旅行 天気', '15日 予報', 'ライブレーダー',
    ],
    changelog:
      'このバージョンの新機能：\n• 分単位の雨ナウキャスト——雨の降り始めと止むタイミングがわかる\n• より速く安定した予報\n• 洗練されたUI、なめらかな動き、アクセシビリティ向上\n• 34言語と多数の修正\nWeathervioをご利用いただきありがとうございます！',
  },

  zh: {
    title: 'Weathervio 天气雷达',
    short: '实时天气雷达、逐小时与 15 天预报、空气质量和 AI 天气，一应俱全。',
    tagline: '会提前思考的天气预报——实时雷达、AI 洞察、专业级精度。',
    intro:
      'Weathervio 把原始气象数据转化为能直接指导你行动的决策依据。超本地的逐小时与 15 天预报、全屏动画降雨雷达、空气质量与花粉、恶劣天气预警，以及一个会解释天空下一步动向的 AI 副驾驶——覆盖全球，支持 34 种语言，完全免费。',
    featuresHdr: '天空能告诉你的一切',
    features: [
      '实时天气雷达——8 种地图样式上的动画降雨、云层、气温和风',
      '逐小时与 15 天预报——精准、超本地，含体感温度和降雨概率',
      '分钟级临近预报——精确到你所在的位置：“12 分钟后开始下雨”',
      'AI 天气副驾驶——问什么都行，得到清晰易懂的回答',
      '空气质量与花粉——欧盟 AQI、24 小时趋势和 4 天花粉展望',
      '恶劣天气预警——官方警报＋智能推送通知',
      '出行与探索——在城市、海滩和滑雪场找到最好的天气',
      '城市对比——出发前把两地并排查看',
      '专业预报——光伏、风能、航空、农业、火灾与雷暴风险',
      '历史气候与长期展望——趋势、纪录与即将到来的季节',
      '主屏小组件——一眼看天气，始终最新',
      '精致设计——玻璃拟态界面、浅色与深色、随天气变化的背景',
    ],
    globalHdr: '为每个人、每个地方打造',
    global: [
      '全球覆盖——数百万地点，从首都到你的村庄',
      '34 种语言，完整支持从右到左书写',
      '100% 免费——查看天气无需账户',
    ],
    privacy:
      '隐私优先：仅使用粗略位置，不追踪，没有如影随形的广告。你的位置只为获取预报而离开应用。',
    cta: '下载 Weathervio，从此不再被天空打个措手不及。',
    keywords: [
      '天气', '天气雷达', '天气预报', '降雨雷达', '天气地图',
      '空气质量', '花粉', 'AI 天气', '天气小组件', '天气预警',
      '旅行天气', '15天预报', '实时雷达',
    ],
    changelog:
      '本版本更新：\n• 分钟级降雨临近预报——看清雨何时开始、何时停止\n• 更快、更稳健的预报\n• 精修界面、更顺滑的动画、更完善的无障碍支持\n• 34 种语言及多项修复\n感谢使用 Weathervio！',
  },

  ko: {
    title: 'Weathervio 날씨 레이더',
    short: '실시간 날씨 레이더, 시간별·15일 예보, 대기질, AI 날씨를 한 앱에.',
    tagline: '앞서 생각하는 예보 — 실시간 레이더, AI, 프로급 정확도.',
    intro:
      'Weathervio는 복잡한 기상 데이터를 바로 활용할 수 있는 정보로 바꿔 줍니다. 초정밀 지역 기반 시간별·15일 예보, 전체 화면 애니메이션 강수 레이더, 대기질과 꽃가루, 악천후 경보, 그리고 곧 날씨가 어떻게 바뀔지 설명해 주는 AI 코파일럿까지 — 전 세계 어디서나, 34개 언어로, 무료.',
    featuresHdr: '하늘이 알려줄 수 있는 모든 것',
    features: [
      '실시간 날씨 레이더 — 8가지 지도 스타일의 애니메이션 강수·구름·기온·바람',
      '시간별·15일 예보 — 동네 단위까지 정확하게, 체감 온도와 강수 확률 포함',
      '분 단위 나우캐스트 — 바로 지금 있는 곳에 “12분 뒤 비”',
      'AI 날씨 코파일럿 — 무엇이든 물어보고 명확한 답을 받으세요',
      '대기질과 꽃가루 — EU AQI, 24시간 추세, 4일 꽃가루 전망',
      '악천후 경보 — 공식 경보 + 스마트 푸시 알림',
      '여행과 탐색 — 도시·해변·스키장에서 가장 좋은 날씨 찾기',
      '도시 비교 — 떠나기 전에 두 곳을 나란히 확인',
      '프로 예보 — 태양광·풍력·항공·농업·화재 및 폭풍 위험',
      '과거 기후와 장기 전망 — 추세, 기록, 다가올 계절',
      '홈 화면 위젯 — 한눈에 보는 날씨, 항상 최신',
      '아름다운 디자인 — 글래스모피즘 UI, 라이트·다크, 날씨에 반응하는 배경',
    ],
    globalHdr: '모두를 위해, 어디에서나',
    global: [
      '전 세계 커버리지 — 수도부터 작은 마을까지 수백만 곳',
      '34개 언어, 오른쪽에서 왼쪽 쓰기 완전 지원',
      '100% 무료 — 날씨를 보는 데 계정이 필요 없습니다',
    ],
    privacy:
      '개인정보 우선: 대략적인 위치만 사용, 추적 없음, 따라다니는 광고 없음. 위치 정보는 예보를 불러올 때만 앱 밖으로 전송됩니다.',
    cta: 'Weathervio를 내려받고 더 이상 갑작스러운 날씨에 당황하지 마세요.',
    keywords: [
      '날씨', '날씨 레이더', '일기 예보', '강수 레이더', '날씨 지도',
      '대기질', '꽃가루', 'AI 날씨', '날씨 위젯', '기상 특보',
      '여행 날씨', '15일 예보', '실시간 레이더',
    ],
    changelog:
      '이번 버전 새 소식:\n• 분 단위 강수 나우캐스트 — 비가 언제 시작하고 그치는지 확인\n• 더 빠르고 안정적인 예보\n• 다듬은 UI, 부드러운 애니메이션, 향상된 접근성\n• 34개 언어와 다수의 수정\nWeathervio를 사용해 주셔서 감사합니다!',
  },

  vi: {
    title: 'Weathervio: Radar Thời Tiết',
    short: 'Radar thời tiết trực tiếp, dự báo theo giờ & 15 ngày, chất lượng không khí, AI.',
    tagline: 'Dự báo biết nghĩ trước — radar trực tiếp, AI và độ chính xác chuyên nghiệp.',
    intro:
      'Weathervio biến dữ liệu thời tiết thô thành những thông tin giúp bạn ra quyết định. Dự báo theo giờ và 15 ngày siêu địa phương, radar mưa động toàn màn hình, chất lượng không khí và phấn hoa, cảnh báo thời tiết nguy hiểm, cùng một trợ lý AI giải thích thời tiết sắp diễn biến ra sao — ở mọi nơi trên thế giới, bằng 34 ngôn ngữ, miễn phí.',
    featuresHdr: 'TẤT CẢ NHỮNG GÌ BẦU TRỜI CÓ THỂ NÓI VỚI BẠN',
    features: [
      'Radar thời tiết trực tiếp — hoạt ảnh mưa, mây, nhiệt độ và gió trên 8 kiểu bản đồ',
      'Dự báo theo giờ & 15 ngày — chính xác, siêu địa phương, kèm nhiệt độ cảm nhận và khả năng mưa',
      'Dự báo mưa tức thời theo từng phút — “mưa sau 12 phút”, ngay nơi bạn đứng',
      'Trợ lý thời tiết AI — hỏi bất cứ điều gì, nhận câu trả lời rõ ràng',
      'Chất lượng không khí & phấn hoa — AQI (EU), xu hướng 24 giờ và dự báo phấn hoa 4 ngày',
      'Cảnh báo thời tiết nguy hiểm — cảnh báo chính thức + thông báo đẩy thông minh',
      'Du lịch & khám phá — tìm thời tiết đẹp nhất ở thành phố, bãi biển và khu trượt tuyết',
      'So sánh thành phố — xem song song hai nơi trước khi lên đường',
      'Dự báo Pro — điện mặt trời, điện gió, hàng không, nông nghiệp, nguy cơ cháy & dông',
      'Dữ liệu khí hậu & dự báo dài hạn — xu hướng, kỷ lục và mùa sắp tới',
      'Widget màn hình chính — thời tiết trong nháy mắt, luôn cập nhật',
      'Thiết kế đẹp — giao diện glassmorphism, sáng & tối, nền phản ứng theo thời tiết',
    ],
    globalHdr: 'DÀNH CHO MỌI NGƯỜI, MỌI NƠI',
    global: [
      'Phủ sóng toàn cầu — hàng triệu địa điểm, từ thủ đô đến ngôi làng của bạn',
      '34 ngôn ngữ, hỗ trợ đầy đủ viết từ phải sang trái',
      'Miễn phí 100 % — không cần tài khoản để xem thời tiết',
    ],
    privacy:
      'Quyền riêng tư trên hết: chỉ vị trí gần đúng, không theo dõi, không quảng cáo bám đuổi. Vị trí của bạn chỉ rời ứng dụng để lấy dự báo.',
    cta: 'Tải Weathervio và đừng bao giờ bị bầu trời làm bất ngờ nữa.',
    keywords: [
      'thời tiết', 'radar thời tiết', 'dự báo thời tiết', 'radar mưa', 'bản đồ thời tiết',
      'chất lượng không khí', 'phấn hoa', 'thời tiết AI', 'widget thời tiết', 'cảnh báo thời tiết',
      'thời tiết du lịch', 'dự báo 15 ngày', 'radar trực tiếp',
    ],
    changelog:
      'Mới trong phiên bản này:\n• Dự báo mưa tức thời theo từng phút — biết chính xác khi nào mưa bắt đầu và ngừng\n• Dự báo nhanh hơn, ổn định hơn\n• Giao diện tinh chỉnh, chuyển động mượt hơn, dễ tiếp cận hơn\n• 34 ngôn ngữ và nhiều sửa lỗi\nCảm ơn bạn đã dùng Weathervio!',
  },

  sv: {
    title: 'Weathervio: Väderradar',
    short: 'Väderradar i realtid, prognos per timme & 15 dagar, luftkvalitet & AI-väder.',
    tagline: 'Prognosen som tänker framåt – live-radar, AI och proffsig precision.',
    intro:
      'Weathervio förvandlar rå väderdata till beslut du kan lita på. Hyperlokal prognos per timme och 15 dagar, en animerad regnradar i helskärm, luftkvalitet och pollen, varningar för hårt väder och en AI-copilot som förklarar vad himlen är på väg att göra – var som helst på jorden, på 34 språk, gratis.',
    featuresHdr: 'ALLT SOM HIMLEN KAN BERÄTTA',
    features: [
      'Väderradar i realtid – animerat regn, moln, temperatur och vind på 8 kartstilar',
      'Prognos per timme & 15 dagar – exakt, hyperlokal, med upplevd temperatur och regnrisk',
      'Nowcast minut för minut – ”regn om 12 min”, precis där du står',
      'AI-vädercopilot – fråga vad som helst och få ett tydligt svar',
      'Luftkvalitet & pollen – EU-AQI, 24-timmarstrend och pollenprognos för 4 dygn',
      'Varningar för hårt väder – officiella varningar + smarta pushnotiser',
      'Resa & utforska – hitta bästa vädret i städer, på stränder och skidorter',
      'Jämför städer – två platser sida vid sida innan du åker',
      'Pro-prognoser – sol, vindkraft, flyg, jordbruk, brand- och åskrisk',
      'Historiskt klimat & långtidsutsikt – rekord och säsongen som kommer',
      'Widget på hemskärmen – ditt väder med en blick, alltid aktuellt',
      'Vackert utformad – glassmorphism-gränssnitt, ljust & mörkt, väderreaktiva bakgrunder',
    ],
    globalHdr: 'GJORD FÖR ALLA, ÖVERALLT',
    global: [
      'Global täckning – miljontals platser, från huvudstaden till din by',
      '34 språk, med fullt stöd för skrift från höger till vänster',
      '100 % gratis – inget konto krävs för att kolla vädret',
    ],
    privacy:
      'Integritet först: bara ungefärlig plats, ingen spårning, inga annonser som följer dig. Din plats lämnar bara appen för att hämta din prognos.',
    cta: 'Ladda ner Weathervio och bli aldrig överraskad av himlen igen.',
    keywords: [
      'väder', 'väderradar', 'väderprognos', 'regnradar', 'väderkarta',
      'luftkvalitet', 'pollen', 'AI-väder', 'väderwidget', 'vädervarning',
      'resväder', '15-dagarsprognos', 'live-radar',
    ],
    changelog:
      'Nytt i den här versionen:\n• Regn-nowcast minut för minut – se när regnet börjar och slutar\n• Snabbare, stabilare prognoser\n• Förfinat gränssnitt, mjukare animationer, bättre tillgänglighet\n• 34 språk och många fixar\nTack för att du använder Weathervio!',
  },

  da: {
    title: 'Weathervio: Vejrradar',
    short: 'Live vejrradar, prognose pr. time & 15 dage, luftkvalitet & AI-vejr.',
    tagline: 'Prognosen der tænker forud – live-radar, AI og professionel præcision.',
    intro:
      'Weathervio forvandler rå vejrdata til beslutninger, du kan handle på. Hyperlokal prognose pr. time og 15 dage, en animeret regnradar i fuld skærm, luftkvalitet og pollen, varsler om voldsomt vejr og en AI-copilot, der forklarer, hvad himlen er ved at gøre – overalt på Jorden, på 34 sprog, gratis.',
    featuresHdr: 'ALT, HVAD HIMLEN KAN FORTÆLLE DIG',
    features: [
      'Live vejrradar – animeret regn, skyer, temperatur og vind på 8 kortstile',
      'Prognose pr. time & 15 dage – præcis, hyperlokal, med følt temperatur og regnrisiko',
      'Nowcast minut for minut – „regn om 12 min“, lige der hvor du står',
      'AI-vejrcopilot – spørg om hvad som helst og få et klart svar',
      'Luftkvalitet & pollen – EU-AQI, 24-timers tendens og 4-dages pollenudsigt',
      'Varsler om voldsomt vejr – officielle varsler + smarte push-notifikationer',
      'Rejs & udforsk – find det bedste vejr i byer, på strande og skisportssteder',
      'Sammenlign byer – to steder side om side, før du tager af sted',
      'Pro-prognoser – sol, vindenergi, luftfart, landbrug, brand- og tordenrisiko',
      'Historisk klima & langtidsudsigt – rekorder og den kommende sæson',
      'Widget på startskærmen – dit vejr med et blik, altid opdateret',
      'Smukt designet – glassmorphism-brugerflade, lys & mørk, vejrreaktive baggrunde',
    ],
    globalHdr: 'LAVET TIL ALLE, OVERALT',
    global: [
      'Global dækning – millioner af steder, fra hovedstaden til din landsby',
      '34 sprog, med fuld understøttelse af skrift fra højre mod venstre',
      '100 % gratis – du behøver ingen konto for at tjekke vejret',
    ],
    privacy:
      'Privatliv først: kun omtrentlig placering, ingen sporing, ingen reklamer der følger dig. Din placering forlader kun appen for at hente din prognose.',
    cta: 'Download Weathervio, og bliv aldrig overrasket af himlen igen.',
    keywords: [
      'vejr', 'vejrradar', 'vejrudsigt', 'regnradar', 'vejrkort',
      'luftkvalitet', 'pollen', 'AI-vejr', 'vejrwidget', 'vejrvarsel',
      'rejsevejr', '15-dages udsigt', 'live-radar',
    ],
    changelog:
      'Nyt i denne version:\n• Regn-nowcast minut for minut – se hvornår regnen begynder og stopper\n• Hurtigere, mere robuste prognoser\n• Forfinet brugerflade, blødere animationer, bedre tilgængelighed\n• 34 sprog og mange rettelser\nTak fordi du bruger Weathervio!',
  },

  nb: {
    title: 'Weathervio: Værradar',
    short: 'Live-værradar, varsel per time & 15 dager, luftkvalitet & AI-vær.',
    tagline: 'Varselet som tenker fremover – live-radar, AI og proff presisjon.',
    intro:
      'Weathervio gjør rå værdata om til beslutninger du kan stole på. Hyperlokalt varsel per time og 15 dager, en fullskjerms animert regnradar, luftkvalitet og pollen, varsler om farlig vær og en AI-copilot som forklarer hva himmelen er i ferd med å gjøre – hvor som helst på jorden, på 34 språk, gratis.',
    featuresHdr: 'ALT HIMMELEN KAN FORTELLE DEG',
    features: [
      'Live-værradar – animert regn, skyer, temperatur og vind på 8 kartstiler',
      'Varsel per time & 15 dager – presist, hyperlokalt, med følt temperatur og regnsjanse',
      'Nowcast minutt for minutt – «regn om 12 min», akkurat der du står',
      'AI-værcopilot – spør om hva som helst og få et tydelig svar',
      'Luftkvalitet & pollen – EU-AQI, 24-timers trend og 4-dagers pollenvarsel',
      'Varsler om farlig vær – offisielle varsler + smarte push-varsler',
      'Reis & utforsk – finn det beste været i byer, på strender og skisteder',
      'Sammenlign byer – to steder side om side før du drar',
      'Pro-varsler – sol, vindkraft, luftfart, landbruk, brann- og tordenrisiko',
      'Historisk klima & langtidsvarsel – rekorder og sesongen som kommer',
      'Widget på hjemskjermen – været ditt med et blikk, alltid oppdatert',
      'Vakkert utformet – glassmorphism-grensesnitt, lyst & mørkt, værreaktive bakgrunner',
    ],
    globalHdr: 'LAGET FOR ALLE, OVERALT',
    global: [
      'Global dekning – millioner av steder, fra hovedstaden til bygda di',
      '34 språk, med full støtte for skrift fra høyre til venstre',
      '100 % gratis – ingen konto nødvendig for å sjekke været',
    ],
    privacy:
      'Personvern først: kun omtrentlig posisjon, ingen sporing, ingen annonser som følger deg. Posisjonen din forlater bare appen for å hente varselet ditt.',
    cta: 'Last ned Weathervio, og bli aldri overrasket av himmelen igjen.',
    keywords: [
      'vær', 'værradar', 'værvarsel', 'regnradar', 'værkart',
      'luftkvalitet', 'pollen', 'AI-vær', 'vær-widget', 'farevarsel vær',
      'reisevær', '15-dagersvarsel', 'live-radar',
    ],
    changelog:
      'Nytt i denne versjonen:\n• Regn-nowcast minutt for minutt – se når regnet begynner og slutter\n• Raskere, mer robuste varsler\n• Forfinet grensesnitt, mykere animasjoner, bedre tilgjengelighet\n• 34 språk og mange rettelser\nTakk for at du bruker Weathervio!',
  },

  fi: {
    title: 'Weathervio: Säätutka',
    short: 'Reaaliaikainen säätutka, tunti- ja 15 vrk:n ennuste, ilmanlaatu & AI-sää.',
    tagline: 'Ennuste, joka ajattelee eteenpäin – live-tutka, tekoäly ja ammattitason tarkkuus.',
    intro:
      'Weathervio muuttaa raa\'an säädatan päätöksiksi, joiden pohjalta voit toimia. Hyperpaikallinen tunti- ja 15 vuorokauden ennuste, koko näytön animoitu sadetutka, ilmanlaatu ja siitepöly, varoitukset rajuilmasta sekä tekoälyavustaja, joka selittää, mitä taivas aikoo tehdä – missä tahansa maapallolla, 34 kielellä, ilmaiseksi.',
    featuresHdr: 'KAIKKI, MITÄ TAIVAS VOI KERTOA SINULLE',
    features: [
      'Reaaliaikainen säätutka – animoitu sade, pilvet, lämpötila ja tuuli 8 karttatyylillä',
      'Tunti- ja 15 vrk:n ennuste – tarkka, hyperpaikallinen, tuntuu kuin -lämpötilalla ja sateen todennäköisyydellä',
      'Minuuttitarkka lähiennuste – ”sade 12 min päästä” juuri siinä, missä seisot',
      'Tekoälyn sääavustaja – kysy mitä tahansa ja saat selkeän vastauksen',
      'Ilmanlaatu ja siitepöly – EU-AQI, 24 tunnin trendi ja 4 päivän siitepölyennuste',
      'Rajuilmavaroitukset – viralliset varoitukset + älykkäät push-ilmoitukset',
      'Matkusta ja tutki – löydä paras sää kaupungeista, rannoilta ja hiihtokeskuksista',
      'Vertaa kaupunkeja – kaksi paikkaa rinnakkain ennen lähtöä',
      'Pro-ennusteet – aurinko- ja tuulivoima, ilmailu, maatalous, palo- ja ukkosriski',
      'Historiallinen ilmasto ja pitkän aikavälin ennuste – trendit, ennätykset ja tuleva vuodenaika',
      'Aloitusnäytön widget – sääsi yhdellä silmäyksellä, aina ajan tasalla',
      'Kaunis muotoilu – glassmorphism-käyttöliittymä, vaalea ja tumma, säähän reagoivat taustat',
    ],
    globalHdr: 'TEHTY KAIKILLE, KAIKKIALLE',
    global: [
      'Maailmanlaajuinen kattavuus – miljoonia paikkoja, pääkaupungista kylääsi',
      '34 kieltä, täydellä oikealta vasemmalle -tuella',
      '100 % ilmainen – ei tiliä sään katsomiseen',
    ],
    privacy:
      'Yksityisyys edellä: vain karkea sijainti, ei seurantaa, ei perässä seuraavia mainoksia. Sijaintisi poistuu sovelluksesta vain ennusteen hakemiseksi.',
    cta: 'Lataa Weathervio äläkä anna taivaan enää yllättää sinua.',
    keywords: [
      'sää', 'säätutka', 'sääennuste', 'sadetutka', 'sääkartta',
      'ilmanlaatu', 'siitepöly', 'AI-sää', 'sää-widget', 'säävaroitus',
      'matkasää', '15 vrk ennuste', 'live-tutka',
    ],
    changelog:
      'Uutta tässä versiossa:\n• Sateen lähiennuste minuutin tarkkuudella – näe, milloin sade alkaa ja loppuu\n• Nopeammat, vakaammat ennusteet\n• Hiottu käyttöliittymä, sulavammat animaatiot, parempi saavutettavuus\n• 34 kieltä ja monia korjauksia\nKiitos, että käytät Weathervioa!',
  },

  is: {
    title: 'Weathervio: Veðurratsjá',
    short: 'Bein veðurratsjá, spá á klst. fresti & 15 daga, loftgæði & gervigreind.',
    tagline: 'Spáin sem hugsar fram í tímann – bein ratsjá, gervigreind og fagleg nákvæmni.',
    intro:
      'Weathervio breytir hráum veðurgögnum í upplýsingar sem þú getur farið eftir. Ofurstaðbundin spá á klukkustundar fresti og til 15 daga, hreyfimynduð regnratsjá í fullri skjástærð, loftgæði og frjókorn, viðvaranir um óveður og gervigreindaraðstoð sem útskýrir hvað veðrið ber í skauti sér – hvar sem er í heiminum, á 34 tungumálum, ókeypis.',
    featuresHdr: 'ALLT SEM HIMININN GETUR SAGT ÞÉR',
    features: [
      'Bein veðurratsjá – hreyfimynduð rigning, ský, hiti og vindur á 8 kortastílum',
      'Spá á klst. fresti & 15 daga – nákvæm, ofurstaðbundin, með upplifðum hita og rigningarlíkum',
      'Úrkomuspá mínútu fyrir mínútu – „rigning eftir 12 mín“ einmitt þar sem þú stendur',
      'Gervigreindar-veðuraðstoð – spurðu að hverju sem er og fáðu skýrt svar',
      'Loftgæði og frjókorn – EU-AQI, 24 klst. þróun og 4 daga frjókornaspá',
      'Óveðursviðvaranir – opinberar viðvaranir + snjallar ýtitilkynningar',
      'Ferðast og kanna – finndu besta veðrið í borgum, á ströndum og skíðasvæðum',
      'Bera saman borgir – tveir staðir hlið við hlið áður en þú leggur af stað',
      'Fagspár – sól, vindorka, flug, landbúnaður, elds- og þrumuhætta',
      'Sögulegt loftslag og langtímahorfur – met og komandi árstíð',
      'Græja á heimaskjá – veðrið þitt í einni sýn, alltaf uppfært',
      'Fallega hannað – glassmorphism-viðmót, ljóst og dökkt, bakgrunnur sem lagar sig að veðrinu',
    ],
    globalHdr: 'GERT FYRIR ALLA, ALLS STAÐAR',
    global: [
      'Um allan heim – milljónir staða, frá höfuðborg til þorpsins þíns',
      '34 tungumál, með fullum stuðningi við ritun frá hægri til vinstri',
      '100 % ókeypis – þú þarft engan aðgang til að sjá veðrið',
    ],
    privacy:
      'Friðhelgi fyrst: aðeins gróf staðsetning, engin rakning, engar auglýsingar sem elta þig. Staðsetning þín fer aðeins úr forritinu til að sækja spána þína.',
    cta: 'Sæktu Weathervio og láttu himininn aldrei koma þér á óvart aftur.',
    keywords: [
      'veður', 'veðurratsjá', 'veðurspá', 'regnratsjá', 'veðurkort',
      'loftgæði', 'frjókorn', 'gervigreindarveður', 'veðurgræja', 'veðurviðvörun',
      'ferðaveður', '15 daga spá', 'bein ratsjá',
    ],
    changelog:
      'Nýtt í þessari útgáfu:\n• Úrkomuspá mínútu fyrir mínútu – sjáðu hvenær rigning byrjar og hættir\n• Hraðari og traustari spár\n• Fínpússað viðmót, mýkri hreyfingar, betra aðgengi\n• 34 tungumál og margar lagfæringar\nTakk fyrir að nota Weathervio!',
  },

  cs: {
    title: 'Weathervio: Radar počasí',
    short: 'Živý radar počasí, hodinová a 15denní předpověď, kvalita ovzduší a AI.',
    tagline: 'Předpověď, která myslí dopředu – živý radar, AI a profesionální přesnost.',
    intro:
      'Weathervio mění surová meteorologická data v rozhodnutí, na která se můžete spolehnout. Hyperlokální hodinová a 15denní předpověď, celoobrazovkový animovaný radar srážek, kvalita ovzduší a pyly, výstrahy před nebezpečným počasím a AI kopilot, který vysvětlí, co obloha právě chystá – kdekoli na světě, ve 34 jazycích, zdarma.',
    featuresHdr: 'VŠE, CO VÁM OBLOHA MŮŽE ŘÍCT',
    features: [
      'Živý radar počasí – animované srážky, oblačnost, teplota a vítr v 8 stylech mapy',
      'Hodinová a 15denní předpověď – přesná, hyperlokální, s pocitovou teplotou a pravděpodobností deště',
      'Nowcast po minutách – „déšť za 12 min“ přesně tam, kde stojíte',
      'AI kopilot počasí – zeptejte se na cokoli a dostanete srozumitelnou odpověď',
      'Kvalita ovzduší a pyly – AQI (EU), 24hodinový trend a 4denní pylová předpověď',
      'Výstrahy před nebezpečným počasím – oficiální výstrahy + chytrá oznámení',
      'Cestování a objevování – najděte nejlepší počasí ve městech, na plážích a lyžařských střediscích',
      'Porovnání měst – dvě místa vedle sebe, než vyrazíte',
      'Předpovědi Pro – solární a větrná energie, letectví, zemědělství, riziko požárů a bouřek',
      'Historické klima a dlouhodobý výhled – rekordy a nadcházející sezóna',
      'Widget na domovské obrazovce – počasí na první pohled, vždy aktuální',
      'Krásný design – glassmorphism rozhraní, světlé i tmavé, pozadí reagující na počasí',
    ],
    globalHdr: 'PRO KAŽDÉHO, VŠUDE',
    global: [
      'Celosvětové pokrytí – miliony míst, od hlavního města po vaši vesnici',
      '34 jazyků, s plnou podporou psaní zprava doleva',
      '100 % zdarma – pro zjištění počasí není potřeba účet',
    ],
    privacy:
      'Soukromí na prvním místě: jen přibližná poloha, žádné sledování, žádné reklamy, které vás pronásledují. Vaše poloha opouští aplikaci jen kvůli načtení předpovědi.',
    cta: 'Stáhněte si Weathervio a už nikdy vás obloha nepřekvapí.',
    keywords: [
      'počasí', 'radar počasí', 'předpověď počasí', 'radar srážek', 'mapa počasí',
      'kvalita ovzduší', 'pyly', 'AI počasí', 'widget počasí', 'výstraha počasí',
      'počasí na cesty', '15denní předpověď', 'živý radar',
    ],
    changelog:
      'Novinky v této verzi:\n• Nowcast srážek po minutách – uvidíte, kdy déšť začne a skončí\n• Rychlejší a spolehlivější předpovědi\n• Vylepšené rozhraní, plynulejší animace, lepší přístupnost\n• 34 jazyků a mnoho oprav\nDěkujeme, že používáte Weathervio!',
  },

  sk: {
    title: 'Weathervio: Radar počasia',
    short: 'Živý radar počasia, hodinová a 15-dňová predpoveď, kvalita ovzdušia a AI.',
    tagline: 'Predpoveď, ktorá myslí dopredu – živý radar, AI a profesionálna presnosť.',
    intro:
      'Weathervio mení surové meteorologické dáta na rozhodnutia, na ktoré sa môžete spoľahnúť. Hyperlokálna hodinová a 15-dňová predpoveď, celoobrazovkový animovaný zrážkový radar, kvalita ovzdušia a peľ, výstrahy pred nebezpečným počasím a AI kopilot, ktorý vysvetlí, čo obloha práve chystá – kdekoľvek na svete, v 34 jazykoch, zadarmo.',
    featuresHdr: 'VŠETKO, ČO VÁM OBLOHA MÔŽE POVEDAŤ',
    features: [
      'Živý radar počasia – animované zrážky, oblačnosť, teplota a vietor v 8 štýloch mapy',
      'Hodinová a 15-dňová predpoveď – presná, hyperlokálna, s pocitovou teplotou a pravdepodobnosťou dažďa',
      'Nowcast po minútach – „dážď o 12 min“ presne tam, kde stojíte',
      'AI kopilot počasia – spýtajte sa na čokoľvek a dostanete zrozumiteľnú odpoveď',
      'Kvalita ovzdušia a peľ – AQI (EÚ), 24-hodinový trend a 4-dňová peľová predpoveď',
      'Výstrahy pred nebezpečným počasím – oficiálne výstrahy + inteligentné upozornenia',
      'Cestovanie a objavovanie – nájdite najlepšie počasie v mestách, na plážach a lyžiarskych strediskách',
      'Porovnanie miest – dve miesta vedľa seba, kým vyrazíte',
      'Predpovede Pro – solárna a veterná energia, letectvo, poľnohospodárstvo, riziko požiarov a búrok',
      'Historická klíma a dlhodobý výhľad – trendy, rekordy a nadchádzajúca sezóna',
      'Widget na domovskej obrazovke – počasie na prvý pohľad, vždy aktuálne',
      'Krásny dizajn – rozhranie v štýle glassmorphism, svetlý aj tmavý režim, pozadie reagujúce na počasie',
    ],
    globalHdr: 'PRE KAŽDÉHO, VŠADE',
    global: [
      'Celosvetové pokrytie – milióny miest, od hlavného mesta po vašu dedinu',
      '34 jazykov, s plnou podporou písania sprava doľava',
      '100 % zadarmo – na zistenie počasia netreba účet',
    ],
    privacy:
      'Súkromie na prvom mieste: len približná poloha, žiadne sledovanie, žiadne reklamy, ktoré vás prenasledujú. Vaša poloha opúšťa aplikáciu iba na načítanie predpovede.',
    cta: 'Stiahnite si Weathervio a obloha vás už nikdy neprekvapí.',
    keywords: [
      'počasie', 'radar počasia', 'predpoveď počasia', 'zrážkový radar', 'mapa počasia',
      'kvalita ovzdušia', 'peľ', 'AI počasie', 'widget počasia', 'výstraha počasie',
      'počasie na cesty', '15-dňová predpoveď', 'živý radar',
    ],
    changelog:
      'Novinky v tejto verzii:\n• Nowcast zrážok po minútach – uvidíte, kedy dážď začne a skončí\n• Rýchlejšie a spoľahlivejšie predpovede\n• Vylepšené rozhranie, plynulejšie animácie, lepšia prístupnosť\n• 34 jazykov a množstvo opráv\nĎakujeme, že používate Weathervio!',
  },

  hu: {
    title: 'Weathervio: Időjárás-radar',
    short: 'Élő időjárás-radar, órás és 15 napos előrejelzés, levegőminőség és MI.',
    tagline: 'Az előrejelzés, amely előre gondolkodik – élő radar, MI és profi pontosság.',
    intro:
      'A Weathervio a nyers időjárási adatokat olyan döntésekké alakítja, amelyekre építhetsz. Hiperlokális órás és 15 napos előrejelzés, teljes képernyős animált csapadékradar, levegőminőség és pollen, viharriasztások és egy MI-kopilot, amely elmagyarázza, mire készül az ég – a világ bármely pontján, 34 nyelven, ingyen.',
    featuresHdr: 'MINDEN, AMIT AZ ÉG ELÁRULHAT NEKED',
    features: [
      'Élő időjárás-radar – animált csapadék, felhőzet, hőmérséklet és szél 8 térképstíluson',
      'Órás és 15 napos előrejelzés – pontos, hiperlokális, hőérzettel és esővalószínűséggel',
      'Percről percre nowcast – „eső 12 perc múlva” pontosan ott, ahol állsz',
      'MI-alapú időjárás-kopilot – kérdezz bármit, és világos választ kapsz',
      'Levegőminőség és pollen – EU-AQI, 24 órás trend és 4 napos pollen-előrejelzés',
      'Viharriasztások – hivatalos figyelmeztetések + okos push-értesítések',
      'Utazás és felfedezés – találd meg a legjobb időt városokban, tengerparton és síterepeken',
      'Városok összehasonlítása – két hely egymás mellett, mielőtt útnak indulsz',
      'Pro előrejelzések – nap- és szélenergia, repülés, mezőgazdaság, tűz- és viharkockázat',
      'Múltbeli éghajlati adatok és hosszú távú kitekintés – rekordok és a közelgő évszak',
      'Kezdőképernyő-widget – az időjárásod egy pillantásra, mindig friss',
      'Gyönyörű kialakítás – glassmorphism felület, világos és sötét, időjárásra reagáló hátterek',
    ],
    globalHdr: 'MINDENKINEK, MINDENHOL',
    global: [
      'Világméretű lefedettség – több millió hely, a fővárostól a falusi otthonodig',
      '34 nyelv, a jobbról balra író nyelvek teljes támogatásával',
      '100 % ingyenes – nem kell fiók az időjárás megnézéséhez',
    ],
    privacy:
      'Adatvédelem mindenekelőtt: csak hozzávetőleges helyadat, nyomon követés nélkül, tolakodó hirdetések nélkül. A helyadatod csak az előrejelzés lekéréséhez hagyja el az alkalmazást.',
    cta: 'Töltsd le a Weatherviót, és az ég soha többé nem ér meglepetésként.',
    keywords: [
      'időjárás', 'időjárás-radar', 'időjárás-előrejelzés', 'csapadékradar', 'időjárás-térkép',
      'levegőminőség', 'pollen', 'MI időjárás', 'időjárás-widget', 'viharriasztás',
      'utazási időjárás', '15 napos előrejelzés', 'élő radar',
    ],
    changelog:
      'Újdonságok ebben a verzióban:\n• Percről percre csapadék-nowcast – lásd, mikor kezdődik és áll el az eső\n• Gyorsabb, megbízhatóbb előrejelzések\n• Csiszolt felület, simább animációk, jobb akadálymentesség\n• 34 nyelv és számos javítás\nKöszönjük, hogy a Weatherviót használod!',
  },

  ro: {
    title: 'Weathervio: Radar Meteo',
    short: 'Radar meteo live, prognoză pe ore și 15 zile, calitatea aerului și AI.',
    tagline: 'Prognoza care gândește înainte — radar live, AI și precizie profesională.',
    intro:
      'Weathervio transformă datele meteo brute în decizii pe care te poți baza. Prognoză hiperlocală pe ore și pe 15 zile, radar de ploaie animat pe tot ecranul, calitatea aerului și polen, alerte de vreme severă și un copilot AI care explică ce urmează să facă cerul — oriunde pe glob, în 34 de limbi, gratuit.',
    featuresHdr: 'TOT CE-ȚI POATE SPUNE CERUL',
    features: [
      'Radar meteo live — ploaie, nori, temperatură și vânt animate pe 8 stiluri de hartă',
      'Prognoză pe ore și 15 zile — precisă, hiperlocală, cu temperatura resimțită și șansa de ploaie',
      'Nowcast minut cu minut — „ploaie în 12 min”, exact acolo unde ești',
      'Copilot meteo AI — întreabă orice și primești un răspuns clar',
      'Calitatea aerului și polen — AQI (UE), tendință pe 24 h și prognoză polen pe 4 zile',
      'Alerte de vreme severă — avertizări oficiale + notificări inteligente',
      'Călătorii și explorare — găsește cea mai bună vreme în orașe, pe plaje și în stațiuni de schi',
      'Compară orașe — vezi două locuri față în față înainte să pleci',
      'Prognoze Pro — energie solară și eoliană, aviație, agricultură, risc de incendiu și furtună',
      'Climat istoric și perspectivă pe termen lung — recorduri și sezonul care vine',
      'Widget pe ecranul principal — vremea ta dintr-o privire, mereu actualizată',
      'Design frumos — interfață glassmorphism, mod luminos și întunecat, fundaluri care reacționează la vreme',
    ],
    globalHdr: 'CREAT PENTRU TOȚI, PESTE TOT',
    global: [
      'Acoperire mondială — milioane de locuri, de la capitală până la satul tău',
      '34 de limbi, cu suport complet pentru scrierea de la dreapta la stânga',
      '100 % gratuit — fără cont pentru a vedea vremea',
    ],
    privacy:
      'Confidențialitatea pe primul loc: doar locație aproximativă, fără urmărire, fără reclame care te urmăresc. Locația ta părăsește aplicația doar pentru a-ți aduce prognoza.',
    cta: 'Descarcă Weathervio și nu te mai lăsa surprins de cer.',
    keywords: [
      'vreme', 'radar meteo', 'prognoza meteo', 'radar ploaie', 'hartă meteo',
      'calitatea aerului', 'polen', 'vreme AI', 'widget vreme', 'alertă meteo',
      'vreme călătorie', 'prognoză 15 zile', 'radar live',
    ],
    changelog:
      'Noutăți în această versiune:\n• Nowcast de ploaie minut cu minut — vezi când începe și se oprește ploaia\n• Prognoze mai rapide și mai fiabile\n• Interfață rafinată, animații mai fluide, accesibilitate îmbunătățită\n• 34 de limbi și numeroase corecții\nMulțumim că folosești Weathervio!',
  },

  uk: {
    title: 'Weathervio: Радар погоди',
    short: 'Живий радар погоди, погодинний і 15-денний прогноз, якість повітря та ШІ.',
    tagline: 'Прогноз, що думає наперед — живий радар, ШІ й професійна точність.',
    intro:
      'Weathervio перетворює необроблені дані про погоду на рішення, на які можна покластися. Гіперлокальний погодинний і 15-денний прогноз, повноекранний анімований радар дощу, якість повітря та пилок, попередження про небезпечну погоду й ШІ-помічник, що пояснює, що зараз зробить небо — будь-де у світі, 34 мовами, безкоштовно.',
    featuresHdr: 'УСЕ, ЩО НЕБО МОЖЕ ВАМ РОЗПОВІСТИ',
    features: [
      'Живий радар погоди — анімовані дощ, хмари, температура й вітер у 8 стилях карти',
      'Погодинний і 15-денний прогноз — точний, гіперлокальний, з відчутною температурою та ймовірністю дощу',
      'Наукастинг щохвилини — «дощ за 12 хв» саме там, де ви стоїте',
      'ШІ-помічник погоди — запитайте будь-що й отримайте зрозумілу відповідь',
      'Якість повітря та пилок — AQI (ЄС), тренд за 24 год і прогноз пилку на 4 дні',
      'Попередження про небезпечну погоду — офіційні попередження + розумні push-сповіщення',
      'Подорожі та відкриття — знайдіть найкращу погоду в містах, на пляжах і гірськолижних курортах',
      'Порівняння міст — два місця поруч, перш ніж вирушати',
      'Прогнози Pro — сонце, вітроенергетика, авіація, сільське господарство, ризик пожеж і гроз',
      'Історичний клімат і довгостроковий прогноз — рекорди й прийдешній сезон',
      'Віджет на головному екрані — погода з першого погляду, завжди актуальна',
      'Гарний дизайн — інтерфейс glassmorphism, світла й темна теми, фони, що реагують на погоду',
    ],
    globalHdr: 'СТВОРЕНО ДЛЯ ВСІХ І СКРІЗЬ',
    global: [
      'Світове покриття — мільйони місць, від столиці до вашого села',
      '34 мови, з повною підтримкою письма справа наліво',
      '100 % безкоштовно — акаунт для перегляду погоди не потрібен',
    ],
    privacy:
      'Приватність передусім: лише приблизне розташування, без стеження, без реклами, що переслідує. Ваше розташування залишає застосунок лише для отримання прогнозу.',
    cta: 'Завантажте Weathervio — і небо більше не застане вас зненацька.',
    keywords: [
      'погода', 'радар погоди', 'прогноз погоди', 'радар дощу', 'карта погоди',
      'якість повітря', 'пилок', 'погода ШІ', 'віджет погоди', 'штормове попередження',
      'погода в подорожі', 'прогноз на 15 днів', 'живий радар',
    ],
    changelog:
      'Що нового в цій версії:\n• Похвилинний наукастинг дощу — видно, коли дощ почнеться й закінчиться\n• Швидші та надійніші прогнози\n• Відшліфований інтерфейс, плавніші анімації, краща доступність\n• 34 мови й багато виправлень\nДякуємо, що користуєтеся Weathervio!',
  },

  el: {
    title: 'Weathervio: Ραντάρ Καιρού',
    short: 'Ζωντανό ραντάρ καιρού, ωριαία & 15ήμερη πρόγνωση, ποιότητα αέρα & AI.',
    tagline: 'Η πρόγνωση που βλέπει ένα βήμα μπροστά — ζωντανό ραντάρ, AI και επαγγελματική ακρίβεια.',
    intro:
      'Το Weathervio μετατρέπει τα ακατέργαστα μετεωρολογικά δεδομένα σε αποφάσεις που εμπιστεύεσαι. Υπερτοπική ωριαία και 15ήμερη πρόγνωση, κινούμενο ραντάρ βροχής σε πλήρη οθόνη, ποιότητα αέρα και γύρη, προειδοποιήσεις για ακραία καιρικά φαινόμενα και έναν βοηθό AI που εξηγεί τι πρόκειται να κάνει ο ουρανός — οπουδήποτε στον κόσμο, σε 34 γλώσσες, δωρεάν.',
    featuresHdr: 'ΟΛΑ ΟΣΑ ΜΠΟΡΕΙ ΝΑ ΣΟΥ ΠΕΙ Ο ΟΥΡΑΝΟΣ',
    features: [
      'Ζωντανό ραντάρ καιρού — κινούμενη βροχή, σύννεφα, θερμοκρασία και άνεμος σε 8 στυλ χάρτη',
      'Ωριαία & 15ήμερη πρόγνωση — ακριβής, υπερτοπική, με αίσθηση θερμοκρασίας και πιθανότητα βροχής',
      'Πρόγνωση βροχής λεπτό προς λεπτό — «βροχή σε 12 λεπτά» ακριβώς εκεί που στέκεσαι',
      'Βοηθός καιρού AI — ρώτησε οτιδήποτε και πάρε μια σαφή απάντηση',
      'Ποιότητα αέρα & γύρη — AQI (ΕΕ), τάση 24 ωρών και πρόγνωση γύρης 4 ημερών',
      'Προειδοποιήσεις ακραίου καιρού — επίσημες προειδοποιήσεις + έξυπνες ειδοποιήσεις',
      'Ταξίδι & εξερεύνηση — βρες τον καλύτερο καιρό σε πόλεις, παραλίες και χιονοδρομικά',
      'Σύγκριση πόλεων — δύο μέρη δίπλα-δίπλα πριν ξεκινήσεις',
      'Προγνώσεις Pro — ηλιακή και αιολική ενέργεια, αεροπορία, γεωργία, κίνδυνος πυρκαγιάς και καταιγίδας',
      'Ιστορικό κλίμα & μακροπρόθεσμη προοπτική — ρεκόρ και η εποχή που έρχεται',
      'Widget αρχικής οθόνης — ο καιρός σου με μια ματιά, πάντα ενημερωμένος',
      'Όμορφος σχεδιασμός — περιβάλλον glassmorphism, φωτεινό & σκοτεινό, φόντα που αντιδρούν στον καιρό',
    ],
    globalHdr: 'ΦΤΙΑΓΜΕΝΟ ΓΙΑ ΟΛΟΥΣ, ΠΑΝΤΟΥ',
    global: [
      'Παγκόσμια κάλυψη — εκατομμύρια τοποθεσίες, από την πρωτεύουσα ως το χωριό σου',
      '34 γλώσσες, με πλήρη υποστήριξη γραφής από δεξιά προς αριστερά',
      '100 % δωρεάν — χωρίς λογαριασμό για να δεις τον καιρό',
    ],
    privacy:
      'Πρώτα η ιδιωτικότητα: μόνο κατά προσέγγιση τοποθεσία, χωρίς παρακολούθηση, χωρίς διαφημίσεις που σε ακολουθούν. Η τοποθεσία σου φεύγει από την εφαρμογή μόνο για να φέρει την πρόγνωσή σου.',
    cta: 'Κατέβασε το Weathervio και μη σε ξαφνιάσει ποτέ ξανά ο ουρανός.',
    keywords: [
      'καιρός', 'ραντάρ καιρού', 'πρόγνωση καιρού', 'ραντάρ βροχής', 'χάρτης καιρού',
      'ποιότητα αέρα', 'γύρη', 'καιρός AI', 'widget καιρού', 'προειδοποίηση καιρού',
      'καιρός ταξιδιού', 'πρόγνωση 15 ημερών', 'ζωντανό ραντάρ',
    ],
    changelog:
      'Τι νέο σε αυτή την έκδοση:\n• Πρόγνωση βροχής λεπτό προς λεπτό — δες πότε αρχίζει και σταματά η βροχή\n• Πιο γρήγορες, πιο αξιόπιστες προγνώσεις\n• Βελτιωμένο περιβάλλον, πιο ομαλές κινήσεις, καλύτερη προσβασιμότητα\n• 34 γλώσσες και πολλές διορθώσεις\nΕυχαριστούμε που χρησιμοποιείς το Weathervio!',
  },

  bg: {
    title: 'Weathervio: Радар за времето',
    short: 'Радар за времето на живо, почасова и 15-дневна прогноза, въздух и AI.',
    tagline: 'Прогнозата, която мисли напред – радар на живо, AI и професионална точност.',
    intro:
      'Weathervio превръща суровите метеорологични данни в решения, на които можете да разчитате. Хиперлокална почасова и 15-дневна прогноза, целоекранен анимиран радар за дъжд, качество на въздуха и полени, предупреждения за опасно време и AI помощник, който обяснява какво предстои да направи небето – навсякъде по света, на 34 езика, безплатно.',
    featuresHdr: 'ВСИЧКО, КОЕТО НЕБЕТО МОЖЕ ДА ВИ КАЖЕ',
    features: [
      'Радар за времето на живо – анимиран дъжд, облаци, температура и вятър в 8 стила на картата',
      'Почасова и 15-дневна прогноза – точна, хиперлокална, с усещане и вероятност за дъжд',
      'Прогноза за дъжд минута по минута – „дъжд след 12 мин“ точно там, където сте',
      'AI помощник за времето – попитайте каквото и да е и получете ясен отговор',
      'Качество на въздуха и полени – AQI (ЕС), 24-часова тенденция и 4-дневна прогноза за полени',
      'Предупреждения за опасно време – официални предупреждения + умни известия',
      'Пътуване и откриване – намерете най-доброто време в градове, на плажове и в ски курорти',
      'Сравнение на градове – две места едно до друго, преди да тръгнете',
      'Pro прогнози – слънчева, вятърна енергия, авиация, земеделие, риск от пожари и бури',
      'Исторически климат и дългосрочна прогноза – рекорди и предстоящият сезон',
      'Уиджет на началния екран – времето ви с един поглед, винаги актуално',
      'Красив дизайн – glassmorphism интерфейс, светъл и тъмен, фонове, реагиращи на времето',
    ],
    globalHdr: 'СЪЗДАДЕН ЗА ВСЕКИ, НАВСЯКЪДЕ',
    global: [
      'Световно покритие – милиони места, от столицата до вашето село',
      '34 езика, с пълна поддръжка на писане отдясно наляво',
      '100 % безплатно – не е нужен акаунт, за да видите времето',
    ],
    privacy:
      'Първо поверителността: само приблизително местоположение, без проследяване, без реклами, които ви преследват. Местоположението ви напуска приложението само за да зареди прогнозата.',
    cta: 'Изтеглете Weathervio и небето никога повече няма да ви изненада.',
    keywords: [
      'време', 'радар за времето', 'прогноза за времето', 'радар за дъжд', 'карта на времето',
      'качество на въздуха', 'полени', 'AI време', 'уиджет за времето', 'предупреждение за времето',
      'време за пътуване', '15-дневна прогноза', 'радар на живо',
    ],
    changelog:
      'Ново в тази версия:\n• Прогноза за дъжд минута по минута – вижте кога дъждът започва и спира\n• По-бързи и по-надеждни прогнози\n• Изчистен интерфейс, по-плавни анимации, по-добра достъпност\n• 34 езика и много поправки\nБлагодарим, че използвате Weathervio!',
  },

  fa: {
    title: 'Weathervio: رادار آب‌وهوا',
    short: 'رادار زندهٔ آب‌وهوا، پیش‌بینی ساعتی و ۱۵روزه، کیفیت هوا و هوش مصنوعی.',
    tagline: 'پیش‌بینی‌ای که آینده‌نگر است — رادار زنده، هوش مصنوعی و دقت حرفه‌ای.',
    intro:
      'Weathervio داده‌های خام هواشناسی را به تصمیم‌هایی تبدیل می‌کند که می‌توانید بر آن‌ها تکیه کنید. پیش‌بینی ساعتی و ۱۵روزهٔ فوق‌محلی، رادار باران متحرک تمام‌صفحه، کیفیت هوا و گرده، هشدارهای هوای شدید و یک دستیار هوش مصنوعی که توضیح می‌دهد آسمان چه خواهد کرد — در هر جای جهان، به ۳۴ زبان، رایگان.',
    featuresHdr: 'هر آنچه آسمان می‌تواند به شما بگوید',
    features: [
      'رادار زندهٔ آب‌وهوا — باران، ابر، دما و باد متحرک روی ۸ سبک نقشه',
      'پیش‌بینی ساعتی و ۱۵روزه — دقیق، فوق‌محلی، با دمای محسوس و احتمال باران',
      'پیش‌بینی لحظه‌ای دقیقه‌به‌دقیقه — «باران تا ۱۲ دقیقهٔ دیگر شروع می‌شود» دقیقاً همان‌جا که هستید',
      'دستیار هوشمند آب‌وهوا — هر چه می‌خواهید بپرسید و پاسخی روشن بگیرید',
      'کیفیت هوا و گرده — شاخص AQI (اتحادیهٔ اروپا)، روند ۲۴ساعته و پیش‌بینی ۴روزهٔ گرده',
      'هشدارهای هوای شدید — هشدارهای رسمی + اعلان‌های هوشمند',
      'سفر و کاوش — بهترین آب‌وهوا را در شهرها، سواحل و پیست‌های اسکی بیابید',
      'مقایسهٔ شهرها — دو مکان کنار هم پیش از حرکت',
      'پیش‌بینی‌های Pro — خورشیدی، بادی، هوانوردی، کشاورزی، خطر آتش‌سوزی و توفان',
      'اقلیم تاریخی و چشم‌انداز بلندمدت — رکوردها و فصل پیشِ رو',
      'ابزارک صفحهٔ اصلی — آب‌وهوای شما در یک نگاه، همیشه به‌روز',
      'طراحی زیبا — رابط شیشه‌ای، روشن و تیره، پس‌زمینه‌های واکنش‌گر به هوا',
    ],
    globalHdr: 'ساخته‌شده برای همه، همه‌جا',
    global: [
      'پوشش جهانی — میلیون‌ها مکان، از پایتخت تا روستای شما',
      '۳۴ زبان، با پشتیبانی کامل از نگارش راست‌به‌چپ',
      '۱۰۰٪ رایگان — برای دیدن هوا نیازی به حساب نیست',
    ],
    privacy:
      'حریم خصوصی در اولویت: تنها موقعیت تقریبی، بدون ردیابی، بدون تبلیغاتی که دنبالتان بیایند. موقعیت شما فقط برای دریافت پیش‌بینی از برنامه خارج می‌شود.',
    cta: 'Weathervio را دانلود کنید و دیگر هرگز از آسمان غافلگیر نشوید.',
    keywords: [
      'آب و هوا', 'رادار آب و هوا', 'پیش‌بینی آب و هوا', 'رادار باران', 'نقشهٔ آب و هوا',
      'کیفیت هوا', 'گرده', 'آب و هوای هوش مصنوعی', 'ابزارک آب و هوا', 'هشدار آب و هوا',
      'آب و هوای سفر', 'پیش‌بینی ۱۵ روزه', 'رادار زنده',
    ],
    changelog:
      'تازه‌های این نسخه:\n• پیش‌بینی لحظه‌ای باران دقیقه‌به‌دقیقه — ببینید باران کی شروع و کی تمام می‌شود\n• پیش‌بینی‌های سریع‌تر و پایدارتر\n• رابط بهبودیافته، حرکت‌های نرم‌تر، دسترسی‌پذیری بهتر\n• ۳۴ زبان و اصلاحات فراوان\nاز اینکه از Weathervio استفاده می‌کنید سپاسگزاریم!',
  },

  hr: {
    title: 'Weathervio: Radar vremena',
    short: 'Radar vremena uživo, satna i 15-dnevna prognoza, kvaliteta zraka i AI.',
    tagline: 'Prognoza koja misli unaprijed – radar uživo, AI i profesionalna preciznost.',
    intro:
      'Weathervio pretvara sirove meteorološke podatke u odluke na koje se možete osloniti. Hiperlokalna satna i 15-dnevna prognoza, animirani radar kiše preko cijelog zaslona, kvaliteta zraka i pelud, upozorenja na nevrijeme i AI pomoćnik koji objašnjava što nebo namjerava – bilo gdje na svijetu, na 34 jezika, besplatno.',
    featuresHdr: 'SVE ŠTO VAM NEBO MOŽE REĆI',
    features: [
      'Radar vremena uživo – animirana kiša, oblaci, temperatura i vjetar u 8 stilova karte',
      'Satna i 15-dnevna prognoza – precizna, hiperlokalna, s osjetom topline i vjerojatnošću kiše',
      'Prognoza kiše iz minute u minutu – „kiša za 12 min“ točno ondje gdje stojite',
      'AI pomoćnik za vrijeme – pitajte bilo što i dobijte jasan odgovor',
      'Kvaliteta zraka i pelud – AQI (EU), 24-satni trend i 4-dnevna prognoza peluda',
      'Upozorenja na nevrijeme – službena upozorenja + pametne obavijesti',
      'Putovanja i istraživanje – pronađite najbolje vrijeme u gradovima, na plažama i skijalištima',
      'Usporedba gradova – dva mjesta jedno uz drugo prije polaska',
      'Pro prognoze – solarna energija i energija vjetra, zrakoplovstvo, poljoprivreda, rizik od požara i oluje',
      'Povijesna klima i dugoročna prognoza – rekordi i nadolazeća sezona',
      'Widget na početnom zaslonu – vaše vrijeme na prvi pogled, uvijek aktualno',
      'Lijep dizajn – glassmorphism sučelje, svijetlo i tamno, pozadine koje reagiraju na vrijeme',
    ],
    globalHdr: 'STVORENO ZA SVE, POSVUDA',
    global: [
      'Svjetska pokrivenost – milijuni mjesta, od glavnog grada do vašeg sela',
      '34 jezika, s punom podrškom za pisanje zdesna nalijevo',
      '100 % besplatno – bez računa za provjeru vremena',
    ],
    privacy:
      'Privatnost na prvom mjestu: samo približna lokacija, bez praćenja, bez oglasa koji vas prate. Vaša lokacija napušta aplikaciju samo radi dohvaćanja prognoze.',
    cta: 'Preuzmite Weathervio i neka vas nebo više nikad ne iznenadi.',
    keywords: [
      'vrijeme', 'radar vremena', 'prognoza vremena', 'radar kiše', 'karta vremena',
      'kvaliteta zraka', 'pelud', 'AI vrijeme', 'widget vremena', 'upozorenje na nevrijeme',
      'vrijeme za putovanje', '15-dnevna prognoza', 'radar uživo',
    ],
    changelog:
      'Novo u ovoj verziji:\n• Prognoza kiše iz minute u minutu – vidite kada kiša počinje i prestaje\n• Brže i pouzdanije prognoze\n• Dotjerano sučelje, glađe animacije, bolja pristupačnost\n• 34 jezika i mnogo ispravaka\nHvala što koristite Weathervio!',
  },

  sl: {
    title: 'Weathervio: Vremenski radar',
    short: 'Vremenski radar v živo, urna in 15-dnevna napoved, kakovost zraka in AI.',
    tagline: 'Napoved, ki misli vnaprej – radar v živo, AI in profesionalna natančnost.',
    intro:
      'Weathervio surove vremenske podatke spremeni v odločitve, na katere se lahko zanesete. Hiperlokalna urna in 15-dnevna napoved, celozaslonski animirani radar dežja, kakovost zraka in cvetni prah, opozorila pred hudim vremenom in pomočnik AI, ki pojasni, kaj namerava nebo – kjer koli na svetu, v 34 jezikih, brezplačno.',
    featuresHdr: 'VSE, KAR VAM LAHKO POVE NEBO',
    features: [
      'Vremenski radar v živo – animiran dež, oblaki, temperatura in veter v 8 slogih zemljevida',
      'Urna in 15-dnevna napoved – natančna, hiperlokalna, z občutkom in verjetnostjo dežja',
      'Napoved padavin iz minute v minuto – „dež čez 12 min“ točno tam, kjer stojite',
      'Vremenski pomočnik AI – vprašajte kar koli in dobite jasen odgovor',
      'Kakovost zraka in cvetni prah – AQI (EU), 24-urni trend in 4-dnevna napoved cvetnega prahu',
      'Opozorila pred hudim vremenom – uradna opozorila + pametna obvestila',
      'Potovanja in raziskovanje – poiščite najboljše vreme v mestih, na plažah in smučiščih',
      'Primerjava mest – dva kraja drug ob drugem, preden se odpravite',
      'Pro napovedi – sonce, vetrna energija, letalstvo, kmetijstvo, tveganje požara in neviht',
      'Zgodovinsko podnebje in dolgoročni obeti – rekordi in prihajajoča sezona',
      'Pripomoček na začetnem zaslonu – vaše vreme na prvi pogled, vedno posodobljeno',
      'Lep dizajn – vmesnik glassmorphism, svetlo in temno, ozadja, ki se odzivajo na vreme',
    ],
    globalHdr: 'USTVARJENO ZA VSE, POVSOD',
    global: [
      'Svetovna pokritost – milijoni krajev, od prestolnice do vaše vasi',
      '34 jezikov, s polno podporo pisanju od desne proti levi',
      '100 % brezplačno – za ogled vremena ni potreben račun',
    ],
    privacy:
      'Najprej zasebnost: le približna lokacija, brez sledenja, brez oglasov, ki vam sledijo. Vaša lokacija zapusti aplikacijo le za pridobitev napovedi.',
    cta: 'Prenesite Weathervio in naj vas nebo nikoli več ne preseneti.',
    keywords: [
      'vreme', 'vremenski radar', 'vremenska napoved', 'radar dežja', 'zemljevid vremena',
      'kakovost zraka', 'cvetni prah', 'AI vreme', 'vremenski pripomoček', 'opozorilo o vremenu',
      'vreme za potovanje', '15-dnevna napoved', 'radar v živo',
    ],
    changelog:
      'Novo v tej različici:\n• Napoved dežja iz minute v minuto – poglejte, kdaj se dež začne in kdaj preneha\n• Hitrejše in zanesljivejše napovedi\n• Izpiljen vmesnik, tekočejše animacije, boljša dostopnost\n• 34 jezikov in številni popravki\nHvala, ker uporabljate Weathervio!',
  },

  lt: {
    title: 'Weathervio: Orų radaras',
    short: 'Tiesioginis orų radaras, valandinė ir 15 d. prognozė, oro kokybė ir DI.',
    tagline: 'Prognozė, kuri mąsto į priekį – tiesioginis radaras, DI ir profesionalus tikslumas.',
    intro:
      'Weathervio neapdorotus orų duomenis paverčia sprendimais, kuriais galite pasitikėti. Hiperlokali valandinė ir 15 dienų prognozė, viso ekrano animuotas lietaus radaras, oro kokybė ir žiedadulkės, pavojingų orų įspėjimai ir DI pagalbininkas, paaiškinantis, ką dangus ketina daryti – bet kur pasaulyje, 34 kalbomis, nemokamai.',
    featuresHdr: 'VISKAS, KĄ DANGUS GALI JUMS PASAKYTI',
    features: [
      'Tiesioginis orų radaras – animuotas lietus, debesys, temperatūra ir vėjas 8 žemėlapio stiliais',
      'Valandinė ir 15 dienų prognozė – tiksli, hiperlokali, su juntama temperatūra ir lietaus tikimybe',
      'Lietaus prognozė kas minutę – „lietus po 12 min“ būtent ten, kur stovite',
      'DI orų pagalbininkas – klauskite bet ko ir gaukite aiškų atsakymą',
      'Oro kokybė ir žiedadulkės – AQI (ES), 24 val. tendencija ir 4 dienų žiedadulkių prognozė',
      'Pavojingų orų įspėjimai – oficialūs įspėjimai + išmanieji pranešimai',
      'Kelionės ir tyrinėjimas – raskite geriausius orus miestuose, paplūdimiuose ir slidinėjimo kurortuose',
      'Palyginkite miestus – dvi vietos greta prieš išvykstant',
      'Pro prognozės – saulės ir vėjo energija, aviacija, žemės ūkis, gaisrų ir audrų rizika',
      'Istorinis klimatas ir ilgalaikė perspektyva – rekordai ir ateinantis sezonas',
      'Pradžios ekrano valdiklis – jūsų orai vienu žvilgsniu, visada naujausi',
      'Gražus dizainas – glassmorphism sąsaja, šviesi ir tamsi, į orus reaguojantys fonai',
    ],
    globalHdr: 'SUKURTA VISIEMS IR VISUR',
    global: [
      'Pasaulinė aprėptis – milijonai vietų, nuo sostinės iki jūsų kaimo',
      '34 kalbos, su visišku rašymo iš dešinės į kairę palaikymu',
      '100 % nemokama – orams peržiūrėti paskyros nereikia',
    ],
    privacy:
      'Pirmiausia privatumas: tik apytikslė vieta, jokio sekimo, jokių jus persekiojančių reklamų. Jūsų vieta palieka programėlę tik prognozei gauti.',
    cta: 'Atsisiųskite Weathervio ir orai daugiau niekada jūsų neužklups netikėtai.',
    keywords: [
      'orai', 'orų radaras', 'orų prognozė', 'lietaus radaras', 'orų žemėlapis',
      'oro kokybė', 'žiedadulkės', 'DI orai', 'orų valdiklis', 'orų įspėjimas',
      'kelionių orai', '15 dienų prognozė', 'tiesioginis radaras',
    ],
    changelog:
      'Kas nauja šioje versijoje:\n• Lietaus prognozė kas minutę – matykite, kada lietus prasideda ir baigiasi\n• Greitesnės ir patikimesnės prognozės\n• Patobulinta sąsaja, sklandesnės animacijos, geresnis prieinamumas\n• 34 kalbos ir daug pataisymų\nAčiū, kad naudojate Weathervio!',
  },

  lv: {
    title: 'Weathervio: Laika radars',
    short: 'Tiešraides laika radars, stundu un 15 dienu prognoze, gaisa kvalitāte, MI.',
    tagline: 'Prognoze, kas domā uz priekšu – tiešraides radars, MI un profesionāla precizitāte.',
    intro:
      'Weathervio pārvērš neapstrādātus laikapstākļu datus lēmumos, pēc kuriem varat rīkoties. Hiperlokāla stundu un 15 dienu prognoze, pilnekrāna animēts lietus radars, gaisa kvalitāte un ziedputekšņi, bīstamu laikapstākļu brīdinājumi un MI palīgs, kas paskaidro, ko debesis grasās darīt – jebkur pasaulē, 34 valodās, bez maksas.',
    featuresHdr: 'VISS, KO DEBESIS VAR JUMS PATEIKT',
    features: [
      'Tiešraides laika radars – animēts lietus, mākoņi, temperatūra un vējš 8 kartes stilos',
      'Stundu un 15 dienu prognoze – precīza, hiperlokāla, ar sajūtu temperatūru un lietus varbūtību',
      'Tūlītprognoze minūti pēc minūtes – „lietus pēc 12 min“ tieši tur, kur stāvat',
      'MI laika palīgs – jautājiet jebko un saņemiet skaidru atbildi',
      'Gaisa kvalitāte un ziedputekšņi – AQI (ES), 24 stundu tendence un 4 dienu ziedputekšņu prognoze',
      'Bīstamu laikapstākļu brīdinājumi – oficiāli brīdinājumi + viedie paziņojumi',
      'Ceļojumi un izpēte – atrodiet labākos laikapstākļus pilsētās, pludmalēs un slēpošanas kūrortos',
      'Salīdziniet pilsētas – divas vietas blakus pirms došanās ceļā',
      'Pro prognozes – saule, vēja enerģija, aviācija, lauksaimniecība, ugunsgrēku un vētru risks',
      'Vēsturiskais klimats un ilgtermiņa prognoze – tendences, rekordi un gaidāmā sezona',
      'Sākuma ekrāna logrīks – jūsu laikapstākļi vienā acu uzmetienā, vienmēr aktuāli',
      'Skaists dizains – glassmorphism saskarne, gaišs un tumšs, uz laiku reaģējoši foni',
    ],
    globalHdr: 'RADĪTS IKVIENAM, VISUR',
    global: [
      'Pasaules mēroga pārklājums – miljoniem vietu, no galvaspilsētas līdz jūsu ciematam',
      '34 valodas, ieskaitot pilnu atbalstu rakstībai no labās uz kreiso',
      '100 % bez maksas – laikapstākļu skatīšanai konts nav vajadzīgs',
    ],
    privacy:
      'Privātums pirmajā vietā: tikai aptuvena atrašanās vieta, bez izsekošanas, bez reklāmām, kas jums seko. Jūsu atrašanās vieta pamet lietotni tikai prognozes iegūšanai.',
    cta: 'Lejupielādējiet Weathervio, un debesis jūs vairs nekad nepārsteigs.',
    keywords: [
      'laikapstākļi', 'laika radars', 'laika prognoze', 'lietus radars', 'laika karte',
      'gaisa kvalitāte', 'ziedputekšņi', 'MI laiks', 'laika logrīks', 'laika brīdinājums',
      'ceļojumu laiks', '15 dienu prognoze', 'tiešraides radars',
    ],
    changelog:
      'Jaunumi šajā versijā:\n• Lietus tūlītprognoze minūti pēc minūtes – redziet, kad lietus sākas un beidzas\n• Ātrākas un uzticamākas prognozes\n• Uzlabota saskarne, plūstošākas animācijas, labāka pieejamība\n• 34 valodas un daudz labojumu\nPaldies, ka izmantojat Weathervio!',
  },

  et: {
    title: 'Weathervio: Ilmaradar',
    short: 'Reaalajas ilmaradar, tunni- ja 15 päeva prognoos, õhukvaliteet ja TI.',
    tagline: 'Prognoos, mis mõtleb ette – reaalajas radar, tehisintellekt ja professionaalne täpsus.',
    intro:
      'Weathervio muudab toored ilmaandmed otsusteks, mille järgi saad tegutseda. Hüperlokaalne tunni- ja 15 päeva prognoos, täisekraani animeeritud vihmaradar, õhukvaliteet ja õietolm, ohtliku ilma hoiatused ning tehisintellekti abiline, kes selgitab, mida taevas kohe tegema hakkab – kõikjal maailmas, 34 keeles, tasuta.',
    featuresHdr: 'KÕIK, MIDA TAEVAS SULLE ÖELDA SAAB',
    features: [
      'Reaalajas ilmaradar – animeeritud vihm, pilved, temperatuur ja tuul 8 kaardistiilis',
      'Tunni- ja 15 päeva prognoos – täpne, hüperlokaalne, tajutava temperatuuri ja vihmatõenäosusega',
      'Minutitäpsusega lähiprognoos – „vihm 12 min pärast“ just seal, kus seisad',
      'Tehisintellekti ilmaabiline – küsi mida tahes ja saa selge vastus',
      'Õhukvaliteet ja õietolm – AQI (EL), 24 tunni trend ja 4 päeva õietolmuprognoos',
      'Ohtliku ilma hoiatused – ametlikud hoiatused + nutikad teavitused',
      'Reisimine ja avastamine – leia parim ilm linnades, randades ja suusakuurortides',
      'Võrdle linnu – kaks kohta kõrvuti enne teeleasumist',
      'Pro-prognoosid – päikese- ja tuuleenergia, lennundus, põllumajandus, tulekahju- ja tormirisk',
      'Ajalooline kliima ja pikaajaline väljavaade – rekordid ja saabuv hooaeg',
      'Avakuva vidin – sinu ilm ühe pilguga, alati värske',
      'Ilus disain – glassmorphism-liides, hele ja tume, ilmale reageerivad taustad',
    ],
    globalHdr: 'LOODUD KÕIGILE, KÕIKJAL',
    global: [
      'Ülemaailmne katvus – miljoneid kohti, pealinnast sinu külani',
      '34 keelt, täieliku paremalt vasakule kirja toega',
      '100 % tasuta – ilma vaatamiseks pole kontot vaja',
    ],
    privacy:
      'Privaatsus ennekõike: ainult ligikaudne asukoht, jälgimiseta, ilma jälitavate reklaamideta. Sinu asukoht lahkub rakendusest ainult prognoosi toomiseks.',
    cta: 'Laadi Weathervio alla ja ära lase taeval end enam kunagi üllatada.',
    keywords: [
      'ilm', 'ilmaradar', 'ilmaprognoos', 'vihmaradar', 'ilmakaart',
      'õhukvaliteet', 'õietolm', 'TI ilm', 'ilmavidin', 'ilmahoiatus',
      'reisiilm', '15 päeva prognoos', 'otseradar',
    ],
    changelog:
      'Selle versiooni uuendused:\n• Minutitäpsusega vihma lähiprognoos – näe, millal vihm algab ja lõpeb\n• Kiiremad ja töökindlamad prognoosid\n• Viimistletud liides, sujuvamad animatsioonid, parem ligipääsetavus\n• 34 keelt ja palju parandusi\nAitäh, et kasutad Weatherviot!',
  },

  ca: {
    title: 'Weathervio: Radar del Temps',
    short: 'Radar del temps en directe, previsió horària i a 15 dies, aire i temps amb IA.',
    tagline: 'La previsió que pensa per endavant — radar en directe, IA i precisió professional.',
    intro:
      'Weathervio converteix les dades meteorològiques en brut en decisions en què pots confiar. Previsió horària i a 15 dies hiperlocal, radar de pluja animat a pantalla completa, qualitat de l\'aire i pol·len, alertes de temps sever i un copilot d\'IA que explica què està a punt de fer el cel — arreu del món, en 34 idiomes, gratis.',
    featuresHdr: 'TOT EL QUE EL CEL ET POT DIR',
    features: [
      'Radar del temps en directe — pluja, núvols, temperatura i vent animats en 8 estils de mapa',
      'Previsió horària i a 15 dies — precisa, hiperlocal, amb sensació tèrmica i probabilitat de pluja',
      'Predicció immediata minut a minut — «pluja d\'aquí a 12 min», just on ets',
      'Copilot del temps amb IA — pregunta el que vulguis i obtén una resposta clara',
      'Qualitat de l\'aire i pol·len — AQI (UE), tendència de 24 h i previsió de pol·len a 4 dies',
      'Alertes de temps sever — avisos oficials + notificacions intel·ligents',
      'Viatjar i explorar — troba el millor temps a ciutats, platges i estacions d\'esquí',
      'Compara ciutats — dos llocs de costat abans de sortir',
      'Previsions Pro — solar, eòlica, aviació, agricultura, risc d\'incendi i tempesta',
      'Clima històric i perspectiva a llarg termini — rècords i la temporada que ve',
      'Widget a la pantalla d\'inici — el teu temps d\'un cop d\'ull, sempre actualitzat',
      'Disseny bonic — interfície glassmorphism, clar i fosc, fons que reaccionen al temps',
    ],
    globalHdr: 'FET PER A TOTHOM, ARREU',
    global: [
      'Cobertura mundial — milions de llocs, de la capital al teu poble',
      '34 idiomes, amb suport complet per a l\'escriptura de dreta a esquerra',
      '100 % gratis — sense compte per consultar el temps',
    ],
    privacy:
      'Primer la privadesa: només ubicació aproximada, sense seguiment, sense anuncis que et persegueixin. La teva ubicació només surt de l\'app per obtenir la previsió.',
    cta: 'Baixa Weathervio i no tornis a endur-te cap sorpresa del cel.',
    keywords: [
      'temps', 'radar del temps', 'previsió del temps', 'radar de pluja', 'mapa del temps',
      'qualitat de l\'aire', 'pol·len', 'temps IA', 'widget del temps', 'alerta meteorològica',
      'temps per viatjar', 'previsió 15 dies', 'radar en directe',
    ],
    changelog:
      'Novetats d\'aquesta versió:\n• Predicció immediata de pluja minut a minut — mira quan comença i s\'atura la pluja\n• Previsions més ràpides i fiables\n• Interfície refinada, animacions més suaus, millor accessibilitat\n• 34 idiomes i moltes correccions\nGràcies per fer servir Weathervio!',
  },
};
