// Content collections: topics (src/content/topics.yaml) and sessions (one folder per session).
// The only source of content schemas; error messages are in Russian and name the field.
import { defineCollection, reference } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

const hexColor = (field: string) =>
  z
    .string({ error: `Поле ${field}: нужен цвет в формате HEX, например "#B5523B".` })
    .regex(/^#[0-9A-Fa-f]{6}$/, { error: `Поле ${field}: нужен цвет в формате HEX, например "#B5523B".` });

const localizedText = (field: string) =>
  z.object(
    {
      ru: z
        .string({ error: `Поле ${field}.ru: нужна строка на русском.` })
        .min(1, { error: `Поле ${field}.ru: не может быть пустым.` }),
    },
    { error: `Поле ${field}: нужен объект вида { ru: "…" }.` },
  );

const topics = defineCollection({
  loader: file("src/content/topics.yaml"),
  schema: z.object({
    order: z
      .number({ error: "Поле order: нужно целое число больше 0." })
      .int({ error: "Поле order: нужно целое число больше 0." })
      .positive({ error: "Поле order: нужно целое число больше 0." }),
    title: localizedText("title"),
    description: localizedText("description"),
    color: z.object(
      { light: hexColor("color.light"), dark: hexColor("color.dark") },
      { error: 'Поле color: нужен объект вида { light: "#…", dark: "#…" }.' },
    ),
  }),
});

// "012-wilson/index.mdx" -> "ru/012-wilson", "012-wilson/index.en.mdx" -> "en/012-wilson".
const SESSION_ENTRY = /^([^/]+)\/index(?:\.([a-z]{2}))?\.mdx$/;

function generateSessionId({ entry }: { entry: string }): string {
  const match = SESSION_ENTRY.exec(entry);
  if (!match) {
    throw new Error(
      `Файл занятия "${entry}": ожидается <папка>/index.mdx или <папка>/index.<язык>.mdx, например 012-wilson/index.en.mdx.`,
    );
  }
  const [, folder, lang = "ru"] = match;
  // Russian is the default locale and lives in plain index.mdx only.
  if (lang === "ru" && entry.endsWith(".ru.mdx")) {
    throw new Error(`Файл занятия "${entry}": суффикс .ru не нужен, используй ${folder}/index.mdx.`);
  }
  return `${lang}/${folder}`;
}

const url = (field: string) =>
  z.url({
    protocol: /^https?$/,
    error: `Поле ${field}: нужна полная ссылка http(s), например https://example.com/…`,
  });

const DATE_ERROR = "Поле date: обязательно, дата в формате ГГГГ-ММ-ДД, например 2026-12-03.";

const sessions = defineCollection({
  loader: glob({ base: "src/content/sessions", pattern: "*/index*.mdx", generateId: generateSessionId }),
  schema: z.object({
    number: z
      .number({ error: "Поле number: нужно целое число больше 0." })
      .int({ error: "Поле number: нужно целое число больше 0." })
      .positive({ error: "Поле number: нужно целое число больше 0." }),
    title: z
      .string({ error: "Поле title: нужна строка с названием занятия." })
      .trim()
      .min(1, { error: "Поле title: не может быть пустым." }),
    // Only string or Date are coerced: an empty `date:` (null) must not become 1970-01-01.
    date: z
      .union([z.string(), z.date()], { error: DATE_ERROR })
      .pipe(z.coerce.date({ error: DATE_ERROR })),
    topic: reference("topics"),
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)], {
      error: "Поле difficulty: допустимо 1, 2 или 3.",
    }),
    links: z
      .object(
        { video: url("links.video").optional(), post: url("links.post").optional() },
        { error: "Поле links: нужен объект с полями video и/или post." },
      )
      .optional(),
    literature: z
      .array(
        z.object(
          {
            author: z
              .string({ error: "Поле literature[].author: нужна строка с автором." })
              .min(1, { error: "Поле literature[].author: не может быть пустым." }),
            title: z
              .string({ error: "Поле literature[].title: нужна строка с названием." })
              .min(1, { error: "Поле literature[].title: не может быть пустым." }),
            note: z.string({ error: "Поле literature[].note: нужна строка." }).optional(),
          },
          { error: "Поле literature: каждый элемент — объект { author, title, note? }." },
        ),
        { error: "Поле literature: нужен список книг." },
      )
      .optional(),
  }),
});

export const collections = { topics, sessions };
