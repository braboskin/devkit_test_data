---
id: R-6fb478ed61
type: report
title: "T-EE03FB74: палитра Ctrl+K и регистронезависимый поиск"
task: T-EE03FB74
status: final
created_at: 2026-12-02T12:12:43.564Z
updated_at: 2026-12-02T12:12:43.564Z
---

# T-EE03FB74 — Глобальный поиск: палитра и регистронезависимость

Тип `bug`, размер `S`. Ветка `devkit/T-EE03FB74` от `main@fae4f3b0`, коммиты
`fa224570` (палитра) и `b1524571` (регистр). Checkout `repo/atlas` — на ветке,
devkit codeSha `b3f336165133f95bc2552cd7d0b3ee6eda7d6e4d`. План:
`plans/T-EE03FB74/v1.md` (v1, approved). Scope расширен владельцем в чате
2026-12-02 («вернул задачу в работу», «доделай поиск»): добавлены бэкенд
`features/search/service.py` и `tests/test_search.py`.

## Что сделано

- **Корень дефекта палитры.** Ctrl+K вызывала `GET /api/search` без
  `scope=all` — гибридный поиск только по документам. Бэкенд уже искал все
  сущности (`features/search/service.py::search_all`).
- **Палитра переведена на `searchAll`** (`scope=all`, limit 10): группы
  «Задачи», «Проекты», «Сферы», «Люди», «Файлы», «Чаты»; ссылки на
  `/tasks/:id`, `/projects/:id`, `/spheres/:id`, `/people/:id`, `/files/:id`,
  `/chat`. Пустые группы скрыты, «Найдено: N», пусто — «Ничего не найдено».
- **Регистронезависимость для кириллицы.** На стенде SQLite `lower()`/`LIKE`
  складывают только латиницу: «Годовой» находил «Годовой чек-ап», а «Чек»/«ЧЕК»
  — нет, «годовой» тоже нет. `search_all` теперь сравнивает названия
  (`title`/`name`) через Python `casefold()` — одинаково на SQLite и PostgreSQL;
  `ponytail:`-комментарий в коде называет потолок (полная выборка строк) и
  апгрейд (нормализованная колонка/FTS при росте таблиц).
- **Тесты с «зубами».** `tests/test_search.py::test_scope_all_is_case_insensitive_for_cyrillic`:
  «ЧЕК» находит «Годовой чек-ап», «сАйТ» — «Сайт запуск». На старом коде падает
  `KeyError: 'projects'`, на новом — зелёный. e2e палитры (`shell.spec.ts`)
  проверяет `href` задач/проектов/файлов и `scope=all`.
- **Стенд обновлён:** `web/dist` пересобран, backend перезапущен на этом коде
  (pid 25184). Проверка на реальной БД стенда: «чек», «Чек», «ЧЕК», «годовой»,
  «Годовой», «ГОДОВОЙ» — все находят проект «Годовой чек-ап».

## Изменения

- `fa224570` `[T-EE03FB74] fix(web): палитра Ctrl+K ищет все сущности через scope=all`:
  `web/src/app/SearchOverlay.tsx`, `web/e2e/shell.spec.ts` (+121/−50).
- `b1524571` `[T-EE03FB74] fix(search): регистронезависимый поиск сущностей на SQLite`:
  `app/backend/features/search/service.py`, `tests/test_search.py` (+43/−12).
- `git status` чистый; `web/dist` не коммитится.

## Проверки

Выполнены 2026-12-02 в `repo/atlas` на `b1524571` (профиль проекта). Все 10 —
`passed`, ревизия `b3f33616…`:

| Проверка | check id | Результат |
| --- | --- | --- |
| `web-build` | `CH-2d1b9f0828a8` | exit 0 |
| `typecheck-web` | `CH-2f32ba922e57` | exit 0, 0 errors |
| `lint-web` | `CH-b2258edc588a` | exit 0, 0 problems |
| `arch-web` | `CH-3946b04945c4` | exit 0, No problems found |
| `e2e` | `CH-141efa878009` | exit 0, 110 passed (1.7m) |
| `a11y` | `CH-cc880f6b2dd6` | exit 0, 28 passed (42.2s) |
| `unit-tests` | `CH-ae9f3addfaa2` | exit 0, 492 tests OK |
| `lint-python` | `CH-3e464ff3b861` | exit 0, 290 files |
| `typecheck-python` | `CH-7e9f4bb1a8ba` | exit 0, 146 files |
| `arch-python` | `CH-167c24bfba11` | exit 0, 4 tests OK |

Прежние check-события на ревизии `4810f599…` инвалидированы новым коммитом.

## Риски

- `casefold()`-фильтр читает все строки таблиц сущностей на каждый поиск:
  для личных объёмов нормально, при тысячах задач — нормализованная колонка или
  FTS (`ponytail:` в коде).
- Текстовый поиск по документам на SQLite (fallback `ILIKE` по словам) остаётся
  регистрозависимым для кириллицы; на PostgreSQL это решает FTS. Для полноты
  можно перевести и его — отдельной задачей.
- Охват поиска: названия задач/проектов/сфер/людей/чатов + документы. События,
  дневник, цели, привычки, метрики не ищутся — отдельная задача.
- Merge в `main` — `devkit task ship` после `done` владельца. Откат:
  `git revert b1524571 fa224570`.
