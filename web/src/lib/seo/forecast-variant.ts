// Time-window variants of the city weather page: /weather/<city>/tomorrow,
// /weekend, /14-days, /hourly. Each renders the full city page but leads with a
// variant-specific H1 + summary (and, for tomorrow/weekend, a focused day card).
export type ForecastVariant = "tomorrow" | "weekend" | "14-days" | "hourly";

export const FORECAST_VARIANTS: ForecastVariant[] = ["tomorrow", "weekend", "14-days", "hourly"];

export function isForecastVariant(s: string): s is ForecastVariant {
  return (FORECAST_VARIANTS as string[]).includes(s);
}

// Languages with localized variant copy. EN is served on the un-prefixed route;
// `ar`/`fa` get localized variant routes (/<lang>/weather/<city>/<variant>). Other
// SEO languages keep variant routes 404 (their main weather page is localized; the
// time-variants stay English-only) — so we never publish a localized variant URL
// whose copy would fall back to English. Extend this set as more langs get copy.
export type VariantLang = "en" | "ar" | "fa";
export function hasVariantLocale(lang: string): lang is VariantLang {
  return lang === "en" || lang === "ar" || lang === "fa";
}

/**
 * Localized strings for the four time-variant pages. Numbers arrive pre-formatted
 * (Western digits via fmtNum/round) and `range`/`temp` already carry their "°C",
 * so the templates only supply connective copy + word order. `cond` is the
 * already-localized condition label.
 */
export interface VariantStrings {
  metaTitle: Record<ForecastVariant, (c: string) => string>;
  metaDesc: Record<ForecastVariant, (c: string, co: string) => string>;
  h1: Record<ForecastVariant, (c: string) => string>;
  tomorrowLead: (c: string, co: string, cond: string, range: string, p: string) => string;
  weekendLead: (c: string, co: string, days: string) => string;
  weekendDay: (day: string, range: string, cond: string) => string;
  days14Lead: (c: string, co: string, lo: string, hi: string) => string;
  hourlyLead: (c: string, co: string, temp: string, cond: string) => string;
}

const EN: VariantStrings = {
  metaTitle: {
    tomorrow: (c) => `${c} Weather Tomorrow — Hourly Forecast`,
    weekend: (c) => `${c} Weekend Weather Forecast`,
    "14-days": (c) => `${c} 14-Day Weather Forecast`,
    hourly: (c) => `${c} Hourly Weather Forecast`,
  },
  metaDesc: {
    tomorrow: (c, co) => `Tomorrow's weather for ${c}, ${co}: temperature, conditions, rain chance, wind and UV — plus the full hourly and 16-day forecast.`,
    weekend: (c, co) => `This weekend's weather for ${c}, ${co}: Saturday and Sunday highs, lows, conditions and rain chance.`,
    "14-days": (c, co) => `The 14-day weather forecast for ${c}, ${co}: daily highs, lows, conditions, rain chance and UV for the next two weeks.`,
    hourly: (c, co) => `Hour-by-hour weather for ${c}, ${co}: temperature, rain chance and conditions through the next 24 hours.`,
  },
  h1: {
    tomorrow: (c) => `Weather in ${c} Tomorrow`,
    weekend: (c) => `Weekend Weather in ${c}`,
    "14-days": (c) => `${c} 14-Day Weather Forecast`,
    hourly: (c) => `Hourly Weather in ${c}`,
  },
  tomorrowLead: (c, co, cond, range, p) => `Tomorrow in ${c}, ${co}: ${cond}, ${range}, ${p}% chance of precipitation.`,
  weekendLead: (c, co, days) => `Weekend forecast for ${c}, ${co}: ${days}.`,
  weekendDay: (day, range, cond) => `${day} ${range}, ${cond}`,
  days14Lead: (c, co, lo, hi) => `The 14-day weather forecast for ${c}, ${co}: daily highs and lows, conditions and rain chance. Temperatures range from ${lo}°C to ${hi}°C over the next two weeks.`,
  hourlyLead: (c, co, temp, cond) => `Hour-by-hour weather for ${c}, ${co} over the next 24 hours: temperature, rain chance and conditions. Currently ${temp} and ${cond}.`,
};

