---
id: R-6fb478ed61
type: report
title: "T-EE03FB74: палитра Ctrl+K ищет все сущности"
task: T-EE03FB74
status: final
created_at: 2026-12-02T10:40:44.171Z
updated_at: 2026-12-02T10:40:44.171Z
---

# T-EE03FB74 — Палитра Ctrl+K: поиск по всем сущностям

Тип `bug`, размер `S`. Ветка `devkit/T-EE03FB74` от `main@42f4d619`, рабочая
копия `worktrees/T-EE03FB74`, коммит `5e9721df`. План:
`plans/T-EE03FB74/v1.md` (v1, draft — ждёт утверждения владельца).

## Что сделано

- **Корень дефекта найден.** Палитра Ctrl+K (`web/src/app/SearchOverlay.tsx`)
  вызывала `GET /api/search` без `scope=all` — эндпоинт отдавал гибридный поиск
  только по документам. Бэкенд уже умел искать все сущности:
  `features/search/service.py::search_all` (задачи, проекты, сферы, люди, чаты,
  документы), покрыт `tests/test_search.py::test_scope_all_groups_entities`.
  Правок бэкенда не потребовалось.
- **Палитра переведена на `searchAll`** (`scope=all`, limit 10). Результаты
  сгруппированы: «Задачи», «Проекты», «Сферы», «Люди», «Файлы», «Чаты»; строка
  ведёт на `/tasks/:id`, `/projects/:id`, `/spheres/:id`, `/people/:id`,
  `/files/:id`, `/chat`. Пустые группы скрыты, статус показывает «Найдено: N»,
  пустой ответ — «Ничего не найдено».
- **e2e с «зубами».** `web/e2e/shell.spec.ts`: мок `/api/search` теперь отдаёт
  `groups` (задача, проект, документ); проверяются `href` `/tasks/5`,
  `/projects/3`, `/files/7` и `scope=all` в каждом запросе. На прежнем коде тест
  падает: ответ-массив без `groups`, ссылок на задачи/проекты нет.

## Изменения

- Коммит `5e9721df` `[T-EE03FB74] fix(web): палитра Ctrl+K ищет все сущности
  через scope=all` (2 файла, +121/−50):
  - `web/src/app/SearchOverlay.tsx` — `searchAll`, группы, ссылки, статусы;
  - `web/e2e/shell.spec.ts` — мок `groups`, проверки ссылок и `scope=all`.
- `repo/atlas` не менялся: он на `devkit/T-A43933ED` (in_progress). Ветка
  задачи — отдельный worktree от `main`.

## Проверки

Выполнены 2026-12-02 в `worktrees/T-EE03FB74` на `5e9721df`
(`.venv` и `node_modules` взяты из `repo/atlas`, в worktree добавлены
junction'ы `web/node_modules` и `.tools`).

| Проверка | Команда | Результат |
| --- | --- | --- |
| `web-build` | `npm run build` (cwd `web`) | exit 0, built in 887ms |
| `typecheck-web` | `npx tsc --noEmit` | exit 0 |
| `lint-web` | `npx eslint .` | exit 0 |
| `arch-web` | `npx steiger ./src` | exit 0, «No problems found» |
| `e2e` | `npx playwright test --grep-invert "axe:"` | exit 0, 94 passed (1.5m), включая новый тест палитры |
| `a11y` | `npx playwright test a11y.spec.ts` | exit 0, 26 passed (41.1s); первый прогон упал на чужом флейке `color-contrast` в модалке агента, одиночный и повторный полный прогоны зелёные |
| `unit-tests` | `.venv\Scripts\python.exe -m unittest discover -s tests` | **exit 1, 487/488** |
| `lint-python` | `ruff check . && ruff format --check .` | exit 0 |
| `typecheck-python` | `mypy` | exit 0 |
| `arch-python` | `unittest tests.test_architecture` | exit 0 |

Пояснение к `unit-tests`: единственное падение —
`test_isolation.test_a5_tasks_pm_acceptance`, date-зависимый: RRULE-копия
создаётся с `due_at=2026-12-02T09:00:00`, и после 09:00 она попадает в
`overdue`; тест ожидает ровно одну просроченную задачу. В `main` тест устарел;
в параллельной `devkit/T-A43933ED` он уже исправлен (`due_at=2030-01-01`,
`2030-01-02`). К правке отношения не имеет — бэкенд не менялся. Второй
исходный набор падений (`test_scripts` OCR: `processed 5 != 10`,
`needs_review 0 != 1`) был следствием отсутствия `.tools/tesseract` в worktree;
после линковки `.tools` оба теста проходят.

Зубы e2e проверены: при откате `SearchOverlay.tsx` к `5e9721df^` и пересборке
`shell.spec.ts:117` падает (`toHaveAttribute` — ссылок `/tasks/5` нет), после
возврата файла и пересборки — зелёный.

Check-события в devkit не записаны: `devkit task check` принимает проверки
только в статусе `in_progress`/`needs_review`, а задача в `inbox` (план ждёт
утверждения). Кроме того, ревизия devkit считается по HEAD `repo/atlas`
(`d9dbd979`, чужая ветка), а не по worktree. После утверждения плана и
переключения/вливания ветки в `repo/atlas` проверки прогоняются повторно на
финальной ревизии и фиксируются check-событиями.

## Риски

- Фикс не на стенде `:8000`: стенд собран из `repo/atlas` (ветка T-A43933ED,
  in_progress). Пока ветка `devkit/T-EE03FB74` не влита в `main` (или не
  переключён checkout), в UI стенда он не виден.
- Все проверки сняты на `5e9721df`; после ребейза на `main` (+ фикс теста из
  T-A43933ED) их нужно перегнать — старые check-события инвалидируются.
- Охват поиска: названия сущностей и гибридный поиск по документам. Содержимое
  событий, дневника, целей и привычек в поиск не входит (вне scope).
- Откат: `git revert 5e9721df`; данных, API и миграций нет.
