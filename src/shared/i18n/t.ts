// Supported locales and t(), which returns a translator for a locale.
import { ru, type Dictionary, type DictionaryKey } from "./dictionaries/ru";

export type Locale = "ru";

const dictionaries: Record<Locale, Dictionary> = { ru };

export function t(locale: Locale): (key: DictionaryKey) => string {
  const dictionary = dictionaries[locale];
  return (key) => dictionary[key];
}
