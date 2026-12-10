// Public API of the topic entity: types, data access and UI.
export type { Topic, TopicId } from "./model/types";
export { topicColorStyle } from "./model/color-style";
export { getTopics, getTopic } from "./api/get-topics";
export { getNextTopic } from "./model/cycle";
export { default as TopicBadge } from "./ui/TopicBadge.astro";
