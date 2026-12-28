// ── TÜRK YERLERİ İÇİN TÜRKÇE PARAGRAF ────────────────────────────────────────────────────
//
// `tr-city-facts`in ikizi: kart orada, cümle burada. Tek kapı `trCityCopy`dir ve sırayla dört
// şeyi sorar — dil, ülke, gölgelenmiş adaş, kart. Herhangi biri eksikse undefined döner ve
// çağıran tam olarak eskisi gibi çizer. Bu dosyanın riski yukarıdan sınırlıdır: en kötü
// ihtimalle bir paragraf EKSİK olur, asla yanlış bir paragraf çıkmaz.
//
// ── HER GÖRÜNÜM NEDEN KENDİ SÖZÜNÜ SÖYLER ────────────────────────────────────────────────
// Çünkü bu sayfalar bugüne kadar enlemden türetilmiş TEK bir güneş geometrisi paragrafını
// paylaşıyordu — Antalya ile Osaka'ya iki sayısı değişmiş aynı cümleyi veren paragraf.
// Burada radar sayfası yağmurun GELİP GELMEYECEĞİNİ, hava sayfası kışın kömürle ısınmayı,
// iklim sayfası AYLARI, sel sayfası Türkiye'nin gerçek afetini konuşur.
//
// ── ÖLÇÜM NE DEDİ, VE BAŞLIK NEDEN DEĞİŞTİ ───────────────────────────────────────────────
// Rakamların tamamı `tr-city-facts`in başındadır. Başlık için belirleyici olan iki satır:
//
//   1. Ortak Türkçe şablon «{c} Hava Durumu – Bugün, Saatlik ve 16 Günlük Tahmin» yazıyordu.
//      Gövde bütçesi 49 birim (TITLE_BODY_BUDGET); bu şablon İstanbul'da 56 birim tutuyor, yani
//      clampTitle kuyruğu atıyor ve canlı sayfada görünen başlık «İstanbul Hava Durumu – Bugün,
//      Saatlik» oluyordu. 09.10.2026'da üretimde ölçüldü. Yani UFUK KELİMESİ her Türk şehrinde
//      kayboluyordu — hem de pazarın birinci sorduğu kelime o.
//   2. «16 günlük» Türkçe tamamlamaların HİÇBİRİNDE geçmiyor. Ölçülen basamaklar 5, 7, 10, 15,
//      20, 30, 45, 60, 90, 120.
//
// BU YÜZDEN UFUK BAŞLIĞIN BAŞINA TAŞINDI, kuyruğuna değil. Yunan katmanı tersini yapar ve haklı
// olarak yapar: orada en çok aranan kelime «yarın»dır, o yüzden tireden ÖNCE durur ve ufuk
// arkada feda edilir. Türkiye'de sıra terstir — tamamlamalarda «yarın» 100 yerde, ufuk 140
// yerde ve birinci sırada çıkıyor. Başlığın kesilen yeri hep kuyruk olduğuna göre, ufuk GÖVDEDE
// olmalıdır. Aynı kural, zıt sonuç; ölçüm yön değiştirdiği için.
//
// SAYI NEDEN 15, 30 DEĞİL. Çünkü ana sayfa on altı gün çeker (`forecast-server`,
// forecast_days=16) ve `forecast-horizon.test.ts`in yazdığı kural açıktır: bir ANAHTAR KELİME
// YUVASI ölçülen sayıyı taşır, ama çekilenden fazlasını ASLA vaat etmez. 30 bu tavanın
// üstündedir; 15 altındadır ve ölçümde 134 yerde, ortalama 2,8. sırada geçer. Türk pazarının
//
// Peki pazarın BİRİNCİ sayısı olan 30 nereye gidiyor? İlk yazımda uzun vadeli sayfanın
// başlığına konmuştu — ta ki `retired-views.ts` okunana dek: o sayfa 19.09.2026'da işletmeci
// kararıyla dizinden çıkarıldı (`noindex, follow`, sitemap'ten çıkarıldı). Pazarın en güçlü
// kelimesini hiçbir tarayıcının davet edilmediği bir sayfaya koymak, yapılmış gibi görünen
// ama hiçbir şey yapmayan bir iştir. Otuz günlük talep bu yüzden DİZİNLENEN sayfaya — ana
// sayfanın SSS'ine — kondu (`trCityFaq`in ilk sorusu) ve orada dürüst bir cevap aldı: on altı
// gün tahmin, ötesi iklim ortalaması.
//
// ── YAZIM ────────────────────────────────────────────────────────────────────────────────
// Hâl ekleri `tr-ek`ten gelir, elle yazılmaz. Kesme işareti U+2019. Uzun çizgi boşluklu ( — ).
// Yüzde işareti sayıdan ÖNCE: «%40». Türkçede cümle SOV kurulur; şablonlar buna göre yazıldı.
import { stableHash } from "./stable-hash";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { localizedCity } from "@/lib/place-i18n";
import { yerde, yerden, yere, yerin } from "./tr-ek";
import {
  TR_IKLIM_ADI,
  TR_IKLIM_MEKANIZMA,
  TR_IKLIM_MEKANIZMA_2,
  trSehirBilgi,
  trTurkiyeSayfasiMi,
  type TrSehirBilgi,
  type TrYerRef,
} from "./tr-city-facts";

/** Paragraf yazılan görünümler. Adlar CapitalCityView ile birebir aynıdır — aynı kanca
 *  noktaları, yani çağrı yerinde hiçbir şeyin çevrilmesi gerekmez. */
export type TrCityView =
  | "weather"
  | "nowcast"
  | "pollen"
  | "air"
  | "uv"
  | "climate"
  | "history"
  | "longrange"
  | "besttime"
  | "heat"
  | "fire"
  | "mountain"
  | "solar"
  | "wind"
  | "farming"
  | "soaring"
  | "confidence"
  | "flood"
  | "river"
  | "outdoor"
  | "climaterisk"
  | "faq"
  | "airhistory";

/** Bir görünümün şablonları. Koşullu havuzlar yalnızca kart o alanı taşıyorsa çekilir. */
interface Sablonlar {
  base: readonly [string, string, string];
  ruzgar?: readonly string[];
  deniz?: readonly string[];
  gol?: readonly string[];
  yuksek?: readonly string[];
}

