// Data access for sessions: validates the whole collection and turns entries into Session models.
// Cross-entry checks live here because Zod validates one entry at a time.
import { getCollection, getEntry, render, type CollectionEntry, type RenderResult } from "astro:content";
import { getTopics } from "@entities/topic/@x/session";
import type { Locale } from "@shared/i18n";
import type { ProblemKind, ProblemStatement } from "@shared/lib/rehype-problem-statements";
import type { LiteratureItem, Session } from "../model/types";

type SessionEntry = CollectionEntry<"sessions">;

// Entry id is "<lang>/<folder>", see generateSessionId in content.config.ts.
function splitId(id: string): { lang: string; folder: string } {
  const slash = id.indexOf("/");
  return { lang: id.slice(0, slash), folder: id.slice(slash + 1) };
}

function describe(entry: SessionEntry): string {
  const { folder } = splitId(entry.id);
  const path = entry.filePath ?? `src/content/sessions/${folder}`;
  return `Занятие ${folder} (${path})`;
}

const FOLDER_NUMBER = /^(\d+)-/;

// reference("topics") only logs a missing topic, so these checks are what stops the build.
async function validateSessions(entries: SessionEntry[]): Promise<void> {
  const topicIds = (await getTopics()).map((topic) => topic.id);
  const issues: string[] = [];
  const byLangAndNumber = new Map<string, SessionEntry>();

  for (const entry of entries) {
    const { lang, folder } = splitId(entry.id);
    const { number, topic } = entry.data;

    if (!topicIds.includes(topic.id)) {
      issues.push(
        `${describe(entry)}, поле topic: темы "${topic.id}" нет в topics.yaml. Допустимо: ${topicIds.join(", ")}.`,
      );
    }

    const folderMatch = FOLDER_NUMBER.exec(folder);
    if (!folderMatch) {
      issues.push(
        `${describe(entry)}: имя папки должно начинаться с номера занятия, например 012-wilson.`,
      );
    } else {
      const folderNumber = Number(folderMatch[1]);
      if (number !== folderNumber) {
        issues.push(
          `${describe(entry)}, поле number: ${number} не совпадает с номером в имени папки. Допустимо: ${folderNumber}.`,
        );
      }
    }

    const key = `${lang}/${number}`;
    const previous = byLangAndNumber.get(key);
    if (previous) {
      issues.push(
        `${describe(entry)}, поле number: номер ${number} уже занят: ${describe(previous)}. Номер должен быть уникальным.`,
      );
    } else {
      byLangAndNumber.set(key, entry);
    }
  }

  if (issues.length > 0) {
    throw new Error(`Ошибки в занятиях:\n${issues.join("\n")}`);
  }
}

const MDX_COMMENT = /\{\/\*[\s\S]*?\*\/\}/g;
// A run of N backticks closed by a run of exactly N backticks (CommonMark code span).
const INLINE_CODE = /(`+)[\s\S]*?(?<!`)\1(?!`)/g;
const FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})/;
const PROBLEM_TAG = /<Problem[\s>/]/g;

// Drops fenced code blocks (``` or ~~~); an unclosed fence runs to the end of the body.
function stripFencedCode(body: string): string {
  const kept: string[] = [];
  let fence: string | undefined;
  for (const line of body.split("\n")) {
    if (fence === undefined) {
      const open = FENCE_OPEN.exec(line);
      if (open) {
        fence = open[1];
      } else {
        kept.push(line);
      }
    } else {
      // Closing fence: same character, at least as long, nothing but spaces after it.
      const trimmed = line.trim();
      const char = fence.charAt(0);
      if (/^ {0,3}\S/.test(line) && trimmed.length >= fence.length && [...trimmed].every((c) => c === char)) {
        fence = undefined;
      }
    }
  }
  return kept.join("\n");
}

