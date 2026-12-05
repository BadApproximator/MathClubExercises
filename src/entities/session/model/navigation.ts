// Pure navigation helpers over a list of sessions: previous/next by number and related sessions of the same topic.
import type { Session } from "./types";

export interface SessionNeighbors {
  prev?: Session;
  next?: Session;
}

export function getNeighbors(sessions: readonly Session[], session: Session): SessionNeighbors {
  let prev: Session | undefined;
  let next: Session | undefined;
  for (const candidate of sessions) {
    if (candidate.number < session.number && (!prev || candidate.number > prev.number)) {
      prev = candidate;
    }
    if (candidate.number > session.number && (!next || candidate.number < next.number)) {
      next = candidate;
    }
  }
  return { prev, next };
}

// Closest by number first; on equal distance the newer session wins.
export function getRelated(sessions: readonly Session[], session: Session, limit = 3): Session[] {
  return sessions
    .filter((candidate) => candidate.topicId === session.topicId && candidate.id !== session.id)
    .sort((a, b) => {
      const byDistance = Math.abs(a.number - session.number) - Math.abs(b.number - session.number);
      return byDistance !== 0 ? byDistance : b.number - a.number;
    })
    .slice(0, limit);
}