/** Şablonlarda kullanılabilecek yuvalar:
 *    {sehir}    yalın ad — «İzmir»
 *    {sehirde}  bulunma — «İzmir'de»          {sehirden} çıkma — «İzmir'den»
 *    {sehire}   yönelme — «İzmir'e»           {sehrin}   ilgi  — «İzmir'in»
 *    {il}       il adı                        {ilde}     ilin bulunma hâli
 *    {konum}    yeri konumlayan tamlama — HER şablonda zorunlu değil ama çoğunda var
 *    {iklim}    iklimin adı — YALIN hâlde, cümlenin ORTASINDA. Ek ya da cümle başı gerekiyorsa:
 *    {Iklim}    cümle başında — ilk harfi büyük. Sekiz iklim adının ikisi küçük harfle
 *               başlar («sert karasal iklim», «yarı kurak Güneydoğu iklimi»), yani {iklim}
 *               bir noktadan sonra yazılırsa o iki iklimde cümle küçük harfle başlar.
 *    {iklimin}  ilgi hâli — «Marmara geçiş ikliminin», «sert karasal iklimin»
 *    {iklimden} çıkma hâli — «… ikliminden», «… iklimden»
 *    {iklimde}  bulunma hâli — «… ikliminde», «… iklimde»
 *    {mek} / {mek2} iklimin ne yaptığı — BAĞIMSIZ bir yan cümle, ad öbeği DEĞİL
 *    {Mek}      aynı cümle, cümle başında: ilk harfi büyük
 *    {deniz}    deniz adı     {gol} göl adı   {nehir} akarsu    {ruzgar} rüzgârın adı
 *    {rakim}    rakım, sayı olarak
 */
