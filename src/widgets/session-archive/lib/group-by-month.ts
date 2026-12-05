// Groups sessions into calendar months for the archive: newest month first, newest session first inside.
import type { Session } from "@entities/session";

export interface MonthGroup {
  key: string; // "2026-11", unique per group
  month: Date; // first day of the month, UTC
  sessions: Session[];
}

// Newest first: by date, then by number for sessions on the same day.
function compareNewestFirst(a: Session, b: Session): number {
  return b.date.getTime() - a.date.getTime() || b.number - a.number;
}

// Content dates have no time part, so year and month are taken in UTC (as in shared/lib/format-date).
export function groupByMonth(sessions: readonly Session[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  for (const session of [...sessions].sort(compareNewestFirst)) {
    const year = session.date.getUTCFullYear();
    const monthIndex = session.date.getUTCMonth();
    const key = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
    const last = groups.at(-1);
    if (last?.key === key) {
      last.sessions.push(session);
    } else {
      groups.push({ key, month: new Date(Date.UTC(year, monthIndex, 1)), sessions: [session] });
    }
  }
  return groups;
}
