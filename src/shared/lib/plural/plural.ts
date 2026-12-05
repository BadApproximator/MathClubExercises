// Plural form selection by CLDR rules (Intl.PluralRules), e.g. "1 занятие / 3 занятия / 5 занятий".
import type { Locale } from "@shared/i18n";

// "other" is required: it is the fallback for any category the caller did not list.
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

// Returns the form for n as is; substituting n into it is up to the caller.
export function pluralize(n: number, locale: Locale, forms: PluralForms): string {
  const rule = new Intl.PluralRules(locale).select(n);
  return forms[rule] ?? forms.other;
}