const SABLONLAR: Record<TrCityView, Sablonlar> = {
  // ── ANA SAYFA ─────────────────────────────────────────────────────────────────────────
  // YALNIZCA elle yazılmış portresi olmayan yerde görünür: çağıran önce portreyi dener ve
  // buraya düşer, böylece ikisi asla üst üste gelmez.
  weather: {
    base: [
      "{sehir}, {konum} yer alır ve havası {iklim} kurallarına uyar: {mek}. Bir öğleden sonranın termometresi değil, bu düzen tahminin karşısındaki asıl şeydir.",
      "{sehirde} hava, {iklim} tarafından belirlenir — {mek} — ve bunu bilmek tek bir ölçümden daha çok şey anlatır. Yerleşim {konum} bulunur.",
      "{sehrin} havasını kuran şey {iklim}dir, çünkü {mek}. Günün sayıları saat başı değişir; bu çerçeve değişmez. Yerleşim {konum} oturur.",
    ],
    ruzgar: [
      "{sehirde} bir gün tek bir rüzgârla dönebilir: {ruzgar}. Estiği gün hissedilen sıcaklık ölçülenden belirgin ayrılır, dinmiş günlerde ise hava olduğundan ağır gelir. Yılın geri kalanında {iklim} yönetir, çünkü {mek}.",
    ],
    yuksek: [
      "{sehrin} havasını enlemden çok rakım kurar: yerleşim {rakim} metrede, {konum} oturur. {Iklim} bu yükseklikte kendini açıkça gösterir: {mek}. Aynı enlemdeki bir kıyı yerleşimiyle arasındaki fark buradan gelir.",
    ],
  },

  // ── YAĞIŞ RADARI ──────────────────────────────────────────────────────────────────────
  // Türkçe'de «yağış radarı» ölçülen talebi 0,0 — yani burada anahtar kelime yarışı YOKTUR.
  // Bu, metni serbest bırakır: sayfa yerin kendi yağış davranışını anlatabilir.
  nowcast: {
    base: [
      "Önümüzdeki saatte {sehirde} yağmur olup olmayacağı, haritadaki lekenin büyüklüğünden çok hangi yöne ilerlediğine bağlıdır. {Iklim} altında {mek}.",
      "{sehirde} radarın işe yaradığı asıl soru ne kadar yağacağı değil, hücrenin kenti teğet mi geçeceğidir — {konum} bulunan bir yerleşimde iki mahalle arasındaki fark bir saatlik tahminin tamamı olabilir.",
      "{sehir} için bir saatlik yağış tahmini, günün toplamından farklı bir sorudur: sağanak kısa, yerel ve hızlıdır. {Iklimde} {mek}, ve bu, saatlik soruyu günlük sorudan ayırır.",
    ],
    deniz: [
      "{sehirde} radarda görünen hücreler çoğu zaman {deniz} üzerinde doğar ve karaya oradan gelir; bu yüzden kıyıya bakan yön, haritanın geri kalanından daha çok şey söyler.",
    ],
  },

  // ── POLEN ─────────────────────────────────────────────────────────────────────────────
  pollen: {
    base: [
      "{sehirde} polen takvimi {iklim} ile birlikte kayar: ağaç poleni ilkbaharın başında, ot poleni mayıstan temmuza, yabani ot poleni yaz sonunda yükselir. {Mek}, ve mevsimin başlangıcı buna göre öne ya da arkaya kayar.",
      "Polen yükü {sehirde} havanın kendisinden çok rüzgâra ve yağışa bağlıdır: yağmur havayı yıkar, kuru ve rüzgârlı gün ise yükü günün en yüksek değerine taşır. Yerleşim {konum} bulunur.",
      "{sehir} için polen sorusunun cevabı mevsimdedir, günde değil. Burada {mek}, ve bu, polen mevsiminin ne zaman başlayıp ne kadar süreceğini doğrudan belirler.",
    ],
  },

  // ── HAVA KALİTESİ ─────────────────────────────────────────────────────────────────────
  // Türkiye'nin kendi gerçeği: kış hava kirliliğinin kaynağı trafikten çok ISINMADIR.
  air: {
    base: [
      "{sehirde} hava kalitesinin yıl içindeki seyri iki ayrı kaynağa bağlıdır: yazın trafik ve toz, kışın ısınma. Soğuk ve durgun gecelerde hava yere yakın bir tabakada hapsolur ve ölçülen değer gün içinde katlanabilir.",
      "{sehrin} havasını kirleten şey çoğu gün rüzgârın olmayışıdır: {konum} bulunan bir yerleşimde hava dolaşımı durduğunda partikül madde birikir, çünkü {iklimde} {mek2}.",
      "Hava kalitesi {sehirde} saatten saate değişir ve günün en kötü saati genelde sabahın erken saatleridir — trafiğin ve ısınmanın üst üste bindiği, havanın ise henüz karışmadığı saat.",
    ],
    yuksek: [
      "{rakim} metredeki bir yerleşimde kış inversiyonu alçaktakinden inatçıdır: soğuk hava çanağın dibine çöker, üstündeki ılık tabaka kapak gibi oturur ve {sehirde} kirlilik günlerce dağılmayabilir.",
    ],
  },

  // ── UV İNDEKSİ ────────────────────────────────────────────────────────────────────────
  uv: {
    base: [
      "{sehirde} UV, güneşin açısıyla birlikte öğle saatlerinde tepe yapar ve bulut bunu düşündüğünüz kadar azaltmaz. {Iklim} yazın gökyüzünü açık tuttuğundan, risk takvimin söylediğinden uzun sürer.",
      "{sehir} için UV sorusu mevsim kadar SAATLE de ilgilidir: günlük toplamın büyük bölümü öğleden önceki ve sonraki birer saatte toplanır. Yerleşim {konum} bulunur.",
      "{sehirde} ultraviyole, sıcaklıktan bağımsız ilerler — serin ama açık bir nisan günü, kapalı bir temmuz gününden yüksek değer verebilir.",
    ],
    yuksek: [
      "{rakim} metrede UV, deniz seviyesindekinden belirgin yüksektir: her bin metre için yaklaşık onda bir artar ve {sehirde} kar örtüsü bunu yansımayla ikiye katlayabilir.",
    ],
    deniz: [
      "{deniz} kıyısında UV'yi artıran ikinci etken sudan ve kumdan gelen yansımadır; gölgede kalmak {sehirde} doğrudan güneşin yalnızca bir bölümünü keser.",
    ],
  },

  // ── İKLİM ─────────────────────────────────────────────────────────────────────────────
  // Burada AYLAR konuşulur: «aylık hava durumu» ölçülen 4,8 ile ikincil görünümlerin
  // tamamından yüksek, ve tamamlamalarda «30 günlük» birinci sırada.
  climate: {
    base: [
      "{sehrin} iklimi {iklim}dir ve yılı aylara böler: {mek}. Bir ayın ortalaması, o ayın herhangi bir gününden daha çok şey söyler — ve burada aylar arasındaki fark, aynı ay içindeki farktan büyüktür.",
      "{sehirde} hangi ayda ne beklendiği sorusunun cevabı {iklimden} gelir, çünkü {mek}. Yerleşim {konum} bulunur ve bu konum, ortalamaları çevresindeki yerlerden ayırır.",
      "{sehir} için iklim ortalamaları, tek bir yılın değil otuz yılın özetidir. {Iklim} altında {mek}, ve bu düzen kaç derece beklemek gerektiğini günlük tahminden daha güvenle söyler.",
    ],
    yuksek: [
      "{rakim} metre, {sehrin} iklim tablosundaki en belirleyici sayıdır: aynı enlemdeki kıyı kentine göre yaz geceleri belirgin serin, kış ise uzun geçer.",
    ],
  },

  // ── GEÇMİŞ ────────────────────────────────────────────────────────────────────────────
  history: {
    base: [
      "{sehrin} geçmiş kayıtları bir günü ortalamayla değil, kendi tarihiyle karşılaştırmaya yarar: aynı takvim gününün yıllar içindeki dağılımı, «sıcak» ya da «soğuk» sözünü ölçülebilir bir şeye çevirir.",
      "{sehirde} geriye bakmak, {iklimin} gerçekten ne yaptığını gösterir — {mek} — ve bu, bir rekorun ne kadar sıra dışı olduğunu anlamanın tek yoludur.",
      "{sehir} için geçmiş veriler, bir yılın tek başına anlamadığı şeyi anlatır: eğilim. Yerleşim {konum} bulunur ve buradaki kayıtlar çevresindeki ovadan ya da kıyıdan ayrışır.",
    ],
  },

  // ── UZUN VADELİ ───────────────────────────────────────────────────────────────────────
  // Türk pazarının birinci sayısı burada: «30 günlük» tamamlamalarda 94 yerde BİRİNCİ devam.
  // Sayfa on altı günlük tahmin ile dört haftalık iklimsel görünümü üst üste koyar — kırk dört
  // gün — yani otuz günü karşılayabilen tek sayfa budur.
  longrange: {
    base: [
      "{sehir} için otuz günlük soruya dürüst cevap iki parçalıdır: ilk on altı gün gerçek bir model tahminidir, sonrası o takvim dönemi için TİPİK olandır. İkisini ayrı okumak, tek bir sayıya güvenmekten daha işe yarar.",
      "{sehirde} bir aylık görünüm, günü gününe bir tahmin değildir — sayısal modeller iki haftadan sonra öngörü gücünü yitirir. Ötesi {iklimin} o dönemde ne getirdiğidir: {mek}.",
      "{sehir} için aylık görünümün değeri, hangi gün yağacağını söylemesinde değil, ayın genel karakterini vermesindedir. {Iklim} altında {mek}, ve bu düzen bir aylık planın dayanabileceği tek şeydir.",
    ],
  },

  // ── EN İYİ ZAMAN ──────────────────────────────────────────────────────────────────────
  besttime: {
    base: [
      "{sehire} gitmek için hangi ayın iyi olduğu, nereden geldiğinize ve ne yapacağınıza bağlıdır; ama {iklim} tercihi daraltır, çünkü {mek}.",
      "{sehirde} yılın en dengeli dönemi, sıcaklığın ve yağışın aynı anda makul olduğu aralıktır — ve {iklim} bu aralığı yaz ortasından uzaklaştırır.",
      "{sehir} için en iyi zaman sorusunun cevabı aylık ortalamalardadır, günlük tahminde değil. Yerleşim {konum} bulunur ve bu, mevsimlerin burada nasıl sıralandığını belirler.",
    ],
    deniz: [
      "{deniz} kıyısında mevsim takvimden geç başlar ve geç biter: deniz havayı bir iki ay gecikmeyle izler, bu yüzden eylül {sehirde} hazirandan daha iyi yüzülür.",
    ],
  },

  // ── SICAK STRESİ ──────────────────────────────────────────────────────────────────────
  heat: {
    base: [
      "{sehirde} sıcak stresini belirleyen şey termometredeki sayı değil, onunla nemin birleşimidir: aynı 35 derece kuru havada taşınabilir, nemli havada taşınamaz olur.",
      "{sehrin} yaz sıcağı {iklimden} gelir, ama günü belirleyen şey ölçülen değer değildir: hissedilen sıcaklık, nemin ve rüzgârın durumuna göre ölçülenin birkaç derece üstüne ya da altına oturur.",
      "{sehirde} sıcak dalgasının asıl yükü gecelerdedir: gündüz ne kadar yükselirse yükselsin, gece yeterince serinlemiyorsa vücut toparlanamaz. Yerleşim {konum} bulunur.",
    ],
    deniz: [
      "{deniz} kıyısında yaz günü {sehirde} iç kesimden birkaç derece serin ölçülür ama daha ağır gelir: nem yükselir, gece soğuması ise deniz yüzünden gecikir.",
    ],
    yuksek: [
      "{rakim} metrede yaz günleri {sehirde} kıyıdakinden sıcak görünebilir, ama gece hızla serinler: kuru hava gündüz ısıyı tutmaz, geceleyin de salıverir.",
    ],
  },

  // ── ORMAN YANGINI ─────────────────────────────────────────────────────────────────────
  // Türkçe'de terim «orman yangını»dır ve ölçülen talebi 1,5 — ikincil görünümlerin çoğundan
  // yüksek. 2021 Akdeniz yangınlarından sonra bu, Türkiye'de tanıdık bir arama.
  fire: {
    base: [
      "{sehirde} orman yangını riskini kuran üç şey vardır ve üçü de hava durumundadır: sıcaklık, nem ve rüzgâr. En tehlikeli gün en sıcak gün değil, nemin düştüğü ve rüzgârın sertleştiği gündür.",
      "{sehrin} yangın mevsimi {iklim} ile birlikte açılır: haziran ile ekim arasındaki kuru dönemde bitki örtüsündeki nem yıl içindeki en düşük değerine iner, ve tutuşan şey o nemi kaybetmiş örtüdür.",
      "{sehir} için yangın tehlikesi günlük bir ölçüdür, mevsimlik değil: haftalarca kuru giden bir dönemin ardından tek bir rüzgârlı öğleden sonra riski bir basamak yukarı taşır. Yerleşim {konum} bulunur.",
    ],
    ruzgar: [
      "{sehirde} yangın söz konusu olduğunda {ruzgar} tek başına bir etkendir: estiği gün nemi düşürür, alevi yatırır ve söndürme uçaklarının çalışabileceği pencereyi daraltır.",
    ],
  },

  // ── DAĞ HAVASI ────────────────────────────────────────────────────────────────────────
  mountain: {
    base: [
      "{sehrin} çevresinde hava yükseldikçe ayrışır: her yüz metrede sıcaklık yarım dereceye yakın düşer, ve vadide yağmur olan şey zirvede kar olur.",
      "{sehirde} dağ havası tahmini, yerleşimin kendi tahmininden farklı bir sorudur — rüzgâr yamaçta sertleşir, bulut tabanı alçalır ve görüş dakikalar içinde kapanabilir.",
      "{sehir} çevresindeki yükseltilerde {iklim} kendini en açık gösterir, çünkü {mek}. Yerleşimin kendisi {konum} bulunur.",
    ],
    yuksek: [
      "{sehir} zaten {rakim} metrede oturur; çevresindeki yükseltilerde kar mevsimi kentin kendisinden haftalarca önce başlar ve sonra biter.",
    ],
  },

  // ── GÜNEŞ ─────────────────────────────────────────────────────────────────────────────
  solar: {
    base: [
      "{sehirde} güneşlenme süresi Türkiye ortalamasının içinde yer alır ve yıl boyunca aynı dağılmaz: yaz aylarında günlük ışınım kışın iki katından fazlasına çıkar.",
      "{sehrin} güneş verimini belirleyen şey yalnızca bulut değil, aynı zamanda havadaki toz ve nemdir — açık ama puslu bir gün, berrak bir günün altında kalır.",
      "{sehir} için güneş enerjisi hesabı mevsimlik yapılır: {Iklim} altında {mek}, ve bu, kış aylarındaki üretimin neden yazın bir bölümü kadar olduğunu açıklar.",
    ],
    yuksek: [
      "{rakim} metrede atmosferin süzdüğü katman daha incedir; {sehirde} aynı enlemdeki alçak bir yerleşime göre ışınım gözle görülür biçimde yüksektir.",
    ],
  },

  // ── RÜZGÂR ────────────────────────────────────────────────────────────────────────────
  wind: {
    base: [
      "{sehirde} rüzgâr günün içinde düzenli bir ritim izler: sabah sakin, öğleden sonra sert, akşam yeniden düşen bir eğri. Ortalama hız bunu gizler, saatlik seyir göstermez.",
      "{sehrin} rüzgârını yön belirler, hız değil: aynı 30 km/sa kuzeyden geldiğinde soğuk, güneyden geldiğinde ılık ve nemli bir gün demektir.",
      "{sehir} için rüzgâr tahmini {iklim} ile birlikte okunur, çünkü {mek}. Yerleşim {konum} bulunur ve çevredeki yükseltiler yönü yerel olarak büker.",
    ],
    ruzgar: [
      "{sehrin} rüzgârının bir adı vardır: {ruzgar}. Türkiye'de rüzgârlar yönleriyle değil adlarıyla anılır, ve bu ad {sehirde} bir günün nasıl geçeceğini sıcaklıktan daha kesin söyler.",
    ],
  },

  // ── TARIM ─────────────────────────────────────────────────────────────────────────────
  // Türkçe'nin kendi terimi: «zirai don». Ölçülen talebi küçük ama terim doğru olmalı.
  farming: {
    base: [
      "{sehirde} tarımsal takvimi kuran iki eşik vardır: ilkbaharda son don, sonbaharda ilk don. Aradaki süre, bu toprakta neyin yetişebileceğini sıcaklık ortalamasından daha kesin belirler.",
      "{sehirde} tarım için önemli olan günlük hava sıcaklığı değil, toprağın nemi ve sıcaklığıdır — ve ikisi de havayı birkaç gün gecikmeyle izler. {Iklim} altında {mek}.",
      "{sehir} çevresinde zirai don riski açık ve rüzgârsız gecelerde yükselir: hava kendisi sıfırın üstündeyken bile yere yakın tabaka donabilir. Yerleşim {konum} bulunur.",
    ],
    yuksek: [
      "{rakim} metrede vejetasyon dönemi kıyıdakinden kısadır; {sehirde} ilkbahar donu nisan sonuna, hatta mayısa kadar sarkabilir.",
    ],
  },

  // ── YAMAÇ PARAŞÜTÜ / TERMİK ───────────────────────────────────────────────────────────
  soaring: {
    base: [
      "{sehirde} termik koşulları yer ısınmasına bağlıdır: açık ve kuru bir günde yükselen hava sütunları öğleden sonra en güçlü haline gelir, nemli ve kapalı günde ise hiç oluşmaz.",
      "{sehrin} çevresinde uçuş penceresi dardır — rüzgârın yönü, bulut tabanının yüksekliği ve günün saati birlikte karar verir. {Iklim} altında {mek2}.",
      "{sehir} için termik tahmini, yer sıcaklığı ile üst havanın farkını okur; o fark büyüdükçe yükselme hızı artar. Yerleşim {konum} bulunur.",
    ],
  },

  // ── TAHMİN GÜVENİ ─────────────────────────────────────────────────────────────────────
  confidence: {
    base: [
      "{sehir} için tahminin ne kadar güvenilir olduğu günden güne değişir: modeller birbirine yakın değer verdiğinde tahmin sağlamdır, ayrıştığında ise günlük sayı bir tahminden çok bir aralıktır.",
      "{sehirde} belirsizlik yaz ile kış arasında değişir — durgun ve kararlı havada modeller anlaşır, geçiş mevsimlerinde ayrılır. {Iklim} altında {mek2}.",
      "{sehrin} tahmin güveni, kaç derece olacağından çok hangi tahmine ne kadar güvenileceğini söyler; {konum} bulunan bir yerleşimde yerel etkiler bu aralığı genişletir.",
    ],
  },

  // ── SEL / TAŞKIN ──────────────────────────────────────────────────────────────────────
  // Ölçülen «sel» 8,4 — ikincil görünümlerin tamamından yüksek ve Türkiye'nin gerçek afeti.
  flood: {
    base: [
      "{sehirde} sel riskini yaratan şey toplam yağış değil, YOĞUNLUĞUDUR: bir saatte düşen kırk milimetre, bir haftaya yayılan yüz milimetreden tehlikelidir.",
      "{sehrin} taşkın tehlikesi iki ayrı kaynaktan gelir — yerinde düşen sağanak ve yukarı havzadan gelen su. İkincisi {sehirde} hava açıkken bile olabilir.",
      "{sehir} için sel sorusu zeminle ilgilidir: kurumuş toprak ve betonlaşmış yüzey suyu emmez, aynı yağış bu yüzden yazın kıştan daha hızlı toplanır. Yerleşim {konum} bulunur.",
    ],
  },

  // ── AKARSU ────────────────────────────────────────────────────────────────────────────
  river: {
    base: [
      "{sehirde} akarsu seviyesi yağışı günlerce gecikmeyle izler: havza yukarıda yağdığında su aşağıya varana kadar hava çoktan açmış olabilir.",
      "{sehrin} suyunu besleyen şey yalnızca yağmur değil, kar erimesidir — ve bu, yılın en yüksek debisini ilkbahara taşır. {Iklim} altında {mek}.",
      "{sehir} için akarsu tahmini, nehir yatağının kendisi kadar yukarı havzadaki havayla ilgilidir. Yerleşim {konum} bulunur.",
    ],
  },

  // ── AÇIK HAVA ─────────────────────────────────────────────────────────────────────────
  outdoor: {
    base: [
      "{sehirde} açık havada geçirilecek bir gün için karar sıcaklıkta değil, günün saatindedir: {Iklim} altında {mek2}.",
      "{sehir} için dışarısı sorusunun cevabı dört şeyin birleşimidir — sıcaklık, rüzgâr, yağış olasılığı ve gün uzunluğu. Dördü ayrı ayrı iyi olabilir ve gün yine de kötü geçebilir.",
      "{sehirde} planı bozan şey çoğunlukla yağmur değil rüzgârdır; {konum} bulunan bir yerleşimde öğleden sonra esen rüzgâr hissedilen sıcaklığı birkaç derece aşağı çeker.",
    ],
  },

  // ── İKLİM RİSKİ ───────────────────────────────────────────────────────────────────────
  climaterisk: {
    base: [
      "{sehrin} iklim riski bugünün havasıyla değil, otuz yıllık ortalamanın nereye kaydığıyla ölçülür. {Iklim} altında {mek}, ve değişen de tam olarak bu düzenin sınırlarıdır.",
      "{sehirde} iklim projeksiyonları tek bir yılı değil, sıcak günlerin SAYISINI ve kurak dönemin UZUNLUĞUNU konuşur — bir kentin altyapısını zorlayan şey ortalama değil, uçtur.",
      "{sehir} için iklim riski {konum} bulunan bir yerleşimin kendi coğrafyasına bağlıdır: aynı ülkede kıyı, ova ve yayla birbirinden farklı yönde değişir.",
    ],
  },

  // ── SSS ───────────────────────────────────────────────────────────────────────────────
  faq: {
    base: [
      "{sehir} hakkında en çok sorulan hava durumu soruları ve kısa cevapları aşağıda. Hepsi {iklim} çerçevesine oturur, çünkü {mek}.",
      "{sehirde} hava üzerine sık sorulanlar: hangi ay ne beklenir, yağış ne zaman düşer, yaz ne kadar sürer. Yerleşim {konum} bulunur ve cevaplar buradan çıkar.",
      "{sehrin} havasıyla ilgili sorular çoğunlukla aynı üç başlıkta toplanır — mevsim, yağış ve sıcaklık — ve üçünün de cevabı {iklimde}dir.",
    ],
  },

  // ── HAVA KALİTESİ GEÇMİŞİ ─────────────────────────────────────────────────────────────
  airhistory: {
    base: [
      "{sehirde} hava kalitesinin geçmişi mevsimlik bir desen gösterir: kış ayları ısınma kaynaklı partikül yüküyle yükselir, yaz ayları ozonla.",
      "{sehrin} geçmiş hava kalitesi verileri tek bir günü değil eğilimi okumaya yarar — bir kötü gün hava olayıdır, bir kötü kış ise kaynak sorunudur.",
      "{sehir} için geriye dönük hava kalitesi, bugünkü değerin ne kadar sıra dışı olduğunu söyler. Yerleşim {konum} bulunur.",
    ],
  },
};

