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
    tagline: 'Die Vorhersage, die mitdenkt — Live-Radar, KI-Einblick, Profi-Genauigkeit.',
    intro:
      'Weathervio macht aus rohen Wetterdaten Entscheidungen, auf die du dich verlassen kannst. Hyperlokale Stunden- und 15-Tage-Vorhersage, ein bildschirmfüllendes animiertes Regenradar, Luftqualität und Pollen, Unwetterwarnungen und ein KI-Copilot, der erklärt, was der Himmel als Nächstes vorhat — überall auf der Welt, in 34 Sprachen, kostenlos.',
    featuresHdr: 'ALLES, WAS DER HIMMEL DIR SAGEN KANN',
    features: [
      'Live-Wetterradar — animierter Regen, Wolken, Temperatur & Wind auf 8 Kartenstilen',
      'Stunden- & 15-Tage-Vorhersage — präzise, hyperlokal, mit gefühlter Temperatur & Regenwahrscheinlichkeit',
      'Minutengenauer Nowcast — „Regen beginnt in 12 Min." genau an deinem Standort',
      'KI-Wetter-Copilot — frag alles, erhalte eine klare, menschliche Antwort',
      'Luftqualität & Pollen — EU-AQI, 24-Stunden-Trend und 4-Tage-Pollenausblick',
      'Unwetterwarnungen — amtliche Warnungen + smarte Push-Benachrichtigungen',
      'Reisen & Entdecken — bestes Wetter in Städten, an Stränden und in Skigebieten finden',
      'Städte vergleichen — zwei Orte nebeneinander sehen, bevor du losfährst',
      'Profi-Vorhersagen — Solar, Windenergie, Luftfahrt, Landwirtschaft, Brand- & Sturmrisiko',
      'Klima-Historie & Langfrist-Ausblick — Trends, Rekorde und die kommende Saison',
      'Startbildschirm-Widget — dein Wetter auf einen Blick, immer aktuell',
      'Schön gestaltet — Glasmorphismus-UI, hell & dunkel, wetterreaktive Hintergründe',
    ],
    globalHdr: 'FÜR ALLE, ÜBERALL GEMACHT',
    global: [
      'Weltweite Abdeckung — Millionen Orte, von der Hauptstadt bis zu deinem Dorf',
      '34 Sprachen, inklusive vollständiger Rechts-nach-links-Unterstützung',
      '100 % kostenlos — kein Konto nötig, um das Wetter zu prüfen',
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
      'Neu in dieser Version:\n• Minutengenauer Regen-Nowcast — sieh genau, wann Regen beginnt und aufhört\n• Schnellere, robustere Vorhersagen mit smarteren Wiederholungen\n• Verfeinerte Glas-Oberfläche, flüssigere Animationen, bessere Barrierefreiheit\n• 34 Sprachen und zahlreiche Fehlerbehebungen\nDanke, dass du Weathervio nutzt!',
  },

  fr: {
    title: 'Weathervio : Radar Météo',
    short: 'Radar météo en direct, prévisions horaires & 15 j, qualité de l’air & IA.',
    tagline: 'La météo qui anticipe — radar en direct, IA et précision professionnelle.',
    intro:
      'Weathervio transforme les données météo brutes en décisions concrètes. Prévisions horaires et sur 15 jours hyper-locales, radar de pluie animé plein écran, qualité de l’air et pollen, alertes d’intempéries et un copilote IA qui explique ce que le ciel s’apprête à faire — partout dans le monde, en 34 langues, gratuitement.',
    featuresHdr: 'TOUT CE QUE LE CIEL PEUT VOUS DIRE',
    features: [
      'Radar météo en direct — pluie, nuages, température et vent animés sur 8 styles de carte',
      'Prévisions horaires & 15 jours — précises, hyper-locales, avec ressenti et risque de pluie',
      'Nowcast à la minute — « pluie dans 12 min », exactement là où vous êtes',
      'Copilote météo IA — posez n’importe quelle question, obtenez une réponse claire',
      'Qualité de l’air & pollen — indice AQI (UE), tendance sur 24 h et prévision pollen sur 4 jours',
      'Alertes d’intempéries — avertissements officiels + notifications push intelligentes',
      'Voyage & exploration — trouvez la meilleure météo : villes, plages et stations de ski',
      'Comparer des villes — deux lieux côte à côte avant de partir',
      'Prévisions Pro — solaire, éolien, aviation, agriculture, risque incendie & orage',
      'Climat historique & tendance longue durée — records et saison à venir',
      'Widget d’écran d’accueil — votre météo en un coup d’œil, toujours à jour',
      'Un design soigné — interface glassmorphism, clair & sombre, fonds réactifs à la météo',
    ],
    globalHdr: 'CONÇU POUR TOUS, PARTOUT',
    global: [
      'Couverture mondiale — des millions de lieux, de la capitale à votre village',
      '34 langues, avec prise en charge complète de l’écriture de droite à gauche',
      '100 % gratuit — aucun compte requis pour consulter la météo',
    ],
    privacy:
      'La confidentialité d’abord : localisation approximative uniquement, aucun suivi, aucune publicité qui vous poursuit. Votre position ne quitte l’app que pour récupérer votre prévision.',
    cta: 'Téléchargez Weathervio et ne soyez plus jamais surpris par le ciel.',
    keywords: [
      'météo', 'radar météo', 'prévisions météo', 'radar pluie', 'carte météo',
      'qualité de l’air', 'pollen', 'météo IA', 'widget météo', 'alerte intempéries',
      'météo voyage', 'prévision 15 jours', 'radar en direct',
    ],
    changelog:
      'Nouveautés de cette version :\n• Nowcast pluie à la minute — voyez quand la pluie commence et s’arrête\n• Prévisions plus rapides et plus fiables\n• Interface affinée, animations plus fluides, meilleure accessibilité\n• 34 langues et de nombreuses corrections\nMerci d’utiliser Weathervio !',
  },

  es: {
    title: 'Weathervio: Radar del Tiempo',
    short: 'Radar del tiempo en vivo, pronóstico por horas y 15 días, aire y clima con IA.',
    tagline: 'El pronóstico que se adelanta — radar en vivo, IA y precisión profesional.',
    intro:
      'Weathervio convierte los datos meteorológicos en decisiones que puedes tomar. Pronóstico por horas y a 15 días hiperlocal, radar de lluvia animado a pantalla completa, calidad del aire y polen, alertas de fenómenos severos y un copiloto de IA que explica lo que va a hacer el cielo — en todo el mundo, en 34 idiomas, gratis.',
    featuresHdr: 'TODO LO QUE EL CIELO PUEDE DECIRTE',
    features: [
      'Radar del tiempo en vivo — lluvia, nubes, temperatura y viento animados en 8 estilos de mapa',
      'Pronóstico por horas y 15 días — preciso, hiperlocal, con sensación térmica y probabilidad de lluvia',
      'Nowcast al minuto — «lluvia en 12 min», justo donde estás',
      'Copiloto del tiempo con IA — pregunta lo que quieras y obtén una respuesta clara',
      'Calidad del aire y polen — AQI (UE), tendencia de 24 h y previsión de polen a 4 días',
      'Alertas de fenómenos severos — avisos oficiales + notificaciones push inteligentes',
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
      '100 % gratis — sin cuenta para consultar el tiempo',
    ],
    privacy:
      'Privacidad primero: solo ubicación aproximada, sin rastreo, sin anuncios que te persiguen. Tu ubicación solo sale de la app para obtener tu pronóstico.',
    cta: 'Descarga Weathervio y no vuelvas a sorprenderte con el cielo.',
    keywords: [
      'tiempo', 'radar del tiempo', 'pronóstico del tiempo', 'radar de lluvia', 'mapa del tiempo',
      'calidad del aire', 'polen', 'clima IA', 'widget del tiempo', 'alerta meteorológica',
      'tiempo viaje', 'pronóstico 15 días', 'radar en vivo',
    ],
    changelog:
      'Novedades de esta versión:\n• Nowcast de lluvia al minuto — mira cuándo empieza y termina la lluvia\n• Pronósticos más rápidos y fiables\n• Interfaz refinada, animaciones más suaves, mejor accesibilidad\n• 34 idiomas y muchas correcciones\n¡Gracias por usar Weathervio!',
  },

  it: {
    title: 'Weathervio: Radar Meteo',
    short: 'Radar meteo live, previsioni orarie e a 15 giorni, qualità dell’aria e IA.',
    tagline: 'Le previsioni che anticipano — radar live, IA e precisione professionale.',
    intro:
      'Weathervio trasforma i dati meteo grezzi in decisioni concrete. Previsioni orarie e a 15 giorni iperlocali, radar della pioggia animato a schermo intero, qualità dell’aria e pollini, allerte meteo e un copilota IA che spiega cosa sta per fare il cielo — ovunque nel mondo, in 34 lingue, gratis.',
    featuresHdr: 'TUTTO QUELLO CHE IL CIELO PUÒ DIRTI',
    features: [
      'Radar meteo live — pioggia, nuvole, temperatura e vento animati su 8 stili di mappa',
      'Previsioni orarie e a 15 giorni — precise, iperlocali, con temperatura percepita e probabilità di pioggia',
      'Nowcast al minuto — «pioggia tra 12 min», proprio dove sei',
      'Copilota meteo IA — chiedi qualsiasi cosa e ottieni una risposta chiara',
      'Qualità dell’aria e pollini — AQI (UE), andamento 24 h e previsione pollini a 4 giorni',
      'Allerte meteo — avvisi ufficiali + notifiche push intelligenti',
      'Viaggi ed esplorazione — trova il meteo migliore tra città, spiagge e piste da sci',
      'Confronta città — due luoghi affiancati prima di partire',
      'Previsioni Pro — solare, eolico, aviazione, agricoltura, rischio incendi e temporali',
      'Clima storico e tendenza a lungo termine — record e la stagione in arrivo',
      'Widget nella schermata Home — il tuo meteo a colpo d’occhio, sempre aggiornato',
      'Design curato — interfaccia glassmorphism, chiaro e scuro, sfondi che reagiscono al meteo',
    ],
    globalHdr: 'PENSATO PER TUTTI, OVUNQUE',
    global: [
      'Copertura mondiale — milioni di luoghi, dalla capitale al tuo paese',
      '34 lingue, con pieno supporto per la scrittura da destra a sinistra',
      '100% gratis — nessun account per controllare il meteo',
    ],
    privacy:
      'Privacy prima di tutto: solo posizione approssimativa, nessun tracciamento, nessuna pubblicità che ti insegue. La tua posizione lascia l’app solo per scaricare le previsioni.',
    cta: 'Scarica Weathervio e non farti più sorprendere dal cielo.',
    keywords: [
      'meteo', 'radar meteo', 'previsioni meteo', 'radar pioggia', 'mappa meteo',
      'qualità dell’aria', 'pollini', 'meteo IA', 'widget meteo', 'allerta meteo',
      'meteo viaggio', 'previsioni 15 giorni', 'radar live',
    ],
    changelog:
      'Novità di questa versione:\n• Nowcast pioggia al minuto — vedi quando inizia e finisce la pioggia\n• Previsioni più veloci e affidabili\n• Interfaccia rifinita, animazioni più fluide, migliore accessibilità\n• 34 lingue e molte correzioni\nGrazie per usare Weathervio!',
  },

  pt: {
    title: 'Weathervio: Radar Meteo',
    short: 'Radar meteorológico ao vivo, previsão horária e 15 dias, ar e clima com IA.',
    tagline: 'A previsão que se antecipa — radar ao vivo, IA e precisão profissional.',
    intro:
      'O Weathervio transforma dados meteorológicos em decisões concretas. Previsão horária e a 15 dias hiperlocal, radar de chuva animado em ecrã inteiro, qualidade do ar e pólen, alertas de tempo severo e um copiloto de IA que explica o que o céu vai fazer — em todo o mundo, em 34 idiomas, grátis.',
    featuresHdr: 'TUDO O QUE O CÉU LHE PODE DIZER',
    features: [
      'Radar meteorológico ao vivo — chuva, nuvens, temperatura e vento animados em 8 estilos de mapa',
      'Previsão horária e 15 dias — precisa, hiperlocal, com sensação térmica e probabilidade de chuva',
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
      '100% grátis — sem conta para consultar o tempo',
    ],
    privacy:
      'Privacidade em primeiro lugar: apenas localização aproximada, sem rastreio, sem anúncios que o perseguem. A sua localização só sai da app para obter a previsão.',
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
    tagline: 'De weersverwachting die vooruitdenkt — live radar, AI en pro-nauwkeurigheid.',
    intro:
      'Weathervio maakt van ruwe weerdata beslissingen waar je op kunt bouwen. Hyperlokale uur- en 15-daagse verwachting, een schermvullende geanimeerde regenradar, luchtkwaliteit en pollen, waarschuwingen voor zwaar weer en een AI-copiloot die uitlegt wat de lucht gaat doen — overal ter wereld, in 34 talen, gratis.',
    featuresHdr: 'ALLES WAT DE LUCHT JE KAN VERTELLEN',
    features: [
      'Live weerradar — geanimeerde regen, wolken, temperatuur en wind op 8 kaartstijlen',
      'Uur- en 15-daagse verwachting — nauwkeurig, hyperlokaal, met gevoelstemperatuur en regenkans',
      'Nowcast per minuut — «regen over 12 min», precies waar je staat',
      'AI-weercopiloot — vraag wat je wilt en krijg een helder antwoord',
      'Luchtkwaliteit en pollen — EU-AQI, 24-uurstrend en 4-daagse pollenverwachting',
      'Waarschuwingen voor zwaar weer — officiële waarschuwingen + slimme pushmeldingen',
      'Reizen en ontdekken — vind het beste weer in steden, aan stranden en in skigebieden',
      'Steden vergelijken — twee plaatsen naast elkaar voordat je vertrekt',
      'Pro-verwachtingen — zon, windenergie, luchtvaart, landbouw, brand- en onweersrisico',
      'Historisch klimaat en langetermijnvooruitzicht — records en het komende seizoen',
      'Startscherm-widget — je weer in één oogopslag, altijd actueel',
      'Mooi ontworpen — glassmorphism-interface, licht en donker, weerreactieve achtergronden',
    ],
    globalHdr: 'GEMAAKT VOOR IEDEREEN, OVERAL',
    global: [
      'Wereldwijde dekking — miljoenen plaatsen, van hoofdstad tot jouw dorp',
      '34 talen, met volledige ondersteuning voor rechts-naar-links',
      '100% gratis — geen account nodig om het weer te bekijken',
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
      'Nieuw in deze versie:\n• Regen-nowcast per minuut — zie wanneer regen begint en stopt\n• Snellere, betrouwbaardere verwachtingen\n• Verfijnde interface, vloeiendere animaties, betere toegankelijkheid\n• 34 talen en veel verbeteringen\nBedankt dat je Weathervio gebruikt!',
  },

  pl: {
    title: 'Weathervio: Radar Pogody',
    short: 'Radar pogody na żywo, prognoza godzinowa i 15-dniowa, jakość powietrza, AI.',
    tagline: 'Prognoza, która myśli naprzód — radar na żywo, AI i profesjonalna dokładność.',
    intro:
      'Weathervio zamienia surowe dane pogodowe w decyzje, na których możesz polegać. Hiperlokalna prognoza godzinowa i 15-dniowa, pełnoekranowy animowany radar deszczu, jakość powietrza i pyłki, ostrzeżenia o groźnej pogodzie oraz asystent AI, który wyjaśnia, co zamierza zrobić niebo — na całym świecie, w 34 językach, za darmo.',
    featuresHdr: 'WSZYSTKO, CO NIEBO MOŻE CI POWIEDZIEĆ',
    features: [
      'Radar pogody na żywo — animowany deszcz, chmury, temperatura i wiatr na 8 stylach mapy',
      'Prognoza godzinowa i 15-dniowa — precyzyjna, hiperlokalna, z temperaturą odczuwalną i szansą deszczu',
      'Nowcast co do minuty — „deszcz za 12 min", dokładnie tam, gdzie jesteś',
      'Asystent pogodowy AI — zapytaj o cokolwiek i uzyskaj jasną odpowiedź',
      'Jakość powietrza i pyłki — AQI (UE), trend 24-godzinny i 4-dniowa prognoza pyłków',
      'Ostrzeżenia o groźnej pogodzie — oficjalne alerty + inteligentne powiadomienia push',
      'Podróże i odkrywanie — najlepsza pogoda w miastach, na plażach i w ośrodkach narciarskich',
      'Porównaj miasta — dwa miejsca obok siebie, zanim wyruszysz',
      'Prognozy Pro — solar, energia wiatrowa, lotnictwo, rolnictwo, ryzyko pożaru i burzy',
      'Klimat historyczny i prognoza długoterminowa — rekordy i nadchodząca pora roku',
      'Widżet na ekranie głównym — pogoda na pierwszy rzut oka, zawsze aktualna',
      'Piękny wygląd — interfejs glassmorphism, jasny i ciemny, tła reagujące na pogodę',
    ],
    globalHdr: 'STWORZONY DLA WSZYSTKICH, WSZĘDZIE',
    global: [
      'Zasięg światowy — miliony miejsc, od stolicy po Twoją wieś',
      '34 języki, z pełną obsługą pisma od prawej do lewej',
      '100% za darmo — bez konta, aby sprawdzić pogodę',
    ],
    privacy:
      'Prywatność przede wszystkim: tylko przybliżona lokalizacja, brak śledzenia, brak nachalnych reklam. Twoja lokalizacja opuszcza aplikację tylko po to, by pobrać prognozę.',
    cta: 'Pobierz Weathervio i nigdy więcej nie daj się zaskoczyć niebu.',
    keywords: [
      'pogoda', 'radar pogody', 'prognoza pogody', 'radar deszczu', 'mapa pogody',
      'jakość powietrza', 'pyłki', 'pogoda AI', 'widżet pogody', 'ostrzeżenie pogodowe',
      'pogoda podróż', 'prognoza 15 dni', 'radar na żywo',
    ],
    changelog:
      'Nowości w tej wersji:\n• Nowcast deszczu co do minuty — zobacz, kiedy zacznie i przestanie padać\n• Szybsze, bardziej niezawodne prognozy\n• Dopracowany interfejs, płynniejsze animacje, lepsza dostępność\n• 34 języki i wiele poprawek\nDziękujemy za korzystanie z Weathervio!',
  },

  ru: {
    title: 'Weathervio: Радар погоды',
    short: 'Живой радар погоды, почасовой и 15-дневный прогноз, качество воздуха, ИИ.',
    tagline: 'Прогноз, который думает наперёд — живой радар, ИИ и профессиональная точность.',
    intro:
      'Weathervio превращает необработанные данные о погоде в решения, на которые можно положиться. Гиперлокальный почасовой и 15-дневный прогноз, полноэкранный анимированный радар дождя, качество воздуха и пыльца, предупреждения об опасной погоде и ИИ-помощник, который объясняет, что вот-вот сделает небо, — по всему миру, на 34 языках, бесплатно.',
    featuresHdr: 'ВСЁ, ЧТО НЕБО МОЖЕТ ВАМ РАССКАЗАТЬ',
    features: [
      'Живой радар погоды — анимированные дождь, облака, температура и ветер на 8 стилях карты',
      'Почасовой и 15-дневный прогноз — точный, гиперлокальный, с ощущаемой температурой и вероятностью дождя',
      'Наукастинг по минутам — «дождь через 12 мин» именно там, где вы находитесь',
      'ИИ-помощник по погоде — спросите что угодно и получите понятный ответ',
      'Качество воздуха и пыльца — AQI (ЕС), тренд за 24 ч и прогноз пыльцы на 4 дня',
      'Предупреждения об опасной погоде — официальные оповещения + умные push-уведомления',
      'Путешествия и исследование — лучшая погода в городах, на пляжах и на горнолыжных курортах',
      'Сравнение городов — два места рядом, прежде чем отправиться',
      'Прогнозы Pro — солнце, ветроэнергетика, авиация, сельское хозяйство, риск пожаров и гроз',
      'История климата и долгосрочный прогноз — рекорды и грядущий сезон',
      'Виджет на главном экране — погода с первого взгляда, всегда актуальная',
      'Красивый дизайн — интерфейс glassmorphism, светлая и тёмная темы, фоны, реагирующие на погоду',
    ],
    globalHdr: 'СОЗДАН ДЛЯ ВСЕХ И ВЕЗДЕ',
    global: [
      'Мировое покрытие — миллионы мест, от столицы до вашей деревни',
      '34 языка, с полной поддержкой письма справа налево',
      '100% бесплатно — не нужен аккаунт, чтобы узнать погоду',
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
    tagline: 'Önceden düşünen tahmin — canlı radar, yapay zekâ ve profesyonel doğruluk.',
    intro:
      'Weathervio, ham hava durumu verilerini güvenebileceğiniz kararlara dönüştürür. Hiper yerel saatlik ve 15 günlük tahmin, tam ekran animasyonlu yağmur radarı, hava kalitesi ve polen, şiddetli hava uyarıları ve gökyüzünün ne yapacağını açıklayan bir yapay zekâ yardımcısı — dünyanın her yerinde, 34 dilde, ücretsiz.',
    featuresHdr: 'GÖKYÜZÜNÜN SİZE SÖYLEYEBİLECEĞİ HER ŞEY',
    features: [
      'Canlı hava radarı — 8 harita stilinde animasyonlu yağmur, bulut, sıcaklık ve rüzgâr',
      'Saatlik ve 15 günlük tahmin — kesin, hiper yerel, hissedilen sıcaklık ve yağmur olasılığıyla',
      'Dakika dakika nowcast — tam bulunduğunuz yerde «12 dk sonra yağmur»',
      'Yapay zekâ hava yardımcısı — her şeyi sorun, net bir yanıt alın',
      'Hava kalitesi ve polen — AQI (AB), 24 saatlik eğilim ve 4 günlük polen tahmini',
      'Şiddetli hava uyarıları — resmi uyarılar + akıllı anlık bildirimler',
      'Seyahat ve keşif — şehirlerde, plajlarda ve kayak merkezlerinde en iyi havayı bulun',
      'Şehirleri karşılaştır — yola çıkmadan önce iki yeri yan yana görün',
      'Pro tahminler — güneş, rüzgâr enerjisi, havacılık, tarım, yangın ve fırtına riski',
      'Tarihsel iklim ve uzun vadeli görünüm — rekorlar ve gelecek mevsim',
      'Ana ekran widget’ı — havanız bir bakışta, her zaman güncel',
      'Şık tasarım — glassmorphism arayüz, açık ve koyu, havaya tepki veren arka planlar',
    ],
    globalHdr: 'HERKES İÇİN, HER YERDE',
    global: [
      'Dünya çapında kapsam — başkentten köyünüze milyonlarca yer',
      '34 dil, sağdan sola yazım için tam destekle',
      '%100 ücretsiz — havayı görmek için hesap gerekmez',
    ],
    privacy:
      'Önce gizlilik: yalnızca kaba konum, izleme yok, peşinizden gelen reklam yok. Konumunuz yalnızca tahmininizi almak için uygulamadan çıkar.',
    cta: 'Weathervio’yu indirin, gökyüzü sizi bir daha asla şaşırtmasın.',
    keywords: [
      'hava durumu', 'hava radarı', 'hava tahmini', 'yağmur radarı', 'hava haritası',
      'hava kalitesi', 'polen', 'yapay zekâ hava', 'hava widget', 'hava uyarısı',
      'seyahat havası', '15 günlük tahmin', 'canlı radar',
    ],
    changelog:
      'Bu sürümde yenilikler:\n• Dakika dakika yağmur nowcast — yağmurun ne zaman başlayıp biteceğini görün\n• Daha hızlı, daha sağlam tahminler\n• İyileştirilmiş arayüz, daha akıcı animasyonlar, daha iyi erişilebilirlik\n• 34 dil ve birçok düzeltme\nWeathervio’yu kullandığınız için teşekkürler!',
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
      'الجديد في هذا الإصدار:\n• تنبؤ لحظي بالمطر بالدقيقة — شاهد متى يبدأ المطر ويتوقف\n• توقعات أسرع وأكثر موثوقية\n• واجهة محسّنة، حركات أنعم، وصول أفضل\n• 34 لغة والعديد من الإصلاحات\nشكرًا لاستخدامك Weathervio!',
  },
};