const AR: VariantStrings = {
  metaTitle: {
    tomorrow: (c) => `طقس ${c} غدًا — التوقعات بالساعة`,
    weekend: (c) => `توقعات طقس نهاية الأسبوع في ${c}`,
    "14-days": (c) => `توقعات الطقس لـ 14 يومًا في ${c}`,
    hourly: (c) => `توقعات الطقس بالساعة في ${c}`,
  },
  metaDesc: {
    tomorrow: (c, co) => `طقس الغد لـ ${c}، ${co}: درجة الحرارة والأحوال واحتمال المطر والرياح والأشعة فوق البنفسجية — مع التوقعات الكاملة بالساعة و16 يومًا.`,
    weekend: (c, co) => `طقس نهاية هذا الأسبوع لـ ${c}، ${co}: درجات الحرارة العظمى والصغرى ليومَي السبت والأحد والأحوال واحتمال المطر.`,
    "14-days": (c, co) => `توقعات الطقس لمدة 14 يومًا لـ ${c}، ${co}: درجات الحرارة العظمى والصغرى اليومية والأحوال واحتمال المطر والأشعة فوق البنفسجية للأسبوعين المقبلين.`,
    hourly: (c, co) => `الطقس ساعة بساعة لـ ${c}، ${co}: درجة الحرارة واحتمال المطر والأحوال خلال الـ 24 ساعة القادمة.`,
  },
  h1: {
    tomorrow: (c) => `طقس ${c} غدًا`,
    weekend: (c) => `طقس نهاية الأسبوع في ${c}`,
    "14-days": (c) => `توقعات الطقس لـ 14 يومًا في ${c}`,
    hourly: (c) => `الطقس بالساعة في ${c}`,
  },
  tomorrowLead: (c, co, cond, range, p) => `غدًا في ${c}، ${co}: ${cond}، ${range}، احتمال هطول ${p}%.`,
  weekendLead: (c, co, days) => `توقعات نهاية الأسبوع لـ ${c}، ${co}: ${days}.`,
  weekendDay: (day, range, cond) => `${day} ${range}، ${cond}`,
  days14Lead: (c, co, lo, hi) => `توقعات الطقس لمدة 14 يومًا لـ ${c}، ${co}: درجات الحرارة العظمى والصغرى اليومية والأحوال واحتمال المطر. تتراوح درجات الحرارة من ${lo}°C إلى ${hi}°C خلال الأسبوعين المقبلين.`,
  hourlyLead: (c, co, temp, cond) => `الطقس ساعة بساعة لـ ${c}، ${co} خلال الـ 24 ساعة القادمة: درجة الحرارة واحتمال المطر والأحوال. حاليًا ${temp} و${cond}.`,
};

const FA: VariantStrings = {
  metaTitle: {
    tomorrow: (c) => `آب‌وهوای فردای ${c} — پیش‌بینی ساعتی`,
    weekend: (c) => `پیش‌بینی آب‌وهوای آخر هفته ${c}`,
    "14-days": (c) => `پیش‌بینی 14 روزه آب‌وهوای ${c}`,
    hourly: (c) => `پیش‌بینی ساعتی آب‌وهوای ${c}`,
  },
  metaDesc: {
    tomorrow: (c, co) => `آب‌وهوای فردا برای ${c}، ${co}: دما، شرایط، احتمال بارش، باد و فرابنفش — همراه با پیش‌بینی کامل ساعتی و 16 روزه.`,
    weekend: (c, co) => `آب‌وهوای این آخر هفته برای ${c}، ${co}: بیشینه و کمینه شنبه و یکشنبه، شرایط و احتمال بارش.`,
    "14-days": (c, co) => `پیش‌بینی 14 روزه آب‌وهوا برای ${c}، ${co}: بیشینه و کمینه روزانه، شرایط، احتمال بارش و فرابنفش برای دو هفته آینده.`,
    hourly: (c, co) => `آب‌وهوای ساعت‌به‌ساعت برای ${c}، ${co}: دما، احتمال بارش و شرایط طی 24 ساعت آینده.`,
  },
  h1: {
    tomorrow: (c) => `آب‌وهوای ${c} فردا`,
    weekend: (c) => `آب‌وهوای آخر هفته در ${c}`,
    "14-days": (c) => `پیش‌بینی 14 روزه آب‌وهوای ${c}`,
    hourly: (c) => `آب‌وهوای ساعتی در ${c}`,
  },
  tomorrowLead: (c, co, cond, range, p) => `فردا در ${c}، ${co}: ${cond}، ${range}، احتمال بارش ${p}%.`,
  weekendLead: (c, co, days) => `پیش‌بینی آخر هفته برای ${c}، ${co}: ${days}.`,
  weekendDay: (day, range, cond) => `${day} ${range}، ${cond}`,
  days14Lead: (c, co, lo, hi) => `پیش‌بینی 14 روزه آب‌وهوا برای ${c}، ${co}: بیشینه و کمینه روزانه، شرایط و احتمال بارش. دما طی دو هفته آینده از ${lo}°C تا ${hi}°C در نوسان است.`,
  hourlyLead: (c, co, temp, cond) => `آب‌وهوای ساعت‌به‌ساعت برای ${c}، ${co} طی 24 ساعت آینده: دما، احتمال بارش و شرایط. اکنون ${temp} و ${cond}.`,
};

const STRINGS: Record<VariantLang, VariantStrings> = { en: EN, ar: AR, fa: FA };

/** Localized variant copy for `lang` (falls back to English for any language
 *  without its own variant copy — callers gate routing via `hasVariantLocale`). */
export function variantStrings(lang: string): VariantStrings {
  return STRINGS[hasVariantLocale(lang) ? lang : "en"];
}