/** Nöbetçi için ham şablonlar — özetin dokunduğu değil, KAYNAĞIN yazdığı. */
export const TR_CITY_SABLONLAR: Readonly<Record<TrCityView, Sablonlar>> = SABLONLAR;
export const TR_CITY_VIEWS = Object.keys(SABLONLAR) as TrCityView[];

/** Bir yerin ve bir görünümün Türkçe paragrafı, ya da undefined.
 *
 *  Dört kontrol, bu sırayla — dil, ülke, gölgelenmiş adaş, kart — ve biri bile eksikse çağıran
 *  eskisi gibi çizer. */
export function trCityCopy(view: TrCityView, lang: string, place: TrYerRef): string | undefined {
  if (!trTurkiyeSayfasiMi(lang, place.countryCode)) return undefined;
  const bilgi = trSehirBilgi(place);
  if (!bilgi) return undefined;
  return (
    trSablon(
      view,
      localizedCity(place.name, "tr", place.countryCode),
      bilgi,
      `${place.slug ?? place.name}|${view}`,
    ) ?? undefined
  );
}

/** Kapısız çizim — nöbetçi tabloyu baştan sona dolaşabilsin diye. */
export function trSablon(
  view: TrCityView,
  sehir: string,
  bilgi: TrSehirBilgi,
  tohum: string,
): string | null {
  const havuz = SABLONLAR[view];
  if (!havuz) return null;

  // Koşullu havuzlar yalnızca kart o alanı taşıyorsa katılır. «Yüksek» eşiği 900 m: Türkiye'de
  // yayla ile ova arasındaki ayrımın oturduğu yer orası, ve altındaki bir yere «rakım
  // belirleyicidir» demek doğru olmaz.
  const hepsi: string[] = [...havuz.base];
  if (bilgi.ruzgar && havuz.ruzgar) hepsi.push(...havuz.ruzgar);
  if (bilgi.deniz && havuz.deniz) hepsi.push(...havuz.deniz);
  if (bilgi.gol && havuz.gol) hepsi.push(...havuz.gol);
  if (bilgi.rakim !== undefined && bilgi.rakim >= 900 && havuz.yuksek) hepsi.push(...havuz.yuksek);
  if (hepsi.length === 0) return null;

  // Tohum hem slug'a hem GÖRÜNÜME bağlı: iki komşu yer aynı görünümde aynı cümleyle açılmasın,
  // ve aynı yer görünümden görünüme zorunlu olarak başka türlü açılsın — yoksa radardan polene
  // geçen okur aynı paragrafı yeniden okur.
  const sablon = hepsi[stableHash(tohum) % hepsi.length];
  return doldur(sablon, sehir, bilgi);
}

