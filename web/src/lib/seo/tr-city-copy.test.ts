import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/slug";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import {
  TR_IKLIM_ADI,
  TR_IKLIM_MEKANIZMA,
  TR_IKLIM_MEKANIZMA_2,
  TR_SEHIRLER,
  trSehirBilgi,
  trTurkiyeSayfasiMi,
} from "./tr-city-facts";
import {
  TR_CITY_BASLIK,
  TR_CITY_SABLONLAR,
  TR_CITY_VIEWS,
  TR_GORUNUM_BASLIKLARI,
  trCityCopy,
  trCityFaq,
  trCityTitle,
  trSablon,
  trViewTitle,
  type TrCityView,
} from "./tr-city-copy";

const KAYNAK_FACTS = readFileSync(resolve(process.cwd(), "src/lib/seo/tr-city-facts.ts"), "utf8");
const KAYNAK_COPY = readFileSync(resolve(process.cwd(), "src/lib/seo/tr-city-copy.ts"), "utf8");

const ANAHTARLAR = Object.keys(TR_SEHIRLER);
const SATIRLAR = Object.entries(TR_SEHIRLER);

/** Şablonların tanıdığı yuvalar. Bu listede olmayan bir yuva, sayfada süslü parantezleriyle
 *  birlikte görünür. */
const YUVALAR = new Set([
  "sehir", "sehirde", "sehirden", "sehire", "sehrin",
  "il", "ilde", "konum", "mek", "mek2", "Mek",
  // İklimin beş biçimi: yalın, üç hâl, ve cümle başı için büyük harfli iki tanesi.
  "iklim", "iklimin", "iklimden", "iklimde", "Iklim", "Iklimde",
  "deniz", "gol", "nehir", "ruzgar", "rakim",
]);

const ORNEK = { countryCode: "TR", name: "İzmir", slug: "izmir" };

describe("kapı", () => {
  it("yalnız Türkçe VE Türkiye", () => {
    expect(trTurkiyeSayfasiMi("tr", "TR")).toBe(true);
    expect(trTurkiyeSayfasiMi("tr", "DE")).toBe(false);
    expect(trTurkiyeSayfasiMi("en", "TR")).toBe(false);
    expect(trTurkiyeSayfasiMi("tr", undefined)).toBe(false);
    // Kıbrıs Türkçe konuşur ve `lang-country` tr için CY'yi de listeler — ama BU katman
    // yalnızca TR'dir, çünkü tablosu Türkiye'nin illeriyle yazıldı.
    expect(trTurkiyeSayfasiMi("tr", "CY")).toBe(false);
  });

  it("yanlış dilde, yanlış ülkede, gölgelenmiş adaşta ve tanınmayan yerde undefined", () => {
    expect(trCityCopy("weather", "en", ORNEK)).toBeUndefined();
    expect(trCityCopy("weather", "tr", { ...ORNEK, countryCode: "GR" })).toBeUndefined();
    expect(trCityCopy("weather", "tr", { ...ORNEK, shadowed: true })).toBeUndefined();
    expect(trCityCopy("weather", "tr", { countryCode: "TR", name: "Yokşehir", slug: "yoksehir" })).toBeUndefined();
    expect(trCityTitle("İzmir", "en", ORNEK)).toBeUndefined();
    expect(trViewTitle("climate", "en", ORNEK)).toBeUndefined();
    expect(trCityFaq("en", ORNEK)).toEqual([]);
  });

  it("tanınan yerde her görünüm bir paragraf verir", () => {
    for (const view of TR_CITY_VIEWS) {
      const p = trCityCopy(view, "tr", ORNEK);
      expect(p, view).toBeTruthy();
      expect(p!.length, view).toBeGreaterThan(80);
    }
  });
});

