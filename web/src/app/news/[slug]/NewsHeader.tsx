"use client";

import { useLocale } from "@/lib/i18n";

export type NewsTopic = "weather" | "heatwave-europe" | "storm-germany";
export interface NewsLead {
  city?: string;
  value?: number;
  count?: number;
}

const round = (n: number) => Math.round(n);

type Entry = { title: string; lead: (d: NewsLead) => string };

// Localized H1 + lead. SSR renders the en fallback (good for crawlers); the client
// localizes to the app language via useLocale (locale is an object → .code).
const NEWS_I18N: Record<NewsTopic, Record<string, Entry>> = {
  weather: {
    en: { title: "Weather News & Live Conditions", lead: () => "The latest live weather across the world — current extremes, rankings and interactive maps from SkyCast." },
    de: { title: "Wetter-News & Live-Bedingungen", lead: () => "Das aktuellste Live-Wetter weltweit — aktuelle Extreme, Ranglisten und interaktive Karten von SkyCast." },
    es: { title: "Noticias del tiempo y condiciones en vivo", lead: () => "El tiempo en directo más reciente del mundo — extremos actuales, rankings y mapas interactivos de SkyCast." },
    fr: { title: "Actualités météo & conditions en direct", lead: () => "La météo en direct la plus récente dans le monde — extrêmes actuels, classements et cartes interactives de SkyCast." },
    it: { title: "Notizie meteo e condizioni in tempo reale", lead: () => "Il meteo in diretta più recente nel mondo — estremi attuali, classifiche e mappe interattive di SkyCast." },
    pt: { title: "Notícias do tempo e condições ao vivo", lead: () => "O tempo ao vivo mais recente do mundo — extremos atuais, rankings e mapas interativos da SkyCast." },
    nl: { title: "Weernieuws & live omstandigheden", lead: () => "Het meest recente live weer wereldwijd — actuele extremen, ranglijsten en interactieve kaarten van SkyCast." },
  },
  "heatwave-europe": {
    en: { title: "Heatwave in Europe — Live Temperatures", lead: (d) => d.city ? `Europe's hottest major city right now is ${d.city} at ${round(d.value!)}°C. Here is the live heat ranking across ${d.count} European cities, updated hourly.` : "Tracking the current heat across Europe — the hottest cities right now, live and updated hourly." },
    de: { title: "Hitzewelle in Europa — Live-Temperaturen", lead: (d) => d.city ? `Die heißeste Großstadt Europas ist gerade ${d.city} mit ${round(d.value!)}°C. Hier die Live-Hitze-Rangliste über ${d.count} europäische Städte, stündlich aktualisiert.` : "Die aktuelle Hitze in Europa im Blick — die heißesten Städte gerade jetzt, live und stündlich aktualisiert." },
    es: { title: "Ola de calor en Europa — Temperaturas en vivo", lead: (d) => d.city ? `La gran ciudad más calurosa de Europa ahora mismo es ${d.city} con ${round(d.value!)}°C. Esta es la clasificación de calor en vivo de ${d.count} ciudades europeas, actualizada cada hora.` : "Seguimiento del calor actual en Europa — las ciudades más calurosas ahora, en vivo y actualizado cada hora." },
    fr: { title: "Canicule en Europe — Températures en direct", lead: (d) => d.city ? `La grande ville la plus chaude d'Europe en ce moment est ${d.city} avec ${round(d.value!)}°C. Voici le classement de chaleur en direct sur ${d.count} villes européennes, mis à jour chaque heure.` : "Suivi de la chaleur actuelle en Europe — les villes les plus chaudes en ce moment, en direct et mis à jour chaque heure." },
    it: { title: "Ondata di calore in Europa — Temperature in tempo reale", lead: (d) => d.city ? `La grande città più calda d'Europa in questo momento è ${d.city} con ${round(d.value!)}°C. Ecco la classifica del caldo in tempo reale su ${d.count} città europee, aggiornata ogni ora.` : "Monitoraggio del caldo attuale in Europa — le città più calde in questo momento, in tempo reale e aggiornate ogni ora." },
    pt: { title: "Onda de calor na Europa — Temperaturas ao vivo", lead: (d) => d.city ? `A maior cidade mais quente da Europa neste momento é ${d.city} com ${round(d.value!)}°C. Aqui está o ranking de calor ao vivo em ${d.count} cidades europeias, atualizado a cada hora.` : "Acompanhando o calor atual na Europa — as cidades mais quentes agora, ao vivo e atualizadas a cada hora." },
    nl: { title: "Hittegolf in Europa — Live temperaturen", lead: (d) => d.city ? `De heetste grote stad van Europa is op dit moment ${d.city} met ${round(d.value!)}°C. Hier is de live hitteranglijst over ${d.count} Europese steden, elk uur bijgewerkt.` : "De huidige hitte in Europa gevolgd — de heetste steden op dit moment, live en elk uur bijgewerkt." },
  },
  "storm-germany": {
    en: { title: "Storms in Germany — Live Wind & Rain", lead: (d) => d.city ? `The windiest German city right now is ${d.city} at ${round(d.value!)} km/h. Here is the live wind & rain ranking across ${d.count} German cities, updated hourly.` : "Tracking stormy weather across Germany — the windiest cities right now, live and updated hourly." },
    de: { title: "Stürme in Deutschland — Live Wind & Regen", lead: (d) => d.city ? `Die windigste deutsche Stadt ist gerade ${d.city} mit ${round(d.value!)} km/h. Hier die Live-Wind-Rangliste über ${d.count} deutsche Städte, stündlich aktualisiert.` : "Stürmisches Wetter in Deutschland im Blick — die windigsten Städte gerade jetzt, live und stündlich aktualisiert." },
    es: { title: "Tormentas en Alemania — Viento y lluvia en vivo", lead: (d) => d.city ? `La ciudad alemana más ventosa ahora mismo es ${d.city} con ${round(d.value!)} km/h. Esta es la clasificación de viento en vivo de ${d.count} ciudades alemanas, actualizada cada hora.` : "Seguimiento del tiempo tormentoso en Alemania — las ciudades más ventosas ahora, en vivo y actualizado cada hora." },
    fr: { title: "Tempêtes en Allemagne — Vent et pluie en direct", lead: (d) => d.city ? `La ville allemande la plus venteuse en ce moment est ${d.city} avec ${round(d.value!)} km/h. Voici le classement du vent en direct sur ${d.count} villes allemandes, mis à jour chaque heure.` : "Suivi du temps orageux en Allemagne — les villes les plus venteuses en ce moment, en direct et mis à jour chaque heure." },
    it: { title: "Tempeste in Germania — Vento e pioggia in tempo reale", lead: (d) => d.city ? `La città tedesca più ventosa in questo momento è ${d.city} con ${round(d.value!)} km/h. Ecco la classifica del vento in tempo reale su ${d.count} città tedesche, aggiornata ogni ora.` : "Monitoraggio del tempo tempestoso in Germania — le città più ventose in questo momento, in tempo reale e aggiornate ogni ora." },
    pt: { title: "Tempestades na Alemanha — Vento e chuva ao vivo", lead: (d) => d.city ? `A cidade alemã mais ventosa neste momento é ${d.city} com ${round(d.value!)} km/h. Aqui está o ranking de vento ao vivo em ${d.count} cidades alemãs, atualizado a cada hora.` : "Acompanhando o tempo tempestuoso na Alemanha — as cidades mais ventosas agora, ao vivo e atualizadas a cada hora." },
    nl: { title: "Stormen in Duitsland — Live wind & regen", lead: (d) => d.city ? `De winderigste Duitse stad is op dit moment ${d.city} met ${round(d.value!)} km/h. Hier is de live windranglijst over ${d.count} Duitse steden, elk uur bijgewerkt.` : "Stormachtig weer in Duitsland gevolgd — de winderigste steden op dit moment, live en elk uur bijgewerkt." },
  },
};

export function NewsHeader({ topic, lead }: { topic: NewsTopic; lead: NewsLead }) {
  const { locale } = useLocale();
  const entry = NEWS_I18N[topic][locale.code] ?? NEWS_I18N[topic].en;
  return (
    <header>
      <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{entry.title}</h1>
      <p className="mt-2 max-w-3xl text-sm text-ink-soft">{entry.lead(lead)}</p>
    </header>
  );
}
