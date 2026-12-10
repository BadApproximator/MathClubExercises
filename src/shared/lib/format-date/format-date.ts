// Date formatting: locale-aware for the UI ("3 декабря 2026 г." for ru) and ISO for <time datetime>.
import type { Locale } from "@shared/i18n";

// Content dates have no time part; UTC keeps the day from shifting with the build machine's zone.
// Non-breaking spaces: the date wraps as a whole, "г." never lands alone on the next line.
export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(date)
    .replace(/\s/g, " ");
}

// Machine-readable date for <time datetime>, e.g. "2026-12-03" (UTC, see formatDate).
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// Short day and month for archive rows, e.g. "19 нояб." (UTC, see formatDate).
export function formatShortDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(date);
}

// Short date with year for topic page rows, e.g. "19 нояб. 2026": no "г." suffix (UTC, see formatDate).
export function formatShortDateYear(date: Date, locale: Locale): string {
  const parts = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).formatToParts(date);
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  return `${day} ${month} ${year}`;
}

// Month heading for archive groups, e.g. "Ноябрь 2026": nominative month, capitalized, no "г." suffix.
export function formatMonthYear(date: Date, locale: Locale): string {
  const parts = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).formatToParts(date);
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  return `${month.charAt(0).toLocaleUpperCase(locale)}${month.slice(1)} ${year}`;
}
