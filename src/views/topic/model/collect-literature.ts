// Pure helper for the topic page: merges literature of all sessions into one list without duplicates.
import { compareNewestFirst, type LiteratureItem, type Session } from "@entities/session";

function normalize(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

// Newer sessions go first, so on duplicates the item (with its note) from the newest session wins.
export function collectLiterature(sessions: readonly Session[]): LiteratureItem[] {
  const ordered = [...sessions].sort(compareNewestFirst);

  const seen = new Set<string>();
  const result: LiteratureItem[] = [];
  for (const session of ordered) {
    for (const item of session.literature) {
      // NUL separator keeps "a" + "bc" and "ab" + "c" apart.
      const key = `${normalize(item.author)}\u0000${normalize(item.title)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}