/**
 * İklim adının hâl ekli biçimi.
 *
 * NEDEN BİR YUVA, ELLE YAZILMIŞ BİR EK DEĞİL. İlk yazımda şablonlar «{iklim}in» ve «{iklim}den»
 * yazıyordu, ve bu sekiz iklimin yedisinde YANLIŞTI: adların yedisi «… iklimi» ile biter, yani
 * zaten 3. tekil iyelik eki taşır, ve hâl eki ona zamir n'siyle gelir. Üretilen metin
 * «Marmara geçiş iklimiin» ve «Ege tipi Akdeniz iklimiden» idi — otuz üç nöbetçinin tamamı
 * yeşildi, çünkü hiçbiri ÇİZİLEN cümleyi okumuyordu. Bu dosyanın nöbetçisi artık okuyor.
 *
 * Kesme işareti YOK: iklim adı özel ad değildir. «Kocaeli'nde» ile aynı n, ama kesmesiz.
 */
/** Cümle başı için ilk harfi büyük. Türkçe kuralıyla: i → İ, ı → I. Bugünkü sekiz addan
 *  hiçbiri bu iki harfle başlamıyor, ama bir dokuzuncusu başlayabilir. */
function basHarf(ad: string): string {
  return ad.charAt(0).toLocaleUpperCase("tr") + ad.slice(1);
}

