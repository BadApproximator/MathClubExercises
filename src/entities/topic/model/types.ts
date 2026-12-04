// Topic domain model: one of the five club topics from src/content/topics.yaml.
import type { Locale } from "@shared/i18n";

// Key of a topic in topics.yaml, e.g. "number-theory".
export type TopicId = string;

export interface Topic {
  id: TopicId;
  order: number;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  color: { light: string; dark: string };
}
