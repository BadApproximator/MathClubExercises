// Russian UI strings; the reference dictionary other locales are typed against.
export const ru = {
  "theme.switch": "Тёмная тема",
  "styleguide.title": "Стайлгайд",
  "styleguide.palette": "Палитра",
  "styleguide.topics": "Цвета тем",
  "styleguide.typography": "Типографика",
  "styleguide.headingSample": "Теорема Вильсона",
  "styleguide.textSample":
    "Для простого p каждый вычет 1, …, p − 1 имеет обратный, и только 1 и p − 1 обратны сами себе. Поэтому остальные сомножители разбиваются на пары.",
  "styleguide.uiSample": "Inter — интерфейс, метки и меню",
} as const;

export type Dictionary = Record<keyof typeof ru, string>;
export type DictionaryKey = keyof Dictionary;
