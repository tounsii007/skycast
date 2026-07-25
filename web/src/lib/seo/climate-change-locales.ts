// Barrel of the native climate-change translations. Each language's dictionary lives in
// its own file under ./climate-change-locales/<lang>.ts (professional native translation,
// structurally identical to EN_DICT — enforced by the token-coverage test). Assembled here
// into the record consumed by climate-change-i18n's CLIMATE_CHANGE_DICT.
import type { SeoLang } from "@/lib/seo/i18n-seo";
import type { ClimateChangeDict } from "@/lib/seo/climate-change-i18n";
import { de } from "./climate-change-locales/de";
import { es } from "./climate-change-locales/es";
import { fr } from "./climate-change-locales/fr";
import { it } from "./climate-change-locales/it";
import { pt } from "./climate-change-locales/pt";
import { nl } from "./climate-change-locales/nl";
import { pl } from "./climate-change-locales/pl";
import { ru } from "./climate-change-locales/ru";
import { uk } from "./climate-change-locales/uk";
import { ro } from "./climate-change-locales/ro";
import { el } from "./climate-change-locales/el";
import { sk } from "./climate-change-locales/sk";
import { sv } from "./climate-change-locales/sv";
import { fi } from "./climate-change-locales/fi";
import { nb } from "./climate-change-locales/nb";
import { bg } from "./climate-change-locales/bg";
import { hr } from "./climate-change-locales/hr";
import { lv } from "./climate-change-locales/lv";
import { et } from "./climate-change-locales/et";
import { ca } from "./climate-change-locales/ca";
import { is } from "./climate-change-locales/is";
import { tr } from "./climate-change-locales/tr";
import { ar } from "./climate-change-locales/ar";
import { cs } from "./climate-change-locales/cs";
import { hu } from "./climate-change-locales/hu";
import { da } from "./climate-change-locales/da";
import { sl } from "./climate-change-locales/sl";
import { lt } from "./climate-change-locales/lt";
import { fa } from "./climate-change-locales/fa";
import { ja } from "./climate-change-locales/ja";
import { zh } from "./climate-change-locales/zh";
import { ko } from "./climate-change-locales/ko";
import { vi } from "./climate-change-locales/vi";

export const CLIMATE_CHANGE_LOCALES: Partial<Record<SeoLang, ClimateChangeDict>> = {
  de, es, fr, it, pt, nl, pl, ru, uk, ro, el, sk, sv, fi, nb, bg, hr, lv, et, ca, is, tr, ar, cs, hu, da, sl, lt, fa, ja, zh, ko, vi,
};
