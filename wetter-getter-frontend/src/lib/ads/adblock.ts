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
// Fails OPEN everywhere so a detector bug can never nag an honest visitor.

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
const SNOOZE_KEY = "wg.adblock-notice";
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

// ── Localized copy. Self-contained (EN fallback), following the ConsentBanner's
//    inline-dict idiom. `{brand}` is replaced at render time.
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
    how: "Anzeigen zulassen – so geht's",
    howBody: "Klicke auf das Symbol deines Adblockers in der Symbolleiste, wähle „Pausieren“ oder „Anzeigen auf dieser Seite erlauben“ und lade die Seite neu.",
  },
  fr: {
    title: "Les annonces gardent {brand} gratuit",
    body: "Un bloqueur de publicités semble masquer nos annonces. Elles sont légères et jamais intrusives — les autoriser sur ce site permet de garder l'application gratuite pour tous.",
    dismiss: "J'ai compris",
    how: "Comment autoriser les annonces",
    howBody: "Cliquez sur l'icône de votre bloqueur dans la barre d'outils, choisissez « Suspendre » ou « Autoriser les annonces sur ce site », puis rechargez la page.",
  },
  es: {
    title: "Los anuncios mantienen {brand} gratis",
    body: "Parece que un bloqueador está ocultando nuestros anuncios. Son ligeros y nunca molestan; permitirlos en este sitio mantiene la aplicación gratuita para todos.",
    dismiss: "Entendido",
    how: "Cómo permitir los anuncios",
    howBody: "Haz clic en el icono de tu bloqueador en la barra de herramientas, elige «Pausar» o «Permitir anuncios en este sitio» y recarga la página.",
  },
  it: {
    title: "Gli annunci mantengono {brand} gratuito",
    body: "Sembra che un ad blocker stia nascondendo i nostri annunci. Sono leggeri e mai invadenti: consentirli su questo sito mantiene l'app gratuita per tutti.",
    dismiss: "Ho capito",
    how: "Come consentire gli annunci",
    howBody: "Fai clic sull'icona del tuo ad blocker nella barra degli strumenti, scegli «Sospendi» o «Consenti annunci su questo sito», poi ricarica la pagina.",
  },
  pt: {
    title: "Os anúncios mantêm o {brand} gratuito",
    body: "Parece que um bloqueador está a ocultar os nossos anúncios. Eles são leves e nunca atrapalham — permiti-los neste site mantém a aplicação gratuita para todos.",
    dismiss: "Entendi",
    how: "Como permitir anúncios",
    howBody: "Clique no ícone do seu bloqueador na barra de ferramentas, escolha «Pausar» ou «Permitir anúncios neste site» e recarregue a página.",
  },
  nl: {
    title: "Advertenties houden {brand} gratis",
    body: "Het lijkt erop dat een adblocker onze advertenties verbergt. Ze zijn licht en zitten nooit in de weg — ze toestaan voor deze site houdt de app gratis voor iedereen.",
    dismiss: "Begrepen",
    how: "Advertenties toestaan",
    howBody: "Klik op het icoon van je adblocker in de werkbalk, kies “Pauzeren” of “Advertenties op deze site toestaan” en herlaad de pagina.",
  },
  pl: {
    title: "Reklamy utrzymują {brand} za darmo",
    body: "Wygląda na to, że bloker reklam ukrywa nasze reklamy. Są lekkie i nigdy nie przeszkadzają — zezwolenie na nie w tej witrynie utrzymuje aplikację darmową dla wszystkich.",
    dismiss: "Rozumiem",
    how: "Jak zezwolić na reklamy",
    howBody: "Kliknij ikonę blokera reklam na pasku narzędzi, wybierz „Wstrzymaj” lub „Zezwól na reklamy w tej witrynie” i odśwież stronę.",
  },
  ru: {
    title: "Реклама сохраняет {brand} бесплатным",
    body: "Похоже, блокировщик скрывает нашу рекламу. Она лёгкая и никогда не мешает — разрешив её для этого сайта, вы сохраняете приложение бесплатным для всех.",
    dismiss: "Понятно",
    how: "Как разрешить рекламу",
    howBody: "Нажмите на значок блокировщика на панели инструментов, выберите «Приостановить» или «Разрешить рекламу на этом сайте» и перезагрузите страницу.",
  },
  tr: {
    title: "Reklamlar {brand} uygulamasını ücretsiz tutar",
    body: "Bir reklam engelleyici reklamlarımızı gizliyor gibi görünüyor. Reklamlarımız hafiftir ve asla rahatsız etmez — bu siteye izin vermek uygulamayı herkes için ücretsiz tutar.",
    dismiss: "Anladım",
    how: "Reklamlara nasıl izin verilir",
    howBody: "Araç çubuğundaki reklam engelleyici simgesine tıklayın, “Duraklat” veya “Bu sitede reklamlara izin ver” seçeneğini seçin ve sayfayı yeniden yükleyin.",
  },
  el: {
    title: "Οι διαφημίσεις κρατούν το {brand} δωρεάν",
    body: "Φαίνεται ότι ένας αποκλειστής διαφημίσεων κρύβει τις διαφημίσεις μας. Είναι ελαφριές και δεν ενοχλούν ποτέ — επιτρέποντάς τες σε αυτόν τον ιστότοπο, η εφαρμογή παραμένει δωρεάν για όλους.",
    dismiss: "Το κατάλαβα",
    how: "Πώς να επιτρέψετε διαφημίσεις",
    howBody: "Κάντε κλικ στο εικονίδιο του αποκλειστή στη γραμμή εργαλείων, επιλέξτε «Παύση» ή «Να επιτρέπονται διαφημίσεις σε αυτόν τον ιστότοπο» και ανανεώστε τη σελίδα.",
  },
  sv: {
    title: "Annonser håller {brand} gratis",
    body: "Det verkar som att en annonsblockerare döljer våra annonser. De är lätta och stör aldrig — att tillåta dem på den här webbplatsen håller appen gratis för alla.",
    dismiss: "Uppfattat",
    how: "Så tillåter du annonser",
    howBody: "Klicka på annonsblockerarens ikon i verktygsfältet, välj ”Pausa” eller ”Tillåt annonser på den här webbplatsen” och ladda om sidan.",
  },
  nb: {
    title: "Annonser holder {brand} gratis",
    body: "Det ser ut som en annonseblokkerer skjuler annonsene våre. De er lette og er aldri i veien — å tillate dem på dette nettstedet holder appen gratis for alle.",
    dismiss: "Skjønner",
    how: "Slik tillater du annonser",
    howBody: "Klikk på annonseblokkererens ikon i verktøylinjen, velg «Sett på pause» eller «Tillat annonser på dette nettstedet», og last inn siden på nytt.",
  },
  fi: {
    title: "Mainokset pitävät {brand}-sovelluksen ilmaisena",
    body: "Näyttää siltä, että mainosten esto piilottaa mainoksemme. Ne ovat kevyitä eivätkä koskaan häiritse — salliminen tällä sivustolla pitää sovelluksen ilmaisena kaikille.",
    dismiss: "Selvä",
    how: "Näin sallit mainokset",
    howBody: "Napsauta mainosten eston kuvaketta työkalurivillä, valitse ”Keskeytä” tai ”Salli mainokset tällä sivustolla” ja lataa sivu uudelleen.",
  },
};

/** Localized notice copy for a locale code (base language, EN fallback), with
 *  `{brand}` substituted. */
export function adblockStrings(locale: string | undefined, brand: string): AdblockStrings {
  const base = (locale || "en").toLowerCase().split("-")[0];
  const s = STRINGS[base] ?? STRINGS.en;
  const brandify = (v: string) => v.replace(/\{brand\}/g, brand);
  return {
    title: brandify(s.title),
    body: brandify(s.body),
    dismiss: s.dismiss,
    how: s.how,
    howBody: s.howBody,
  };
}
