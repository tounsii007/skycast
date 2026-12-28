import {describe,it,expect} from "vitest";
import {LOCALES} from "@/lib/i18n";
import {RECOVERY_COPY,recoveryCopy,recoveryLocale,copilotTimeoutText} from "./recovery-copy";

describe("web recovery messages",()=>{
  it.each(LOCALES.map(l=>l.code))("%s has all nine messages without a fallback",code=>{
    expect(RECOVERY_COPY[code.split('-')[0]]).toHaveLength(9);
    for(const text of Object.values(recoveryCopy(code)))expect(text.trim()).not.toBe("");
    if(!code.startsWith('en')){
      expect(recoveryCopy(code).offlineBody).not.toBe(recoveryCopy('en').offlineBody);
      expect(recoveryCopy(code).fatalBody).not.toBe(recoveryCopy('en').fatalBody);
      expect(recoveryCopy(code).timeout).not.toBe(recoveryCopy('en').timeout);
    }
  });
  it("resolves regional tags and rejects inherited object properties",()=>{
    expect(recoveryLocale('FR-ca')).toBe('fr');
    expect(recoveryLocale('en-US')).toBe('en');
    expect(recoveryLocale('constructor')).toBe('en');
    expect(recoveryLocale('xx')).toBe('en');
  });
  it('preserves Hindi and regional Hindi timeout messages already supported by the API',()=>{
    expect(copilotTimeoutText('hi-IN')).toBe(copilotTimeoutText('hi'));
    expect(copilotTimeoutText('hi')).toMatch(/[\u0900-\u097f]/u);
  });
});
