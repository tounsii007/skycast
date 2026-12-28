// ── TÜRKİYE'NİN YERLERİ, YALNIZCA TÜRKÇE İÇİN ─────────────────────────────────────────────
//
// Yer başına değişmeyen bilgiler: il, iklim tipi, konum, rakım, deniz/göl/nehir ve adı olan
// rüzgâr. Bu tablo YALNIZCA `tr` diline ve YALNIZCA Türkiye'deki yerlere hizmet eder (TR_CC).
// Başka hiçbir dil ve başka hiçbir ülke buradan okumaz.
//
// 09.10.2026 tarihli iş emri: büyük ve orta ölçekli Türk şehirlerinin metinlerini yalnızca
// TÜRKÇE'de, Türk yerleri için ve TÜM görünümlerde iyileştirmek.
//
// ── NEDEN AYRI BİR KATMAN, `city-desc-overrides`'a BİR SATIR DEĞİL ────────────────────────
// Çünkü oranın nöbetçisi her anahtar için 34 dilin tamamını ister — iş emrinin dışladığı şeyin
// ta kendisi. Kapı iki koşulu birlikte sorar (dil = tr VE ülke = TR), bu yüzden bu katman
// `/tr/weather/italy/rome` sayfasına asla açılmaz; oradaki ortak şablon olduğu gibi kalır.
//
// ── TÜRK ARAMASININ ÖLÇÜMÜ, 09.10.2026 ────────────────────────────────────────────────────
//
// İKİ AYRI ÖLÇÜM, ve ikisi aynı şeyi söylemiyor. Bunu birbirine karıştırmak bu katmanın en
// kolay hatası olurdu, o yüzden ikisi de burada ayrı ayrı duruyor.
//
//   A) GOOGLE TAMAMLAMA, «<yer> hava durumu» (hl=tr, gl=tr), 285 Türk yeri ölçüldü — yani
//      ŞEHİR SAYFASININ sorusu. Devamların sıralaması:
//
//        30 günlük   140 yer, ortalama sıra 1,4 — 94 yerde BİRİNCİ devam
//        15 günlük   134 yer, sıra 2,8 — 23 yerde birinci
//        90 günlük   131 yer, sıra 3,7
//        yarın       100 · 45 günlük 98 · bugün 72 · 60 günlük 56 · 10 günlük 52
//        saatlik      50 · 5 günlük 41 · 1 haftalık · 20 günlük · 120 günlük
//
//      Bu, bu projede ölçülen HER pazardan daha uzun bir ufuk. Fransa yarını sorar, Britanya
//      on dört günü, Almanya on altıyı; Türkiye otuz, kırk beş, doksan ve yüz yirmi günü
//      soruyor. Buradaki tehlike açık: bu sayıları olduğu gibi başlığa yazmak, sayfanın
//      vermediği bir şeyi vaat etmek olurdu.
//
//   B) GOOGLE TRENDS, Türkiye, son 12 ay, 52 tam haftalık nokta. Her satırda ÇAPA olarak
//      «15 günlük hava durumu» bulunur — iki ayrı Trends çalışması birbiriyle KIYASLANAMAZ,
//      normalleştirme her sette yeniden yapılır. Çapasız okunan ilk çalışmada «polen» 55,2
//      görünmüştü; çapayla 4,6 çıktı. Aradaki fark ölçüm değil, ölçeklemedir.
//
//        15 günlük hava durumu  51,3   (çapa)        yarın hava durumu       30,4
//        30 günlük hava durumu  19,6                 10 günlük hava durumu   12,9
//        sıcaklık               10,0                 saatlik hava durumu      8,6
//        fırtına                 9,4                 sel                      8,4
//        aylık hava durumu       4,8                 polen                    4,6
//        kar yağışı              3,5                 ocak hava durumu         2,4
//        orman yangını           1,5                 radar hava durumu        1,2
//        temmuz hava durumu      1,2                 yağmur ne zaman yağacak  0,8
//        nem oranı               0,7                 hava kalitesi            0,2
//        zirai don               0,2                 uv indeksi               0,0
//        yağış radarı            0,0
//
//      Baş terim ayrı bir sette ölçüldü: «hava durumu» 56,4 · «meteoroloji» 0,8 ·
//      «hava tahmini» 0,0 · «hava raporu» 0,0. Yani FORMÜL «hava durumu»dur; «hava tahmini»
//      bir anahtar kelime DEĞİLDİR ve bir başlıkta yer kaplamamalıdır.
//      Marka seti: «mgm» 38,4 · «accuweather» 12,4 · «windy» 10,7 · «yandex hava durumu» 6,8 ·
//      «meteoblue» 1,5. Pazar devlet kurumuna bağlı: MGM diğer dördünün toplamından büyük.
//
//   NE ÖĞRENİYORUZ. İkincil görünümlerin (hava kalitesi, UV, polen, radar) Türkçe'de KENDİ
//   BAŞINA arama talebi yok denecek kadar azdır — ikisi 0,2 ve 0,0. Bu, o sayfalara metin
//   yazmamak demek değil; o sayfaların başlığında anahtar kelime YARIŞI olmadığı, dolayısıyla
//   yerin kendisini anlatmanın serbest olduğu demektir. Talep ufuktadır, ve ufuk ana sayfa ile
//   uzun vadeli sayfanındır.
//
// ── RAKİPLERİN BAŞLIKLARI, «istanbul hava durumu» SERP'i (hl=tr, gl=tr) ───────────────────
//   MGM                      «İstanbul için anlık hava durumu, saatlik ve 5 günlük…»
//   Yandex                   «İstanbul'dan 30 günlük hava durumu»
//   havadurumu15gunluk.xyz   «İstanbul Hava Durumu 15 Günlük Tahmin»
//   NTV                      «İstanbul İçin 5 Günlük Hava Durumu»
//   AccuWeather              «İstanbul, İstanbul, Türkiye Günlük Hava Durumu»
//   «Diğer aramalar» kutusu: 15 günlük, 30 günlük, yarın, 1 haftalık, 10 günlük, 90 günlük,
//   saatlik. Hiçbirinde «16 günlük» geçmiyor — ve 16, bu sitenin her Türkçe başlığında yazan
//   sayıydı.
//
// ── YAZIM ────────────────────────────────────────────────────────────────────────────────
// Hâl ekleri `tr-ek.ts`ten gelir ve ASLA elle yazılmaz: «İzmir'de» ile «İstanbul'da» arasındaki
// farkı şablon bilemez. Kesme işareti tipografiktir (U+2019). Uzun çizgi boşluklu ( — ).
// Yüzde işareti Türkçede sayıdan ÖNCE gelir: «%40».
import { slugify } from "@/lib/slug";

/** Bu katmanın tek ülkesi. */
export const TR_CC = "TR";

/** İklim tipleri. Köppen değil, Türkiye'nin kendi bölge adlandırması — çünkü metin Türkçe
 *  okunacak ve «Csa» kimsenin aradığı bir şey değil. */
