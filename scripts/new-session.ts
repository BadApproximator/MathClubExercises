// `npm run new`: asks for session metadata and creates src/content/sessions/NNN-slug/ from scripts/templates/session/.
// Plain Node with type stripping: only node:* modules, nothing from src/ (spec.md §9).
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { createInterface } from "node:readline";

interface TopicInfo {
  id: string;
  order: number;
  title: string;
}

interface SessionFolder {
  name: string;
  number: number;
  slug: string;
}

const ROOT = resolve(import.meta.dirname, "..");
const TOPICS_FILE = join(ROOT, "src", "content", "topics.yaml");
const SESSIONS_DIR = join(ROOT, "src", "content", "sessions");
const TEMPLATE_DIR = join(ROOT, "scripts", "templates", "session");
const TEMPLATE_MDX = "index.mdx";

const SLUG = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const FOLDER = /^(\d{3,})-(.+)$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function fail(message: string): never {
  console.error(`Ошибка: ${message}`);
  process.exit(1);
}

// Input ended (Ctrl+C, Ctrl+D, end of piped stdin) before all answers were given.
function cancel(): never {
  process.stdout.write("\n");
  console.error("Отменено, ничего не создано.");
  process.exit(130);
}

// Line queue instead of rl.question(): with piped stdin, lines that arrive before
// the next question is asked would otherwise be lost.
function createPrompter(): { ask: (prompt: string) => Promise<string>; close: () => void } {
  const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY);
  // Echo answers only when piped input is shown on a real terminal. In Git Bash (mintty)
  // stdin and stdout are both pipes and the terminal already echoes typed text.
  const echo = !process.stdin.isTTY && Boolean(process.stdout.isTTY);
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: interactive });
  const lines: string[] = [];
  const waiters: Array<(line: string) => void> = [];
  let closed = false;
  let finished = false;

  rl.on("line", (line) => {
    const waiter = waiters.shift();
    if (waiter) waiter(line);
    else lines.push(line);
  });
  rl.on("SIGINT", cancel);
  process.on("SIGINT", cancel);
  rl.on("close", () => {
    closed = true;
    if (!finished && waiters.length > 0) cancel();
  });

  const ask = (prompt: string): Promise<string> => {
    rl.setPrompt(prompt);
    rl.prompt();
    const buffered = lines.shift();
    if (buffered !== undefined) {
      if (echo) process.stdout.write(`${buffered}\n`);
      return Promise.resolve(buffered.trim());
    }
    if (closed) cancel();
    return new Promise((done) => {
      waiters.push((line) => {
        if (echo) process.stdout.write(`${line}\n`);
        done(line.trim());
      });
    });
  };

  const close = (): void => {
    finished = true;
    process.off("SIGINT", cancel);
    rl.close();
  };

  return { ask, close };
}

// topics.yaml is parsed with regexes on purpose: scripts must not depend on src/ or a YAML library.
function readTopics(): TopicInfo[] {
  if (!existsSync(TOPICS_FILE)) fail(`не найден файл тем ${relative(ROOT, TOPICS_FILE)}.`);
  const topics: TopicInfo[] = [];
  let current: TopicInfo | undefined;
  for (const line of readFileSync(TOPICS_FILE, "utf8").split(/\r?\n/)) {
    const key = /^([a-z][a-z0-9-]*):\s*$/.exec(line);
    if (key?.[1]) {
      current = { id: key[1], order: Number.NaN, title: key[1] };
      topics.push(current);
      continue;
    }
    if (!current) continue;
    const order = /^\s+order:\s*(\d+)\s*$/.exec(line);
    if (order?.[1]) current.order = Number(order[1]);
    const title = /^\s+title:\s*\{\s*ru:\s*"([^"]*)"/.exec(line);
    if (title?.[1]) current.title = title[1];
  }
  const broken = topics.find((topic) => Number.isNaN(topic.order));
  if (broken) fail(`в topics.yaml у темы "${broken.id}" нет поля order.`);
  if (topics.length === 0) fail("в topics.yaml не найдено ни одной темы.");
  return topics.sort((a, b) => a.order - b.order);
}

