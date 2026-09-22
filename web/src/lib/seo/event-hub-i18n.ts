/**
 * Title, meta description and heading for the localized event hub (/<lang>/event-weather).
 *
 * The hub's CARD LIST already renders in the app locale — EventsHubView is a client component
 * reading useLocale. What was missing is the SSR layer a crawler and a search result actually
 * show: the title, the description and the H1. Those lived only in English, on the richest page
 * of the site, in markets where the events themselves are national institutions.
 *
 * Kept separate from the UI string table on purpose: that table's coverage gate requires every
 * English key in all 34 languages, which is right for interface text but wrong for page copy —
 * a language with no entry here should keep falling back to English rather than block the gate.
 *
 * Titles target ~48 characters so the layout's " — Weathervio" suffix lands inside Google's
 * ~60-character window; descriptions target ~150.
 */
import { EVENT_HUB_COPY } from "./event-hub-copy";

interface EventHubStrings {
  metaTitle: string;
  metaDesc: string;
  heading: string;
  /** Rich SSR intro paragraphs shown under the H1 on the MAIN hub. Optional on purpose: a language
   *  with no entry omits the block rather than showing English prose under a localized heading (the
   *  site's no-English-leak rule) — English gets it now, the rest as each is translated. */
  intro?: string[];
  /** Localized H2 for the FAQ section (below). */
  faqHeading?: string;
  /** FAQ shown on the main hub AND emitted as FAQPage JSON-LD. Optional for the same reason. */
  faq?: { q: string; a: string }[];
}

const EN: EventHubStrings = {
  metaTitle: "Event Weather — Oktoberfest, Wimbledon & More",
  metaDesc:
    "Weather for the world's biggest recurring events: exact dates, the climate to expect and a live forecast as each one nears.",
  heading: "Event weather",
  intro: [
    "Every event here has a page of its own that answers the one question a visitor actually asks: what will the weather be like on the day? While an event is still months away that means the climate normal for its dates — the temperatures, rainfall and daylight that decades of records say to expect. As the event draws near, the page switches automatically to a live, day-by-day forecast for the exact location and dates of this year's edition.",
    "The hub is organised by region and by category — sport, music and festivals — so you can jump straight to a marathon, a Grand Prix, a beer festival or a Christmas market. Every date is the real, computed date of the edition coming next, never last year's, so the countdown and the forecast always point at the event that is actually ahead of you.",
  ],
  faqHeading: "Event weather — frequently asked questions",
  faq: [
    {
      q: "When does the live forecast appear for an event?",
      a: "Each event page shows the long-term climate you can expect until its dates fall inside the forecast window — usually about two weeks out — at which point it switches automatically to a live, day-by-day forecast for the exact location and dates of this year's edition.",
    },
    {
      q: "Are the dates the real ones for this year's edition?",
      a: "Yes. Every recurring event's dates are computed for the edition coming next — the nth weekend of a month, a movable feast, or a fixed date each year — so the countdown and forecast always point at the upcoming edition, never last year's.",
    },
    {
      q: "What's the difference between the climate and the forecast?",
      a: "The climate is the long-run normal for the event's dates, built from decades of records — it answers 'what is this event's weather usually like?'. The forecast is the actual meteorological prediction for this year's dates, available only once the event is near enough to forecast reliably.",
    },
    {
      q: "Which events are covered?",
      a: "Hundreds of the world's biggest recurring events across every inhabited continent — festivals, Christmas markets and carnivals, major marathons and cycling races, Grands Prix, and Grand Slam and championship sport — each with its own weather page.",
    },
    {
      q: "How reliable is the weather for an event still months away?",
      a: "Months out, no forecast is trustworthy, so the page deliberately shows the climate normal instead — the most honest answer that far ahead. Reliability rises as the date approaches and the live forecast takes over; within a few days it reflects the current outlook for the exact venue.",
    },
  ],
};

