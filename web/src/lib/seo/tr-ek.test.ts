import { describe, expect, it } from "vitest";
import { iyelikKoklu, yerde, yerden, yere, yerin, yeri, KESME } from "./tr-ek";

/**
 * Bu nöbetçi, Türkçe katmanının altındaki tek kuralı tutar: hâl eki.
 *
 * NEDEN EL YAZISI BİR BEKLENTİ TABLOSU, HESAPLANMIŞ BİR TANE DEĞİL. Çünkü kuralı iki kez yazmak
 * hiçbir şeyi ölçmez — ikisi de aynı yanlışı yapar. Aşağıdaki 81 il ve 70 ilçe TEK TEK yazım
 * kılavuzuna göre yazılmıştır; nöbetçinin işi motoru bu listeye karşı denemektir, kendi
 * kopyasına karşı değil.
 *
 * Liste 81 ilin TAMAMINI içerir. Eksik bırakılan bir il, bu katmanın sessizce yanlış yazacağı
 * bir il demektir — ve bir tanesi bile 342 yerin bir bölümünü bozar.
 */

/** 81 il, bulunma hâlinde. Yazım kılavuzuna göre tek tek. */
const ILLER: ReadonlyArray<[string, string]> = [
  ["Adana", "Adana'da"], ["Adıyaman", "Adıyaman'da"], ["Afyonkarahisar", "Afyonkarahisar'da"],
  ["Ağrı", "Ağrı'da"], ["Aksaray", "Aksaray'da"], ["Amasya", "Amasya'da"], ["Ankara", "Ankara'da"],
  ["Antalya", "Antalya'da"], ["Ardahan", "Ardahan'da"], ["Artvin", "Artvin'de"], ["Aydın", "Aydın'da"],
  ["Balıkesir", "Balıkesir'de"], ["Bartın", "Bartın'da"], ["Batman", "Batman'da"], ["Bayburt", "Bayburt'ta"],
  ["Bilecik", "Bilecik'te"], ["Bingöl", "Bingöl'de"], ["Bitlis", "Bitlis'te"], ["Bolu", "Bolu'da"],
  ["Burdur", "Burdur'da"], ["Bursa", "Bursa'da"], ["Çanakkale", "Çanakkale'de"], ["Çankırı", "Çankırı'da"],
  ["Çorum", "Çorum'da"], ["Denizli", "Denizli'de"], ["Diyarbakır", "Diyarbakır'da"], ["Düzce", "Düzce'de"],
  ["Edirne", "Edirne'de"], ["Elazığ", "Elazığ'da"], ["Erzincan", "Erzincan'da"], ["Erzurum", "Erzurum'da"],
  ["Eskişehir", "Eskişehir'de"], ["Gaziantep", "Gaziantep'te"], ["Giresun", "Giresun'da"],
  ["Gümüşhane", "Gümüşhane'de"], ["Hakkâri", "Hakkâri'de"], ["Hatay", "Hatay'da"], ["Iğdır", "Iğdır'da"],
  ["Isparta", "Isparta'da"], ["İstanbul", "İstanbul'da"], ["İzmir", "İzmir'de"],
  ["Kahramanmaraş", "Kahramanmaraş'ta"], ["Karabük", "Karabük'te"], ["Karaman", "Karaman'da"],
  ["Kars", "Kars'ta"], ["Kastamonu", "Kastamonu'da"], ["Kayseri", "Kayseri'de"], ["Kilis", "Kilis'te"],
  ["Kırıkkale", "Kırıkkale'de"], ["Kırklareli", "Kırklareli'nde"], ["Kırşehir", "Kırşehir'de"],
  ["Kocaeli", "Kocaeli'nde"], ["Konya", "Konya'da"], ["Kütahya", "Kütahya'da"], ["Malatya", "Malatya'da"],
  ["Manisa", "Manisa'da"], ["Mardin", "Mardin'de"], ["Mersin", "Mersin'de"], ["Muğla", "Muğla'da"],
  ["Muş", "Muş'ta"], ["Nevşehir", "Nevşehir'de"], ["Niğde", "Niğde'de"], ["Ordu", "Ordu'da"],
  ["Osmaniye", "Osmaniye'de"], ["Rize", "Rize'de"], ["Sakarya", "Sakarya'da"], ["Samsun", "Samsun'da"],
  ["Siirt", "Siirt'te"], ["Sinop", "Sinop'ta"], ["Sivas", "Sivas'ta"], ["Şanlıurfa", "Şanlıurfa'da"],
  ["Şırnak", "Şırnak'ta"], ["Tekirdağ", "Tekirdağ'da"], ["Tokat", "Tokat'ta"], ["Trabzon", "Trabzon'da"],
  ["Tunceli", "Tunceli'nde"], ["Uşak", "Uşak'ta"], ["Van", "Van'da"], ["Yalova", "Yalova'da"],
  ["Yozgat", "Yozgat'ta"], ["Zonguldak", "Zonguldak'ta"],
];