// Counted from the raw body. Not counted: <Problem inside MDX comments {/* */}
// (the template's commented examples), fenced code blocks (``` and ~~~) and inline code `…`.
function countProblems(body: string): number {
  const text = stripFencedCode(body).replace(MDX_COMMENT, "").replace(INLINE_CODE, "");
  return text.match(PROBLEM_TAG)?.length ?? 0;
}

function toSession(entry: SessionEntry, lang: Locale): Session {
  const { folder } = splitId(entry.id);
  const { number, title, date, topic, difficulty, links, literature = [] } = entry.data;
  return {
    id: entry.id,
    slug: folder,
    lang,
    number,
    title,
    date,
    topicId: topic.id,
    difficulty,
    links: {
      ...(links?.video ? { video: new URL(links.video) } : {}),
      ...(links?.post ? { post: new URL(links.post) } : {}),
    },
    literature: literature.map(
      ({ author, title: bookTitle, note }): LiteratureItem =>
        note === undefined ? { author, title: bookTitle } : { author, title: bookTitle, note },
    ),
    problemCount: countProblems(entry.body ?? ""),
  };
}

// Sessions of one language, sorted by number (oldest first).
export async function getSessions(lang: Locale): Promise<Session[]> {
  const entries = await getCollection("sessions");
  await validateSessions(entries);
  return entries
    .filter((entry) => splitId(entry.id).lang === lang)
    .map((entry) => toSession(entry, lang))
    .sort((a, b) => a.number - b.number);
}

export async function getSession(lang: Locale, slug: string): Promise<Session | undefined> {
  const sessions = await getSessions(lang);
  return sessions.find((session) => session.slug === slug);
}

// The session with the highest number.
export async function getLatestSession(lang: Locale): Promise<Session | undefined> {
  const sessions = await getSessions(lang);
  return sessions.at(-1);
}

async function getSessionEntry(session: Session): Promise<SessionEntry> {
  const entry = await getEntry("sessions", session.id);
  if (!entry) {
    throw new Error(`Занятие ${session.id}: файл не найден в коллекции sessions.`);
  }
  return entry;
}

// Compiles the session body; pass sessionBlocks to the returned Content as `components`.
export async function renderSession(session: Session): Promise<RenderResult> {
  return render(await getSessionEntry(session));
}

export interface ProblemStatements {
  main: string;
  homework?: { html: string; reviewDate?: string };
}

const PROBLEM_KINDS: readonly ProblemKind[] = ["main", "homework"];

function isProblemStatement(value: unknown): value is ProblemStatement {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const kind: unknown = Reflect.get(value, "kind");
  const html: unknown = Reflect.get(value, "html");
  const reviewDate: unknown = Reflect.get(value, "reviewDate");
  return (
    PROBLEM_KINDS.some((problemKind) => problemKind === kind) &&
    typeof html === "string" &&
    (reviewDate === undefined || typeof reviewDate === "string")
  );
}

// remarkPluginFrontmatter is untyped, so the shape set by the problem-extracting plugin is checked here.
function readProblems(frontmatter: Record<string, unknown>): ProblemStatement[] {
  const problems: unknown = frontmatter.problems;
  if (!Array.isArray(problems)) {
    return [];
  }
  return problems.filter(isProblemStatement);
}

// HTML of the first main and first homework problem, for the "Problem of the week" on the home page.
export async function getProblemStatements(session: Session): Promise<ProblemStatements> {
  const entry = await getSessionEntry(session);
  const { remarkPluginFrontmatter } = await render(entry);
  const problems = readProblems(remarkPluginFrontmatter);
  const main = problems.find((problem) => problem.kind === "main");
  if (!main) {
    throw new Error(
      `${describe(entry)}: нет задачи <Problem kind="main">, она нужна для «Задачи недели» на главной.`,
    );
  }
  const homework = problems.find((problem) => problem.kind === "homework");
  if (!homework) {
    return { main: main.html };
  }
  const { html, reviewDate } = homework;
  return {
    main: main.html,
    homework: reviewDate === undefined ? { html } : { html, reviewDate },
  };
}