export type TrIklim =
  | "akdeniz"
  | "ege"
  | "marmara"
  | "karadeniz"
  | "karasal"
  | "dogu-karasal"
  | "guneydogu"
  | "ic-ege";

/** İklimin adı — cümlenin içine girecek biçimde, başta küçük harf. */
export const TR_IKLIM_ADI: Readonly<Record<TrIklim, string>> = {
  "akdeniz": "Akdeniz iklimi",
  "ege": "Ege tipi Akdeniz iklimi",
  "marmara": "Marmara geçiş iklimi",
  "karadeniz": "Karadeniz iklimi",
  "karasal": "İç Anadolu karasal iklimi",
  "dogu-karasal": "sert karasal iklim",
  "guneydogu": "yarı kurak Güneydoğu iklimi",
  "ic-ege": "Ege ardı geçiş iklimi",
};

/** İklimin NE YAPTIĞINI söyleyen yan cümle — «…, çünkü {mekanizma}» kalıbına girer.
 *  Küçük harfle başlar, noktayla bitmez. */
export const TR_IKLIM_MEKANIZMA: Readonly<Record<TrIklim, string>> = {
  "akdeniz": "yağışın neredeyse tamamı kasım ile mart arasına sıkışır ve yaz ayları kurak geçer",
  "ege": "yaz öğleden sonraları denizden gelen serinlik sıcağı kırar, yağış ise kış aylarına toplanır",
  "marmara": "iki denizin arasındaki kuşak yazı Akdeniz kadar kurak, kışı Karadeniz kadar yağışlı bırakmaz",
  "karadeniz": "dağ sırası denizden gelen nemli havayı yükseltip yoğuşturur ve yağış her mevsime dağılır",
  "karasal": "gece ile gündüz arasındaki fark kıyıdakinin iki katına çıkar, yaz kurak, kış soğuk ve karlı geçer",
  "dogu-karasal": "kar örtüsü haftalarca kalkmaz ve açık gecelerde sıcaklık ölçülenin çok altına iner",
  "guneydogu": "yaz sıcaklıkları kırk derecenin üstünü görür, yağışsa yalnızca kış aylarında düşer",
  "ic-ege": "kıyının yumuşaklığı yükseldikçe kaybolur, yaz kurak, kış kıyıdan belirgin soğuk geçer",
};

/** İklimin GÜNÜ nasıl kurduğunu söyleyen ikinci yan cümle. İki vermek, aynı cümlenin yirmi
 *  görünümde tekrar etmesini önler. */
export const TR_IKLIM_MEKANIZMA_2: Readonly<Record<TrIklim, string>> = {
  "akdeniz": "güneşin açısı günün sıcaklığını yağıştan daha çok belirler",
  "ege": "sabahın sakinliği ile öğleden sonranın rüzgârı arasındaki fark günün kendisinden büyüktür",
  "marmara": "rüzgârın yönü havayı sıcaklıktan daha çok değiştirir",
  "karadeniz": "bulut ve nem, termometredeki sayıdan daha belirleyicidir",
  "karasal": "aynı günün sabahı ile öğlesi arasında on beş derece bulunabilir",
  "dogu-karasal": "kışın gerçek ölçüsü hissedilen sıcaklıktır, ölçülen değil",
  "guneydogu": "gölge ile güneş arasındaki fark günün kendi aralığı kadardır",
  "ic-ege": "yükseklik, enlemden daha çok şey söyler",
};

/** Bir yerin değişmeyen bilgileri. */
export interface TrSehirBilgi {
  /** İl adı, yazıldığı gibi. İlin kendisi için de yazılır — şablon «{il} ilinde» kurabilsin. */
  il: string;
  /** İklim tipi. */
  iklim: TrIklim;
  /** Yeri KONUMLAYAN tamlama. Küçük harfle başlar, noktayla bitmez, cümlenin ortasına girer.
   *  Her satırda ZORUNLU: yersiz bir cümle her şehirde aynı cümledir. */
  konum: string;
  /** Rakım (m). Türkiye'de iklimi enlemden çok yükseklik kurar, bu yüzden ayrı bir alan. */
  rakim?: number;
  /** Kıyısı olan yerin denizi, adıyla: «Akdeniz», «Ege Denizi», «Karadeniz», «Marmara Denizi». */
  deniz?: string;
  /** Göl adı — «Van Gölü», «Beyşehir Gölü». */
  gol?: string;
  /** Yerleşimi kuran akarsu — «Fırat», «Dicle», «Kızılırmak». */
  nehir?: string;
  /** Adı olan yerel rüzgâr — «lodos», «poyraz», «imbat». Artikelsiz, küçük harf.
   *
   *  ÖLÇÜLMEDİ, ve bu alan bunu açıkça söylemek için böyle yazıldı. Türkiye'de rüzgârların
   *  yönleriyle değil ADLARIYLA anıldığı coğrafi bir olgudur ve metin bu yüzden adı kullanır;
   *  ama «lodos» ya da «poyraz» kelimesinin arama hacmi 09.10.2026'da ÖLÇÜLEMEDİ — Trends o
   *  noktada sert biçimde 429 vermeye başladı ve sonraki oturumda sekme yanıt vermedi. Ölçülmemiş
   *  bir sayıyı tahmin etmektense alanın yanına yazmak doğrusudur: buradaki satırlar bir ANAHTAR
   *  KELİME kararı değil, bir DOĞRULUK kararıdır. Ölçüm yapıldığında bu not yerini sayıya
   *  bırakır. */
  ruzgar?: string;
}

/**
 * Yerler. Anahtar `tr/<slug>` — slug veritabanının kanonik slug'ıdır, uydurulamaz: tamamı
 * 09.10.2026'da üretim sitemap'inden (342 Türk slug'ı) okunmuştur.
 *
 * SIRALAMA: önce 81 il merkezi (alfabetik), sonra ilçeler. İl merkezinin satırı `ust`
 * taşımaz — kendisi merkezdir.
 */
