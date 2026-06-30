// Localized copy for the "best weather for <activity>" rankings
// (/best-weather-for-hiking|running|cycling|camping|grilling). EN is served on
// the un-prefixed routes; ar/fa get localized /<lang>/ routes. Any other SEO
// language keeps those routes 404 (English-only) — gate via `hasActivityLocale`.
import type { Activity } from "./activity-score";

export type ActivityLang = "en" | "ar" | "fa";
export function hasActivityLocale(lang: string): lang is ActivityLang {
  return lang === "en" || lang === "ar" || lang === "fa";
}

// Localized activity names. EN matches ACTIVITY_META[a].en.
const NAMES: Record<ActivityLang, Record<Activity, string>> = {
  en: { hiking: "Hiking", running: "Running", cycling: "Cycling", camping: "Camping", grilling: "Grilling" },
  ar: { hiking: "المشي لمسافات طويلة", running: "الجري", cycling: "ركوب الدراجات", camping: "التخييم", grilling: "الشواء" },
  fa: { hiking: "کوه‌پیمایی", running: "دویدن", cycling: "دوچرخه‌سواری", camping: "کمپینگ", grilling: "کباب‌پزی" },
};

/** Localized activity name (capitalized form). `lower` callers should use this too
 *  for ar/fa, which have no letter case. */
export function activityName(lang: string, a: Activity): string {
  return NAMES[hasActivityLocale(lang) ? lang : "en"][a];
}

/**
 * Localized strings for an activity-ranking page. `act` is the activity term to
 * embed (English passes the lowercased name; ar/fa pass the name unchanged).
 * Numbers (score) arrive pre-formatted as Western digits.
 */
export interface ActivityStrings {
  breadcrumbAria: string;
  crumbHome: string;
  crumbBest: (act: string) => string;
  title: (name: string) => string;
  description: (act: string) => string;
  h1: (name: string) => string;
  summaryBest: (act: string, city: string, score: string) => string;
  summaryNone: (act: string) => string;
  unavailable: string;
  band: Record<string, string>;
  scoredNote: (act: string) => string;
  otherHeading: string;
  otherAria: string;
  otherLink: (act: string) => string;
  faqHeading: string;
  faqQ1: (act: string) => string;
  faqQ2: (act: string) => string;
  faqA2: (act: string) => string;
  faqQ3: (act: string) => string;
  faqA3: (act: string) => string;
}

const EN: ActivityStrings = {
  breadcrumbAria: "Breadcrumb",
  crumbHome: "Home",
  crumbBest: (a) => `Best weather for ${a}`,
  title: (n) => `Best Weather for ${n} Right Now — Live City Ranking`,
  description: (a) => `Where is the weather best for ${a} today? A live worldwide ranking of cities by the ideal ${a} conditions — temperature, rain, wind and sky.`,
  h1: (n) => `Best Weather for ${n} Right Now`,
  summaryBest: (a, city, score) => `Right now the best weather for ${a} is in ${city} — ${score}/100. A live worldwide ranking of major cities by ideal ${a} conditions, updated hourly.`,
  summaryNone: (a) => `A live worldwide ranking of cities by ideal ${a} conditions.`,
  unavailable: "The live ranking is temporarily unavailable. Please refresh in a moment.",
  band: { excellent: "Excellent", good: "Good", fair: "Fair", poor: "Poor" },
  scoredNote: (a) => `Each city is scored for ${a} from the ideal temperature band plus rain probability, wind and cloud cover. Tap a city for its full weather forecast.`,
  otherHeading: "Best weather for other activities",
  otherAria: "Other activities",
  otherLink: (a) => `Best weather for ${a}`,
  faqHeading: "FAQ",
  faqQ1: (a) => `Where is the weather best for ${a} right now?`,
  faqQ2: (a) => `How is the ${a} weather score calculated?`,
  faqA2: (a) => `Each city is scored 0–100 from its live conditions — temperature, rain probability, wind and cloud cover — weighted for ${a}. The ranking refreshes hourly.`,
  faqQ3: (a) => `Which cities are included in the ${a} ranking?`,
  faqA3: (a) => `A live worldwide ranking of major cities by ideal ${a} conditions, updated hourly.`,
};

