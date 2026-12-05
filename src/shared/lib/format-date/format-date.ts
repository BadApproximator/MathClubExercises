// Date formatting: locale-aware for the UI ("3 декабря 2026 г." for ru) and ISO for <time datetime>.
import type { Locale } from "@shared/i18n";

// Content dates have no time part; UTC keeps the day from shifting with the build machine's zone.
export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    date,
  );
}

// Machine-readable date for <time datetime>, e.g. "2026-12-03" (UTC, see formatDate).
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
