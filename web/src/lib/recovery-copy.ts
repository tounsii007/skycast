import data from "./recovery-copy-data.json";

// Kept independent of app providers and the large UI dictionary: the root error
// boundary must still be able to render when either of those has failed.
export const RECOVERY_COPY: Record<string, readonly string[]> = data;

export function recoveryLocale(code: string): string {
  const base = code.toLowerCase().split('-')[0];
  return Object.hasOwn(RECOVERY_COPY, base) ? base : 'en';
}

export function recoveryCopy(code: string) {
  const [offlineTitle, offlineBody, reload, fatalTitle, fatalBody, errorId, timeout, offlineUnavailableTitle, offlineUnavailableBody] = RECOVERY_COPY[recoveryLocale(code)];
  return { offlineTitle, offlineBody, reload, fatalTitle, fatalBody, errorId, timeout, offlineUnavailableTitle, offlineUnavailableBody };
}

/** Preserve the API's pre-existing Hindi support beyond the published UI locales. */
export function copilotTimeoutText(code: string): string {
  if (code.toLowerCase().split('-')[0] === 'hi') {
    return 'क्षमा करें, यह जानकारी ढूँढने में बहुत समय लग गया। कृपया थोड़ा और विशिष्ट होकर दोबारा पूछें।';
  }
  return recoveryCopy(code).timeout;
}