/** İlçe ve belde adları — motorun zorlandığı yerler: iyelik kökleri, sert ünsüzler, ve son
 *  ünlünün ilk ünlüyle çeliştiği adlar. */
const ILCELER: ReadonlyArray<[string, string]> = [
  // İyelik köklü: kural tek başına burada yanılır, zamir n'si şart
  ["Beyoğlu", "Beyoğlu'nda"], ["Zeytinburnu", "Zeytinburnu'nda"], ["Beylikdüzü", "Beylikdüzü'nde"],
  ["Eminönü", "Eminönü'nde"], ["Çayeli", "Çayeli'nde"], ["Adapazarı", "Adapazarı'nda"],
  ["Beypazarı", "Beypazarı'nda"], ["Gölbaşı", "Gölbaşı'nda"], ["Kuşadası", "Kuşadası'nda"],
  ["Konyaaltı", "Konyaaltı'nda"], ["Döşemealtı", "Döşemealtı'nda"],
  // İyelik köklü GİBİ görünüp olmayanlar — liste bunları yakalamamalı
  ["Denizli", "Denizli'de"], ["Sultanbeyli", "Sultanbeyli'de"], ["Ereğli", "Ereğli'de"],
  ["Esenyurt", "Esenyurt'ta"], ["Çukurova", "Çukurova'da"], ["Bağcılar", "Bağcılar'da"],
  ["Karabağlar", "Karabağlar'da"],
  // Sert ünsüz: -ta / -te
  ["Fatih", "Fatih'te"], ["Pendik", "Pendik'te"], ["Beşiktaş", "Beşiktaş'ta"], ["İzmit", "İzmit'te"],
  ["Gölcük", "Gölcük'te"], ["Ödemiş", "Ödemiş'te"], ["Marmaris", "Marmaris'te"], ["Ürgüp", "Ürgüp'te"],
  ["Nizip", "Nizip'te"], ["Konak", "Konak'ta"], ["Manavgat", "Manavgat'ta"], ["Kaş", "Kaş'ta"],
  ["Of", "Of'ta"], ["Akçaabat", "Akçaabat'ta"], ["Etimesgut", "Etimesgut'ta"], ["Mamak", "Mamak'ta"],
  ["Serik", "Serik'te"], ["Gemlik", "Gemlik'te"], ["Silopi", "Silopi'de"],
  // Son ünlü ilk ünlüyle çelişiyor — uyumu SON ünlü verir
  ["Kadıköy", "Kadıköy'de"], ["Bakırköy", "Bakırköy'de"], ["Arnavutköy", "Arnavutköy'de"],
  ["Çekmeköy", "Çekmeköy'de"], ["Küçükçekmece", "Küçükçekmece'de"], ["Gaziosmanpaşa", "Gaziosmanpaşa'da"],
  ["Kâğıthane", "Kâğıthane'de"], ["Bahçelievler", "Bahçelievler'de"], ["Güngören", "Güngören'de"],
  ["Sarıyer", "Sarıyer'de"], ["Üsküdar", "Üsküdar'da"], ["Ataşehir", "Ataşehir'de"],
  ["Başakşehir", "Başakşehir'de"], ["Sancaktepe", "Sancaktepe'de"], ["Maltepe", "Maltepe'de"],
  ["Kartal", "Kartal'da"], ["Tuzla", "Tuzla'da"], ["Silivri", "Silivri'de"], ["Şile", "Şile'de"],
  ["Bornova", "Bornova'da"], ["Karşıyaka", "Karşıyaka'da"], ["Buca", "Buca'da"], ["Bayraklı", "Bayraklı'da"],
  ["Nilüfer", "Nilüfer'de"], ["Osmangazi", "Osmangazi'de"], ["Yıldırım", "Yıldırım'da"],
  ["İnegöl", "İnegöl'de"], ["Mudanya", "Mudanya'da"], ["Karacabey", "Karacabey'de"],
  ["Bodrum", "Bodrum'da"], ["Alanya", "Alanya'da"], ["Fethiye", "Fethiye'de"], ["Çeşme", "Çeşme'de"],
  ["İskenderun", "İskenderun'da"], ["Antakya", "Antakya'da"], ["Turgutlu", "Turgutlu'da"],
  ["Çorlu", "Çorlu'da"], ["Gebze", "Gebze'de"], ["Darıca", "Darıca'da"], ["Polatlı", "Polatlı'da"],
  ["Çankaya", "Çankaya'da"], ["Keçiören", "Keçiören'de"], ["Sincan", "Sincan'da"],
  ["Yenimahalle", "Yenimahalle'de"], ["Altındağ", "Altındağ'da"],
];