const L10N: Record<string, EventHubStrings> = {
  de: {
    metaTitle: "Event-Wetter – von Oktoberfest bis Wimbledon",
    metaDesc: "Wetter für die größten wiederkehrenden Veranstaltungen der Welt: genaue Termine, das zu erwartende Klima und eine Live-Prognose, sobald der Termin näher rückt.",
    heading: "Event-Wetter",
  },
  fr: {
    metaTitle: "Météo des événements — Oktoberfest, Wimbledon…",
    metaDesc: "La météo des plus grands événements récurrents du monde\u00a0: dates exactes, climat à prévoir et prévision en direct à l'approche de chaque édition.",
    heading: "Météo des événements",
  },
  es: {
    metaTitle: "El tiempo en eventos — Oktoberfest, Wimbledon…",
    metaDesc: "El tiempo en los mayores eventos recurrentes del mundo: fechas exactas, el clima que cabe esperar y una previsión en directo según se acerca cada edición.",
    heading: "El tiempo en los eventos",
  },
  it: {
    metaTitle: "Meteo eventi — Oktoberfest, Wimbledon e altri",
    metaDesc: "Il meteo dei più grandi eventi ricorrenti al mondo: date esatte, il clima da attendersi e una previsione in tempo reale all'avvicinarsi di ogni edizione.",
    heading: "Meteo eventi",
  },
  pt: {
    metaTitle: "Tempo em eventos — Oktoberfest, Wimbledon…",
    metaDesc: "O tempo nos maiores eventos recorrentes do mundo: datas exatas, o clima a esperar e uma previsão em direto à medida que cada edição se aproxima.",
    heading: "Tempo em eventos",
  },
  nl: {
    metaTitle: "Evenementenweer – Oktoberfest, Wimbledon…",
    metaDesc: "Het weer bij de grootste terugkerende evenementen ter wereld: exacte data, het te verwachten klimaat en een live verwachting zodra de editie nadert.",
    heading: "Evenementenweer",
  },
  pl: {
    metaTitle: "Pogoda na wydarzeniach – Oktoberfest, Wimbledon",
    metaDesc: "Pogoda na największych cyklicznych wydarzeniach świata: dokładne terminy, spodziewany klimat i prognoza na żywo, gdy zbliża się dana edycja.",
    heading: "Pogoda na wydarzeniach",
  },
  cs: {
    metaTitle: "Počasí na akcích – Oktoberfest, Wimbledon",
    metaDesc: "Počasí na největších pravidelných akcích světa: přesné termíny, očekávané klima a živá předpověď, jakmile se termín přiblíží.",
    heading: "Počasí na akcích",
  },
  sk: {
    metaTitle: "Počasie na podujatiach – Oktoberfest, Wimbledon",
    metaDesc: "Počasie na najväčších pravidelných podujatiach sveta: presné termíny, očakávané podnebie a predpoveď naživo, len čo sa termín priblíži.",
    heading: "Počasie na podujatiach",
  },
  sl: {
    metaTitle: "Vreme na dogodkih – Oktoberfest, Wimbledon…",
    metaDesc: "Vreme na največjih ponavljajočih se dogodkih na svetu: točni datumi, pričakovano podnebje in napoved v živo, ko se termin približa.",
    heading: "Vreme na dogodkih",
  },
  hr: {
    metaTitle: "Vrijeme na događajima – Oktoberfest, Wimbledon",
    metaDesc: "Vrijeme na najvećim redovitim događajima svijeta: točni datumi, klima koju treba očekivati i prognoza uživo kako se termin bliži.",
    heading: "Vrijeme na događajima",
  },
  ru: {
    metaTitle: "Погода на событиях — Октоберфест, Уимблдон",
    metaDesc: "Погода на крупнейших регулярных событиях мира: точные даты, ожидаемый климат и прогноз в реальном времени по мере приближения даты.",
    heading: "Погода на событиях",
  },
  uk: {
    metaTitle: "Погода на подіях — Октоберфест, Вімблдон",
    metaDesc: "Погода на найбільших регулярних подіях світу: точні дати, очікуваний клімат і прогноз у реальному часі, коли дата наближається.",
    heading: "Погода на подіях",
  },
  bg: {
    metaTitle: "Времето на събития – Октоберфест, Уимбълдън",
    metaDesc: "Времето на най-големите повтарящи се събития в света: точни дати, очакван климат и прогноза на живо, щом датата наближи.",
    heading: "Времето на събития",
  },
  ro: {
    metaTitle: "Vremea la evenimente — Oktoberfest, Wimbledon",
    metaDesc: "Vremea la cele mai mari evenimente recurente din lume: date exacte, clima la care să te aștepți și o prognoză live pe măsură ce se apropie fiecare ediție.",
    heading: "Vremea la evenimente",
  },
  el: {
    metaTitle: "Καιρός εκδηλώσεων — Oktoberfest, Wimbledon",
    metaDesc: "Ο καιρός στις μεγαλύτερες επαναλαμβανόμενες εκδηλώσεις του κόσμου: ακριβείς ημερομηνίες, το αναμενόμενο κλίμα και ζωντανή πρόγνωση καθώς πλησιάζει η καθεμία.",
    heading: "Καιρός εκδηλώσεων",
  },
  hu: {
    metaTitle: "Rendezvényidőjárás – Oktoberfest, Wimbledon",
    metaDesc: "A világ legnagyobb visszatérő rendezvényeinek időjárása: pontos időpontok, a várható éghajlat és élő előrejelzés, ahogy közeledik az esemény.",
    heading: "Rendezvényidőjárás",
  },
  sv: {
    metaTitle: "Evenemangsväder – Oktoberfest, Wimbledon m.fl.",
    metaDesc: "Vädret vid världens största återkommande evenemang: exakta datum, klimatet att vänta sig och en liveprognos när evenemanget närmar sig.",
    heading: "Evenemangsväder",
  },
  da: {
    metaTitle: "Begivenhedsvejr – Oktoberfest, Wimbledon m.fl.",
    metaDesc: "Vejret ved verdens største tilbagevendende begivenheder: præcise datoer, det klima man kan forvente, og en live-prognose når datoen nærmer sig.",
    heading: "Begivenhedsvejr",
  },
  nb: {
    metaTitle: "Arrangementsvær – Oktoberfest, Wimbledon m.fl.",
    metaDesc: "Været ved verdens største tilbakevendende arrangementer: nøyaktige datoer, klimaet du kan vente deg, og et sanntidsvarsel når datoen nærmer seg.",
    heading: "Arrangementsvær",
  },
  fi: {
    metaTitle: "Tapahtumasää – Oktoberfest, Wimbledon ja muut",
    metaDesc: "Sää maailman suurimmissa toistuvissa tapahtumissa: tarkat päivämäärät, odotettavissa oleva ilmasto ja reaaliaikainen ennuste ajankohdan lähestyessä.",
    heading: "Tapahtumasää",
  },
  et: {
    metaTitle: "Ürituste ilm – Oktoberfest, Wimbledon ja teised",
    metaDesc: "Ilm maailma suurimatel korduvatel üritustel: täpsed kuupäevad, oodatav kliima ja reaalajas prognoos, kui kuupäev läheneb.",
    heading: "Ürituste ilm",
  },
  lv: {
    metaTitle: "Pasākumu laikapstākļi – Oktoberfest, Vimbldona",
    metaDesc: "Laikapstākļi pasaules lielākajos regulārajos pasākumos: precīzi datumi, sagaidāmais klimats un tiešraides prognoze, tuvojoties norisei.",
    heading: "Pasākumu laikapstākļi",
  },
  lt: {
    metaTitle: "Renginių orai – Oktoberfestas, Vimbldonas ir kt",
    metaDesc: "Orai didžiausiuose pasaulio pasikartojančiuose renginiuose: tikslios datos, laukiamas klimatas ir tiesioginė prognozė artėjant datai.",
    heading: "Renginių orai",
  },
  ca: {
    metaTitle: "El temps als esdeveniments — Oktoberfest…",
    metaDesc: "El temps als esdeveniments recurrents més grans del món: dates exactes, el clima que cal esperar i una previsió en directe a mesura que s'acosta cada edició.",
    heading: "El temps als esdeveniments",
  },
  is: {
    metaTitle: "Viðburðaveður – Oktoberfest, Wimbledon o.fl.",
    metaDesc: "Veðrið á stærstu endurteknu viðburðum heims: nákvæmar dagsetningar, væntanlegt veðurfar og bein spá þegar nær dregur.",
    heading: "Viðburðaveður",
  },
  tr: {
    // "Etkinlik havası" would read as the mood of the event, not its weather – "hava durumu".
    metaTitle: "Etkinlik hava durumu – Oktoberfest, Wimbledon",
    metaDesc: "Dünyanın en büyük düzenli etkinliklerinde hava durumu: kesin tarihler, beklenen iklim ve tarih yaklaştıkça canlı tahmin.",
    heading: "Etkinlik hava durumu",
  },
  vi: {
    metaTitle: "Thời tiết sự kiện — Oktoberfest, Wimbledon…",
    metaDesc: "Thời tiết tại những sự kiện định kỳ lớn nhất thế giới: ngày chính xác, khí hậu cần lường trước và dự báo trực tiếp khi ngày diễn ra đến gần.",
    heading: "Thời tiết sự kiện",
  },
  ja: {
    metaTitle: "イベントの天気：オクトーバーフェスト、ウィンブルドンほか",
    metaDesc: "世界の主要な定期イベントの天気。正確な開催日、想定される気候、そして開催が近づくと切り替わるライブ予報をまとめています。",
    heading: "イベントの天気",
  },
  zh: {
    metaTitle: "活动天气——慕尼黑啤酒节、温布尔登等",
    metaDesc: "全球主要周期性活动的天气：确切日期、可预期的气候，以及临近举办时切换的实时预报。",
    heading: "活动天气",
  },
  ko: {
    metaTitle: "행사 날씨: 옥토버페스트, 윔블던 외",
    metaDesc: "세계 주요 정기 행사의 날씨: 정확한 날짜, 예상되는 기후, 그리고 개최가 가까워지면 전환되는 실시간 예보.",
    heading: "행사 날씨",
  },
  ar: {
    metaTitle: "طقس الفعاليات — أوكتوبرفست وويمبلدون وغيرهما",
    metaDesc: "الطقس في أكبر الفعاليات المتكررة حول العالم: مواعيد دقيقة، والمناخ المتوقع، وتوقعات مباشرة كلما اقترب الموعد.",
    heading: "طقس الفعاليات",
  },
  fa: {
    metaTitle: "آب‌وهوای رویدادها — اکتبرفست، ویمبلدون و…",
    metaDesc: "آب‌وهوای بزرگ‌ترین رویدادهای تکرارشوندهٔ جهان: تاریخ‌های دقیق، اقلیم مورد انتظار و پیش‌بینی زنده هرچه به زمان برگزاری نزدیک‌تر می‌شویم.",
    heading: "آب‌وهوای رویدادها",
  },
};

/** Event-hub copy for a language, falling back to English where a language has no entry. The
 *  localized intro + FAQ prose lives in the separate EVENT_HUB_COPY table (assembled by the
 *  translator pipeline) and is merged in here; a language present in the meta table but absent from
 *  the copy table keeps its localized title/heading yet shows no intro/FAQ — never English prose. */
export function eventHubStrings(lang: string): EventHubStrings {
  const base = L10N[lang] ?? L10N[lang.split("-")[0]] ?? EN;
  const copy = EVENT_HUB_COPY[lang] ?? EVENT_HUB_COPY[lang.split("-")[0]];
  return copy ? { ...base, ...copy } : base;
}

export const EVENT_HUB_L10N = L10N;
export const EVENT_HUB_EN = EN;
