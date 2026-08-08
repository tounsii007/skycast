// SERVER-ONLY hand-written lead sentences for individual curated beaches. The generic lead is
// assembled from the "{name} is known for {blurb}." template plus a short tagline (e.g. "Remote
// reef snorkel"), which can read mechanically for beaches that deserve a fuller, more natural
// sentence. Add such beaches here, keyed by their curated slug, with a native sentence per
// language (a {name} placeholder is substituted with the localized beach name).
//
// Lookup falls back: exact lang -> English ("en") -> undefined (caller then uses the generic
// template). These strings are imported only by the server component BeachView, so — like
// blurb-i18n — they never enter the client bundle.

type DescMap = Record<string, string>;

const OVERRIDES: Record<string, DescMap> = {
  "malcolms-road-beach": {
    en: "{name} is known for its secluded setting and excellent reef snorkeling.",
    de: "{name} ist für seine abgeschiedene Lage und gute Schnorchelmöglichkeiten am Riff bekannt.",
    fr: "{name} est réputée pour son cadre isolé et son excellent snorkeling sur le récif.",
    es: "{name} es conocida por su entorno apartado y su excelente snorkel en el arrecife.",
    it: "{name} è nota per la sua posizione appartata e per l'ottimo snorkeling sulla barriera corallina.",
    pt: "{name} é conhecida pela localização isolada e pelo excelente snorkeling no recife.",
    nl: "{name} staat bekend om zijn afgelegen ligging en het uitstekende snorkelen op het rif.",
    ca: "{name} és coneguda pel seu entorn apartat i l'excel·lent snorkel a l'escull.",
    da: "{name} er kendt for sin afsondrede beliggenhed og fremragende snorkling ved revet.",
    nb: "{name} er kjent for sin avsidesliggende beliggenhet og utmerkede snorkling ved revet.",
    sv: "{name} är känt för sitt avskilda läge och utmärkt snorkling vid revet.",
    is: "{name} er þekkt fyrir afskekkta staðsetningu og frábært snorkl við rifið.",
    fi: "{name} on tunnettu syrjäisestä sijainnistaan ja erinomaisesta snorklauksesta riutalla.",
    et: "{name} on tuntud oma kõrvalise asukoha ja suurepärase rifi ääres snorgeldamise poolest.",
    pl: "{name} słynie z odosobnionego położenia i doskonałego snorkelingu na rafie.",
    cs: "{name} je známá odlehlou polohou a vynikajícím šnorchlováním na útesu.",
    sk: "{name} je známa odľahlou polohou a vynikajúcim šnorchlovaním na útese.",
    sl: "{name} je znana po odmaknjeni legi in odličnem snorkljanju ob grebenu.",
    hr: "{name} poznata je po osamljenom položaju i izvrsnom snorkanju uz greben.",
    ro: "{name} este cunoscută pentru amplasarea sa izolată și snorkelingul excelent la recif.",
    hu: "{name} félreeső elhelyezkedéséről és kiváló zátonyi snorkelezéséről ismert.",
    el: "{name} φημίζεται για την απομονωμένη τοποθεσία της και το εξαιρετικό σνόρκελινγκ στον ύφαλο.",
    bg: "{name} е известен с усамотеното си местоположение и отличния шнорхелинг край рифа.",
    ru: "{name} известен уединённым расположением и превосходным сноркелингом у рифа.",
    uk: "{name} відомий відокремленим розташуванням та чудовим сноркелінгом біля рифу.",
    lt: "{name} garsėja nuošalia vieta ir puikiu snorkelingu prie rifo.",
    lv: "{name} ir pazīstams ar savu nomaļo atrašanās vietu un lielisko snorkelēšanu pie rifa.",
    tr: "{name}, tenha konumu ve resifteki mükemmel şnorkeliyle ünlüdür.",
    ar: "يشتهر {name} بموقعه المنعزل والغطس السطحي الرائع قرب الشعاب المرجانية.",
    fa: "{name} به‌خاطر موقعیت دورافتاده و اسنورکلینگ عالی در صخره‌های مرجانی مشهور است.",
    ja: "{name}は、人里離れた立地とリフでの素晴らしいシュノーケリングで知られています。",
    ko: "{name} 지역은 한적한 위치와 산호초에서의 뛰어난 스노클링으로 유명합니다.",
    vi: "{name} nổi tiếng với vị trí biệt lập và hoạt động lặn ống thở tuyệt vời tại rạn san hô.",
    zh: "{name}以幽静的位置和绝佳的珊瑚礁浮潜而闻名。",
  },
};

/** Hand-written lead sentence for a curated beach, localized into `lang` (falls back to English,
 *  then undefined when the beach has no override). The {name} placeholder is filled with the
 *  already-localized beach name. */
export function beachDescOverride(slug: string, lang: string, name: string): string | undefined {
  const map = OVERRIDES[slug];
  if (!map) return undefined;
  const tmpl = map[lang] ?? map.en;
  return tmpl ? tmpl.replace(/\{name\}/g, name) : undefined;
}
