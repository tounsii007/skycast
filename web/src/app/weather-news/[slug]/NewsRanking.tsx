"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { ACCENTS } from "@/lib/colors";
import { tempColor } from "@/lib/units";

const windColor = (w: number) => (w >= 50 ? ACCENTS.bad : w >= 35 ? ACCENTS.warn : w >= 20 ? ACCENTS.mod : ACCENTS.teal);

export interface NewsRow {
  name: string;
  temp: number;
  tempMax: number;
  tempMin: number;
  wind: number;
  code: number;
  href?: string;
}

const round = (n: number) => Math.round(n);

// Localized column headers + section title (the live values themselves localize via
// conditionLabel; numbers are locale-independent).
const H: Record<string, { rank: string; city: string; cond: string; hilo: string; wind: string; temp: string; hottest: string; windiest: string }> = {
  en: { rank: "#", city: "City", cond: "Condition", hilo: "High / Low", wind: "Wind", temp: "Now", hottest: "Hottest cities right now", windiest: "Windiest cities right now" },
  de: { rank: "#", city: "Stadt", cond: "Wetter", hilo: "Höchst / Tief", wind: "Wind", temp: "Jetzt", hottest: "Heißeste Städte gerade jetzt", windiest: "Windigste Städte gerade jetzt" },
  es: { rank: "#", city: "Ciudad", cond: "Tiempo", hilo: "Máx / Mín", wind: "Viento", temp: "Ahora", hottest: "Ciudades más calurosas ahora", windiest: "Ciudades más ventosas ahora" },
  fr: { rank: "#", city: "Ville", cond: "Temps", hilo: "Max / Min", wind: "Vent", temp: "Actuel", hottest: "Villes les plus chaudes maintenant", windiest: "Villes les plus venteuses maintenant" },
  it: { rank: "#", city: "Città", cond: "Meteo", hilo: "Max / Min", wind: "Vento", temp: "Ora", hottest: "Città più calde in questo momento", windiest: "Città più ventose in questo momento" },
  pt: { rank: "#", city: "Cidade", cond: "Tempo", hilo: "Máx / Mín", wind: "Vento", temp: "Agora", hottest: "Cidades mais quentes agora", windiest: "Cidades mais ventosas agora" },
  nl: { rank: "#", city: "Stad", cond: "Weer", hilo: "Hoog / Laag", wind: "Wind", temp: "Nu", hottest: "Heetste steden op dit moment", windiest: "Winderigste steden op dit moment" },
  pl: { rank: "#", city: "Miasto", cond: "Pogoda", hilo: "Maks. / Min.", wind: "Wiatr", temp: "Teraz", hottest: "Najgorętsze miasta w tej chwili", windiest: "Najbardziej wietrzne miasta w tej chwili" },
  ru: { rank: "#", city: "Город", cond: "Погода", hilo: "Макс. / Мин.", wind: "Ветер", temp: "Сейчас", hottest: "Самые жаркие города прямо сейчас", windiest: "Самые ветреные города прямо сейчас" },
  uk: { rank: "#", city: "Місто", cond: "Стан неба", hilo: "Макс. / Мін.", wind: "Вітер", temp: "Зараз", hottest: "Найгарячіші міста просто зараз", windiest: "Найвітряніші міста просто зараз" },
  ro: { rank: "#", city: "Oraș", cond: "Condiții", hilo: "Maximă / Minimă", wind: "Vânt", temp: "Acum", hottest: "Cele mai calde orașe acum", windiest: "Cele mai vântoase orașe acum" },
  el: { rank: "#", city: "Πόλη", cond: "Συνθήκες", hilo: "Μέγ. / Ελάχ.", wind: "Άνεμος", temp: "Τώρα", hottest: "Πιο ζεστές πόλεις αυτή τη στιγμή", windiest: "Πιο ανεμώδεις πόλεις αυτή τη στιγμή" },
  sk: { rank: "#", city: "Mesto", cond: "Počasie", hilo: "Max / Min", wind: "Vietor", temp: "Teraz", hottest: "Najteplejšie mestá práve teraz", windiest: "Najveternejšie mestá práve teraz" },
  sv: { rank: "#", city: "Stad", cond: "Väder", hilo: "Högst / Lägst", wind: "Vind", temp: "Nu", hottest: "Hetaste städerna just nu", windiest: "Blåsigaste städerna just nu" },
  fi: { rank: "#", city: "Kaupunki", cond: "Sää", hilo: "Ylin / Alin", wind: "Tuuli", temp: "Nyt", hottest: "Kuumimmat kaupungit juuri nyt", windiest: "Tuulisimmat kaupungit juuri nyt" },
  nb: { rank: "#", city: "By", cond: "Vær", hilo: "Maks / Min", wind: "Vind", temp: "Nå", hottest: "Varmeste byene akkurat nå", windiest: "Mest vindfulle byene akkurat nå" },
  bg: { rank: "#", city: "Град", cond: "Условия", hilo: "Макс. / Мин.", wind: "Вятър", temp: "Сега", hottest: "Най-горещите градове в момента", windiest: "Най-ветровитите градове в момента" },
  hr: { rank: "#", city: "Grad", cond: "Vrijeme", hilo: "Najviša / Najniža", wind: "Vjetar", temp: "Sada", hottest: "Najtopliji gradovi upravo sada", windiest: "Najvjetrovitiji gradovi upravo sada" },
  lv: { rank: "#", city: "Pilsēta", cond: "Laikapstākļi", hilo: "Augstākā / Zemākā", wind: "Vējš", temp: "Tagad", hottest: "Karstākās pilsētas šobrīd", windiest: "Vējainākās pilsētas šobrīd" },
  et: { rank: "#", city: "Linn", cond: "Ilm", hilo: "Kõrgeim / Madalaim", wind: "Tuul", temp: "Praegu", hottest: "Kõige kuumemad linnad praegu", windiest: "Kõige tuulisemad linnad praegu" },
  ca: { rank: "#", city: "Ciutat", cond: "Estat", hilo: "Màx. / Mín.", wind: "Vent", temp: "Ara", hottest: "Ciutats més caloroses ara mateix", windiest: "Ciutats més ventoses ara mateix" },
  is: { rank: "#", city: "Borg", cond: "Veður", hilo: "Hæst / Lægst", wind: "Vindur", temp: "Núna", hottest: "Heitustu borgir núna", windiest: "Hvassviðrasömustu borgir núna" },
  tr: { rank: "#", city: "Şehir", cond: "Durum", hilo: "En Yüksek / En Düşük", wind: "Rüzgâr", temp: "Şimdi", hottest: "Şu an en sıcak şehirler", windiest: "Şu an en rüzgârlı şehirler" },
  ar: { rank: "#", city: "المدينة", cond: "الحالة", hilo: "العظمى / الصغرى", wind: "الرياح", temp: "الآن", hottest: "أحرّ المدن الآن", windiest: "أكثر المدن رياحًا الآن" },
  cs: { rank: "#", city: "Město", cond: "Počasí", hilo: "Max / Min", wind: "Vítr", temp: "Nyní", hottest: "Nejteplejší města právě teď", windiest: "Největrnější města právě teď" },
  hu: { rank: "#", city: "Város", cond: "Időjárás", hilo: "Max / Min", wind: "Szél", temp: "Most", hottest: "A legmelegebb városok most", windiest: "A legszelesebb városok most" },
  da: { rank: "#", city: "By", cond: "Forhold", hilo: "Høj / Lav", wind: "Vind", temp: "Nu", hottest: "Varmeste byer lige nu", windiest: "Mest blæsende byer lige nu" },
  sl: { rank: "#", city: "Mesto", cond: "Vreme", hilo: "Najv. / Najn.", wind: "Veter", temp: "Zdaj", hottest: "Trenutno najtoplejša mesta", windiest: "Trenutno najbolj vetrovna mesta" },
  lt: { rank: "#", city: "Miestas", cond: "Sąlygos", hilo: "Aukšta / Žema", wind: "Vėjas", temp: "Dabar", hottest: "Karščiausi miestai dabar", windiest: "Vėjuočiausi miestai dabar" },
  fa: { rank: "#", city: "شهر", cond: "وضعیت", hilo: "بیشینه / کمینه", wind: "باد", temp: "اکنون", hottest: "گرم‌ترین شهرها در این لحظه", windiest: "بادخیزترین شهرها در این لحظه" },
};

