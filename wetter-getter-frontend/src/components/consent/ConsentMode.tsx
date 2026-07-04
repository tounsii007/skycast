import Script from "next/script";

// Google Consent Mode v2 bootstrap. Runs BEFORE any tag (beforeInteractive) so ad/analytics
// storage starts DENIED by default and no identifier is set until the visitor chooses. A
// returning visitor's stored choice (see lib/consent) is applied here too, before AdSense
// loads — no consent "flash", no premature personalisation. Inline + tiny; no network cost.
export function ConsentMode() {
  const js = `
(function(){
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  var a='denied', m='denied';
  try {
    var s = JSON.parse(localStorage.getItem('wg-consent') || 'null');
    if (s && s.v === 1) { a = s.analytics ? 'granted' : 'denied'; m = s.marketing ? 'granted' : 'denied'; }
  } catch(e){}
  gtag('consent','default',{
    ad_storage:m, ad_user_data:m, ad_personalization:m, analytics_storage:a,
    functionality_storage:'granted', security_storage:'granted', wait_for_update:500
  });
  gtag('set','ads_data_redaction', m!=='granted');
  gtag('set','url_passthrough', true);
})();`;
  // In the App Router the root layout IS the correct place for a beforeInteractive script
  // (there is no pages/_document); the lint rule predates App Router — safe to silence here.
  // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
  return <Script id="consent-mode-default" strategy="beforeInteractive">{js}</Script>;
}
