# Известные ловушки

Формат: симптом — причина — что делать.

- **Сломанная формула не ломает сборку.** `rehype-katex` 7 не бросает исключение: пишет `file.message` и рисует формулу красным, опции `throwOnError` у него нет. Решение — плагин `shared/lib/rehype-katex-strict` сразу после `rehype-katex`. Не удалять и не менять порядок плагинов.
- **`Could not parse expression with acorn` в `.mdx`** (например, на `{\varphi(n)}`). MDX не увидел `remark-math` и принял `{…}` за JavaScript. Обычно это устаревший кеш после `npm i`: `npx astro dev stop`, затем `rm -rf node_modules/.vite .astro` и снова `npm run build`. Если не помогло — проверить, не обновились ли `@astrojs/mdx` и `@astrojs/markdown-remark`.
- **Шрифты молча не скачались.** Если Fonts API не достучался до Fontsource, сборка всё равно проходит, просто без Literata и Inter. Проверка: в DevTools → Network → Font есть `.woff2` со своего домена; в логе сборки — `Could not initialize provider`.
- **TypeScript 7 ломает `npm install`.** `@astrojs/check` его не поддерживает. Держать `typescript@^6`.
- **Версии `katex` и `rehype-katex` должны совпадать по `katex`** (сейчас `^0.16`), иначе CSS разойдётся с разметкой.
- **Пункты меню ведут на 404** (`/sessions/`, `/topics/`, `/about/`) — это нормально до этапа 4.
- **Скил или MCP не виден в Claude Code.**
  - `npx skills add` и установщики для VS Code кладут файлы в `.agents/skills/` и `Code\User\mcp.json` — Claude Code их не читает. Скилы — в `.claude/skills/<имя>/SKILL.md` (или `~/.claude/skills/`), MCP — через `claude mcp add --scope user …`.
  - `claude` нужно запускать из корня проекта, иначе не подхватятся `CLAUDE.md` и проектные скилы. История `/resume` тоже хранится отдельно для каждой папки запуска.
  - `name:` в `SKILL.md` должен совпадать с именем папки; встроенная команда `/code-review` перекрывает скил с таким же именем.
- **Git Bash на Windows:** в путях `\` — экранирование. `git diff > ..\file.diff` создаёт файл `..file.diff` в проекте. Писать `../file.diff`. Диффы не коммитить.
- **`Select-String` в PowerShell не различает регистр** по умолчанию — для `git ls-files -v` нужен `-CaseSensitive`.
- **Цвета тем в двух местах:** `src/content/topics.yaml` и `src/app/styles/themes.css` (`--topic-<id>`). Страница `/draft/` уже берёт цвет из yaml (`--topic-light/--topic-dark` + `[data-topic-colors]` в `themes.css`). Пока меняешь цвет — правь оба места; на шаге 4.1 убрать `--topic-<id>` из `themes.css`.
- **`reference("topics")` не ломает сборку.** Astro 7 на несуществующую тему пишет `[ERROR] Invalid content reference …` в лог, но сборка завершается с кодом 0. Настоящая проверка — в `getSessions` (`entities/session/api`); она работает, только пока `getSessions` вызывается при сборке (сейчас — из `src/pages/index.astro`).
- **Подписи блоков занятия всегда на русском.** Блоки берут `locale = "ru"` по умолчанию, а через `components` в MDX язык не передаётся. До включения второго языка (`index.en.mdx`) решить, как передать locale (обёртки в `sessionBlocks` на каждый язык или контекст страницы).
- **`npm run new` в Git Bash.** Ctrl+C или конец ввода — выход с кодом 130, папка не создаётся. При вводе через pipe ответы повторяются на экране, только если вывод — терминал.
- **Временная страница `/draft/<slug>/`** (с `noindex`) — для просмотра занятия до шага 4.1. На шаге 4.1 удалить `src/pages/draft/` и `src/views/session-draft/`.