// ja/zh/ko/vi ranking headers (appended so the big literal above stays untouched).
Object.assign(H, {
  ja: { rank: "#", city: "都市", cond: "天気", hilo: "最高/最低", wind: "風", temp: "現在", hottest: "今最も暑い都市", windiest: "今最も風が強い都市" },
  zh: { rank: "#", city: "城市", cond: "天况", hilo: "最高/最低", wind: "风力", temp: "当前", hottest: "此刻最热城市", windiest: "此刻风力最强城市" },
  ko: { rank: "#", city: "도시", cond: "날씨", hilo: "최고/최저", wind: "바람", temp: "현재", hottest: "지금 가장 더운 도시", windiest: "지금 바람이 가장 강한 도시" },
  vi: { rank: "#", city: "Thành phố", cond: "Thời tiết", hilo: "Cao / Thấp", wind: "Gió", temp: "Hiện tại", hottest: "Thành phố nóng nhất lúc này", windiest: "Thành phố gió mạnh nhất lúc này" },
});

export function NewsRanking({ rows, metric, lang }: { rows: NewsRow[]; metric: "heat" | "wind"; lang?: string }) {
  // `lang` (passed by the /<lang> SEO twin) forces SSR into that language for crawlers; without it
  // (the English root) we localize to the app language on the client via useLocale.
  const { locale } = useLocale();
  const lc = lang ?? locale.code;
  const h = H[lc] ?? H.en;
  const isWind = metric === "wind";
  // Extreme thresholds trigger the red, blinking alarm.
  const alarm = (r: NewsRow) => (isWind ? r.wind >= 50 : r.temp >= 33);
  // Bar domain for the lead-value column (so the ranking reads as a chart, not just numbers).
  const vals = rows.map((r) => (isWind ? r.wind : r.temp));
  const vMax = Math.max(...vals), vMin = Math.min(...vals);
  const span = Math.max(1, vMax - vMin);
  const barPct = (v: number) => 15 + ((v - vMin) / span) * 85;

  return (
    <section className="overflow-hidden rounded-3xl glass" aria-label={isWind ? h.windiest : h.hottest}>
      <h2 className="px-5 pb-1 pt-5 text-sm font-semibold text-ink">{isWind ? h.windiest : h.hottest}</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[10px] uppercase tracking-wide text-ink-dim">
            <th className="py-2 pl-5 pr-2 font-semibold">{h.rank}</th>
            <th className="px-2 py-2 font-semibold">{h.city}</th>
            <th className="hidden px-2 py-2 font-semibold sm:table-cell">{h.cond}</th>
            <th className="hidden px-2 py-2 text-right font-semibold md:table-cell">{h.hilo}</th>
            <th className="hidden px-2 py-2 text-right font-semibold sm:table-cell">{h.wind}</th>
            <th className="py-2 pl-2 pr-5 text-right font-semibold">{isWind ? h.wind : h.temp}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const lead = isWind ? `${round(r.wind)} km/h` : `${round(r.temp)}°C`;
            const isAlarm = alarm(r);
            // Podium colours for the top three, consistent with the best-weather rankings.
            const medal = i === 0 ? "#f5c451" : i === 1 ? "#cdd5e0" : i === 2 ? "#cd8e57" : null;
            return (
              <tr key={r.name} className="border-t border-white/5 transition hover:bg-white/[0.03]">
                <td className={`py-2.5 pl-5 pr-2 text-xs tnum ${medal ? "font-bold" : "text-ink-dim"}`} style={medal ? { color: medal } : undefined}>{i + 1}</td>
                <td className="px-2 py-2.5 font-medium text-ink">
                  {r.href ? <Link href={r.href} className="transition hover:underline">{r.name}</Link> : r.name}
                </td>
                <td className="hidden px-2 py-2.5 text-ink-dim sm:table-cell">{conditionLabel(weatherInfo(r.code).kind, lc)}</td>
                <td className="hidden px-2 py-2.5 text-right tnum text-ink-soft md:table-cell">{round(r.tempMax)}° / {round(r.tempMin)}°</td>
                <td className="hidden px-2 py-2.5 text-right tnum text-ink-dim sm:table-cell">{round(r.wind)} km/h</td>
                <td className="py-2.5 pl-2 pr-5">
                  <div className="flex items-center justify-end gap-2">
                    <span className="relative hidden h-2 w-14 shrink-0 overflow-hidden rounded-full bg-white/[0.06] sm:block lg:w-20">
                      <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${barPct(isWind ? r.wind : r.temp)}%`, background: isWind ? windColor(r.wind) : tempColor(r.temp) }} />
                    </span>
                    <span
                      className={`tnum w-16 text-right font-semibold ${isAlarm ? "weathervio-alarm" : ""}`}
                      style={{ color: isAlarm ? ACCENTS.bad : i === 0 ? (isWind ? ACCENTS.warn : ACCENTS.bad) : undefined }}
                    >
                      {lead}
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
