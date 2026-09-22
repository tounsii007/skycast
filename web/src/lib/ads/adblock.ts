// Ad-blocker DETECTION + a polite, non-blocking "please allow ads" notice model.
//
// SEO/UX contract (this is deliberately the OPPOSITE of an anti-adblock wall):
//   • Client-only — renders nothing server-side, so it never touches crawlable
//     HTML and Googlebot (which runs no blocker) never sees it.
//   • Never gates content, never an interstitial → no "intrusive interstitial"
//     penalty risk. A fixed, dismissible card that overlays; it shifts nothing (CLS 0).
//   • No ad REINSERTION, no filter-list evasion → stays inside AdSense policy
//     (reinjection risks an account ban). We only ASK, once, gently.
//
// Detection = two independent, CSP-safe signals, ORed (either alone ⇒ blocked):
//   A. COSMETIC bait — a decoy carrying class names every major filter list hides
//      (`adsbox`, `ad-banner`, `adsbygoogle`…). If element-hiding collapses it, a
//      cosmetic blocker (uBlock Origin, ABP, AdBlock, Brave) is active. Pure DOM/CSS,
//      no network request, immune to CSP.
//   B. LOADER-RAN — observe (no new request) whether the AdSense library the root
//      layout already loaded actually executed (`window.adsbygoogle.loaded`). A
//      network/DNS-level blocker (Pi-hole, NextDNS) aborts that request → it never
//      initialises. Catches the blockers that skip cosmetic hiding.
//
// Fails OPEN everywhere (returns false / not-snoozed=false safely) so a detector
// bug can never nag an honest visitor.

/** Run the detection at most once per SPA session; memoise the promise. */
let inflight: Promise<boolean> | null = null;

/** True if an ad blocker appears to be hiding our ads. Memoised per session. */
export function detectAdBlock(): Promise<boolean> {
  if (typeof window === "undefined" || typeof document === "undefined") return Promise.resolve(false);
  if (!inflight) {
    inflight = (async () => {
      try {
        if (await cosmeticBaitBlocked()) return true;
        // No extra request: did the layout-loaded AdSense library actually run?
        const ab = (window as unknown as { adsbygoogle?: { loaded?: boolean } }).adsbygoogle;
        return !(ab && ab.loaded === true);
      } catch {
        return false;
      }
    })();
  }
  return inflight;
}

/** Signal A — a decoy element with ad-ish classes; blocked if cosmetically hidden. */
function cosmeticBaitBlocked(): Promise<boolean> {
  return new Promise((resolve) => {
    const bait = document.createElement("div");
    // Class soup lifted from EasyList element-hiding rules.
    bait.className = "adsbox ad-banner ad-placement adsbygoogle pub_300x250 text-ad sponsored-ad";
    bait.style.cssText =
      "position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;pointer-events:none;";
    bait.setAttribute("aria-hidden", "true");
    document.body.appendChild(bait);
    // Two rAFs so the blocker's injected stylesheet has applied before we measure.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        let blocked = false;
        try {
          const cs = getComputedStyle(bait);
          blocked =
            bait.offsetParent === null ||
            bait.offsetHeight === 0 ||
            bait.clientHeight === 0 ||
            cs.display === "none" ||
            cs.visibility === "hidden";
        } catch {
          blocked = false;
        }
        bait.remove();
        resolve(blocked);
      }),
    );
  });
}

// ── Snooze: show the notice at most once per SNOOZE_MS, and never re-nag after a
//    dismiss for that long. Functional (not tracking) localStorage → no consent needed.
const SNOOZE_KEY = "weathervio.adblock-notice";
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

/** True if the visitor dismissed the notice within the snooze window. Fails closed
 *  (treats storage errors as "snoozed") so we never nag when we can't remember. */
export function adblockNoticeSnoozed(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const ts = Number(localStorage.getItem(SNOOZE_KEY));
    return Number.isFinite(ts) && ts > 0 && Date.now() - ts < SNOOZE_MS;
  } catch {
    return true;
  }
}

/** Record a dismissal → suppress the notice for SNOOZE_MS. */
export function snoozeAdblockNotice(): void {
  try {
    localStorage.setItem(SNOOZE_KEY, String(Date.now()));
  } catch {
    /* private mode — the in-memory `open=false` still hides it this view */
  }
}

// ── Localized copy. Self-contained (EN fallback), deliberately NOT in the global
//    i18n coverage hard-gate — same pattern as adConfig's AD_LABELS. `{brand}` is
//    replaced at render time.
export interface AdblockStrings {
  title: string;
  body: string;
  dismiss: string;
  how: string;
  howBody: string;
}