function iklimHali(ad: string, hal: "ilgi" | "cikma" | "bulunma"): string {
  const n = ad.endsWith("iklimi") ? "n" : "";
  const ek = hal === "ilgi" ? "in" : hal === "cikma" ? "den" : "de";
  return ad + n + ek;
}

function doldur(sablon: string, sehir: string, b: TrSehirBilgi): string {
  const degerler: Record<string, string | undefined> = {
    sehir,
    sehirde: yerde(sehir),
    sehirden: yerden(sehir),
    sehire: yere(sehir),
    sehrin: yerin(sehir),
    il: b.il,
    ilde: yerde(b.il),
    konum: b.konum,
    iklim: TR_IKLIM_ADI[b.iklim],
    iklimin: iklimHali(TR_IKLIM_ADI[b.iklim], "ilgi"),
    iklimden: iklimHali(TR_IKLIM_ADI[b.iklim], "cikma"),
    iklimde: iklimHali(TR_IKLIM_ADI[b.iklim], "bulunma"),
    Iklim: basHarf(TR_IKLIM_ADI[b.iklim]),
    Iklimde: basHarf(iklimHali(TR_IKLIM_ADI[b.iklim], "bulunma")),
    Mek: basHarf(TR_IKLIM_MEKANIZMA[b.iklim]),
    mek: TR_IKLIM_MEKANIZMA[b.iklim],
    mek2: TR_IKLIM_MEKANIZMA_2[b.iklim],
    deniz: b.deniz,
    gol: b.gol,
    nehir: b.nehir,
    ruzgar: b.ruzgar,
    rakim: b.rakim !== undefined ? String(b.rakim) : undefined,
  };
  return sablon.replace(/\{(\w+)\}/g, (tam, anahtar: string) => degerler[anahtar] ?? tam);
}

