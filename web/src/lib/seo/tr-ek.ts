/**
 * ── TÜRKÇE ÇEKİM EKLERİ: ÜNLÜ UYUMU, ÜNSÜZ BENZEŞMESİ VE KESME İŞARETİ ────────────────────
 *
 * Bu dosya tek bir iş yapar: bir YER ADINA hâl ekini doğru biçimde ekler. «İstanbul'da» ama
 * «İzmir'de», «Uşak'ta» ama «Bolu'da», «Antalya'ya» ama «Van'a», «Muğla'nın» ama «Van'ın».
 *
 * NEDEN AYRI BİR DOSYA. Çünkü bu, bu katmanın en riskli parçası. Diğer dillerde bir şablon
 * yanlış edat seçtiğinde cümle kulağı tırmalar; Türkçede yanlış ek, metni okunmaz yapar ve
 * 342 yer adının her birinde ayrı ayrı yanlış olabilir. Depodaki benzer tuzaklar kayıtlı:
 * Fransızca «à Le Kram» (fr-city-copy), İngilizce «a Arizona» (us-city-copy). İkisi de bir
 * ŞABLONUN bir yer adı hakkında varsayımda bulunmasıydı. Türkçede varsayım kaçınılmaz, o yüzden
 * kural burada tek bir yerde durur ve kendi nöbetçisi vardır.
 *
 * ── KURAL ─────────────────────────────────────────────────────────────────────────────────
 *
 * 1. SON ÜNLÜ belirler. Kalın: a ı o u → ek kalın. İnce: e i ö ü → ek ince. Düzlük/yuvarlaklık
 *    dört biçimli ekler (-In, -I) için gerekir: a/ı → ı, e/i → i, o/u → u, ö/ü → ü.
 *    Şapkalı ünlüler (â î û) harf olarak a/i/u sayılır — «Hakkâri» son ünlüsü i'dir, ince.
 *    DİKKAT: uyumu SON ünlü verir, ilk değil. «Kütahya'da» doğrudur, «Kütahya'de» değil.
 *
 * 2. SON SES ünsüz benzeşmesini belirler. Sert ünsüzle (f s t k ç ş h p — «FıSTıKÇı ŞaHaP»)
 *    biten adda -DA/-DAn ekleri -ta/-te/-tan/-ten olur: «Uşak'ta», «Gaziantep'te», «Sivas'ta».
 *    Ünlüyle biten adda bu soru hiç sorulmaz; orada d kalır.
 *
 * 3. ÜNLÜYLE BİTEN ada kaynaştırma harfi girer: yönelmede y («Antalya'ya»), ilgi ve belirtmede
 *    n/y («Muğla'nın», «Bursa'yı»).
 *
 * 4. KESME İŞARETİ her zaman konur: özel ada gelen çekim eki kesmeyle ayrılır (TDK). Tek tırnak
 *    değil, tipografik kesme (U+2019) — deponun geri kalanı Türkçe metinde bunu kullanır.
 *
 * ── KURALIN YETMEDİĞİ YER: İYELİK KÖKLÜ ADLAR ─────────────────────────────────────────────
 *
 * Bazı yer adları zaten bir iyelik eki taşır — «Kocaeli» (koca + el + i), «Beyoğlu», «Zeytinburnu»,
 * «Beylikdüzü», «Eminönü», «Tunceli», «Kırklareli». Bunlar hâl ekini zamir n'siyle alır:
 * «Kocaeli'nde», «Beyoğlu'nda», «Zeytinburnu'ndan» — kural tek başına «Kocaeli'de» yazardı ve bu
 * yanlıştır. Bu yüzden iyelik köklü sonlar ayrı bir listede durur ve ÖNCE sorulur.
 *
 * Liste adın SONUNA bakar, köküne değil, ve bu bilinçlidir: «Denizli» son üç harfiyle «zli»dir,
 * «eli» değil — eşleşmez. «Sultanbeyli» «eyli»dir — eşleşmez. Yanlış eşleşme riski listeyi
 * uzatmakla değil, UZUN sonlarla düşer, o yüzden «eli» dışındaki her giriş üç harften uzundur.
 *
 * Son çare her zaman açık geçersiz kılmadır: tablo satırı kendi biçimini yazabilir (`ekKok`).
 */

