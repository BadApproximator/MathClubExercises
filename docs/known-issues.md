# Известные ловушки

Формат: симптом — причина — что делать.

- **Сломанная формула не ломает сборку.** `rehype-katex` 7 не бросает исключение: пишет `file.message` и рисует формулу красным, опции `throwOnError` у него нет. Решение — плагин `shared/lib/rehype-katex-strict` сразу после `rehype-katex`. Не удалять и не менять порядок плагинов.
- **`Could not parse expression with acorn` в `.mdx`** (например, на `{\varphi(n)}`). MDX не увидел `remark-math` и принял `{…}` за JavaScript. Обычно это устаревший кеш после `npm i`: `npx astro dev stop`, затем `rm -rf node_modules/.vite .astro` и снова `npm run build`. Если не помогло — проверить, не обновились ли `@astrojs/mdx` и `@astrojs/markdown-remark`.
- **Шрифты молча не скачались.** Если Fonts API не достучался до Fontsource, сборка всё равно проходит, просто без Literata и Inter. Проверка: в DevTools → Network → Font есть `.woff2` со своего домена; в логе сборки — `Could not initialize provider`.
- **TypeScript 7 ломает `npm install`.** `@astrojs/check` его не поддерживает. Держать `typescript@^6`.
- **Версии `katex` и `rehype-katex` должны совпадать по `katex`** (сейчас `^0.16`), иначе CSS разойдётся с разметкой.
- **Пункт меню «О клубе» ведёт на 404** — это нормально до шага 4.5.
- **Порядок «день месяц год» в `formatShortDateYear` задан вручную.** Для `ru` это верно, для `en` Intl даёт «Nov 19, 2026», а функция — «19 Nov 2026». При включении второго языка собирать дату из `formatToParts` целиком, убирая только литерал «г.».
- **Скил или MCP не виден в Claude Code.**
  - `npx skills add` и установщики для VS Code кладут файлы в `.agents/skills/` и `Code\User\mcp.json` — Claude Code их не читает. Скилы — в `.claude/skills/<имя>/SKILL.md` (или `~/.claude/skills/`), MCP — через `claude mcp add --scope user …`.
  - `claude` нужно запускать из корня проекта, иначе не подхватятся `CLAUDE.md` и проектные скилы. История `/resume` тоже хранится отдельно для каждой папки запуска.
  - `name:` в `SKILL.md` должен совпадать с именем папки; встроенная команда `/code-review` перекрывает скил с таким же именем.
- **Git Bash на Windows:** в путях `\` — экранирование. `git diff > ..\file.diff` создаёт файл `..file.diff` в проекте. Писать `../file.diff`. Диффы не коммитить.
- **`Select-String` в PowerShell не различает регистр** по умолчанию — для `git ls-files -v` нужен `-CaseSensitive`.
- **Цвет темы не виден на элементе.** Цвета тем есть только в `topics.yaml`. Чтобы `--topic-color` заработал, обёртке нужны `data-topic-colors` и `style="--topic-light: …; --topic-dark: …"` (так делают страница занятия, `TopicBadge`, `/styleguide`); без них берётся `--color-link`.
- **Плашка «Разбор появится …» не появилась или не исчезла.** Её ставит `shared/lib/remark-homework-review` при сборке: домашняя `<Problem>` без `<Solution>` до следующей `<Problem>`. Закомментированный `{/* <Solution> */}` не считается. Дата = `date` + 7 дней.
- **`reference("topics")` не ломает сборку.** Astro 7 на несуществующую тему пишет `[ERROR] Invalid content reference …` в лог, но сборка завершается с кодом 0. Настоящая проверка — в `getSessions` (`entities/session/api`); она работает, только пока `getSessions` вызывается при сборке (с шага 4.1 — из `getStaticPaths` в `src/pages/sessions/[slug].astro`).
- **Подписи блоков занятия всегда на русском.** Блоки берут `locale = "ru"` по умолчанию, а через `components` в MDX язык не передаётся. До включения второго языка (`index.en.mdx`) решить, как передать locale (обёртки в `sessionBlocks` на каждый язык или контекст страницы).
- **`npm run new` в Git Bash.** Ctrl+C или конец ввода — выход с кодом 130, папка не создаётся. При вводе через pipe ответы повторяются на экране, только если вывод — терминал.
- **Ссылки без языкового префикса.** Адреса `/sessions/…` и `/topics/…` в шапке, `TopicBadge`, пейджере и «Ещё по теме» собраны вручную, `localizePath` (spec.md §8) ещё нет. До включения `/en/` завести `localizePath` в `shared/i18n` и перевести ссылки на неё.
- **Сборка упала: «внутри <Problem> блок … не поддерживается».** Условие копируется на главную как готовый HTML (`shared/lib/rehype-problem-statements`), поэтому внутри `<Problem>` допустимы только текст, формулы и MDX-комментарии — без `<Figure>`, `<Hint>`, картинок и `{выражений}`. Подсказки и рисунки ставить после `</Problem>`. Относительные ссылки и сноски в условии на главной будут вести не туда — не использовать.
