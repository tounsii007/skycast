"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Loader2, Search } from "lucide-react";
import { getPosition, reverseGeocodeCoords, placeToDashboardUrl } from "@/lib/geolocate";
import { isLocale, type Locale } from "@/i18n/config";

// Neutral overview state shown when NO location is known yet (instead of a Berlin default).
// GeolocateOnLoad auto-detects on mount and redirects; this hero is the professional
// placeholder for that moment and the manual fallback if geolocation is denied.
const TEXTS: Record<Locale, { title: string; subtitle: string; detect: string; search: string; denied: string }> = {
  de: { title: "Dein lokales Wetter", subtitle: "Erlaube den Standortzugriff für dein genaues Wetter — oder suche direkt eine Stadt.", detect: "Standort erkennen", search: "Stadt suchen", denied: "Standort nicht verfügbar — bitte oben eine Stadt suchen." },
  en: { title: "Your local weather", subtitle: "Allow location access for your exact weather — or just search for a city.", detect: "Detect location", search: "Search a city", denied: "Location unavailable — please search for a city above." },
  fr: { title: "Votre météo locale", subtitle: "Autorisez la localisation pour votre météo exacte — ou recherchez une ville.", detect: "Détecter ma position", search: "Rechercher une ville", denied: "Position indisponible — recherchez une ville ci-dessus." },
  es: { title: "Tu tiempo local", subtitle: "Permite el acceso a tu ubicación para tu tiempo exacto — o busca una ciudad.", detect: "Detectar ubicación", search: "Buscar una ciudad", denied: "Ubicación no disponible — busca una ciudad arriba." },
  it: { title: "Il tuo meteo locale", subtitle: "Consenti l'accesso alla posizione per il meteo esatto — o cerca una città.", detect: "Rileva posizione", search: "Cerca una città", denied: "Posizione non disponibile — cerca una città sopra." },
  nl: { title: "Jouw lokale weer", subtitle: "Sta locatietoegang toe voor je exacte weer — of zoek een stad.", detect: "Locatie detecteren", search: "Zoek een stad", denied: "Locatie niet beschikbaar — zoek hierboven een stad." },
  tr: { title: "Yerel hava durumun", subtitle: "Tam hava durumun için konum erişimine izin ver — ya da bir şehir ara.", detect: "Konumu algıla", search: "Şehir ara", denied: "Konum kullanılamıyor — yukarıdan bir şehir ara." },
  ru: { title: "Погода рядом", subtitle: "Разрешите доступ к геолокации для точной погоды — или найдите город.", detect: "Определить местоположение", search: "Найти город", denied: "Местоположение недоступно — найдите город выше." },
  el: { title: "Ο τοπικός σου καιρός", subtitle: "Επίτρεψε την πρόσβαση τοποθεσίας για ακριβή καιρό — ή αναζήτησε μια πόλη.", detect: "Εντοπισμός θέσης", search: "Αναζήτηση πόλης", denied: "Η τοποθεσία δεν είναι διαθέσιμη — αναζήτησε μια πόλη πάνω." },
  sv: { title: "Ditt lokala väder", subtitle: "Tillåt platsåtkomst för ditt exakta väder — eller sök efter en stad.", detect: "Hitta plats", search: "Sök en stad", denied: "Plats ej tillgänglig — sök en stad ovan." },
  nb: { title: "Ditt lokale vær", subtitle: "Tillat posisjonstilgang for nøyaktig vær — eller søk etter en by.", detect: "Finn posisjon", search: "Søk etter by", denied: "Posisjon utilgjengelig — søk etter en by over." },
  fi: { title: "Paikallissääsi", subtitle: "Salli sijainti tarkkaa säätä varten — tai hae kaupunkia.", detect: "Tunnista sijainti", search: "Hae kaupunkia", denied: "Sijainti ei käytettävissä — hae kaupunkia ylhäältä." },
  pl: { title: "Twoja lokalna pogoda", subtitle: "Zezwól na dostęp do lokalizacji dla dokładnej pogody — lub wyszukaj miasto.", detect: "Wykryj lokalizację", search: "Szukaj miasta", denied: "Lokalizacja niedostępna — wyszukaj miasto powyżej." },
  pt: { title: "O seu tempo local", subtitle: "Permita o acesso à localização para o tempo exato — ou procure uma cidade.", detect: "Detetar localização", search: "Procurar cidade", denied: "Localização indisponível — procure uma cidade acima." },
  get "en-us"() { return this.en; },
};

export function LocationWelcome({ locale }: { locale: string }) {
  const [busy, setBusy] = useState(false);
  const [denied, setDenied] = useState(false);
  const router = useRouter();
  const t = TEXTS[isLocale(locale) ? locale : "de"];

  const detectNow = async () => {
    setBusy(true); setDenied(false);
    try {
      const pos = await getPosition();
      const p = await reverseGeocodeCoords(pos.coords.latitude, pos.coords.longitude);
      if (p) { router.replace(placeToDashboardUrl(locale, p)); return; }
    } catch { setDenied(true); }
    setBusy(false);
  };
  const focusSearch = () => (document.querySelector<HTMLInputElement>('input[aria-label]') ?? document.querySelector<HTMLInputElement>("input"))?.focus();

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-primary/20 via-transparent to-cyan/10 p-8 text-center shadow-glass sm:p-12">
      <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/[0.05] shadow-glow">
        <MapPin className="h-8 w-8 text-cyan" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t.title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted sm:text-base">{t.subtitle}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button onClick={detectNow} disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110 disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />} {t.detect}
        </button>
        <button onClick={focusSearch} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white/[0.08]">
          <Search className="h-4 w-4" /> {t.search}
        </button>
      </div>
      {denied && <p className="mt-4 text-xs text-ink-faint">{t.denied}</p>}
    </div>
  );
}
