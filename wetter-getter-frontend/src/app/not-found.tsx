import { headers } from "next/headers";
import { isLocale, type Locale } from "@/i18n/config";

// GLOBAL 404 — the single not-found for the whole app. The real root layout lives inside the
// dynamic [locale] segment, so Next renders THIS (outside that layout) for BOTH unmatched
// routes AND a programmatic notFound(); it therefore ships its own <html>/<body> and is a
// SERVER component with inline styles (no client hooks / globals.css, which don't render
// reliably in this out-of-layout context — the same reason global-error.tsx is self-contained).
// Locale is derived from Accept-Language (no route params reach a not-found).
const TEXTS: Record<Locale, { code: string; title: string; message: string; home: string; popular: string }> = {
  de: { code: "404 · Seite nicht gefunden", title: "Diesen Ort gibt es nicht", message: "Die aufgerufene Seite oder der Ort existiert nicht. Prüfe die Adresse oder finde über die Suche einen echten Ort weltweit.", home: "Zur Startseite", popular: "Beliebte Städte" },
  en: { code: "404 · Page not found", title: "This place doesn’t exist", message: "The page or location you requested doesn’t exist. Check the address or search for a real place anywhere in the world.", home: "Back to home", popular: "Popular cities" },
  fr: { code: "404 · Page introuvable", title: "Ce lieu n’existe pas", message: "La page ou le lieu demandé n’existe pas. Vérifiez l’adresse ou recherchez un vrai lieu dans le monde.", home: "Accueil", popular: "Villes populaires" },
  es: { code: "404 · Página no encontrada", title: "Este lugar no existe", message: "La página o el lugar solicitado no existe. Comprueba la dirección o busca un lugar real.", home: "Inicio", popular: "Ciudades populares" },
  it: { code: "404 · Pagina non trovata", title: "Questo luogo non esiste", message: "La pagina o il luogo richiesto non esiste. Controlla l’indirizzo o cerca un luogo reale.", home: "Home", popular: "Città popolari" },
  nl: { code: "404 · Pagina niet gevonden", title: "Deze plaats bestaat niet", message: "De opgevraagde pagina of plaats bestaat niet. Controleer het adres of zoek een echte plaats.", home: "Naar home", popular: "Populaire steden" },
  tr: { code: "404 · Sayfa bulunamadı", title: "Böyle bir yer yok", message: "İstediğiniz sayfa veya yer mevcut değil. Adresi kontrol edin veya gerçek bir yer arayın.", home: "Ana sayfa", popular: "Popüler şehirler" },
  ru: { code: "404 · Страница не найдена", title: "Такого места нет", message: "Запрошенная страница или место не существует. Проверьте адрес или найдите реальное место.", home: "На главную", popular: "Популярные города" },
  el: { code: "404 · Η σελίδα δεν βρέθηκε", title: "Αυτό το μέρος δεν υπάρχει", message: "Η σελίδα ή το μέρος που ζητήσατε δεν υπάρχει. Ελέγξτε τη διεύθυνση ή αναζητήστε ένα πραγματικό μέρος.", home: "Αρχική", popular: "Δημοφιλείς πόλεις" },
  sv: { code: "404 · Sidan hittades inte", title: "Den här platsen finns inte", message: "Sidan eller platsen du sökte finns inte. Kontrollera adressen eller sök efter en riktig plats.", home: "Till startsidan", popular: "Populära städer" },
  nb: { code: "404 · Siden ble ikke funnet", title: "Dette stedet finnes ikke", message: "Siden eller stedet du ba om finnes ikke. Sjekk adressen eller søk etter et ekte sted.", home: "Til forsiden", popular: "Populære byer" },
  fi: { code: "404 · Sivua ei löytynyt", title: "Tätä paikkaa ei ole", message: "Pyytämääsi sivua tai paikkaa ei ole. Tarkista osoite tai hae oikea paikka.", home: "Etusivulle", popular: "Suositut kaupungit" },
  pl: { code: "404 · Nie znaleziono strony", title: "To miejsce nie istnieje", message: "Żądana strona lub miejsce nie istnieje. Sprawdź adres lub wyszukaj prawdziwe miejsce.", home: "Strona główna", popular: "Popularne miasta" },
  pt: { code: "404 · Página não encontrada", title: "Este lugar não existe", message: "A página ou o lugar solicitado não existe. Verifique o endereço ou procure um lugar real.", home: "Página inicial", popular: "Cidades populares" },
  get "en-us"() { return this.en; },
};

const POPULAR = [
  { name: "Berlin", lat: 52.52437, lon: 13.41053, cc: "DE" },
  { name: "London", lat: 51.50853, lon: -0.12574, cc: "GB" },
  { name: "Paris", lat: 48.85341, lon: 2.3488, cc: "FR" },
  { name: "Madrid", lat: 40.4165, lon: -3.70256, cc: "ES" },
  { name: "Roma", lat: 41.89193, lon: 12.51133, cc: "IT" },
];

// First supported locale from the Accept-Language header (best-effort; a not-found has no
// route params). Falls back to German (the .de brand default).
async function pickLocale(): Promise<Locale> {
  try {
    const al = (await headers()).get("accept-language") ?? "";
    for (const part of al.split(",")) {
      const tag = part.split(";")[0].trim().toLowerCase().split("-")[0];
      if (isLocale(tag)) return tag as Locale;
    }
  } catch { /* ignore */ }
  return "de";
}

export default async function RootNotFound() {
  const locale = await pickLocale();
  const t = TEXTS[locale];
  const wrap: React.CSSProperties = { margin: 0, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(1200px 600px at 50% -10%, #0b1f3a 0%, #020817 55%)", color: "#e2e8f0", fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif", padding: "1.5rem", textAlign: "center" };
  const medallion: React.CSSProperties = { width: 96, height: 96, margin: "0 auto 1.75rem", display: "grid", placeItems: "center", borderRadius: 24, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)", boxShadow: "0 8px 40px rgba(0,0,0,0.35)" };
  const chip: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 999, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)", padding: "6px 14px", fontSize: 14, color: "#cbd5e1", textDecoration: "none" };

  return (
    <html lang={locale} data-theme="dark">
      <body style={wrap}>
        <div style={{ maxWidth: 560 }}>
          <div style={medallion} aria-hidden>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="m2 2 20 20" /><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193" /><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07" /></svg>
          </div>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase", color: "#38bdf8" }}>{t.code}</p>
          <h1 style={{ margin: "12px 0 0", fontSize: 34, fontWeight: 800, letterSpacing: "-0.02em", color: "#f1f5f9" }}>{t.title}</h1>
          <p style={{ margin: "12px auto 0", maxWidth: 440, fontSize: 15, lineHeight: 1.6, color: "#94a3b8" }}>{t.message}</p>
          <div style={{ marginTop: 30 }}>
            <a href={`/${locale}`} style={{ display: "inline-flex", alignItems: "center", gap: 8, borderRadius: 999, background: "#2563eb", color: "#fff", padding: "11px 22px", fontSize: 14, fontWeight: 600, textDecoration: "none", boxShadow: "0 8px 30px rgba(37,99,235,0.35)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></svg>
              {t.home}
            </a>
          </div>
          <div style={{ marginTop: 44 }}>
            <p style={{ margin: "0 0 12px", fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "#64748b" }}>{t.popular}</p>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
              {POPULAR.map((c) => (
                <a key={c.name} href={`/${locale}?lat=${c.lat}&lon=${c.lon}&name=${encodeURIComponent(c.name)}&cc=${c.cc}`} style={chip}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg>
                  {c.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
