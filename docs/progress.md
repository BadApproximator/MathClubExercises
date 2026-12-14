# Прогресс

Одна строка на завершённую задачу: дата, шаг из `docs/PLAN.md`, что сделано, коммит. Новые строки — внизу.

- 2026-11-20 — 0.1 Стиль, стек, структура и модель контента утверждены (см. `docs/PLAN.md`, «Открытые вопросы»).
- 2026-11-24 — 1.1 Пустой проект Astro 7 + TypeScript strict, README с запуском (`4f974f7`, `5af15bb`).
- 2026-11-29 — 1.2 Автодеплой на Cloudflare **Workers** (не Pages): пуш в main обновляет сайт, у веток есть превью; `wrangler.jsonc` с `previews` (`e39059c`). Не проверено: «сломанная сборка не доходит до сайта».
- 2026-11-30 — 2.1 Токены, светлая и тёмная темы без мигания, переключатель (пока на `/styleguide`), шрифты через Fonts API, словарь `shared/i18n`, страница `/styleguide` (`71d25ef`).
- 2026-12-01 — 2.2 Шапка (название, подзаголовок, меню, переключатель темы), подвал, `shared/ui/container`, preload Inter; меню «Темы» ведёт на `/topics/` (`77e7f37`).
- 2026-12-01 — 2.3 Формулы: MDX + remark-math + rehype-katex через `markdown.processor`, плагин `shared/lib/rehype-katex-strict` ломает сборку на ошибке LaTeX, раздел формул на `/styleguide` (`d404311`).
- 2026-12-04 — 2.4 Блоки занятия: `entities/session` с `sessionBlocks` (Problem, Hint, Solution, Remark, Theorem, Figure) по макету, номера рисунков при сборке (`shared/lib/remark-figure-numbers`), мини-занятие на `/styleguide` (коммит — у владельца).

- 2026-12-05 — 3.1 Схема занятия и справочник тем: `topics.yaml` (5 тем), `content.config.ts` (topics, sessions, русские сообщения Zod), `entities/topic`, `entities/session` api/model с проверками по коллекции; вызов `getSessions` на главной (коммит — у владельца).
- 2026-12-05 — 3.2 `npm run new` (`scripts/new-session.ts`, шаблон `scripts/templates/session/`), занятия 001 «Теорема Вильсона» и 002 «Нечётный город», временная страница `/draft/<slug>/`, `renderSession`, `shared/lib/format-date`, README «Как добавить занятие» (коммит — у владельца). Владелец добавил третье занятие (`003-hilbert-theory`) по README, проверка пройдена.

- 2026-12-05 — 4.1 Страница занятия `/sessions/<slug>/`: `views/session`, виджеты session-hero, session-pager, related-sessions, `entities/session/model/navigation`, TopicBadge, DifficultyStars, LiteratureList, плашка разбора домашки (`remark-homework-review`); цвета тем только в `topics.yaml`, `/draft/` удалён. Вид проверен владельцем (коммит — у владельца).

- 2026-12-05 — 4.2 Архив `/sessions/`: `views/archive`, виджеты `session-archive` (`lib/group-by-month`) и `topic-filter`, `shared/lib/plural`, `formatShortDate`/`formatMonthYear`, `Session.problemCount`, `TopicBadge link={false}`, токены архива и `--radius-pill`. Отложено: общий хелпер `topicColorStyle(topic)` вместо ручной сборки `--topic-light/--topic-dark` в пяти местах (коммит — у владельца).

- 2026-12-05 — 4.3 Страницы тем `/topics/` и `/topics/<id>/`: `views/topic` (`TopicsPage`, `TopicPage`, `model/collect-literature`), виджет `topic-tiles`, `SessionRow`/`SessionList` в `session-archive`, `compareNewestFirst` в `entities/session`, `topicColorStyle`, `formatShortDateYear`, токены страниц тем. Повтор книги проверен на временной правке. Открыто у владельца: фильтр тем на странице темы, размер h1 архива 52 vs 48px (коммит — у владельца).

Следующий шаг: 4.4 Главная.

- 2026-12-10 — 4.4 Главная `/`: `widgets/week-problem` (задача недели + домашняя из последнего занятия), HTML условий через rehype-плагин `shared/lib/rehype-problem-statements` и `getProblemStatements` (закрыт spec §11.1), `getNextTopic`, метки «сейчас»/«следующая» в `topic-tiles`, «Прошлые занятия» через `SessionList` (`showTopic`, `withYear`), блок «Как устроен клуб»; `home.wip` удалён, `hast-util-to-html` в зависимостях. Проверено временным занятием 004 (коммит — у владельца).

- 2026-12-14 — 4.5 Страница 404 (без «О клубе»): `views/not-found`, `src/pages/404.astro`, `shared/ui/button-link` (кнопки задачи недели переведены на него), ключи `notFound.*`; `not_found_handling: "404-page"` в `wrangler.jsonc`; ссылки на `/about/` и ключи `nav.about`, `home.aboutLink` удалены. `astro preview`: `/nope/` → 404 со своей страницей. На Workers не проверено (коммит — у владельца).