describe("kart tablosu", () => {
  it("anahtarlar tr/<slug> biçiminde ve slug kanonik", () => {
    for (const k of ANAHTARLAR) {
      expect(k, k).toMatch(/^tr\/[a-z0-9-]+$/);
      const slug = k.slice(3);
      expect(slugify(slug), k).toBe(slug);
    }
  });

  it("KAYNAĞIN yazdığı anahtar sayısı ile tablonun BİLDİĞİ sayı aynı", () => {
    // Bu satır bir yazım tuzağı içindir ve kuramsal değildir: anahtarın iki noktasından önce
    // duran bir U+00A0, TypeScript tarafından kabul edilir, `tsc`yi ve bütün zinciri yeşil
    // bırakır, ama satırı ARAÇLARA görünmez yapar. Depoda bir kez olmuştu.
    const yazilan = (KAYNAK_FACTS.match(/^\s*"tr\/[a-z0-9-]+":/gm) ?? []).length;
    expect(yazilan).toBe(ANAHTARLAR.length);
  });

  it("81 il merkezinin tamamı tabloda", () => {
    // Merkezi eksik bir il, o ilin hiçbir yerinin Türkçe paragraf almaması demektir.
    const iller = new Set(SATIRLAR.map(([, v]) => v.il));
    expect(iller.size, [...iller].sort().join(" ")).toBe(81);
  });

  it("her satırın konumu cümle ortasına girecek biçimde", () => {
    for (const [k, v] of SATIRLAR) {
      expect(v.konum.length, k).toBeGreaterThan(15);
      expect(v.konum.endsWith("."), k).toBe(false);
      // Konum cümlenin ORTASINA girer: «Yerleşim {konum} bulunur». Bunu güvence altına alan
      // şey büyük/küçük harf DEĞİLDİR — 81 satırın 75'i büyük harfle başlar ve hepsi haklı
      // olarak öyle başlar, çünkü Türkçede özel ad cümle ortasında da büyük yazılır
      // («Çukurova'nın ortasında», «Hasan Dağı ile Tuz Gölü arasındaki düzlükte»). İlk yazımda
      // kural küçük harf şart koşuyordu ve doğru veriyi reddediyordu.
      //
      // Asıl özellik BİÇİMDİR: konum bir YER TAMLAMASI olmalı, bir cümle değil. Türkçede bu,
      // bulunma hâli ekiyle ya da birkaç edatla biter. Cümle olarak yazılmış bir konum bu
      // sınavdan geçemez.
      expect(/(?:[dt][ae]|kala|boyunca|üzeri|arası)$/u.test(v.konum), `${k}: «${v.konum}» yer tamlaması değil`).toBe(true);
      // …ve cümle başı sözcüğüyle açmaz.
      expect(/^(Yerleşim|Burası|Burada|Kent|Şehir|Bu|O)\b/u.test(v.konum), `${k}: cümle gibi açıyor`).toBe(false);
      expect(v.il.length, k).toBeGreaterThan(2);
      if (v.rakim !== undefined) {
        expect(v.rakim, k).toBeGreaterThanOrEqual(0);
        expect(v.rakim, k).toBeLessThan(2500);
      }
    }
  });

  it("iklim tipi tabloların tamamında tanımlı", () => {
    for (const [k, v] of SATIRLAR) {
      expect(TR_IKLIM_ADI[v.iklim], k).toBeTruthy();
      expect(TR_IKLIM_MEKANIZMA[v.iklim], k).toBeTruthy();
      expect(TR_IKLIM_MEKANIZMA_2[v.iklim], k).toBeTruthy();
    }
  });

  it("mekanizma cümleleri yan cümle olarak yazılmış", () => {
    for (const [tip, m] of [...Object.entries(TR_IKLIM_MEKANIZMA), ...Object.entries(TR_IKLIM_MEKANIZMA_2)]) {
      expect(m.endsWith("."), tip).toBe(false);
      expect(m[0], tip).toBe(m[0].toLocaleLowerCase("tr"));
    }
  });

  it("kart yalnız TR'ye cevap verir", () => {
    expect(trSehirBilgi({ countryCode: "TR", name: "İzmir", slug: "izmir" })).toBeTruthy();
    expect(trSehirBilgi({ countryCode: "GR", name: "İzmir", slug: "izmir" })).toBeUndefined();
    expect(trSehirBilgi({ name: "İzmir", slug: "izmir" })).toBeUndefined();
  });
});

