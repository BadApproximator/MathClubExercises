// Inline style with topic colors for a wrapper marked with data-topic-colors (see themes.css).
import type { Topic } from "./types";

export function topicColorStyle(topic: Topic): string {
  return `--topic-light: ${topic.color.light}; --topic-dark: ${topic.color.dark}`;
}
