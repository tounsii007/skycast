/** CLDR's native field name, shared by accessible chart/table headers. */
export function dayColumnLabel(locale: string): string {
  const word = new Intl.DisplayNames(locale, {type: "dateTimeField"}).of("day") ?? "Day";
  return word.charAt(0).toLocaleUpperCase(locale) + word.slice(1);
}