/** Türkçe ünlüler, şapkalılar dâhil. Şapkalı olanlar uyumda a/i/u sayılır. */
const UNLULER = "aâeıiîoöuûü";

/** Son ünlünün uyum sınıfı. */
type Uyum = "a" | "e" | "i" | "o" | "u" | "oe" | "ue" | "ı";

/** «FıSTıKÇı ŞaHaP» — sertleşmeyi tetikleyen ünsüzler. */
const SERT = "fstkçşhp";

/** Küçük harfe çevirme, Türkçe kurallarıyla: I → ı, İ → i. `toLowerCase()` tek başına
 *  «İSTANBUL» için «i̇stanbul» üretir (nokta ayrı bir birleşen olarak kalır) ve son ünlü
 *  taraması bundan etkilenmez — ama son HARF taraması etkilenirdi. */
function trKucuk(s: string): string {
  return s.replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase();
}

/** Adın sonundaki, uyumu belirleyen ünlü. Parantez içi ekler ve rakamlar atlanır:
 *  «Mersin (İçel)» uyumunu «Mersin»den alır, «İçel»den değil. */
function sonUnlu(ad: string): string | undefined {
  const temiz = trKucuk(ad).replace(/\s*\([^)]*\)\s*$/, "").replace(/[^a-zâîûçğıöşü]/g, "");
  for (let i = temiz.length - 1; i >= 0; i--) {
    const h = temiz[i];
    if (UNLULER.includes(h)) return h === "â" ? "a" : h === "î" ? "i" : h === "û" ? "u" : h;
  }
  return undefined;
}

/** Adın sonundaki, benzeşmeyi belirleyen harf. */
function sonHarf(ad: string): string | undefined {
  const temiz = trKucuk(ad).replace(/\s*\([^)]*\)\s*$/, "").replace(/[^a-zâîûçğıöşü]/g, "");
  return temiz.length ? temiz[temiz.length - 1] : undefined;
}

/** İyelik köklü adların sonları. Hâl eki bunlara zamir n'siyle gelir. */
const IYELIK_SONLARI: readonly string[] = [
  "oğlu", "önü", "burnu", "düzü", "suyu", "başı", "bağı", "yurdu", "ovası", "deresi",
  "köprüsü", "tepesi", "kalesi", "sarayı", "boğazı", "çayı", "gölü", "adası", "pazarı",
  "hisarı", "limanı", "iskelesi", "yaylası", "altı", "üstü", "eli",
];

/** Ad iyelik köklü mü — «Kocaeli», «Beyoğlu», «Zeytinburnu»? */
export function iyelikKoklu(ad: string): boolean {
  const temiz = trKucuk(ad).replace(/\s*\([^)]*\)\s*$/, "").trim();
  return IYELIK_SONLARI.some((s) => temiz.endsWith(s));
}

/** Kesme işareti. DÜZ olan (U+0027), tipografik olan değil.
 *
 *  Bu bir tercih değil, deponun ölçülmüş ev biçimidir: `typography.guard.test.ts`,
 *  «writes the in-word apostrophe straight, in every language that has one» — ve Türkçe o
 *  testin CURLY_LANGS kümesindedir. Gerekçe testin kendi yorumunda duruyor:
 *  `scripts/lib/wc-typography.mjs` iki harf arasındaki ’ işaretini her dil için ' işaretine
 *  çeviriyor, yani tipografik olan yalnızca derleyicinin hiç bakmadığı tablolarda hayatta
 *  kalır — ve orada da karışık bir dosya üretir. 29.09.2026'da Türkçede 1.439 tipografik
 *  işaret 589 düz işaretle aynı dosyalarda bulunmuş ve süpürülmüştü.
 *
 *  İlk yazımda burada U+2019 vardı ve bu katmanın kendi nöbetçisi onu «tipografik olmalı»
 *  diye tutuyordu — yani kural yanlış yazılmıştı ve nöbetçi yanlışı koruyordu. */
