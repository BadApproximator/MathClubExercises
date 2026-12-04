// Data access for topics: turns entries of the "topics" collection into Topic models.
import { getCollection, type CollectionEntry } from "astro:content";
import type { Topic, TopicId } from "../model/types";

function toTopic(entry: CollectionEntry<"topics">): Topic {
  const { order, title, description, color } = entry.data;
  return {
    id: entry.id,
    order,
    title: { ru: title.ru },
    description: { ru: description.ru },
    color: { light: color.light, dark: color.dark },
  };
}

// All topics in cycle order.
export async function getTopics(): Promise<Topic[]> {
  const entries = await getCollection("topics");
  return entries.map(toTopic).sort((a, b) => a.order - b.order);
}

export async function getTopic(id: TopicId): Promise<Topic | undefined> {
  const topics = await getTopics();
  return topics.find((topic) => topic.id === id);
}
