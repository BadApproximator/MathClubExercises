// Topic cycle: topics follow each other by `order`, wrapping from the last back to the first.
import type { Topic, TopicId } from "./types";

// Undefined when currentId is not among the topics.
export function getNextTopic(topics: readonly Topic[], currentId: TopicId): Topic | undefined {
  const sorted = [...topics].sort((a, b) => a.order - b.order);
  const index = sorted.findIndex((topic) => topic.id === currentId);
  if (index === -1) {
    return undefined;
  }
  return sorted[(index + 1) % sorted.length];
}
