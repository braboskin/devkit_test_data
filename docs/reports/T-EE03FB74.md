---
id: R-6fb478ed61
type: report
title: "T-EE03FB74: палитра Ctrl+K ищет все сущности"
task: T-EE03FB74
status: final
created_at: 2026-12-02T11:56:35.685Z
updated_at: 2026-12-02T11:56:35.685Z
---

# T-EE03FB74 — Палитра Ctrl+K: поиск по всем сущностям

Тип `bug`, размер `S`. Ветка `devkit/T-EE03FB74` от `main@fae4f3b0` (ребейз
после ship T-A43933ED и T-BBDBCE3C), финальный коммит `fa224570`. Checkout
`repo/atlas` переключён на ветку; devkit codeSha — `4810f5997a4f73b566fb58006e1a046667f264b4`.
План: `plans/T-EE03FB74/v1.md` (v1, approved).

## Что сделано

- **Корень дефекта.** Палитра Ctrl+K (`web/src/app/SearchOverlay.tsx`) вызывала
  `GET /api/search` без `scope=all` — это гибридный поиск только по документам.
  Бэкенд уже искал все сущности: `features/search/service.py::search_all`
  (задачи, проекты, сферы, люди, чаты, документы), покрыт
  `tests/test_search.py::test_scope_all_groups_entities`. Правок бэкенда не
  потребовалось.
- **Палитра переведена на `searchAll`** (`scope=all`, limit 10). Результаты
  сгруппированы: «Задачи», «Проекты», «Сферы», «Люди», «Файлы», «Чаты»; строка
  ведёт на `/tasks/:id`, `/projects/:id`, `/spheres/:id`, `/people/:id`,
  `/files/:id`, `/chat`. Пустые группы скрыты, статус — «Найдено: N», пустой
  ответ — «Ничего не найдено».
- **e2e с «зубами».** `web/e2e/shell.spec.ts`: мок `/api/search` отдаёт `groups`
  (задача, проект, документ); проверяются `href` `/tasks/5`, `/projects/3`,
  `/files/7` и `scope=all` в каждом запросе. Проверено откатом
  `SearchOverlay.tsx` к родительскому коммиту и пересборкой: тест падает на
  `toHaveAttribute` (ссылок нет), после возврата — зелёный.

## Изменения

- Коммит `fa224570` `[T-EE03FB74] fix(web): палитра Ctrl+K ищет все сущности
  через scope=all` (2 файла, +121/−50; исходный `5e9721df` перебазирован на
  `main@fae4f3b0`):
  - `web/src/app/SearchOverlay.tsx` — `searchAll`, группы, ссылки, статусы;
  - `web/e2e/shell.spec.ts` — мок `groups`, проверки ссылок и `scope=all`.
- Ветка влита в `repo/atlas` только как checkout задачи; merge в `main` — через
  ship после `done`. `git status` чистый, `web/dist` не коммитится.

## Проверки

Выполнены 2026-12-02 в `repo/atlas` на `fa224570` (профиль проекта, cwd из
`devkit.yaml`). Все 10 — `passed`, check-события привязаны к codeSha
`4810f599…`:

| Проверка | check id | Результат |
| --- | --- | --- |
| `web-build` | `CH-630aab19c8c0` | exit 0, vite build ok (887ms) |
| `typecheck-web` | `CH-d3877ffa541a` | exit 0, `tsc --noEmit` |
| `lint-web` | `CH-a05fab40d87d` | exit 0, `eslint .` |
| `arch-web` | `CH-092fbcc5429d` | exit 0, `steiger ./src` |
| `e2e` | `CH-a1ab8b1a9bbd` | exit 0, 110 passed (1.6m), включая тест палитры |
| `a11y` | `CH-a13e6c74b2c0` | exit 0, 28 passed (43.8s). Первый запуск упал на чужом умирающем preview-сервере (`ERR_CONNECTION_REFUSED` после первого теста) — после завершения параллельных сессий повтор чистый |
| `unit-tests` | `CH-6bb77ae62ab1` | exit 0, 488 tests OK (date-фикс из T-A43933ED уже в `main`) |
| `lint-python` | `CH-705eff9d9efc` | exit 0, ruff check + format, 290 files |
| `typecheck-python` | `CH-53c2f3fd25ff` | exit 0, mypy, 146 files |
| `arch-python` | `CH-ea3bb4a6466d` | exit 0, `tests.test_architecture`, 4 OK |

Стенд `:8000` пересобран из этой ветки (`web/dist`), фикс виден после Ctrl+F5.

## Риски

- Поиск ищет названия (`name`/`title`) задач, проектов, сфер, людей, чатов и
  документы (гибридно по тексту). Содержимое событий, дневника, целей,
  привычек и метрик не ищется — отдельная задача, если понадобится.
- Merge в `main` выполняется `devkit task ship` после `done` владельца; до этого
  ветка живёт в checkout `repo/atlas`, стенд показывает её.
- Откат: `git revert fa224570`; данных, API и миграций нет.
