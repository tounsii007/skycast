// Sentence templates for the derived per-city site facts (city-site-facts.ts).
//
// A language missing here does not get the paragraph — one English paragraph inside a localized
// page is worse than none.
//
// PLACEHOLDERS, per kind:
//   pressureDeepLow / pressureStrongHigh   {city} {lo} {hi} {range}
//   pressureFlat                           {city} {lo} {hi} {range}
//   airMuggy                               {city} {dew}
//   airDry                                 {city} {depression}
//   arcWarming / arcCooling                {city} {shift} {days}
//   cloudPersistent                        {city} {closed}
//   cloudBright                            {city} {clear}
//   visMurky                               {city} {near} {far}
//
// THE `vis` FAMILY IS ONE-SIDED ON PURPOSE. A `visFar` kind was removed before it ever shipped: it
// fired above 25 km, and Open-Meteo caps visibility at about 24 km, so it could not fire at all —
// and its sentence inferred a real sight line from what is only the top of the model's scale. A LOW
// reading is measured rather than clipped, so only that end is reported. See city-site-facts.ts.
//
// WHAT NO SENTENCE MAY SAY, because the page prints it: the current temperature, the apparent
// temperature, the condition, the humidity, the cloud cover, the wind speed, its direction, the
// gusts, the UV index, the visibility and the pressure — all of those are tiles carrying the value
// for THIS hour. Today's maximum, minimum and precipitation probability, the hourly table and the
// sixteen daily rows are on the page too, as is the evergreen intro's latitude band, hemisphere,
// season months and coordinate. Only the SHAPE of a series over the coming days is new here, plus
// the dew point, which exists nowhere else in the app.
//
// {dew}, {shift}, {closed} AND {clear} ARRIVE FINISHED. The first two carry the degree sign and its
// protected space; the last two carry the per-cent sign, set tight or spaced according to the
// language. A template that adds one of its own produces "18.4 °C °C" or "60 % %". {lo}, {hi},
// {range}, {depression}, {far} and {near} are bare numbers and DO need their unit written out —
// hPa, kelvin, kilometres — in whatever form the language uses in prose.
//
// House typography (seo/typography.guard.test.ts): the EN-dash languages break with " – ", the
// rest with " — ", Japanese and Chinese with "——" and no spaces. English is British throughout.
// The per-cent sign is tight in en/ja/ko/zh/ar/fa and takes a protected space in the other 28.
import type { CitySiteFactDict } from "./city-site-facts";
import type { PageLang } from "./i18n-seo";

export const CITY_SITE_FACT_DATA: Partial<Record<PageLang, CitySiteFactDict>> = {
  en: {
    pressureDeepLow:
      "The lowest barometer reading over {city} this week is {lo} hPa, {range} hPa under the week's highest. Each is a single hour, so the pair marks the extremes the week reaches rather than the level it holds — and one place's barometer cannot separate a shallow low overhead from a deep one passing at a distance.",
    pressureStrongHigh:
      "Pressure reaches {hi} hPa at its highest this week, well above the 1013 hPa of the standard atmosphere, so high pressure covers the area for at least part of the period. That peak is one hour out of the week, though, and says nothing about how long the ridge holds or what the sky does beneath it.",
    pressureFlat:
      "The barometer barely moves over {city}: {range} hPa across the whole week, between {lo} and {hi} hPa. That says only that nothing crossing is strong enough to register — weak fronts and shallow troughs pass with almost no barometric signature — and part of the little movement left is the twice-daily atmospheric tide rather than any weather system.",
    airMuggy:
      "The dew point over {city} reaches {dew} at its highest this week — the temperature the air would have to cool to before its moisture began to condense, so it measures the vapour itself rather than a ratio. Above about eighteen degrees the gradient carrying sweat off the skin narrows, and the night can only give back so much: air cannot cool far below its own dew point.",
    airDry:
      "At its widest this week, the temperature over {city} stands {depression} kelvin above the dew point — the largest gap between the two anywhere in the week, and a single hour of it. Holding that air's moisture constant, it would have to cool by roughly that much before it saturated and dew or fog could form.",
    arcWarming:
      "Split down the middle, the {days}-day outlook for {city} averages {shift} warmer over its second half than over its first. That is the difference between two block means, so it cannot say whether the change comes as a steady drift or as one step — and the later days carrying it are the ones the models are least sure of.",
    arcCooling:
      "The second half of the {days}-day outlook averages {shift} colder than the first. The figure compares two block means, so a gradual decline and a single cold spell late in the run give the same answer — and those later days are the ones a forecast resolves least well.",
    cloudPersistent:
      "{closed} of the coming week's hours over {city} — the night ones counted too — come in at eight-tenths cloud cover or more. Cloud that persistent narrows the gap between a day's maximum and its minimum: the deck radiates warmth back down, so the night cannot cool as far, and where there is sun to block it holds the afternoon down as well.",
    cloudBright:
      "{clear} of the coming week's hours in {city} come in at a quarter of the sky covered or less. The tally runs over every hour, night and day alike, so it says how much of the week is clear — not when in the day that clear weather falls.",
    visMurky:
      "At its murkiest, visibility in the coming week over {city} rounds to {near} km — a single hour, to the nearest kilometre. Something near the ground cut the view for that hour, whether fog, mist, haze or precipitation.",
  },
};
