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
// Two clear choices, not "Got it": `allow` is the PRIMARY action (it reveals `howBody`,
// the instructions, then offers `reload`), `later` the quiet way out. `close` labels the
// ✕ — which must say "close", not repeat a decision.
export interface AdblockStrings {
  title: string;
  body: string;
  allow: string;
  later: string;
  close: string;
  reload: string;
  howBody: string;
}

const STRINGS: Record<string, AdblockStrings> = {
  en: {
    title: "Help keep {brand} free",
    body: "{brand} is funded by ads. Allowing them on this site keeps our weather data and features free for everyone.",
    allow: "Allow ads",
    later: "Not now",
    close: "Close",
    reload: "Reload page",
    howBody: "Click your ad blocker's icon in the toolbar, choose “Pause” or “Allow ads on this site”, then reload the page.",
  },
  de: {
    title: "Hilf uns, {brand} kostenlos zu halten",
    body: "{brand} finanziert sich über Werbung. Wenn du Anzeigen für diese Seite zulässt, bleiben Wetterdaten und Funktionen für alle kostenlos.",
    allow: "Anzeigen zulassen",
    later: "Nicht jetzt",
    close: "Schließen",
    reload: "Seite neu laden",
    howBody: "Klicke auf das Symbol deines Adblockers in der Symbolleiste, wähle „Pausieren“ oder „Anzeigen auf dieser Seite erlauben“ und lade die Seite neu.",
  },
  fr: {
    title: "Aidez-nous à garder {brand} gratuit",
    body: "{brand} est financé par la publicité. Autoriser les annonces sur ce site permet de garder les données météo et les fonctionnalités gratuites pour tous.",
    allow: "Autoriser les annonces",
    later: "Pas maintenant",
    close: "Fermer",
    reload: "Recharger la page",
    howBody: "Cliquez sur l'icône de votre bloqueur dans la barre d'outils, choisissez «\u00a0Suspendre\u00a0» ou «\u00a0Autoriser les annonces sur ce site\u00a0», puis rechargez la page.",
  },
  es: {
    title: "Ayúdanos a mantener {brand} gratis",
    body: "{brand} se financia con publicidad. Permitir los anuncios en este sitio mantiene los datos meteorológicos y las funciones gratis para todos.",
    allow: "Permitir anuncios",
    later: "Ahora no",
    close: "Cerrar",
    reload: "Recargar la página",
    howBody: "Haz clic en el icono de tu bloqueador en la barra de herramientas, elige «Pausar» o «Permitir anuncios en este sitio» y recarga la página.",
  },
  it: {
    title: "Aiutaci a mantenere {brand} gratuito",
    body: "{brand} si finanzia con la pubblicità. Consentire gli annunci su questo sito mantiene gratuiti i dati meteo e le funzioni per tutti.",
    allow: "Consenti gli annunci",
    later: "Non ora",
    close: "Chiudi",
    reload: "Ricarica la pagina",
    howBody: "Fai clic sull'icona del tuo ad blocker nella barra degli strumenti, scegli «Sospendi» o «Consenti annunci su questo sito», poi ricarica la pagina.",
  },
  pt: {
    title: "Ajude a manter o {brand} gratuito",
    body: "O {brand} é financiado por publicidade. Permitir anúncios neste site mantém os dados meteorológicos e as funcionalidades gratuitos para todos.",
    allow: "Permitir anúncios",
    later: "Agora não",
    close: "Fechar",
    reload: "Recarregar a página",
    howBody: "Clique no ícone do seu bloqueador na barra de ferramentas, escolha «Pausar» ou «Permitir anúncios neste site» e recarregue a página.",
  },
  nl: {
    title: "Help {brand} gratis te houden",
    body: "{brand} wordt gefinancierd door advertenties. Als je ze op deze site toestaat, blijven weergegevens en functies gratis voor iedereen.",
    allow: "Advertenties toestaan",
    later: "Niet nu",
    close: "Sluiten",
    reload: "Pagina herladen",
    howBody: "Klik op het icoon van je adblocker in de werkbalk, kies “Pauzeren” of “Advertenties op deze site toestaan” en herlaad de pagina.",
  },
  pl: {
    title: "Pomóż zachować {brand} za darmo",
    body: "{brand} utrzymuje się z reklam. Zezwolenie na nie w tej witrynie sprawia, że dane pogodowe i funkcje pozostają bezpłatne dla wszystkich.",
    allow: "Zezwól na reklamy",
    later: "Nie teraz",
    close: "Zamknij",
    reload: "Odśwież stronę",
    howBody: "Kliknij ikonę blokera reklam na pasku narzędzi, wybierz „Wstrzymaj” lub „Zezwól na reklamy w tej witrynie” i odśwież stronę.",
  },
  ru: {
    title: "Помогите сохранить {brand} бесплатным",
    body: "{brand} существует за счёт рекламы. Разрешив её на этом сайте, вы помогаете сохранить прогнозы и функции бесплатными для всех.",
    allow: "Разрешить рекламу",
    later: "Не сейчас",
    close: "Закрыть",
    reload: "Обновить страницу",
    howBody: "Нажмите на значок блокировщика на панели инструментов, выберите «Приостановить» или «Разрешить рекламу на этом сайте» и перезагрузите страницу.",
  },
  uk: {
    title: "Допоможіть зберегти {brand} безкоштовним",
    body: "{brand} існує завдяки рекламі. Дозволивши її на цьому сайті, ви допомагаєте зберегти прогнози та функції безкоштовними для всіх.",
    allow: "Дозволити рекламу",
    later: "Не зараз",
    close: "Закрити",
    reload: "Оновити сторінку",
    howBody: "Натисніть значок блокувальника на панелі інструментів, виберіть «Призупинити» або «Дозволити рекламу на цьому сайті» та перезавантажте сторінку.",
  },
  tr: {
    title: "{brand} ücretsiz kalsın diye yardım edin",
    body: "{brand} reklamlarla finanse ediliyor. Bu sitede reklamlara izin vermeniz, hava durumu verilerinin ve özelliklerin herkes için ücretsiz kalmasını sağlar.",
    allow: "Reklamlara izin ver",
    later: "Şimdi değil",
    close: "Kapat",
    reload: "Sayfayı yenile",
    howBody: "Araç çubuğundaki reklam engelleyici simgesine tıklayın, “Duraklat” veya “Bu sitede reklamlara izin ver” seçeneğini seçin ve sayfayı yeniden yükleyin.",
  },
  ar: {
    title: "ساعدنا في إبقاء {brand} مجانيًا",
    body: "يعتمد {brand} على الإعلانات. السماح بها على هذا الموقع يُبقي بيانات الطقس والميزات مجانية للجميع.",
    allow: "السماح بالإعلانات",
    later: "ليس الآن",
    close: "إغلاق",
    reload: "إعادة تحميل الصفحة",
    howBody: "انقر على أيقونة مانع الإعلانات في شريط الأدوات، واختر «إيقاف مؤقت» أو «السماح بالإعلانات على هذا الموقع»، ثم أعد تحميل الصفحة.",
  },
  fa: {
    title: "کمک کنید {brand} رایگان بماند",
    body: "{brand} با تبلیغات تأمین می‌شود. اجازه دادن به آن‌ها در این سایت، داده‌های آب‌وهوا و امکانات را برای همه رایگان نگه می‌دارد.",
    allow: "اجازه تبلیغات",
    later: "اکنون نه",
    close: "بستن",
    reload: "بارگذاری مجدد صفحه",
    howBody: "روی نماد مسدودکننده تبلیغات در نوار ابزار کلیک کنید، «توقف موقت» یا «اجازه تبلیغات در این سایت» را انتخاب کنید و صفحه را دوباره بارگذاری کنید.",
  },
  ja: {
    title: "{brand}を無料に保つためにご協力ください",
    body: "{brand}は広告で運営されています。このサイトで広告を許可していただくと、気象データや機能を全員に無料で提供し続けられます。",
    allow: "広告を許可",
    later: "後で",
    close: "閉じる",
    reload: "ページを再読み込み",
    howBody: "ツールバーの広告ブロッカーのアイコンをクリックし、「一時停止」または「このサイトで広告を許可」を選び、ページを再読み込みしてください。",
  },
  zh: {
    title: "帮助 {brand} 保持免费",
    body: "{brand} 由广告支持。在本站点允许广告，可让天气数据和各项功能对所有人保持免费。",
    allow: "允许广告",
    later: "暂不",
    close: "关闭",
    reload: "重新加载页面",
    howBody: "点击工具栏中的广告拦截器图标，选择“暂停”或“在此网站允许广告”，然后重新加载页面。",
  },
  ko: {
    title: "{brand}를 무료로 유지하도록 도와주세요",
    body: "{brand}는 광고로 운영됩니다. 이 사이트에서 광고를 허용해 주시면 날씨 데이터와 기능을 모두에게 무료로 제공할 수 있습니다.",
    allow: "광고 허용",
    later: "나중에",
    close: "닫기",
    reload: "페이지 새로고침",
    howBody: "도구 모음에서 광고 차단기 아이콘을 클릭하고 “일시중지” 또는 “이 사이트에서 광고 허용”을 선택한 뒤 페이지를 새로고침하세요.",
  },
  vi: {
    title: "Hãy giúp {brand} luôn miễn phí",
    body: "{brand} được duy trì nhờ quảng cáo. Cho phép quảng cáo trên trang này giúp dữ liệu thời tiết và các tính năng luôn miễn phí với mọi người.",
    allow: "Cho phép quảng cáo",
    later: "Để sau",
    close: "Đóng",
    reload: "Tải lại trang",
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
    allow: brandify(s.allow),
    later: brandify(s.later),
    close: brandify(s.close),
    reload: brandify(s.reload),
    howBody: brandify(s.howBody),
  };
}