describe("şablonlar", () => {
  it("her görünümde tam üç temel şablon", () => {
    for (const view of TR_CITY_VIEWS) {
      expect(TR_CITY_SABLONLAR[view].base, view).toHaveLength(3);
    }
  });

  it("yalnız tanınan yuvalar kullanılıyor", () => {
    for (const view of TR_CITY_VIEWS) {
      const h = TR_CITY_SABLONLAR[view];
      for (const t of [...h.base, ...(h.ruzgar ?? []), ...(h.deniz ?? []), ...(h.gol ?? []), ...(h.yuksek ?? [])]) {
        for (const m of t.matchAll(/\{(\w+)\}/g)) {
          expect(YUVALAR.has(m[1]), `${view}: {${m[1]}}`).toBe(true);
        }
      }
    }
  });

  it("koşullu havuzlar yalnız kendi alanlarını kullanır", () => {
    // `deniz` havuzundaki bir şablon {gol} isteseydi, denizi olup gölü olmayan bir yerde
    // «{gol}» süslü parantezleriyle sayfaya çıkardı.
    for (const view of TR_CITY_VIEWS) {
      const h = TR_CITY_SABLONLAR[view];
      for (const t of h.ruzgar ?? []) expect(t, view).toContain("{ruzgar}");
      for (const t of h.deniz ?? []) expect(t, view).toContain("{deniz}");
      for (const t of h.gol ?? []) expect(t, view).toContain("{gol}");
      for (const t of h.yuksek ?? []) expect(t, view).toContain("{rakim}");
      for (const t of h.base) {
        expect(t, `${view} temel: {ruzgar}`).not.toContain("{ruzgar}");
        expect(t, `${view} temel: {deniz}`).not.toContain("{deniz}");
        expect(t, `${view} temel: {gol}`).not.toContain("{gol}");
        expect(t, `${view} temel: {rakim}`).not.toContain("{rakim}");
        expect(t, `${view} temel: {nehir}`).not.toContain("{nehir}");
      }
    }
  });

  it("hiçbir şablon hâl ekini ELLE yazmaz", () => {
    // Bu, bu katmanın en kolay hatası: «{sehir}'da» yazan bir şablon İzmir'de yanlıştır,
    // «{sehir} şehrinde» ise her köye şehir der. İkisi de yasak; ek `tr-ek`ten gelir.
    for (const view of TR_CITY_VIEWS) {
      const h = TR_CITY_SABLONLAR[view];
      for (const t of [...h.base, ...(h.ruzgar ?? []), ...(h.deniz ?? []), ...(h.gol ?? []), ...(h.yuksek ?? [])]) {
        expect(t, `${view}: ${t.slice(0, 60)}`).not.toMatch(/\{(sehir|il)\}['’]/);
        expect(t, `${view}: ${t.slice(0, 60)}`).not.toMatch(/\{sehir\}\s+(şehrinde|şehrine|şehrinin|kentinde|ilçesinde)/);
      }
    }
  });

  it("hiçbir şablon yerin SINIFINI iddia etmez", () => {
    // Tabloda Adilcevaz, Ahlat, Afşin ve Of gibi küçük yerleşimler var. «Kent {konum} oturur»
    // onların hepsine kent der — depoda aynı hata İngilizce tarafta 1.944 ABD yerinde ve
    // İngiliz katmanında yaşandı, ve her iki seferinde de bütün nöbetçiler yeşildi.
    const YASAK = /\b(Kent|kent|şehir|şehri|kasaba|köy|metropol|başkent)\b/;
    for (const view of TR_CITY_VIEWS) {
      const h = TR_CITY_SABLONLAR[view];
      for (const t of [...h.base, ...(h.ruzgar ?? []), ...(h.deniz ?? []), ...(h.gol ?? []), ...(h.yuksek ?? [])]) {
        expect(YASAK.test(t), `${view}: ${t.slice(0, 80)}`).toBe(false);
      }
    }
  });

  it("kesme işareti DÜZ — tipografik olan deponun ev biçimi DEĞİL", () => {
    // Bu kural ilk yazımda TERS yazılmıştı: nöbetçi tipografik kesmeyi şart koşuyordu ve
    // böylece yanlışı koruyordu. Doğrusu `typography.guard.test.ts`te duruyor — «writes the
    // in-word apostrophe straight, in every language that has one», ve Türkçe o testin
    // CURLY_LANGS kümesinde. Gerekçe: `scripts/lib/wc-typography.mjs` iki harf arasındaki
    // ’ işaretini ' işaretine çeviriyor, yani tipografik olan yalnızca karışık dosya üretir.
    const EGRI = "’";
    for (const view of TR_CITY_VIEWS) {
      const h = TR_CITY_SABLONLAR[view];
      for (const t of [...h.base, ...(h.ruzgar ?? []), ...(h.deniz ?? []), ...(h.gol ?? []), ...(h.yuksek ?? [])]) {
        expect(t.includes(EGRI), `${view}: ${t.slice(0, 60)}`).toBe(false);
      }
    }
    for (const [k, v] of SATIRLAR) {
      expect(v.konum.includes(EGRI), k).toBe(false);
    }
    for (const t of Object.values(TR_GORUNUM_BASLIKLARI)) expect(t.includes(EGRI), t).toBe(false);
    expect(TR_CITY_BASLIK.includes(EGRI)).toBe(false);
    for (const f of trCityFaq("tr", ORNEK)) {
      expect(f.q.includes(EGRI), f.q).toBe(false);
      expect(f.a.includes(EGRI), f.a.slice(0, 60)).toBe(false);
    }
  });

  it("çizilen her paragraf yerin adını taşır ve açık yuva bırakmaz", () => {
    for (const [k, bilgi] of SATIRLAR) {
      const ad = k.slice(3);
      for (const view of TR_CITY_VIEWS) {
        const p = trSablon(view, "İzmir", bilgi, `${ad}|${view}`);
        expect(p, `${k}/${view}`).toBeTruthy();
        expect(p!, `${k}/${view}`).toContain("İzmir");
        expect(p!, `${k}/${view}`).not.toMatch(/\{\w+\}/);
      }
    }
  });
});

describe("çizilen metnin dikişleri", () => {
  // ── BU BÖLÜM, OKUYARAK BULUNAN DÖRT HATANIN ARDINDAN YAZILDI ───────────────────────
  //
  // Yukarıdaki otuz üç kontrolün tamamı yeşilken, çizilen metin şunları söylüyordu:
  //
  //     «… Marmara geçiş iklimiin o dönemde ne getirdiğidir»       (olması gereken: ikliminin)
  //     «… cevabı Ege tipi Akdeniz iklimiden gelir»                  (ikliminden)
  //     «… üçünün de cevabı Marmara geçiş iklimidedir»              (iklimindedir)
  //     «… olmayışıdır. körfezin dibinde, … bulunan bir yerleşimde»  (cümle küçük harfle başlıyor)
  //
  // Hiçbiri şablona bakarak görünmüyordu, çünkü hepsi DİKİŞTE oturuyor: yuvanın hemen öncesi
  // ya da hemen sonrası. Ölçülecek şey metin değil, dikiştir.

  const CIZILEN = SATIRLAR.flatMap(([k, bilgi]) =>
    TR_CITY_VIEWS.map((view) => [`${k}/${view}`, trSablon(view, "İzmir", bilgi, `${k.slice(3)}|${view}`)!] as const),
  );

  it("hiçbir cümle küçük harfle başlamıyor", () => {
    // Nokta + boşluk + küçük harf. Bu metinde kısaltma yok, yani yanlış alarm kaynağı da yok.
    const bad: string[] = [];
    for (const [yer, metin] of CIZILEN) {
      const m = /[.!?] ([a-zçğıöşü])/u.exec(metin);
      if (m) bad.push(`${yer}: …${metin.slice(Math.max(0, m.index - 30), m.index + 40)}…`);
    }
    expect(bad.slice(0, 3).join(" | ")).toBe("");
  });

  it("iklim adına ek, ASLA doğrudan yapıştırılmıyor", () => {
    // «{iklim}in» sekiz iklimin yedisinde yanlıştır: adlar «… iklimi» ile biter ve hâl ekini
    // zamir n'siyle alır. Doğru biçimler {iklimin} / {iklimden} / {iklimde} yuvalarından gelir.
    // «{iklim}dir» muaftır: o bir hâl eki değil, ek-fiildir ve iki biçimde de doğru gelir.
    const KOTU = new RegExp(String.fromCharCode(92) + "{iklim" + String.fromCharCode(92) + "}(in|den|dan|de|da|e|a|i|ı|nin|nın)" + String.fromCharCode(92) + "b", "u");
    const bad: string[] = [];
    for (const view of TR_CITY_VIEWS) {
      const h = TR_CITY_SABLONLAR[view];
      for (const t of [...h.base, ...(h.ruzgar ?? []), ...(h.deniz ?? []), ...(h.gol ?? []), ...(h.yuksek ?? [])]) {
        const m = KOTU.exec(t);
        if (m) bad.push(`${view}: ${m[0]}`);
      }
    }
    expect(bad.join(", ")).toBe("");
  });

  it("çizilen metinde bozuk iklim biçimi yok", () => {
    // Şablonu değil ÇIKTIYI okur: yarın biri «… iklimi» ile bitmeyen yeni bir iklim adı eklerse,
    // yukarıdaki kural yine yeşil kalır ama bu satır kalmaz.
    const bad: string[] = [];
    for (const [yer, metin] of CIZILEN) {
      const m = /iklimi(in|den|dedir|de|dan|da)(?![a-zçğıöşü])/u.exec(metin);
      if (m) bad.push(`${yer}: ${m[0]}`);
    }
    expect([...new Set(bad)].slice(0, 5).join(", ")).toBe("");
  });

  it("{mek} bir ad öbeği gibi kullanılmıyor", () => {
    // {mek} KENDİ öznesini taşır («kar örtüsü haftalarca kalkmaz»). Onu bir ad öbeği gibi
    // kullanan şablon («{mek} biçiminde kurar») iki özneli bir cümle üretir.
    const KOTU = new RegExp(String.fromCharCode(92) + "{mek2?" + String.fromCharCode(92) + "}" + String.fromCharCode(92) + "s*(biçiminde|şeklinde|olarak|gibi)", "u");
    for (const view of TR_CITY_VIEWS) {
      const h = TR_CITY_SABLONLAR[view];
      for (const t of [...h.base, ...(h.ruzgar ?? []), ...(h.deniz ?? []), ...(h.gol ?? []), ...(h.yuksek ?? [])]) {
        expect(KOTU.test(t), `${view}: ${t.slice(0, 70)}`).toBe(false);
      }
    }
  });

  it("çift boşluk ya da boşluklu noktalama yok", () => {
    for (const [yer, metin] of CIZILEN) {
      expect(metin.includes("  "), yer).toBe(false);
      expect(/[ ][,.;:]/u.test(metin), `${yer}: ${metin.slice(0, 60)}`).toBe(false);
    }
  });
});

describe("dağılım", () => {
  it("tek bir şablon tablonun yarısından fazlasını beslemiyor", () => {
    // Boş bir koşullu alan, dokuz yeri on sekiz görünümde TEK bir şablona düşürmüştü —
    // depodaki ölçülmüş hata. Burada ölçülen, bir görünümde en çok kullanılan şablonun payı.
    for (const view of TR_CITY_VIEWS) {
      const sayac = new Map<string, number>();
      for (const [k, bilgi] of SATIRLAR) {
        const p = trSablon(view, "X", bilgi, `${k.slice(3)}|${view}`)!;
        sayac.set(p.slice(0, 40), (sayac.get(p.slice(0, 40)) ?? 0) + 1);
      }
      const en = Math.max(...sayac.values());
      expect(en / SATIRLAR.length, `${view}: en sık şablon ${en}/${SATIRLAR.length}`).toBeLessThan(0.5);
    }
  });

  it("aynı yer iki görünümde aynı cümleyle açmıyor", () => {
    for (const [k, bilgi] of SATIRLAR) {
      const acilislar = TR_CITY_VIEWS.map((v) => trSablon(v, "X", bilgi, `${k.slice(3)}|${v}`)!.slice(0, 40));
      // Şablonlar görünüm başına ayrı yazıldığı için çakışma zaten olmamalı; bu satır
      // bir görünümün başka birinin havuzuna kopyalanmasını yakalar.
      expect(new Set(acilislar).size, k).toBe(TR_CITY_VIEWS.length);
    }
  });
});

describe("başlık", () => {
  it("ufuk kelimesi GÖVDEDE ve gerçek adların hiçbirinde kaybolmuyor", () => {
    // Ölçülen hata buydu: ortak şablon 56 birim tutuyor, bütçe 49, ve clampTitle kuyruğu
    // atınca «16 Günlük» üretimde 247 yerin 247'sinde kayboluyordu.
    //
    // Adlar ÜRETİMDEN okunmuş en uzun etiketlerdir, uydurulmuş değil: ana sayfanın etiketi
    // `cityLabelWithRegion` ile gelir, yani ilçe adının arkasına ili de ekleyebilir, ve 342
    // Türk slug'ının bu biçimdeki en uzunu «Bahçelievler (İstanbul)» — 23 birim.
    const gercekUzunlar = ["Bahçelievler (İstanbul)", "Kemalpaşa (İstanbul)", "Merter Keresteciler",
      "Şereflikoçhisar", "Mustafakemalpaşa", "Afyonkarahisar", "Kahramanmaraş", "İstanbul"];
    for (const ad of [...SATIRLAR.map(([k]) => k.slice(3)), ...gercekUzunlar]) {
      const t = clampTitle(TR_CITY_BASLIK.replace("{sehir}", ad), TITLE_BODY_BUDGET, ad);
      expect(t, ad).toContain("15 Günlük");
      expect(t, ad).toContain(ad);
      expect(t, ad).toContain("Hava Durumu");
    }
  });

  it("gövde bile sığmadığında katman VAZGEÇER, yarım bir sayı yayımlamaz", () => {
    // clampTitle son çare olarak sondan kırpar; bütçeyi aşan bir GÖVDEDE bunun sonucu
    // «… Hava Durumu 15» olur — ufuk kelimesinin yarısı, yani yazım hatası gibi görünen bir
    // başlık. Böyle bir adda bu katman ortak şablona geri çekilir.
    const cokUzun = "Şereflikoçhisar Belediyesi Merkez Mahallesi";
    expect(clampTitle(TR_CITY_BASLIK.replace("{sehir}", cokUzun), TITLE_BODY_BUDGET, cokUzun))
      .not.toContain("15 Günlük");
    expect(trCityTitle(cokUzun, "tr", ORNEK)).toBeUndefined();
    // …ve gerçek adların hiçbiri bu basamağa düşmüyor.
    for (const ad of [...SATIRLAR.map(([k]) => k.slice(3)), "Bahçelievler (İstanbul)", "Merter Keresteciler"]) {
      expect(trCityTitle(ad, "tr", ORNEK), ad).toBeTruthy();
    }
  });

  it("gövde bütçesini aşan bir başlık yayımlanmıyor", () => {
    for (const [k] of SATIRLAR) {
      const ad = k.slice(3);
      const t = clampTitle(TR_CITY_BASLIK.replace("{sehir}", ad), TITLE_BODY_BUDGET, ad);
      expect(titleWidth(t), `${ad}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });

  it("vaat edilen ufuk ÇEKİLENDEN fazla değil", () => {
    // `forecast-horizon.test.ts`in kuralı: bir anahtar kelime yuvası ölçülen sayıyı taşır,
    // ama çekilenden fazlasını asla vaat etmez. Burada çekilen sayı kaynaktan OKUNUR.
    const server = readFileSync(resolve(process.cwd(), "src/lib/forecast-server.ts"), "utf8");
    const cekilen = Math.max(...[...server.matchAll(/forecast_days=(\d+)/g)].map((m) => Number(m[1])));
    const m = TR_CITY_BASLIK.match(/(?<!\d)(\d+) Günlük/);
    expect(m, TR_CITY_BASLIK).not.toBeNull();
    expect(Number(m![1]), `başlık ${m![1]} gün vaat ediyor, sunucu ${cekilen} çekiyor`).toBeLessThanOrEqual(cekilen);
    expect(Number(m![1])).toBe(15);
  });

  it("görünüm başlıkları yalnız DİZİNLENEN sayfalar için yazılmış", () => {
    // `retired-views.ts` dizinden çıkarılmış görünümlerin listesidir. Oraya bir başlık yazmak,
    // hiçbir tarayıcının davet edilmediği bir sayfaya anahtar kelime koymaktır.
    const emekli = readFileSync(resolve(process.cwd(), "src/lib/seo/retired-views.ts"), "utf8");
    const liste = emekli.slice(emekli.indexOf("RETIRED_VIEWS = new Set(["));
    for (const view of Object.keys(TR_GORUNUM_BASLIKLARI)) {
      expect(liste.includes(`"${view}"`), `${view} stillegilmiş bir görünüm`).toBe(false);
    }
  });

  it("görünüm başlığı kendi içinde kesiliyor", () => {
    for (const [k] of SATIRLAR) {
      const ad = k.slice(3);
      const t = trViewTitle("climate", "tr", { countryCode: "TR", name: "İzmir", slug: "izmir" }, ad)!;
      expect(titleWidth(t), `${ad}: ${t}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(t, ad).toContain("Hava Durumu");
    }
  });
});

describe("sık sorulan sorular", () => {
  it("ilk soru otuz günlük talebi DÜRÜST cevaplıyor", () => {
    const faq = trCityFaq("tr", ORNEK);
    expect(faq.length).toBeGreaterThanOrEqual(3);
    expect(faq[0].q).toContain("30 günlük");
    // Cevap on altı günü ve iklim ortalamasını AYRI AYRI söylemeli; bunu söylemeyen bir cevap
    // otuz günlük bir tahmin vaat etmiş olur.
    expect(faq[0].a).toMatch(/on altı gün/);
    expect(faq[0].a).toMatch(/İKLİM ORTALAMASIDIR|iklim ortalaması/i);
  });

  it("koşullu sorular yalnız kartı taşıyan yerde çıkar", () => {
    const izmir = trCityFaq("tr", ORNEK); // deniz + rüzgâr var
    expect(izmir.some((f) => f.q.includes("imbat"))).toBe(true);
    expect(izmir.some((f) => f.q.includes("deniz suyu"))).toBe(true);
    const konya = trCityFaq("tr", { countryCode: "TR", name: "Konya", slug: "konya" }); // ikisi de yok
    expect(konya.some((f) => f.q.includes("deniz suyu"))).toBe(false);
    const van = trCityFaq("tr", { countryCode: "TR", name: "Van", slug: "van" }); // göl var
    expect(van.some((f) => f.q.includes("Van Gölü"))).toBe(true);
  });

  it("her soru ve cevap yerin adını taşır ve açık yuva bırakmaz", () => {
    for (const [k] of SATIRLAR) {
      const slug = k.slice(3);
      const faq = trCityFaq("tr", { countryCode: "TR", name: slug, slug });
      expect(faq.length, k).toBeGreaterThanOrEqual(3);
      for (const f of faq) {
        expect(f.q, `${k}: ${f.q}`).not.toMatch(/\{\w+\}/);
        expect(f.a, `${k}: ${f.a}`).not.toMatch(/\{\w+\}/);
        expect(f.a.length, k).toBeGreaterThan(100);
      }
    }
  });
});

describe("verdrahtung", () => {
  it("tüm görünüm bileşenleri katmanı çağırıyor", () => {
    // Depodaki ders: İtalyan katmanı YAZILDI, içe aktarıldı ve dört hafta boyunca HİÇ
    // ÇAĞRILMADI — eslint bunu altmış uyarının arasında bildiriyordu, kimse okumadı. Bu satır
    // onu yakalar: `elCityCopy` çağıran her bileşen `trCityCopy` de çağırmalı.
    const dizin = resolve(process.cwd(), "src/components/seo");
    const { readdirSync } = require("node:fs") as typeof import("node:fs");
    const eksik: string[] = [];
    for (const f of readdirSync(dizin).filter((x) => x.endsWith(".tsx"))) {
      const src = readFileSync(resolve(dizin, f), "utf8");
      if (!/=\s*elCityCopy\(/.test(src)) continue;
      if (!/=\s*trCityCopy\(/.test(src)) eksik.push(f);
      // İmzalamak yetmez — çizilmesi de gerekir.
      // Cizim uc bicimden biriyle olur: ViewProse dizisinde, kendi <p>'sinde, ya da bir ??
      // zinciri icinde. Ucunde de `trContext` TANIMIN DISINDA en az bir kez daha gecer.
      else if ((src.match(/trContext/g) ?? []).length < 2) eksik.push(`${f} (cagriliyor ama cizilmiyor)`);
    }
    expect(eksik, eksik.join(", ")).toEqual([]);
  });

  it("ana sayfanın başlık zinciri ve açıklaması katmanı okuyor", () => {
    const src = readFileSync(resolve(process.cwd(), "src/app/(intl)/[lang]/weather/[...slug]/page.tsx"), "utf8");
    expect(src).toContain("trCityTitle(label, lang, r.city)");
    expect(src).toContain("?? trTitle ??");
    expect(src).toContain("?? trFbTitle ??");
    expect(src).toContain('trCityCopy("weather", lang, r.city)');
  });

  it("ikincil görünümlerin açıklaması katmanı okuyor", () => {
    const src = readFileSync(resolve(process.cwd(), "src/lib/seo/city-vertical-meta.ts"), "utf8");
    expect(src).toContain("GORUNUM_TR");
    expect(src).toContain("?? tr ?? cityVerticalContext");
  });

  it("ana sayfanın SSS'i katmanı okuyor", () => {
    const src = readFileSync(resolve(process.cwd(), "src/components/seo/CityWeather.tsx"), "utf8");
    expect(src).toContain("faqs.push(...trCityFaq(lang, city, cityLoc));");
  });
});

describe("kaynak", () => {
  it("ölçüm dosyanın BAŞINDA duruyor, yalnızca uygulanmış değil", () => {
    // Bir sonraki okuyucu sayının nereden geldiğini sormasın diye: 15 ve 30 neden o sayılar,
    // ve «16 günlük» neden hiçbir yerde yok.
    for (const iz of ["30 günlük", "15 günlük", "TAMAMLAMA", "TRENDS", "51,3", "clampTitle"]) {
      expect(KAYNAK_COPY.includes(iz) || KAYNAK_FACTS.includes(iz), iz).toBe(true);
    }
  });
});