export const KESME = "'";

/** İki biçimli ek için ünlü (a/e), dört biçimli ek için ünlü (ı/i/u/ü). */
function ikiBicimli(u: string | undefined): "a" | "e" {
  return u !== undefined && "aıouâû".includes(u) ? "a" : "e";
}
function dortBicimli(u: string | undefined): "ı" | "i" | "u" | "ü" {
  if (u === undefined) return "i";
  if ("aı".includes(u)) return "ı";
  if ("ei".includes(u)) return "i";
  if ("ou".includes(u)) return "u";
  return "ü"; // ö, ü
}

/** Ad ünlüyle mi bitiyor? */
function unluyleBiter(ad: string): boolean {
  const h = sonHarf(ad);
  return h !== undefined && UNLULER.includes(h);
}

/** -DA sertleşir mi? Yalnız sert ünsüzle biten adda, ve ünlüyle biten adda hiç. */
function sertlesir(ad: string): boolean {
  const h = sonHarf(ad);
  return h !== undefined && SERT.includes(h);
}

/**
 * BULUNMA HÂLİ (-DA): «İstanbul'da», «İzmir'de», «Uşak'ta», «Gaziantep'te», «Kocaeli'nde».
 *
 * Bu katmanın en çok kullanılan biçimi — «{yerde} hava» cümlelerinin tamamı buradan gelir.
 */
export function yerde(ad: string): string {
  const u = sonUnlu(ad);
  const a = ikiBicimli(u);
  if (iyelikKoklu(ad)) return `${ad}${KESME}n${a === "a" ? "da" : "de"}`;
  const d = sertlesir(ad) ? "t" : "d";
  return `${ad}${KESME}${d}${a}`;
}

/** ÇIKMA HÂLİ (-DAn): «İstanbul'dan», «Uşak'tan», «Kocaeli'nden». */
export function yerden(ad: string): string {
  const u = sonUnlu(ad);
  const a = ikiBicimli(u);
  if (iyelikKoklu(ad)) return `${ad}${KESME}n${a === "a" ? "dan" : "den"}`;
  const d = sertlesir(ad) ? "t" : "d";
  return `${ad}${KESME}${d}${a}n`;
}

/** YÖNELME HÂLİ (-(y)A): «Van'a», «Antalya'ya», «İzmir'e», «Kocaeli'ne». */
export function yere(ad: string): string {
  const a = ikiBicimli(sonUnlu(ad));
  if (iyelikKoklu(ad)) return `${ad}${KESME}n${a}`;
  return `${ad}${KESME}${unluyleBiter(ad) ? "y" : ""}${a}`;
}

/** İLGİ HÂLİ (-(n)In): «Van'ın», «Muğla'nın», «İzmir'in», «Kocaeli'nin». */
export function yerin(ad: string): string {
  const i = dortBicimli(sonUnlu(ad));
  if (iyelikKoklu(ad)) return `${ad}${KESME}n${i}n`;
  return `${ad}${KESME}${unluyleBiter(ad) ? "n" : ""}${i}n`;
}

/** BELİRTME HÂLİ (-(y)I): «Van'ı», «Bursa'yı», «İzmir'i», «Kocaeli'ni». */
export function yeri(ad: string): string {
  const i = dortBicimli(sonUnlu(ad));
  if (iyelikKoklu(ad)) return `${ad}${KESME}n${i}`;
  return `${ad}${KESME}${unluyleBiter(ad) ? "y" : ""}${i}`;
}

/** Nöbetçi ve denetimler için: tüm biçimler bir arada. Sunum yolunda kullanılmaz. */
export const TR_EK_BICIMLERI = { yerde, yerden, yere, yerin, yeri } as const;