function readSessionFolders(): SessionFolder[] {
  if (!existsSync(SESSIONS_DIR)) return [];
  const folders: SessionFolder[] = [];
  for (const entry of readdirSync(SESSIONS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const match = FOLDER.exec(entry.name);
    if (match?.[1] && match[2]) {
      folders.push({ name: entry.name, number: Number(match[1]), slug: match[2] });
    }
  }
  return folders;
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function today(): string {
  const now = new Date();
  return formatDate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

function parseDate(value: string): Date | undefined {
  const match = ISO_DATE.exec(value);
  if (!match) return undefined;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  // Rejects dates like 2026-02-31 that Date silently rolls over.
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return undefined;
  }
  return date;
}

interface Defaults {
  topic: TopicInfo;
  date: string;
}

// Next topic in the cycle after the latest session and its date + 7 days.
function getDefaults(topics: TopicInfo[], folders: SessionFolder[]): Defaults {
  const [first] = topics;
  if (!first) fail("в topics.yaml не найдено ни одной темы.");
  const fallback: Defaults = { topic: first, date: today() };
  const latest = folders.reduce<SessionFolder | undefined>(
    (best, folder) => (!best || folder.number > best.number ? folder : best),
    undefined,
  );
  if (!latest) return fallback;

  const file = join(SESSIONS_DIR, latest.name, TEMPLATE_MDX);
  if (!existsSync(file)) return fallback;
  const source = readFileSync(file, "utf8");
  const topicId = /^topic:\s*["']?([a-z][a-z0-9-]*)["']?\s*$/m.exec(source)?.[1];
  const dateValue = /^date:\s*["']?(\d{4}-\d{2}-\d{2})/m.exec(source)?.[1];

  const index = topics.findIndex((topic) => topic.id === topicId);
  const topic = index === -1 ? first : (topics[(index + 1) % topics.length] ?? first);
  const lastDate = dateValue ? parseDate(dateValue) : undefined;
  const date = lastDate ? formatDate(new Date(lastDate.getTime() + 7 * 24 * 60 * 60 * 1000)) : today();
  return { topic, date };
}

async function main(): Promise<void> {
  const topics = readTopics();
  const folders = readSessionFolders();
  const defaults = getDefaults(topics, folders);
  const number = folders.reduce((max, folder) => Math.max(max, folder.number), 0) + 1;

  const prompter = createPrompter();
  try {
    const slug = await prompter.ask("Slug (латиница, kebab-case, например wilson-theorem): ");
    if (!slug) fail("slug не может быть пустым.");
    if (!SLUG.test(slug)) {
      fail(`slug "${slug}" не подходит: только строчные латинские буквы, цифры и дефисы, начинается с буквы, например wilson-theorem.`);
    }
    const taken = folders.find((folder) => folder.slug === slug);
    if (taken) fail(`занятие со slug "${slug}" уже есть: src/content/sessions/${taken.name}.`);
    const folderName = `${String(number).padStart(3, "0")}-${slug}`;
    const target = join(SESSIONS_DIR, folderName);
    if (existsSync(target)) fail(`папка src/content/sessions/${folderName} уже существует.`);

    const title = await prompter.ask("Название занятия: ");
    if (!title) fail("название не может быть пустым.");

    console.log("Темы:");
    for (const topic of topics) console.log(`  ${topic.order}. ${topic.id} — ${topic.title}`);
    const topicAnswer = await prompter.ask(`Тема (id или номер) [${defaults.topic.id}]: `);
    const topic = topicAnswer
      ? topics.find((item) => item.id === topicAnswer || String(item.order) === topicAnswer)
      : defaults.topic;
    if (!topic) {
      fail(`темы "${topicAnswer}" нет в topics.yaml. Допустимо: ${topics.map((item) => item.id).join(", ")}.`);
    }

    const dateAnswer = await prompter.ask(`Дата ГГГГ-ММ-ДД [${defaults.date}]: `);
    const date = dateAnswer || defaults.date;
    if (!parseDate(date)) fail(`дата "${date}" не подходит: нужна существующая дата в формате ГГГГ-ММ-ДД, например 2026-12-03.`);

    const difficultyAnswer = await prompter.ask("Сложность 1–3 [2]: ");
    const difficulty = difficultyAnswer || "2";
    if (!/^[123]$/.test(difficulty)) fail(`сложность "${difficulty}" не подходит: допустимо 1, 2 или 3.`);

    const values: Record<string, string> = {
      number: String(number),
      // JSON string is a valid double-quoted YAML scalar, so quotes and colons in the title are safe.
      title: JSON.stringify(title),
      date,
      topic: topic.id,
      difficulty,
    };

    const templateFile = join(TEMPLATE_DIR, TEMPLATE_MDX);
    if (!existsSync(templateFile)) fail(`не найден шаблон ${relative(ROOT, templateFile)}.`);
    // Substitute before creating the folder so a broken template leaves nothing behind.
    const content = readFileSync(templateFile, "utf8").replace(/\{\{(\w+)\}\}/g, (placeholder, key: string) => {
      const value = values[key];
      if (value === undefined) fail(`в шаблоне неизвестная подстановка ${placeholder}.`);
      return value;
    });

    mkdirSync(SESSIONS_DIR, { recursive: true });
    mkdirSync(target);
    for (const entry of readdirSync(TEMPLATE_DIR, { withFileTypes: true })) {
      if (entry.isFile() && entry.name !== TEMPLATE_MDX) {
        copyFileSync(join(TEMPLATE_DIR, entry.name), join(target, entry.name));
      }
    }
    writeFileSync(join(target, TEMPLATE_MDX), content, "utf8");

    console.log(`\nГотово: ${relative(ROOT, join(target, TEMPLATE_MDX)).split("\\").join("/")}`);
  } finally {
    prompter.close();
  }
}

await main();