const STRINGS: Record<string, AdblockStrings> = {
  en: {
    title: "Ads keep {brand} free",
    body: "It looks like an ad blocker is hiding our ads. They're lightweight and never get in the way — allowing them for this site keeps the app free for everyone.",
    dismiss: "Got it",
    how: "How to allow ads",
    howBody: "Click your ad blocker's icon in the toolbar, choose “Pause” or “Allow ads on this site”, then reload the page.",
  },
  de: {
    title: "Anzeigen halten {brand} kostenlos",
    body: "Es sieht so aus, als würde ein Adblocker unsere Anzeigen verbergen. Sie sind schlank und stören nie – wenn du sie für diese Seite zulässt, bleibt die App für alle kostenlos.",
    dismiss: "Verstanden",
    how: "Anzeigen zulassen – so geht’s",
    howBody: "Klicke auf das Symbol deines Adblockers in der Symbolleiste, wähle „Pausieren“ oder „Anzeigen auf dieser Seite erlauben“ und lade die Seite neu.",
  },
  fr: {
    title: "Les annonces gardent {brand} gratuit",
    body: "Un bloqueur de publicités semble masquer nos annonces. Elles sont légères et jamais intrusives — les autoriser sur ce site permet de garder l'application gratuite pour tous.",
    dismiss: "J'ai compris",
    how: "Comment autoriser les annonces",
    howBody: "Cliquez sur l'icône de votre bloqueur dans la barre d'outils, choisissez «\u00a0Suspendre\u00a0» ou «\u00a0Autoriser les annonces sur ce site\u00a0», puis rechargez la page.",
  },
  es: {
    title: "Los anuncios mantienen {brand} gratis",
    body: "Parece que un bloqueador está ocultando nuestros anuncios. Son ligeros y nunca molestan; permitirlos en este sitio mantiene la aplicación gratuita para todos.",
    dismiss: "Entendido",
    how: "Cómo permitir los anuncios",
    howBody: "Haz clic en el icono de tu bloqueador en la barra de herramientas, elige «Pausar» o «Permitir anuncios en este sitio» y recarga la página.",
  },
  it: {
    title: "Grazie agli annunci {brand} è gratuito",
    body: "Sembra che un ad blocker stia nascondendo i nostri annunci. Sono leggeri e mai invadenti: consentirli su questo sito mantiene l'app gratuita per tutti.",
    dismiss: "Ho capito",
    how: "Come consentire gli annunci",
    howBody: "Fai clic sull'icona del tuo ad blocker nella barra degli strumenti, scegli «Sospendi» o «Consenti annunci su questo sito», poi ricarica la pagina.",
  },
  pt: {
    title: "Os anúncios mantêm o {brand} gratuito",
    body: "Parece que um bloqueador está a ocultar os nossos anúncios. São leves e nunca atrapalham — permiti-los neste site mantém a aplicação gratuita para todos.",
    dismiss: "Entendi",
    how: "Como permitir anúncios",
    howBody: "Clique no ícone do seu bloqueador na barra de ferramentas, escolha «Pausar» ou «Permitir anúncios neste site» e recarregue a página.",
  },
  nl: {
    title: "Advertenties houden {brand} gratis",
    body: "Het lijkt erop dat een adblocker onze advertenties verbergt. Ze zijn licht en zitten nooit in de weg – als je ze op deze site toestaat, blijft de app gratis voor iedereen.",
    dismiss: "Begrepen",
    how: "Advertenties toestaan",
    howBody: "Klik op het icoon van je adblocker in de werkbalk, kies “Pauzeren” of “Advertenties op deze site toestaan” en herlaad de pagina.",
  },
  pl: {
    title: "Dzięki reklamom korzystasz z {brand} za darmo",
    body: "Wygląda na to, że bloker reklam ukrywa nasze reklamy. Są lekkie i nigdy nie przeszkadzają – jeśli zezwolisz na nie w tej witrynie, aplikacja pozostanie darmowa dla wszystkich.",
    dismiss: "Rozumiem",
    how: "Jak zezwolić na reklamy",
    howBody: "Kliknij ikonę blokera reklam na pasku narzędzi, wybierz „Wstrzymaj” lub „Zezwól na reklamy w tej witrynie” i odśwież stronę.",
  },
  ru: {
    title: "Благодаря рекламе {brand} остаётся бесплатным",
    body: "Похоже, блокировщик скрывает нашу рекламу. Она лёгкая и никогда не мешает — разрешив её для этого сайта, вы помогаете сохранить приложение бесплатным для всех.",
    dismiss: "Понятно",
    how: "Как разрешить рекламу",
    howBody: "Нажмите на значок блокировщика на панели инструментов, выберите «Приостановить» или «Разрешить рекламу на этом сайте» и перезагрузите страницу.",
  },
  uk: {
    title: "Завдяки рекламі {brand} залишається безкоштовним",
    body: "Схоже, блокувальник приховує нашу рекламу. Вона легка й ніколи не заважає — дозволивши її для цього сайту, ви залишаєте застосунок безкоштовним для всіх.",
    dismiss: "Зрозуміло",
    how: "Як дозволити рекламу",
    howBody: "Натисніть значок блокувальника на панелі інструментів, виберіть «Призупинити» або «Дозволити рекламу на цьому сайті» та перезавантажте сторінку.",
  },
  tr: {
    title: "Reklamlar {brand} uygulamasını ücretsiz tutar",
    body: "Bir reklam engelleyici reklamlarımızı gizliyor gibi görünüyor. Reklamlarımız hafiftir ve asla rahatsız etmez – bu siteye izin vermek uygulamayı herkes için ücretsiz tutar.",
    dismiss: "Anladım",
    how: "Reklamlara nasıl izin verilir",
    howBody: "Araç çubuğundaki reklam engelleyici simgesine tıklayın, “Duraklat” veya “Bu sitede reklamlara izin ver” seçeneğini seçin ve sayfayı yeniden yükleyin.",
  },
  ar: {
    title: "الإعلانات تُبقي {brand} مجانيًا",
    body: "يبدو أن مانع الإعلانات يُخفي إعلاناتنا. إنها خفيفة ولا تُزعج أبدًا — السماح بها لهذا الموقع يُبقي التطبيق مجانيًا للجميع.",
    dismiss: "حسنًا",
    how: "كيفية السماح بالإعلانات",
    howBody: "انقر على أيقونة مانع الإعلانات في شريط الأدوات، واختر «إيقاف مؤقت» أو «السماح بالإعلانات على هذا الموقع»، ثم أعد تحميل الصفحة.",
  },
  fa: {
    title: "تبلیغات {brand} را رایگان نگه می‌دارد",
    body: "به نظر می‌رسد یک مسدودکننده تبلیغات، تبلیغات ما را پنهان می‌کند. آن‌ها سبک هستند و هرگز مزاحم نمی‌شوند — اجازه دادن به آن‌ها برای این سایت، برنامه را برای همه رایگان نگه می‌دارد.",
    dismiss: "متوجه شدم",
    how: "چگونه تبلیغات را مجاز کنیم",
    howBody: "روی نماد مسدودکننده تبلیغات در نوار ابزار کلیک کنید، «توقف موقت» یا «اجازه تبلیغات در این سایت» را انتخاب کنید و صفحه را دوباره بارگذاری کنید.",
  },
  ja: {
    title: "広告が{brand}を無料に保ちます",
    body: "広告ブロッカーが当サイトの広告を非表示にしているようです。広告は軽量でけっして邪魔をしません。このサイトで許可していただくと、アプリを全員に無料で提供し続けられます。",
    dismiss: "了解",
    how: "広告を許可する方法",
    howBody: "ツールバーの広告ブロッカーのアイコンをクリックし、「一時停止」または「このサイトで広告を許可」を選び、ページを再読み込みしてください。",
  },
  zh: {
    title: "广告让 {brand} 保持免费",
    body: "看起来广告拦截器正在隐藏我们的广告。它们很轻量，从不打扰您——在本站点允许广告可让这款应用对所有人保持免费。",
    dismiss: "知道了",
    how: "如何允许广告",
    howBody: "点击工具栏中的广告拦截器图标，选择“暂停”或“在此网站允许广告”，然后重新加载页面。",
  },
  ko: {
    title: "광고 덕분에 {brand}를 무료로 이용할 수 있습니다",
    body: "광고 차단기가 저희 광고를 숨기고 있는 것 같습니다. 광고는 가볍고 결코 방해되지 않습니다. 이 사이트에서 광고를 허용해 주시면 모두가 앱을 무료로 이용할 수 있습니다.",
    dismiss: "확인",
    how: "광고 허용 방법",
    howBody: "도구 모음에서 광고 차단기 아이콘을 클릭하고 “일시중지” 또는 “이 사이트에서 광고 허용”을 선택한 뒤 페이지를 새로고침하세요.",
  },
  vi: {
    title: "Quảng cáo giúp {brand} luôn miễn phí",
    body: "Có vẻ như một trình chặn quảng cáo đang ẩn quảng cáo của chúng tôi. Chúng nhẹ nhàng và không bao giờ gây phiền — cho phép hiển thị trên trang này giúp ứng dụng luôn miễn phí với mọi người.",
    dismiss: "Đã hiểu",
    how: "Cách cho phép quảng cáo",
    howBody: "Nhấp vào biểu tượng trình chặn quảng cáo trên thanh công cụ, chọn “Tạm dừng” hoặc “Cho phép quảng cáo trên trang này”, rồi tải lại trang.",
  },
};

/** Localized notice copy for a locale code (base language, EN fallback), with
 *  `{brand}` substituted. */
export function adblockStrings(locale: string | undefined, brand: string): AdblockStrings {
  const base = (locale || "en").toLowerCase().split("-")[0];
  const s = STRINGS[base] ?? STRINGS.en;
  // Brandify EVERY field: only title/body carry {brand} today, but substituting all of
  // them means a translator adding {brand} to (say) howBody can never leak a literal
  // "{brand}" into the UI.
  const brandify = (v: string) => v.replace(/\{brand\}/g, brand);
  return {
    title: brandify(s.title),
    body: brandify(s.body),
    dismiss: brandify(s.dismiss),
    how: brandify(s.how),
    howBody: brandify(s.howBody),
  };
}