/**
 * ── BAŞLIK ────────────────────────────────────────────────────────────────────────────────
 *
 * Gövde bütçesi 49 birimdir ve clampTitle kuyruğu atar, gövdeyi değil. Türk pazarının birinci
 * sorduğu şey UFUK olduğuna göre, ufuk tirenin ÖNÜNDE — yani gövdede — durur ve hiçbir ad
 * uzunluğunda kaybolmaz. Kuyruktaki « ve » clampTitle'ın TAIL_BREAKS listesindedir, bu yüzden
 * kuyruk da kademeli kısalır:
 *
 *   İstanbul Hava Durumu 15 Günlük — Saatlik ve Yarın      (tam)
 *   Afyonkarahisar Hava Durumu 15 Günlük — Saatlik         (kuyruk kısaldı)
 *   Şereflikoçhisar Hava Durumu 15 Günlük                  (kuyruk düştü, ufuk duruyor)
 *
 * Sıra ölçülen tamamlama sırasıdır: arayan «<şehir> hava durumu» yazar ve ondan SONRA «15
 * günlük» ekler. Başlık bu sırayı tersine çevirmez.
 *
 * Çağıran sonucu kendi `clampTitle`ına olduğu gibi verir; burada hiçbir şey kesilmez.
 */
export const TR_CITY_BASLIK = "{sehir} Hava Durumu 15 Günlük — Saatlik ve Yarın";

/** Gövdenin kuyruksuz hâli — ufuk kelimesinin durduğu yer. Vazgeçme basamağı bunu ölçer. */
const TR_BASLIK_GOVDE = "{sehir} Hava Durumu 15 Günlük";

export function trCityTitle(label: string, lang: string, place: TrYerRef): string | undefined {
  if (!trTurkiyeSayfasiMi(lang, place.countryCode)) return undefined;
  if (!trSehirBilgi(place)) return undefined;
  // VAZGEÇME BASAMAĞI. Ad o kadar uzunsa ki GÖVDE bile bütçeye sığmıyorsa, clampTitle son çare
  // olarak sondan kırpar ve ortaya «… Hava Durumu 15» çıkar — ufuk kelimesinin yarısı, yani
  // yazım hatası gibi görünen bir başlık. Böyle bir durumda bu katman ortak şablona geri çekilir
  // (undefined döner); o da kesilir, ama kendi kurallarına göre ve yarım bir sayı bırakmadan.
  //
  // Ölçülen: 342 Türk slug'ının en uzun etiketi «Bahçelievler (İstanbul)» (23 birim) ve gövde
  // orada 45 birim tutuyor, yani bugün hiçbir yer bu basamağa düşmüyor. Basamak gelecek için
  // var — tablo ilçe ve mahalle adlarıyla büyüdükçe düşen ilk ad sessizce bozulmasın diye.
  if (titleWidth(TR_BASLIK_GOVDE.replace("{sehir}", label)) > TITLE_BODY_BUDGET) return undefined;
  return TR_CITY_BASLIK.replace("{sehir}", label);
}

/**
 * ── GÖRÜNÜM BAŞLIKLARI: YALNIZCA ÖLÇÜLEN HATA, VE YALNIZCA DİZİNLENEN SAYFADA ────────────
 *
 * Kasıtlı olarak tek satır. İki şey birden doğru olmak zorunda: başlık ÖLÇÜLEN bir hata
 * taşımalı, VE sayfa dizinlenebilir olmalı.
 *
 *   climate   Dizinlenir ve sitemap'te durur. Ölçülen «aylık hava durumu» 4,8 ile bütün ikincil
 *             terimlerin üstünde (hava kalitesi 0,2 · UV 0,0 · yağış radarı 0,0), ve tamamlama
 *             ölçümünde aylık ufuk zaten birinci sırada. Ortak Türkçe başlık «{city} İklimi –
 *             Aylık Ortalamalar, Rekorlar ve Eğilimler» diyor: «aylık» var ama «HAVA DURUMU»
 *             hiç yok — oysa aranan dize tam olarak «<şehir> aylık hava durumu».
 *
 *             Anahtar kelime GÖVDEYE konur, kuyruğa değil: clampTitle kuyruğu atar, ve bu şablon
 *             49 birimlik bütçeyi on beş harften uzun adlarda aşar. «{sehir} Aylık Hava Durumu»
 *             gövdede durduğu sürece en uzun ad bile onu kaybetmez; kaybedilen yalnızca
 *             «İklim Ortalamaları» kuyruğudur.
 *
 * ── UZUN VADELİ SAYFA BİLEREK DIŞARIDA ────────────────────────────────────────────────────
 *
 * Türk pazarının BİRİNCİ sayısı «30 günlük» (285 yerin 94'ünde birinci devam) ve ilk yazımda o
 * sayı buraya, uzun vadeli sayfanın başlığına konmuştu. Sonra `retired-views.ts` okundu:
 * `/long-range-forecast/<ülke>/<yer>` 19.09.2026'da işletmeci kararıyla DİZİNDEN ÇIKARILDI —
 * `noindex, follow`, sitemap'ten çıkarıldı, iç bağlantıları kaldırıldı. Aynı listede
 * `weather-history`, `outdoor-weather`, `faq`, `mountain-weather`, `wind-energy`,
 * `soaring-weather`, `forecast-confidence` ve `air-quality-history` de var.
 *
 * Pazarın en güçlü kelimesini hiçbir tarayıcının davet edilmediği bir sayfaya koymak, yapılmış
 * gibi görünen ama hiçbir şey yapmayan bir iştir. Bu yüzden otuz günlük talep, DİZİNLENEN
 * sayfaya — ana sayfanın SSS'ine — kondu (`trCityFaq`in ilk sorusu) ve oradan dürüst bir cevap
 * aldı: on altı gün tahmin, ötesi iklim ortalaması. Sayfaların kendi paragrafları (`trCityCopy`)
 * stillegilmiş görünümlerde de duruyor — onları okuyan ziyaretçi var, yalnızca arama yok.
 */
