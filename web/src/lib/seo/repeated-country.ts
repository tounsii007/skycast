// A place that IS its country, named twice in one breath.
//
// Nine curated beaches are whole countries or territories — Maldives, Mauritius, Seychelles,
// Barbados, Curaçao, Nauru, Djibouti, St. Lucia, St. Barts — and every beach template sets the
// country straight after the name: "Maldives (Maldives) is a popular beach destination", "Beach
// weather in Maldives, Maldives", ja "モルディブ（モルディブ）". Counted 16.09.2026 in up to 33 of the
// 34 languages; aligning the Arabic St. Barts to the CLDR country label added ar and fa to the list.
//
// Every template joins the two the same few ways — a space and brackets, full-width brackets, a
// comma — so the repeat is cut together with its punctuation from the FILLED text. Where name and
// country differ, nothing can match and the text is returned as it was.

/** `text` with "<name> (<name>)", "<name>（<name>）", "<name>, <name>" … reduced to "<name>". */
export function dropRepeatedCountry(text: string, name: string, country: string): string {
  if (!name || name !== country) return text;
  return [` (${name})`, `（${name}）`, `(${name})`, `, ${name}`, `، ${name}`].reduce(
    (out, repeat) => out.split(`${name}${repeat}`).join(name),
    text,
  );
}
