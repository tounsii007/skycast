// Share payload for the compare page. Pure (name-based, brand-suffixed) so it is
// unit-tested without the i18n/DOM layer; the caller adds the URL (location.href)
// and falls back to clipboard when navigator.share is unavailable.
export function compareShareText(aName: string, bName: string): { title: string; text: string } {
  const pair = `${aName} vs ${bName}`;
  return { title: pair, text: `${pair} — Weathervio` };
}

type ShareBrowser = { share?: Navigator["share"]; clipboard?: Pick<Clipboard, "writeText"> };

/** Use the native sheet first, then the clipboard, then let the caller show the link. */
export async function shareLink(data: ShareData & { url: string }, browser: ShareBrowser = navigator) {
  if (typeof browser.share === "function") {
    try {
      await browser.share(data);
      return "shared";
    } catch (error) {
      if (error && typeof error === "object" && "name" in error && error.name === "AbortError") return "cancelled";
    }
  }
  if (!browser.clipboard) return "manual";
  try {
    await browser.clipboard.writeText(data.url);
    return "copied";
  } catch {
    return "manual";
  }
}

const SHARE_I18N: Record<string, { share: string; copied: string }> = {
  en: { share: "Share", copied: "Copied!" }, de: { share: "Teilen", copied: "Kopiert!" },
  fr: { share: "Partager", copied: "Copié\u00a0!" }, es: { share: "Compartir", copied: "¡Copiado!" },
  it: { share: "Condividi", copied: "Copiato!" }, pt: { share: "Partilhar", copied: "Copiado!" },
  nl: { share: "Delen", copied: "Gekopieerd!" }, pl: { share: "Udostępnij", copied: "Skopiowano!" },
  ru: { share: "Поделиться", copied: "Скопировано!" }, uk: { share: "Поділитися", copied: "Скопійовано!" },
  ro: { share: "Distribuie", copied: "Copiat!" }, el: { share: "Κοινοποίηση", copied: "Αντιγράφηκε!" },
  cs: { share: "Sdílet", copied: "Zkopírováno!" }, sk: { share: "Zdieľať", copied: "Skopírované!" },
  hu: { share: "Megosztás", copied: "Másolva!" }, sv: { share: "Dela", copied: "Kopierat!" },
  da: { share: "Del", copied: "Kopieret!" }, fi: { share: "Jaa", copied: "Kopioitu!" },
  nb: { share: "Del", copied: "Kopiert!" }, bg: { share: "Сподели", copied: "Копирано!" },
  hr: { share: "Podijeli", copied: "Kopirano!" }, sl: { share: "Deli", copied: "Kopirano!" },
  lt: { share: "Bendrinti", copied: "Nukopijuota!" }, lv: { share: "Kopīgot", copied: "Nokopēts!" },
  et: { share: "Jaga", copied: "Kopeeritud!" }, ca: { share: "Comparteix", copied: "Copiat!" },
  is: { share: "Deila", copied: "Afritað!" }, tr: { share: "Paylaş", copied: "Kopyalandı!" },
  ar: { share: "مشاركة", copied: "تم النسخ!" }, fa: { share: "اشتراک‌گذاری", copied: "کپی شد!" },
  ja: { share: "共有", copied: "コピーしました！" }, zh: { share: "分享", copied: "已复制！" },
  ko: { share: "공유", copied: "복사됨!" }, vi: { share: "Chia sẻ", copied: "Đã sao chép!" },
};

export function shareCopy(code: string) {
  const lang = code.toLowerCase().split("-")[0];
  return Object.hasOwn(SHARE_I18N, lang) ? SHARE_I18N[lang] : SHARE_I18N.en;
}
