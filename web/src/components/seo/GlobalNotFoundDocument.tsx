import { GlobalNotFoundContent } from "./GlobalNotFoundContent";
import copy from "@/lib/not-found-copy.json";

// Pre-paint localization. global-not-found receives no route params, so the SSR
// document is English; without this script a /de/... 404 showed English until
// hydration (live finding 28.12.2026), and English forever without JS chunks.
// This tiny inline script runs before first paint, reads the path language
// (falling back to the stored preference, mirroring notFoundLanguage), and
// swaps copy, hrefs, lang and dir. The copy table is the same JSON the client
// component uses, so the two can never drift. "<" is escaped so no translation
// can break out of the script element.
const LOCALIZE_SCRIPT = `(function(){try{var C=${JSON.stringify(copy).replace(/</g, "\\u003c")};` +
  `var seg=(location.pathname.split('/')[1]||'').toLowerCase().split(/[-_]/)[0];` +
  `var pref='';try{pref=decodeURIComponent((document.cookie.match(/(?:^|;\\s*)weathervio\\.locale=([^;]+)/)||[])[1]||'')||localStorage.getItem('weathervio.locale')||'';}catch(e){}` +
  `var pc=pref.toLowerCase().split(/[-_]/)[0];` +
  `var lang=Object.prototype.hasOwnProperty.call(C,seg)?seg:(Object.prototype.hasOwnProperty.call(C,pc)?pc:'en');` +
  `if(lang==='en')return;var t=C[lang];` +
  `document.documentElement.lang=lang;document.documentElement.dir=(lang==='ar'||lang==='fa')?'rtl':'ltr';` +
  `var set=function(id,txt,path){var el=document.getElementById(id);if(!el)return;if(txt)el.textContent=txt;if(path)el.setAttribute('href','/'+lang+(path==='/'?'':path));};` +
  `set('nf-home',null,'/');set('nf-body',t['nf.body'],null);set('nf-overview',t['nav.overview'],'/');` +
  `set('nf-search',t['nf.search'],'/search');set('nf-countries',t['nav.countries'],'/weather-countries');` +
  `set('nf-travel',t['nav.travel'],'/travel-weather');}catch(e){}})();`;

// Critical styles are self-contained: this page also works when an application chunk failed.
const STYLES = `
*{box-sizing:border-box}html{color-scheme:light dark}body{margin:0;min-height:100vh;background:#edf3fa;color:#10263f;font:16px/1.6 system-ui,sans-serif}
.nf-brand{padding:24px clamp(20px,6vw,72px);font-weight:750;font-size:22px}.nf-brand a{color:inherit;text-decoration:none}
.nf-main{max-width:760px;margin:8vh auto;padding:32px 24px;text-align:center}.nf-main h1{font-size:clamp(64px,15vw,116px);line-height:1;margin:0;color:#145d9e;letter-spacing:-.06em}
.nf-code{display:none}.nf-body{max-width:540px;margin:24px auto 32px}.nf-links{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.nf-links a{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 20px;border:1px solid #b0c6dc;border-radius:999px;background:#fff;color:#133d66;text-decoration:none;font-weight:600}
a:focus-visible{outline:3px solid #1681cb;outline-offset:4px}.nf-links a:hover{background:#dcecf9}
@media(prefers-color-scheme:dark){body{background:#101d30;color:#e7eff9}.nf-main h1{color:#71c7ff}.nf-links a{background:#1a304c;color:#e7eff9;border-color:#4d7095}.nf-links a:hover{background:#25496c}}
@media(max-width:420px){.nf-main{margin:4vh auto}.nf-links a{width:100%}}
`;

export function GlobalNotFoundDocument() {
  // Global-not-found must emit its own complete document, including critical styles.
  // eslint-disable-next-line @next/next/no-head-element
  return <html lang="en" dir="ltr" suppressHydrationWarning><head><style dangerouslySetInnerHTML={{__html:STYLES}} /></head><body><GlobalNotFoundContent /><script dangerouslySetInnerHTML={{__html:LOCALIZE_SCRIPT}} /></body></html>;
}
