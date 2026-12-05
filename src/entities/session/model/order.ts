// Session ordering shared by lists and aggregations.
import type { Session } from "./types";

// Newest first: by date, then by number for sessions on the same day.
export function compareNewestFirst(a: Session, b: Session): number {
  return b.date.getTime() - a.date.getTime() || b.number - a.number;
}