export const TR_SEHIRLER: Readonly<Record<string, TrSehirBilgi>> = {
  // ── 81 İL MERKEZİ ───────────────────────────────────────────────────────────────────────
  "tr/adana": { il: "Adana", iklim: "akdeniz", rakim: 23, nehir: "Seyhan",
    konum: "Çukurova'nın ortasında, Seyhan'ın iki yakasında" },
  "tr/adiyaman": { il: "Adıyaman", iklim: "guneydogu", rakim: 672,
    konum: "Nemrut Dağı'na bakan yamaçların eteğinde, Fırat havzasının kuzeyinde" },
  "tr/afyonkarahisar": { il: "Afyonkarahisar", iklim: "ic-ege", rakim: 1021,
    konum: "volkanik kalenin dibinde, İç Ege yaylasının ortasında" },
  "tr/agri": { il: "Ağrı", iklim: "dogu-karasal", rakim: 1640,
    konum: "Murat Vadisi'nde, Ağrı Dağı'nın batısındaki yüksek ovada" },
  "tr/aksaray": { il: "Aksaray", iklim: "karasal", rakim: 980, gol: "Tuz Gölü",
    konum: "Hasan Dağı ile Tuz Gölü arasındaki düzlükte" },
  "tr/amasya": { il: "Amasya", iklim: "karadeniz", rakim: 412, nehir: "Yeşilırmak",
    konum: "Yeşilırmak'ın kayalıkları yardığı dar boğazda" },
  "tr/ankara": { il: "Ankara", iklim: "karasal", rakim: 938,
    konum: "İç Anadolu'nun kuzeybatısında, Ankara Çayı'nın açtığı havzada" },
  "tr/antalya": { il: "Antalya", iklim: "akdeniz", rakim: 30, deniz: "Akdeniz",
    konum: "Toroslar'ın denize indiği yerde, traverten falezlerin üstünde" },
  "tr/ardahan": { il: "Ardahan", iklim: "dogu-karasal", rakim: 1800, nehir: "Kura",
    konum: "Kura Nehri'nin geçtiği yüksek yayla düzlüğünde" },
  "tr/artvin": { il: "Artvin", iklim: "karadeniz", rakim: 550, nehir: "Çoruh",
    konum: "Çoruh Vadisi'nin dik yamacında, denize elli kilometre kala" },
  "tr/aydin": { il: "Aydın", iklim: "ege", rakim: 64, nehir: "Büyük Menderes",
    konum: "Büyük Menderes Ovası'nda, Aydın Dağları'nın güney eteğinde" },
  "tr/balikesir": { il: "Balıkesir", iklim: "marmara", rakim: 139,
    konum: "Marmara ile Ege arasındaki geçiş kuşağında, Kaz Dağı'nın kuzeydoğusunda" },
  "tr/bartin": { il: "Bartın", iklim: "karadeniz", rakim: 25, nehir: "Bartın Irmağı",
    konum: "Bartın Irmağı'nın kıyısında, denize birkaç kilometre kala" },
  "tr/batman": { il: "Batman", iklim: "guneydogu", rakim: 540, nehir: "Batman Çayı",
    konum: "Dicle'nin kuzeyinde, Raman Dağı'nın eteğindeki düzlükte" },
  "tr/bayburt": { il: "Bayburt", iklim: "dogu-karasal", rakim: 1550, nehir: "Çoruh",
    konum: "Çoruh'un yukarı havzasında, iki dağ sırasının arasındaki yüksek ovada" },
  "tr/bilecik": { il: "Bilecik", iklim: "marmara", rakim: 539,
    konum: "Marmara ile İç Anadolu arasındaki eşikte, Karasu Vadisi'nin üstünde" },
  "tr/bingol": { il: "Bingöl", iklim: "dogu-karasal", rakim: 1151,
    konum: "Doğu Anadolu'nun dağ kuşağında, Bingöl Dağları'nın güney eteğinde" },
  "tr/bitlis": { il: "Bitlis", iklim: "dogu-karasal", rakim: 1545,
    konum: "Van Gölü'ne inen dar vadide, kalenin altındaki yamaçta" },
  "tr/bolu": { il: "Bolu", iklim: "karadeniz", rakim: 725,
    konum: "Köroğlu Dağları ile Bolu Dağı arasındaki ormanlık havzada" },
  "tr/burdur": { il: "Burdur", iklim: "akdeniz", rakim: 967, gol: "Burdur Gölü",
    konum: "Burdur Gölü'nün güney ucunda, Göller Yöresi'nin yaylasında" },
  "tr/bursa": { il: "Bursa", iklim: "marmara", rakim: 155,
    konum: "Uludağ'ın kuzey eteğinde, ovaya bakan basamakta" },
  "tr/canakkale": { il: "Çanakkale", iklim: "marmara", rakim: 3, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Boğaz'ın en dar yerinde, Anadolu yakasının kıyısında" },
  "tr/cankiri": { il: "Çankırı", iklim: "karasal", rakim: 723,
    konum: "Tatlıçay Vadisi'nde, İç Anadolu ile Karadeniz arasındaki eşikte" },
  "tr/corum": { il: "Çorum", iklim: "karasal", rakim: 801,
    konum: "Orta Karadeniz'in iç kuşağında, Çorum Çayı'nın açtığı havzada" },
  "tr/denizli": { il: "Denizli", iklim: "ic-ege", rakim: 354,
    konum: "Büyük Menderes'in yukarı havzasında, Pamukkale travertenlerinin karşısında" },
  "tr/diyarbakir": { il: "Diyarbakır", iklim: "guneydogu", rakim: 675, nehir: "Dicle",
    konum: "Dicle'nin kıyısındaki bazalt platoda, surların içinde" },
  "tr/duzce": { il: "Düzce", iklim: "karadeniz", rakim: 160,
    konum: "Düzce Ovası'nda, Karadeniz kıyısına yirmi kilometre kala" },
  "tr/edirne": { il: "Edirne", iklim: "marmara", rakim: 42, nehir: "Meriç",
    konum: "Meriç, Tunca ve Arda'nın birleştiği düzlükte" },
  "tr/elazig": { il: "Elazığ", iklim: "dogu-karasal", rakim: 1067, gol: "Keban Baraj Gölü",
    konum: "Keban Baraj Gölü'nün güneyinde, Harput'un altındaki ovada" },
  "tr/erzincan": { il: "Erzincan", iklim: "dogu-karasal", rakim: 1185, nehir: "Fırat",
    konum: "Fırat'ın yukarı kolunun açtığı Erzincan Ovası'nda" },
  "tr/erzurum": { il: "Erzurum", iklim: "dogu-karasal", rakim: 1890,
    konum: "Palandöken'in eteğinde, Doğu Anadolu'nun en yüksek büyük ovasında" },
  "tr/eskisehir": { il: "Eskişehir", iklim: "karasal", rakim: 792, nehir: "Porsuk",
    konum: "Porsuk Çayı'nın iki yakasında, İç Anadolu'nun kuzeybatı eşiğinde" },
  "tr/gaziantep": { il: "Gaziantep", iklim: "guneydogu", rakim: 843,
    konum: "Güneydoğu platosunun batı ucunda, Akdeniz'e açılan geçidin başında" },
  "tr/giresun": { il: "Giresun", iklim: "karadeniz", rakim: 10, deniz: "Karadeniz",
    konum: "denize uzanan burnun üstünde, fındık bahçelerinin arasında" },
  "tr/gumushane": { il: "Gümüşhane", iklim: "dogu-karasal", rakim: 1153, nehir: "Harşit Çayı",
    konum: "Harşit Vadisi'nde, Zigana geçidinin güneyinde" },
  "tr/hakkari": { il: "Hakkâri", iklim: "dogu-karasal", rakim: 1720,
    konum: "Cilo-Sat sıradağlarının eteğinde, Zap Suyu'nun yukarı havzasında" },
  "tr/antakya": { il: "Hatay", iklim: "akdeniz", rakim: 85, nehir: "Asi",
    konum: "Asi Nehri'nin kıyısında, Habib-i Neccar Dağı'nın dibinde" },
  "tr/igdir": { il: "Iğdır", iklim: "dogu-karasal", rakim: 858, nehir: "Aras",
    konum: "Aras Ovası'nda, Ağrı Dağı'nın kuzeydoğu eteğinde" },
  "tr/isparta": { il: "Isparta", iklim: "akdeniz", rakim: 1035,
    konum: "Göller Yöresi'nin yaylasında, Davraz Dağı'nın kuzey eteğinde" },
  "tr/istanbul": { il: "İstanbul", iklim: "marmara", rakim: 40, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Karadeniz ile Marmara arasında, Boğaz'ın iki yakasında" },
  "tr/izmir": { il: "İzmir", iklim: "ege", rakim: 25, deniz: "Ege Denizi", ruzgar: "imbat",
    konum: "körfezin dibinde, Yamanlar ile Nif Dağı'nın arasında" },
  "tr/kahramanmaras": { il: "Kahramanmaraş", iklim: "akdeniz", rakim: 568,
    konum: "Ahır Dağı'nın eteğinde, Çukurova'ya açılan ovanın başında" },
  "tr/karabuk": { il: "Karabük", iklim: "karadeniz", rakim: 278, nehir: "Araç Çayı",
    konum: "Araç ile Soğanlı çaylarının birleştiği dar vadide" },
  "tr/karaman": { il: "Karaman", iklim: "karasal", rakim: 1033,
    konum: "Karaman Ovası'nda, Toroslar'ın kuzey eteğinde" },
  "tr/kars": { il: "Kars", iklim: "dogu-karasal", rakim: 1768, nehir: "Kars Çayı",
    konum: "Kars Çayı'nın vadisinde, kalenin altındaki yüksek yaylada" },
  "tr/kastamonu": { il: "Kastamonu", iklim: "karadeniz", rakim: 775,
    konum: "Ilgaz Dağları ile Karadeniz arasındaki iç havzada" },
  "tr/kayseri": { il: "Kayseri", iklim: "karasal", rakim: 1054,
    konum: "Erciyes'in kuzey eteğinde, geniş bir yayla ovasında" },
  "tr/kilis": { il: "Kilis", iklim: "guneydogu", rakim: 640,
    konum: "Suriye sınırının hemen kuzeyinde, zeytinlik ovanın ortasında" },
  "tr/kirikkale": { il: "Kırıkkale", iklim: "karasal", rakim: 751, nehir: "Kızılırmak",
    konum: "Kızılırmak'ın kıyısında, Ankara'nın doğusundaki yaylada" },
  "tr/kirklareli": { il: "Kırklareli", iklim: "marmara", rakim: 203,
    konum: "Istranca Dağları'nın güney eteğinde, Trakya düzlüğünün kuzeyinde" },
  "tr/kirsehir": { il: "Kırşehir", iklim: "karasal", rakim: 985, nehir: "Kızılırmak",
    konum: "Kızılırmak kavsinin içinde, İç Anadolu'nun orta yaylasında" },
  "tr/izmit": { il: "Kocaeli", iklim: "marmara", rakim: 60, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "İzmit Körfezi'nin dibinde, Samanlı Dağları'nın kuzey eteğinde" },
  "tr/konya": { il: "Konya", iklim: "karasal", rakim: 1016,
    konum: "Türkiye'nin en geniş düzlüğünde, Toroslar'a bakan yaylada" },
  "tr/kutahya": { il: "Kütahya", iklim: "ic-ege", rakim: 969, nehir: "Porsuk",
    konum: "Porsuk'un yukarı havzasında, Murat Dağı'nın kuzeydoğusunda" },
  "tr/malatya": { il: "Malatya", iklim: "dogu-karasal", rakim: 954, nehir: "Fırat",
    konum: "Fırat'ın batısında, Beydağı'nın eteğindeki kayısı ovasında" },
  "tr/manisa": { il: "Manisa", iklim: "ege", rakim: 71, nehir: "Gediz",
    konum: "Spil Dağı'nın eteğinde, Gediz Ovası'na bakan yamaçta" },
  "tr/mardin": { il: "Mardin", iklim: "guneydogu", rakim: 1083,
    konum: "Mezopotamya Ovası'na bakan kayalık sırtın üstünde" },
  "tr/mersin": { il: "Mersin", iklim: "akdeniz", rakim: 10, deniz: "Akdeniz",
    konum: "Toroslar ile deniz arasındaki dar kıyı şeridinde" },
  "tr/mugla": { il: "Muğla", iklim: "akdeniz", rakim: 646,
    konum: "çam ormanlarıyla çevrili bir karst ovasında, kıyıdan yirmi kilometre içeride" },
  "tr/mus": { il: "Muş", iklim: "dogu-karasal", rakim: 1320, nehir: "Murat",
    konum: "Muş Ovası'nın kuzey kenarında, Kurtik Dağı'nın eteğinde" },
  "tr/nevsehir": { il: "Nevşehir", iklim: "karasal", rakim: 1224,
    konum: "Kapadokya'nın tüf platosunda, Erciyes ile Hasan Dağı arasında" },
  "tr/nigde": { il: "Niğde", iklim: "karasal", rakim: 1229,
    konum: "Melendiz Dağları ile Bolkar arasındaki yüksek düzlükte" },
  "tr/ordu": { il: "Ordu", iklim: "karadeniz", rakim: 5, deniz: "Karadeniz",
    konum: "Boztepe'nin altındaki kıyı şeridinde, fındık yamaçlarının önünde" },
  "tr/osmaniye": { il: "Osmaniye", iklim: "akdeniz", rakim: 120,
    konum: "Amanos Dağları'nın kuzey eteğinde, Çukurova'nın doğu ucunda" },
  "tr/rize": { il: "Rize", iklim: "karadeniz", rakim: 5, deniz: "Karadeniz",
    konum: "çay bahçelerinin denize indiği dar kıyı şeridinde" },
  "tr/adapazari": { il: "Sakarya", iklim: "marmara", rakim: 31, nehir: "Sakarya",
    konum: "Sakarya Ovası'nın ortasında, Sapanca Gölü'nün doğusunda" },
  "tr/samsun": { il: "Samsun", iklim: "karadeniz", rakim: 10, deniz: "Karadeniz", nehir: "Kızılırmak",
    konum: "Kızılırmak ile Yeşilırmak deltalarının arasındaki kıyıda" },
  "tr/siirt": { il: "Siirt", iklim: "guneydogu", rakim: 895, nehir: "Botan Çayı",
    konum: "Botan Vadisi'nin güneyinde, Güneydoğu'nun dağ eşiğinde" },
  "tr/sinop": { il: "Sinop", iklim: "karadeniz", rakim: 10, deniz: "Karadeniz", ruzgar: "poyraz",
    konum: "Karadeniz'e en çok sokulan yarımadanın boynunda" },
  "tr/sivas": { il: "Sivas", iklim: "dogu-karasal", rakim: 1285, nehir: "Kızılırmak",
    konum: "Kızılırmak'ın yukarı havzasında, geniş bir yayla düzlüğünde" },
  "tr/sanliurfa": { il: "Şanlıurfa", iklim: "guneydogu", rakim: 518,
    konum: "Harran Ovası'na bakan kireçtaşı sırtın eteğinde" },
  "tr/sirnak": { il: "Şırnak", iklim: "guneydogu", rakim: 1400,
    konum: "Cudi Dağı'nın yamacında, Dicle Vadisi'ne bakan yükseltide" },
  "tr/tekirdag": { il: "Tekirdağ", iklim: "marmara", rakim: 5, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Marmara'nın kuzey kıyısında, Ganos Dağı'nın doğu eteğinde" },
  "tr/tokat": { il: "Tokat", iklim: "karadeniz", rakim: 623, nehir: "Yeşilırmak",
    konum: "Yeşilırmak Vadisi'nde, kalenin altındaki ovada" },
  "tr/trabzon": { il: "Trabzon", iklim: "karadeniz", rakim: 10, deniz: "Karadeniz",
    konum: "Zigana'ya tırmanan yamaçların altında, denize bakan basamakta" },
  "tr/tunceli": { il: "Tunceli", iklim: "dogu-karasal", rakim: 914, nehir: "Munzur",
    konum: "Munzur Suyu'nun kıyısında, Munzur Dağları'nın güney eteğinde" },
  "tr/usak": { il: "Uşak", iklim: "ic-ege", rakim: 919,
    konum: "İç Ege'nin yayla kuşağında, Murat Dağı'nın güneybatısında" },
  "tr/van": { il: "Van", iklim: "dogu-karasal", rakim: 1725, gol: "Van Gölü",
    konum: "Van Gölü'nün doğu kıyısında, Erek Dağı'nın eteğinde" },
  "tr/yalova": { il: "Yalova", iklim: "marmara", rakim: 5, deniz: "Marmara Denizi",
    konum: "Marmara'nın güneydoğu kıyısında, Samanlı Dağları'nın önünde" },
  "tr/yozgat": { il: "Yozgat", iklim: "karasal", rakim: 1301,
    konum: "Bozok Yaylası'nın üstünde, çamlığın kenarında" },
  "tr/zonguldak": { il: "Zonguldak", iklim: "karadeniz", rakim: 10, deniz: "Karadeniz",
    konum: "kömür damarlarının denize indiği dik kıyıda" },
  // ── İLÇELER VE BÜYÜK YERLEŞİMLER ──────────────────────────────────────────────────────
  //
  // SIRA ÖLÇÜLMÜŞTÜR, tahmin edilmemiştir. Aşağıdaki yerlerin tamamı, 09.10.2026'da üretimde
  // tek tek sondalanan 342 Türk slug'ının ikincil görünümü DİZİNLENEN 192'si arasındadır
  // (/tr/uv-index/turkiye/<slug>, durum kodu ve robots satırı birlikte okundu). Geri kalan 150
  // yerde her ikincil görünüm `noindex, follow` — oralarda metin okuyucuya ulaşır ama aramaya
  // ulaşmaz, ve sıra buna göre kuruldu.
  //
  // ALTI SLUG BİLEREK DIŞARIDA: akcapinar, cihangir, esenyali, kavakli, merter-keresteciler,
  // gungoren-merter. Hepsi mahalle ölçeğinde ve hepsinin Türkiye'de birden çok adaşı var —
  // «Cihangir» hem Beyoğlu'nda hem Avcılar'da, biri Boğaz yamacında biri Marmara düzlüğünde.
  // Yanlış bir konum, eksik bir konumdan kötüdür; bu yüzden bu altısı kart almadı.
  "tr/arnavutkoy": { il: "İstanbul", iklim: "marmara", rakim: 100,
    konum: "Istranca ormanlarının güney eteğinde, kentin kuzeybatı ucunda" },
  "tr/atasehir": { il: "İstanbul", iklim: "marmara", rakim: 130,
    konum: "Anadolu yakasının iç kesiminde, iki otoyol arasındaki sırtta" },
  "tr/bagcilar": { il: "İstanbul", iklim: "marmara", rakim: 90,
    konum: "Avrupa yakasının iç platosunda, Küçükçekmece Gölü'nün kuzeydoğusunda" },
  "tr/bahcelievler": { il: "İstanbul", iklim: "marmara", rakim: 70,
    konum: "Avrupa yakasında, Marmara kıyısına birkaç kilometre kala" },
  "tr/basaksehir": { il: "İstanbul", iklim: "marmara", rakim: 110,
    konum: "Avrupa yakasının kuzeybatısında, Sazlıdere Barajı'nın doğusunda" },
  "tr/beylikduzu": { il: "İstanbul", iklim: "marmara", rakim: 60, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Marmara kıyısında, Büyükçekmece Gölü'nün batısında" },
  "tr/buyukcekmece": { il: "İstanbul", iklim: "marmara", rakim: 20, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Büyükçekmece Gölü ile Marmara arasındaki kıstakta" },
  "tr/eminonu": { il: "İstanbul", iklim: "marmara", rakim: 10, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Haliç'in güney ağzında, tarihî yarımadanın ucunda" },
  "tr/esenler": { il: "İstanbul", iklim: "marmara", rakim: 100,
    konum: "Avrupa yakasının iç platosunda, Davutpaşa sırtının batısında" },
  "tr/esenyurt": { il: "İstanbul", iklim: "marmara", rakim: 90,
    konum: "Avrupa yakasının batı ucunda, Haramidere vadisinin kuzeyinde" },
  "tr/fatih": { il: "İstanbul", iklim: "marmara", rakim: 30, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "tarihî yarımadada, Haliç ile Marmara arasında" },
  "tr/kucukcekmece": { il: "İstanbul", iklim: "marmara", rakim: 30, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "gölün Marmara'ya açıldığı yerde, lagünün doğu kıyısında" },
  "tr/maltepe": { il: "İstanbul", iklim: "marmara", rakim: 30, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Anadolu yakasının Marmara kıyısında, Aydos Dağı'nın güney eteğinde" },
  "tr/sancaktepe": { il: "İstanbul", iklim: "marmara", rakim: 150,
    konum: "Anadolu yakasının iç kesiminde, Aydos sırtlarının kuzeyinde" },
  "tr/silivri": { il: "İstanbul", iklim: "marmara", rakim: 20, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Marmara'nın kuzey kıyısında, Trakya kıyı ovasının doğusunda" },
  "tr/sisli": { il: "İstanbul", iklim: "marmara", rakim: 100,
    konum: "Avrupa yakasının sırtında, Boğaz ile Haliç arasındaki yükseltide" },
  "tr/sultanbeyli": { il: "İstanbul", iklim: "marmara", rakim: 170,
    konum: "Anadolu yakasının güneydoğusunda, Aydos Dağı'nın doğu eteğinde" },
  "tr/sultangazi": { il: "İstanbul", iklim: "marmara", rakim: 100,
    konum: "Avrupa yakasının kuzeyinde, Alibey Barajı'nın batısında" },
  "tr/umraniye": { il: "İstanbul", iklim: "marmara", rakim: 130,
    konum: "Anadolu yakasının iç sırtlarında, Boğaz'a bakan yamacın arkasında" },
  "tr/uskudar": { il: "İstanbul", iklim: "marmara", rakim: 30, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Boğaz'ın Anadolu yakasında, tarihî yarımadanın karşısında" },
  "tr/zeytinburnu": { il: "İstanbul", iklim: "marmara", rakim: 20, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Marmara kıyısında, tarihî surların hemen batısında" },
  "tr/cankaya": { il: "Ankara", iklim: "karasal", rakim: 1000,
    konum: "Ankara'nın güney sırtlarında, kentin en yüksek mahallelerinde" },
  "tr/cubuk": { il: "Ankara", iklim: "karasal", rakim: 900,
    konum: "Çubuk Ovası'nda, Karadeniz'e açılan vadinin başında" },
  "tr/golbasi": { il: "Ankara", iklim: "karasal", rakim: 980, gol: "Mogan Gölü",
    konum: "Mogan ile Eymir göllerinin arasındaki eşikte" },
  "tr/polatli": { il: "Ankara", iklim: "karasal", rakim: 880, nehir: "Sakarya",
    konum: "Sakarya Nehri'nin kıyısında, Ankara Ovası'nın batı ucunda" },
  "tr/batikent": { il: "Ankara", iklim: "karasal", rakim: 850,
    konum: "Ankara'nın batısında, Çubuk Ovası'na bakan yamaçta" },
  "tr/karabaglar": { il: "İzmir", iklim: "ege", rakim: 100,
    konum: "körfezin güneyindeki yamaçlarda, Kadifekale'nin batısında" },
  "tr/karsiyaka": { il: "İzmir", iklim: "ege", rakim: 10, deniz: "Ege Denizi", ruzgar: "imbat",
    konum: "körfezin kuzey kıyısında, Yamanlar Dağı'nın eteğinde" },
  "tr/konak": { il: "İzmir", iklim: "ege", rakim: 10, deniz: "Ege Denizi", ruzgar: "imbat",
    konum: "körfezin doğu ucunda, Kadifekale'nin altındaki kıyıda" },
  "tr/menemen": { il: "İzmir", iklim: "ege", rakim: 20, nehir: "Gediz",
    konum: "Gediz Ovası'nda, nehrin denize açıldığı düzlükte" },
  "tr/odemis": { il: "İzmir", iklim: "ege", rakim: 120,
    konum: "Küçük Menderes Ovası'nda, Bozdağlar'ın güney eteğinde" },
  "tr/torbali": { il: "İzmir", iklim: "ege", rakim: 30,
    konum: "Küçük Menderes'in yukarı ovasında, Nif Dağı'nın güneyinde" },
  "tr/urla": { il: "İzmir", iklim: "ege", rakim: 30, deniz: "Ege Denizi", ruzgar: "imbat",
    konum: "yarımadanın kuzey kıyısında, körfezin ağzına bakan koyda" },
  "tr/bergama": { il: "İzmir", iklim: "ege", rakim: 70,
    konum: "Bakırçay Ovası'na bakan akropol tepesinin eteğinde" },
  "tr/nilufer": { il: "Bursa", iklim: "marmara", rakim: 150,
    konum: "Bursa Ovası'nın batısında, Uludağ'ın kuzeybatı eteğinde" },
  "tr/inegol": { il: "Bursa", iklim: "marmara", rakim: 290,
    konum: "İnegöl Ovası'nda, Uludağ'ın güneydoğusunda" },
  "tr/gemlik": { il: "Bursa", iklim: "marmara", rakim: 10, deniz: "Marmara Denizi",
    konum: "Gemlik Körfezi'nin dibinde, zeytinlik yamaçların altında" },
  "tr/orhangazi": { il: "Bursa", iklim: "marmara", rakim: 100, gol: "İznik Gölü",
    konum: "İznik Gölü ile Gemlik Körfezi arasındaki geçitte" },
  "tr/mustafakemalpasa": { il: "Bursa", iklim: "marmara", rakim: 50, gol: "Ulubat Gölü", nehir: "Mustafakemalpaşa Çayı",
    konum: "Ulubat Gölü'nün güneybatısında, çayın açtığı ovada" },
  "tr/gebze": { il: "Kocaeli", iklim: "marmara", rakim: 100, deniz: "Marmara Denizi", ruzgar: "lodos",
    konum: "Marmara'nın kuzeydoğu kıyısında, İstanbul'a açılan koridorda" },
  "tr/derince": { il: "Kocaeli", iklim: "marmara", rakim: 30, deniz: "Marmara Denizi",
    konum: "İzmit Körfezi'nin kuzey kıyısında, liman sırtının altında" },
  "tr/korfez": { il: "Kocaeli", iklim: "marmara", rakim: 20, deniz: "Marmara Denizi",
    konum: "İzmit Körfezi'nin kuzey kıyısında, rafineri düzlüğünde" },
  "tr/golcuk": { il: "Kocaeli", iklim: "marmara", rakim: 20, deniz: "Marmara Denizi",
    konum: "İzmit Körfezi'nin güney kıyısında, Samanlı Dağları'nın eteğinde" },
  "tr/corlu": { il: "Tekirdağ", iklim: "marmara", rakim: 180,
    konum: "Ergene Ovası'nda, Trakya'nın sanayi koridorunda" },
  "tr/cerkezkoy": { il: "Tekirdağ", iklim: "marmara", rakim: 160,
    konum: "Istranca eteklerinin güneyinde, Ergene havzasının kuzeyinde" },
  "tr/luleburgaz": { il: "Kırklareli", iklim: "marmara", rakim: 46, nehir: "Lüleburgaz Deresi",
    konum: "derenin kıyısında, Ergene Ovası'nın ortasında" },
  "tr/bandirma": { il: "Balıkesir", iklim: "marmara", rakim: 20, deniz: "Marmara Denizi",
    konum: "Erdek Körfezi'nin doğusunda, Marmara'nın güney kıyısında" },
  "tr/ayvalik": { il: "Balıkesir", iklim: "ege", rakim: 10, deniz: "Ege Denizi", ruzgar: "imbat",
    konum: "Ege kıyısında, Midilli'ye bakan adalar takımının karşısında" },
  "tr/biga": { il: "Çanakkale", iklim: "marmara", rakim: 30,
    konum: "Biga Ovası'nda, Marmara'nın güneybatı kıyısına birkaç kilometre kala" },
  "tr/bozuyuk": { il: "Bilecik", iklim: "marmara", rakim: 730,
    konum: "Bozüyük Ovası'nda, iki büyük yolun kesiştiği eşikte" },
  "tr/akhisar": { il: "Manisa", iklim: "ege", rakim: 95,
    konum: "Akhisar Ovası'nda, zeytin ve tütün düzlüğünün ortasında" },
  "tr/salihli": { il: "Manisa", iklim: "ege", rakim: 110,
    konum: "Gediz Ovası'nda, Bozdağlar'ın kuzey eteğinde" },
  "tr/turgutlu": { il: "Manisa", iklim: "ege", rakim: 80,
    konum: "Gediz Ovası'nda, Manisa ile Salihli arasında" },
  "tr/soma": { il: "Manisa", iklim: "ege", rakim: 100,
    konum: "Bakırçay havzasında, linyit yataklarının üstündeki ovada" },
  "tr/nazilli": { il: "Aydın", iklim: "ege", rakim: 85,
    konum: "Büyük Menderes Ovası'nda, Aydın Dağları'nın güney eteğinde" },
  "tr/soke": { il: "Aydın", iklim: "ege", rakim: 20,
    konum: "Büyük Menderes deltasında, Dilek Yarımadası'nın doğusunda" },
  "tr/kusadasi": { il: "Aydın", iklim: "ege", rakim: 10, deniz: "Ege Denizi", ruzgar: "imbat",
    konum: "körfezin kıyısında, Samsun Dağı'nın kuzey eteğinde" },
  "tr/merkezefendi": { il: "Denizli", iklim: "ic-ege", rakim: 350,
    konum: "Denizli Ovası'nın batısında, travertenlerin güneybatısında" },
  "tr/fethiye": { il: "Muğla", iklim: "akdeniz", rakim: 5, deniz: "Akdeniz",
    konum: "Fethiye Körfezi'nin dibinde, Baba Dağı'nın eteğinde" },
  "tr/alanya": { il: "Antalya", iklim: "akdeniz", rakim: 10, deniz: "Akdeniz",
    konum: "Akdeniz kıyısında, kale yarımadasının iki yanındaki koylarda" },
  "tr/manavgat": { il: "Antalya", iklim: "akdeniz", rakim: 30, deniz: "Akdeniz", nehir: "Manavgat Çayı",
    konum: "çayın denize açıldığı ovada, kıyı şeridinin gerisinde" },
  "tr/muratpasa": { il: "Antalya", iklim: "akdeniz", rakim: 30, deniz: "Akdeniz",
    konum: "falezlerin üstündeki kıyı düzlüğünde, kentin merkez ilçesinde" },
  "tr/belek": { il: "Antalya", iklim: "akdeniz", rakim: 10, deniz: "Akdeniz",
    konum: "Antalya Ovası'nın kıyısında, Köprüçay ile Acısu arasında" },
  "tr/silifke": { il: "Mersin", iklim: "akdeniz", rakim: 20, deniz: "Akdeniz", nehir: "Göksu",
    konum: "Göksu'nun denize açıldığı ovada, kalenin altında" },
  "tr/tarsus": { il: "Mersin", iklim: "akdeniz", rakim: 20, nehir: "Berdan",
    konum: "Berdan Çayı'nın kıyısında, Çukurova'nın batı ucunda" },
  "tr/anamur": { il: "Mersin", iklim: "akdeniz", rakim: 10, deniz: "Akdeniz",
    konum: "Anamur Ovası'nda, Toroslar'ın denize indiği kıyıda" },
  "tr/ceyhan": { il: "Adana", iklim: "akdeniz", rakim: 25, nehir: "Ceyhan",
    konum: "nehrin kıyısında, Çukurova'nın doğu kesiminde" },
  "tr/kozan": { il: "Adana", iklim: "akdeniz", rakim: 110,
    konum: "Toroslar'ın güney eteğinde, kalenin altındaki ovada" },
  "tr/kadirli": { il: "Osmaniye", iklim: "akdeniz", rakim: 110,
    konum: "Ceyhan Ovası'nın kuzeyinde, Toroslar'ın eteğinde" },
  "tr/iskenderun": { il: "Hatay", iklim: "akdeniz", rakim: 5, deniz: "Akdeniz",
    konum: "körfezin kıyısında, Amanos Dağları'nın eteğinde" },
  "tr/dortyol": { il: "Hatay", iklim: "akdeniz", rakim: 20, deniz: "Akdeniz",
    konum: "Amanos Dağları ile deniz arasındaki dar kıyı şeridinde" },
  "tr/arsuz": { il: "Hatay", iklim: "akdeniz", rakim: 10, deniz: "Akdeniz",
    konum: "Akdeniz kıyısında, Amanos'un batı yamaçlarının altında" },
  "tr/samandag": { il: "Hatay", iklim: "akdeniz", rakim: 10, deniz: "Akdeniz", nehir: "Asi",
    konum: "Asi'nin denize açıldığı ovada, Musa Dağı'nın eteğinde" },
  "tr/reyhanli": { il: "Hatay", iklim: "akdeniz", rakim: 100,
    konum: "Amik Ovası'nın güneyinde, Suriye sınırının hemen kuzeyinde" },
  "tr/kirikhan": { il: "Hatay", iklim: "akdeniz", rakim: 100,
    konum: "Amik Ovası'nın doğu kenarında, Amanos geçidinin altında" },
  "tr/nizip": { il: "Gaziantep", iklim: "guneydogu", rakim: 500, nehir: "Fırat",
    konum: "Fırat'a inen platoda, zeytinlik düzlüğün ortasında" },
  "tr/siverek": { il: "Şanlıurfa", iklim: "guneydogu", rakim: 800,
    konum: "Karacadağ'ın güney eteğinde, bazalt platonun üstünde" },
  "tr/viransehir": { il: "Şanlıurfa", iklim: "guneydogu", rakim: 500,
    konum: "Harran düzlüğünün doğusunda, Mardin eşiğine bakan ovada" },
  "tr/suruc": { il: "Şanlıurfa", iklim: "guneydogu", rakim: 550,
    konum: "Suruç Ovası'nda, Suriye sınırının hemen kuzeyinde" },
  "tr/bismil": { il: "Diyarbakır", iklim: "guneydogu", rakim: 540, nehir: "Dicle",
    konum: "Dicle'nin kıyısında, havzanın doğu kesiminde" },
  "tr/ergani": { il: "Diyarbakır", iklim: "guneydogu", rakim: 950,
    konum: "havzanın kuzeyinde, Maden Dağları'nın güney eteğinde" },
  "tr/silvan": { il: "Diyarbakır", iklim: "guneydogu", rakim: 880,
    konum: "havzanın kuzeydoğusunda, Batman Çayı'na bakan platoda" },
  "tr/kiziltepe": { il: "Mardin", iklim: "guneydogu", rakim: 500,
    konum: "Mezopotamya düzlüğünde, Mardin eşiğinin güneyinde" },
  "tr/midyat": { il: "Mardin", iklim: "guneydogu", rakim: 1000,
    konum: "Tur Abdin platosunda, kireçtaşı sırtların üstünde" },
  "tr/nusaybin": { il: "Mardin", iklim: "guneydogu", rakim: 450,
    konum: "Mezopotamya Ovası'nda, Suriye sınırının hemen kuzeyinde" },
  "tr/cizre": { il: "Şırnak", iklim: "guneydogu", rakim: 400, nehir: "Dicle",
    konum: "Dicle'nin kıyısında, Cudi Dağı'nın güneybatı eteğinde" },
  "tr/silopi": { il: "Şırnak", iklim: "guneydogu", rakim: 400,
    konum: "Dicle Ovası'nda, Cudi Dağı ile Irak sınırı arasında" },
  "tr/kahta": { il: "Adıyaman", iklim: "guneydogu", rakim: 700, gol: "Atatürk Baraj Gölü",
    konum: "Nemrut Dağı'na çıkan yolun başında, baraj gölünün kuzeyinde" },
  "tr/elbistan": { il: "Kahramanmaraş", iklim: "dogu-karasal", rakim: 1150, nehir: "Ceyhan",
    konum: "Elbistan Ovası'nda, Ceyhan'ın yukarı havzasında" },
  "tr/ercis": { il: "Van", iklim: "dogu-karasal", rakim: 1690, gol: "Van Gölü",
    konum: "Van Gölü'nün kuzey kıyısında, Zilan Deresi'nin açtığı ovada" },
  "tr/dogubayazit": { il: "Ağrı", iklim: "dogu-karasal", rakim: 1600,
    konum: "Ağrı Dağı'nın güney eteğinde, İran sınırına açılan ovada" },
  "tr/patnos": { il: "Ağrı", iklim: "dogu-karasal", rakim: 1600,
    konum: "Patnos Ovası'nda, Süphan Dağı'nın kuzeyinde" },
  "tr/adilcevaz": { il: "Bitlis", iklim: "dogu-karasal", rakim: 1700, gol: "Van Gölü",
    konum: "Van Gölü'nün kuzey kıyısında, Süphan Dağı'nın eteğinde" },
  "tr/ahlat": { il: "Bitlis", iklim: "dogu-karasal", rakim: 1750, gol: "Van Gölü",
    konum: "Van Gölü'nün kuzeybatı kıyısında, volkanik tüf platosunda" },
  "tr/tatvan": { il: "Bitlis", iklim: "dogu-karasal", rakim: 1720, gol: "Van Gölü",
    konum: "Van Gölü'nün batı ucunda, Nemrut kalderasının eteğinde" },
  "tr/yuksekova": { il: "Hakkâri", iklim: "dogu-karasal", rakim: 1900,
    konum: "Yüksekova düzlüğünde, Cilo sıradağlarının güneyinde" },
  "tr/bafra": { il: "Samsun", iklim: "karadeniz", rakim: 10, deniz: "Karadeniz", nehir: "Kızılırmak",
    konum: "Kızılırmak deltasında, denize açılan ovanın ortasında" },
  "tr/carsamba": { il: "Samsun", iklim: "karadeniz", rakim: 10, deniz: "Karadeniz", nehir: "Yeşilırmak",
    konum: "Yeşilırmak deltasında, Karadeniz kıyı ovasında" },
  "tr/fatsa": { il: "Ordu", iklim: "karadeniz", rakim: 10, deniz: "Karadeniz",
    konum: "Karadeniz kıyısında, fındık yamaçlarının altındaki burunda" },
  "tr/unye": { il: "Ordu", iklim: "karadeniz", rakim: 10, deniz: "Karadeniz",
    konum: "Karadeniz kıyısında, körfezin iç kesimindeki düzlükte" },
  "tr/ardesen": { il: "Rize", iklim: "karadeniz", rakim: 10, deniz: "Karadeniz", nehir: "Fırtına Deresi",
    konum: "derenin denize kavuştuğu yerde, Kaçkarların eteğinde" },
  "tr/erbaa": { il: "Tokat", iklim: "karadeniz", rakim: 230, nehir: "Kelkit",
    konum: "Kelkit Vadisi'nde, ırmağın açtığı ovanın kuzey kenarında" },
  "tr/turhal": { il: "Tokat", iklim: "karadeniz", rakim: 500, nehir: "Yeşilırmak",
    konum: "Yeşilırmak Vadisi'nde, Tokat Ovası'nın batısında" },
  "tr/zile": { il: "Tokat", iklim: "karasal", rakim: 700,
    konum: "Zile Ovası'nda, kalenin altındaki düzlükte" },
  "tr/merzifon": { il: "Amasya", iklim: "karasal", rakim: 750,
    konum: "Suluova'nın kuzeybatısında, Tavşan Dağı'nın eteğinde" },
  "tr/sorgun": { il: "Yozgat", iklim: "karasal", rakim: 1100,
    konum: "Bozok Yaylası'nda, Yozgat'ın doğusundaki düzlükte" },
  "tr/eregli": { il: "Konya", iklim: "karasal", rakim: 1050,
    konum: "Konya Ovası'nın güneydoğu ucunda, Toroslar'a bakan düzlükte" },
  "tr/seydisehir": { il: "Konya", iklim: "karasal", rakim: 1120, gol: "Beyşehir Gölü",
    konum: "Beyşehir Gölü'nün güneyinde, Toroslar'ın kuzey eteğinde" },
  "tr/aksehir": { il: "Konya", iklim: "karasal", rakim: 1000, gol: "Akşehir Gölü",
    konum: "Akşehir Gölü'nün güneyinde, Sultan Dağları'nın eteğinde" },
  "tr/bolvadin": { il: "Afyonkarahisar", iklim: "ic-ege", rakim: 1010, gol: "Eber Gölü",
    konum: "Eber Gölü'nün güneyinde, Afyon Ovası'nın doğusunda" },
  "tr/tavsanli": { il: "Kütahya", iklim: "ic-ege", rakim: 830,
    konum: "linyit havzasının ortasında, Kütahya'nın kuzeybatısında" },
};

/** Bir yerin `tr/<slug>` anahtarı, aranacak sırayla: önce veritabanının kanonik slug'ı,
 *  sonra adın slug'ı. `city-desc-overrides`ten alınmadı, çünkü o dosya arkasında 22 MB
 *  portre çeker; bir anahtar okumak için hiçbiri gerekmez. */
function trAnahtarlar(name: string, slug?: string): string[] {
  const anahtarlar: string[] = [];
  if (slug) anahtarlar.push(`tr/${slug.toLowerCase()}`);
  const adlaSlug = `tr/${slugify(name)}`;
  if (!anahtarlar.includes(adlaSlug)) anahtarlar.push(adlaSlug);
  return anahtarlar;
}

export interface TrYerRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** Aynı ülkede gölgelenmiş bir adaş, ASLA ana yerin kartını devralmaz — `city-desc-overrides`
   *  ile aynı kural, aynı gerekçe. */
  shadowed?: boolean;
}

/** Bir Türk yerinin kartı, ya da undefined. YALNIZCA TR'ye cevap verir; dil kapısı çağırandadır,
 *  çünkü sayfanın hangi dilde çizildiğini yalnızca o bilir. */
export function trSehirBilgi(place: TrYerRef): TrSehirBilgi | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || cc.toUpperCase() !== TR_CC) return undefined;
  for (const anahtar of trAnahtarlar(place.name, place.slug)) {
    const satir = TR_SEHIRLER[anahtar];
    if (satir) return satir;
  }
  return undefined;
}

/** Bu sayfa Türkçe katmanını okumalı mı: dil TÜRKÇE ve yer TÜRKİYE'de. İkisi birden, hiçbir
 *  zaman yalnız biri. */
export function trTurkiyeSayfasiMi(lang: string, countryCode?: string): boolean {
  return lang === "tr" && !!countryCode && countryCode.toUpperCase() === TR_CC;
}
