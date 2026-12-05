// Russian UI strings; the reference dictionary other locales are typed against.
export const ru = {
  "site.name": "Матклуб",
  "site.tagline": "одна красивая задача в неделю",
  "nav.label": "Основное меню",
  "nav.sessions": "Занятия",
  "nav.topics": "Темы",
  "nav.about": "О клубе",
  "home.wip": "Сайт в разработке.",
  "theme.switch": "Тёмная тема",
  "styleguide.title": "Стайлгайд",
  "styleguide.palette": "Палитра",
  "styleguide.topics": "Цвета тем",
  "styleguide.typography": "Типографика",
  "styleguide.math": "Формулы",
  "styleguide.blocks": "Блоки занятия",
  "styleguide.headingSample": "Теорема Вильсона",
  "styleguide.textSample":
    "Для простого p каждый вычет 1, …, p − 1 имеет обратный, и только 1 и p − 1 обратны сами себе. Поэтому остальные сомножители разбиваются на пары.",
  "styleguide.uiSample": "Inter — интерфейс, метки и меню",
  "session.number": "Занятие №",
  "session.date": "Дата",
  "session.topic": "Тема",
  "block.problem": "Условие",
  "block.hint": "Подсказка",
  "block.solution": "Решение",
  "block.remark": "Замечание",
  "block.theorem": "Теорема",
  "block.definition": "Определение",
  "block.lemma": "Лемма",
  "block.figure": "Рис.",
} as const;

export type Dictionary = Record<keyof typeof ru, string>;
export type DictionaryKey = keyof Dictionary;