export type TrViewTitleView = "climate";

const GORUNUM_BASLIKLARI: Readonly<Record<TrViewTitleView, string>> = {
  climate: "{sehir} Aylık Hava Durumu — İklim Ortalamaları ve Rekorlar",
};

export function trViewTitle(
  view: TrViewTitleView,
  lang: string,
  place: TrYerRef,
  label?: string,
): string | undefined {
  if (!trTurkiyeSayfasiMi(lang, place.countryCode)) return undefined;
  if (!trSehirBilgi(place)) return undefined;
  const sehir = label ?? localizedCity(place.name, "tr", place.countryCode);
  // İtalyan ikizi gibi burada kesilir: bu zincirin çağıranı sonucu kendi `clampTitle`ından
  // GEÇİRMEZ (ortak şablon zaten `ps()` içinde kesilmiş gelir), yani kesmeyi yapmayan bir
  // katman bütçeyi aşan bir başlık yayımlar.
  return clampTitle(GORUNUM_BASLIKLARI[view].replace("{sehir}", sehir), undefined, sehir);
}

export const TR_GORUNUM_BASLIKLARI = GORUNUM_BASLIKLARI;

/**
 * ── SIK SORULAN SORULAR ───────────────────────────────────────────────────────────────────
 *
 * Google'ın «Diğer aramalar» kutusunun Türk yerleri için sorduğu sorular, cevaplanmış —
 * ve başka her yerde boş liste.
 *
 * Birincisi ölçümün doğrudan karşılığıdır: tamamlamalarda «30 günlük» birinci, «90 günlük»
 * üçüncü sırada. İnsanlar bir aydan uzun tahmin arıyor, ve bu sayfanın verebileceği dürüst
 * cevap «on altı gün tahmin, ötesi iklim ortalaması»dır. Soruyu sormamak, onu cevaplamamak
 * olurdu; yanlış cevaplamak ise ondan kötü.
 */
export function trCityFaq(
  lang: string,
  place: TrYerRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!trTurkiyeSayfasiMi(lang, place.countryCode)) return [];
  const b = trSehirBilgi(place);
  if (!b) return [];
  const sehir = cityLoc ?? localizedCity(place.name, "tr", place.countryCode);
  const de = yerde(sehir);
  const nin = yerin(sehir);
  const iklim = TR_IKLIM_ADI[b.iklim];
  const mek = TR_IKLIM_MEKANIZMA[b.iklim];

  const faq: Array<{ q: string; a: string }> = [
    {
      q: `${sehir} hava durumu 30 günlük tahmini güvenilir mi?`,
      a: `Kısmen. Sayısal hava modelleri yaklaşık on altı gün için gerçek bir öngörü üretir; ${de} bu sayfadaki günlük tahmin de o kadarını kapsar. Otuz günlük bir görünümün geri kalanı tahmin değil, o takvim dönemi için İKLİM ORTALAMASIDIR — yani ${nin} geçmiş otuz yılda o günlerde genellikle ne yaptığı. İkisini ayırmak önemlidir: ilki bir plan için kullanılabilir, ikincisi yalnızca beklentiyi kurar.`,
    },
    {
      q: `${sehir} iklimi nasıldır?`,
      a: `${sehir} bir ${iklim} kuşağındadır: ${mek}. Yerleşim ${b.konum} bulunur${b.rakim !== undefined ? `, rakımı ${b.rakim} metredir` : ""}. Bir günün sıcak ya da soğuk sayılması bu çerçeveye göre anlam kazanır; ${b.il} genelinin ortalamaları da aynı düzenden çıkar.`,
    },
  ];

  if (b.ruzgar) {
    faq.push({
      q: `${sehir} için ${b.ruzgar} ne anlama gelir?`,
      a: `Türkiye'de rüzgârlar yönleriyle değil adlarıyla anılır, ve ${de} günü değiştiren rüzgârın adı ${b.ruzgar}. Estiği gün hissedilen sıcaklık ölçülenden belirgin ayrılır: havayı kurutur ya da nemlendirir, gökyüzünü açar ya da kapatır, ve denizi birkaç saat içinde kabartır. Bu yüzden ${de} bir günü anlamak için tek başına sıcaklığa bakmak yetmez.`,
    });
  }

  if (b.deniz) {
    faq.push({
      q: `${sehir} deniz suyu sıcaklığı ne zaman en yüksek olur?`,
      a: `Deniz havayı bir iki ay gecikmeyle izler: en soğuk olduğu dönem en soğuk gecelerden çok sonra, kış sonudur; en sıcak olduğu dönem ise yaz gündönümünden çok sonra, ağustos sonu ile eylüldür. Bu yüzden ${de} eylül, aynı hava sıcaklığıyla hazirandan daha iyi yüzülür. Kıyının denizi ${b.deniz}.`,
    });
  }

  if (b.gol) {
    faq.push({
      q: `${b.gol} ${nin} havasını nasıl etkiler?`,
      a: `Büyük bir su kütlesi yanındaki kara parçasının sıcaklık aralığını daraltır: gündüz ısınmayı, gece soğumayı yavaşlatır. ${de} bunun en görünür sonucu sonbaharın gecikmesi ve sabah sislerinin sıklaşmasıdır — durgun bir gecede yere yakın hava çiy noktasına iner ve sis havzaya çöker.`,
    });
  }

  faq.push({
    q: `${sehir} hava durumu verileri nereden geliyor?`,
    a: `${sehir} tahmini, ECMWF ve GFS gibi önde gelen küresel modelleri Open-Meteo üzerinden birleştirir; bölgeyi kapsadığı yerlerde MET Norway'in daha yüksek çözünürlüklü modeline de başvurur. Hiçbiri tek bir istasyon ölçümü değildir: değerler doğrudan ${nin} koordinatları için hesaplanır ve her yeni model çalıştırmasında tazelenir. Türkiye'nin resmî uyarıları ise Meteoroloji Genel Müdürlüğü'nden (MGM) gelir ve bu sayfanın yerine geçmez, onu tamamlar.`,
  });

  return faq;
}
