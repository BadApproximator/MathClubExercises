// Session domain model: one club session (one folder in src/content/sessions/).
import type { TopicId } from "@entities/topic/@x/session";
import type { Locale } from "@shared/i18n";

export type Difficulty = 1 | 2 | 3;

export interface LiteratureItem {
  author: string;
  title: string;
  note?: string;
}

export interface Session {
  id: string; // "ru/012-wilson"
  slug: string; // "012-wilson" — part of the URL
  lang: Locale;
  number: number;
  title: string;
  date: Date;
  topicId: TopicId;
  difficulty: Difficulty;
  links: { video?: URL; post?: URL };
  literature: LiteratureItem[];
  problemCount: number; // number of <Problem> blocks in the body
}