const AR: ActivityStrings = {
  breadcrumbAria: "مسار التنقل",
  crumbHome: "الرئيسية",
  crumbBest: (a) => `أفضل طقس لـ${a}`,
  title: (n) => `أفضل طقس لـ${n} الآن — تصنيف حي للمدن`,
  description: (a) => `أين يكون الطقس الأفضل لـ${a} اليوم؟ تصنيف عالمي حي للمدن حسب الظروف المثالية لـ${a} — الحرارة والمطر والرياح والسماء.`,
  h1: (n) => `أفضل طقس لـ${n} الآن`,
  summaryBest: (a, city, score) => `أفضل طقس لـ${a} الآن في ${city} — ${score}/100. تصنيف عالمي حي لكبرى المدن حسب الظروف المثالية لـ${a}، يُحدَّث كل ساعة.`,
  summaryNone: (a) => `تصنيف عالمي حي للمدن حسب الظروف المثالية لـ${a}.`,
  unavailable: "التصنيف الحي غير متاح مؤقتًا. يُرجى التحديث بعد لحظات.",
  band: { excellent: "ممتاز", good: "جيد", fair: "مقبول", poor: "ضعيف" },
  scoredNote: (a) => `تُقيَّم كل مدينة لـ${a} وفق نطاق الحرارة المثالي إضافة إلى احتمال المطر والرياح والغيوم. اضغط على مدينة لعرض توقعاتها الكاملة.`,
  otherHeading: "أفضل طقس لأنشطة أخرى",
  otherAria: "أنشطة أخرى",
  otherLink: (a) => `أفضل طقس لـ${a}`,
  faqHeading: "الأسئلة الشائعة",
  faqQ1: (a) => `أين يكون الطقس الأفضل لـ${a} الآن؟`,
  faqQ2: (a) => `كيف تُحسب درجة طقس ${a}؟`,
  faqA2: (a) => `تُقيَّم كل مدينة من 0 إلى 100 وفق ظروفها الحية — الحرارة واحتمال المطر والرياح والغيوم — مرجَّحة لـ${a}. يتجدد التصنيف كل ساعة.`,
  faqQ3: (a) => `ما المدن المشمولة في تصنيف ${a}؟`,
  faqA3: (a) => `تصنيف عالمي حي لكبرى المدن حسب الظروف المثالية لـ${a}، يُحدَّث كل ساعة.`,
};

const FA: ActivityStrings = {
  breadcrumbAria: "مسیر",
  crumbHome: "خانه",
  crumbBest: (a) => `بهترین آب‌وهوا برای ${a}`,
  title: (n) => `بهترین آب‌وهوا برای ${n} هم‌اکنون — رتبه‌بندی زندهٔ شهرها`,
  description: (a) => `هم‌اکنون بهترین آب‌وهوا برای ${a} کجاست؟ رتبه‌بندی زندهٔ جهانی شهرها بر پایهٔ شرایط ایده‌آل ${a} — دما، باران، باد و آسمان.`,
  h1: (n) => `بهترین آب‌وهوا برای ${n} هم‌اکنون`,
  summaryBest: (a, city, score) => `هم‌اکنون بهترین آب‌وهوا برای ${a} در ${city} است — ${score}/100. رتبه‌بندی زندهٔ جهانی شهرهای بزرگ بر پایهٔ شرایط ایده‌آل ${a}، به‌روزرسانی ساعتی.`,
  summaryNone: (a) => `رتبه‌بندی زندهٔ جهانی شهرها بر پایهٔ شرایط ایده‌آل ${a}.`,
  unavailable: "رتبه‌بندی زنده موقتاً در دسترس نیست. لطفاً چند لحظه دیگر تازه‌سازی کنید.",
  band: { excellent: "عالی", good: "خوب", fair: "متوسط", poor: "ضعیف" },
  scoredNote: (a) => `هر شهر برای ${a} بر پایهٔ بازهٔ دمایی ایده‌آل به‌علاوهٔ احتمال بارش، باد و پوشش ابر امتیاز می‌گیرد. برای دیدن پیش‌بینی کامل روی یک شهر بزنید.`,
  otherHeading: "بهترین آب‌وهوا برای فعالیت‌های دیگر",
  otherAria: "فعالیت‌های دیگر",
  otherLink: (a) => `بهترین آب‌وهوا برای ${a}`,
  faqHeading: "پرسش‌های پرتکرار",
  faqQ1: (a) => `هم‌اکنون بهترین آب‌وهوا برای ${a} کجاست؟`,
  faqQ2: (a) => `امتیاز آب‌وهوای ${a} چگونه محاسبه می‌شود؟`,
  faqA2: (a) => `هر شهر از 0 تا 100 بر پایهٔ شرایط زنده‌اش — دما، احتمال بارش، باد و پوشش ابر — با وزن‌دهی برای ${a} امتیاز می‌گیرد. رتبه‌بندی ساعتی به‌روز می‌شود.`,
  faqQ3: (a) => `چه شهرهایی در رتبه‌بندی ${a} هستند؟`,
  faqA3: (a) => `رتبه‌بندی زندهٔ جهانی شهرهای بزرگ بر پایهٔ شرایط ایده‌آل ${a}، به‌روزرسانی ساعتی.`,
};

const STRINGS: Record<ActivityLang, ActivityStrings> = { en: EN, ar: AR, fa: FA };

export function activityStrings(lang: string): ActivityStrings {
  return STRINGS[hasActivityLocale(lang) ? lang : "en"];
}