describe("türkçe hâl ekleri", () => {
  it.each(ILLER)("%s -> %s", (ad, beklenen) => {
    expect(yerde(ad)).toBe(beklenen);
  });

  it("81 ilin tamamı listede", () => {
    // Eksik bir il, sessizce yanlış yazılan bir il demektir.
    expect(ILLER).toHaveLength(81);
    expect(new Set(ILLER.map(([ad]) => ad)).size).toBe(81);
  });

  it.each(ILCELER)("%s -> %s", (ad, beklenen) => {
    expect(yerde(ad)).toBe(beklenen);
  });

  it("çıkma hâli, bulunma hâlinin aynı ünlüsünü ve aynı ünsüzünü alır", () => {
    for (const [ad, yerdeHali] of [...ILLER, ...ILCELER]) {
      expect(yerden(ad), ad).toBe(yerdeHali + "n");
    }
  });

  it.each([
    ["Van", "Van'a"], ["İzmir", "İzmir'e"], ["Antalya", "Antalya'ya"], ["Bursa", "Bursa'ya"],
    ["Muğla", "Muğla'ya"], ["Kocaeli", "Kocaeli'ne"], ["Beyoğlu", "Beyoğlu'na"],
    ["Uşak", "Uşak'a"], ["Gaziantep", "Gaziantep'e"], ["Niğde", "Niğde'ye"], ["Ordu", "Ordu'ya"],
  ])("yönelme: %s -> %s", (ad, beklenen) => {
    expect(yere(ad)).toBe(beklenen);
  });

  it.each([
    ["Van", "Van'ın"], ["İzmir", "İzmir'in"], ["Muğla", "Muğla'nın"], ["Bursa", "Bursa'nın"],
    ["Ordu", "Ordu'nun"], ["Bingöl", "Bingöl'ün"], ["Kocaeli", "Kocaeli'nin"],
    ["Zeytinburnu", "Zeytinburnu'nun"], ["Çorum", "Çorum'un"], ["Niğde", "Niğde'nin"],
    ["Uşak", "Uşak'ın"], ["Karabük", "Karabük'ün"],
  ])("ilgi: %s -> %s", (ad, beklenen) => {
    expect(yerin(ad)).toBe(beklenen);
  });

  it("özel adda ünsüz yumuşaması YAZIMDA gösterilmez", () => {
    // «Zonguldağın» değil «Zonguldak'ın» — yazım kılavuzunun açık kuralı. Motor yumuşatma
    // yapmıyor, ve bu satır onun yapmaya BAŞLAMADIĞINI tutar.
    expect(yerin("Zonguldak")).toBe("Zonguldak'ın");
    expect(yeri("Uşak")).toBe("Uşak'ı");
    expect(yerin("Sinop")).toBe("Sinop'un");
  });

  it("kesme işareti DÜZ, tipografik değil — deponun ev biçimi", () => {
    // typography.guard.test.ts: «writes the in-word apostrophe straight, in every language
    // that has one», ve Türkçe o testin CURLY_LANGS kümesinde.
    expect(KESME).toBe(String.fromCharCode(39));
    for (const [ad] of ILLER) expect(yerde(ad), ad).not.toContain("’");
  });

  it("iyelik listesi yalnız gerçekten iyelik köklü adı yakalar", () => {
    for (const ad of ["Kocaeli", "Kırklareli", "Tunceli", "Beyoğlu", "Adapazarı", "Gölbaşı"]) {
      expect(iyelikKoklu(ad), ad).toBe(true);
    }
    for (const ad of ["Denizli", "Sultanbeyli", "Ereğli", "Esenyurt", "Çukurova", "Karabağlar", "Bağcılar"]) {
      expect(iyelikKoklu(ad), ad).toBe(false);
    }
  });
});
