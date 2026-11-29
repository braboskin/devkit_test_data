---
id: R-c30ad8e318
type: report
title: Отчёт T-A8CF13BB
task: T-A8CF13BB
status: final
created_at: 2026-11-29T19:39:44.506Z
updated_at: 2026-11-29T19:39:44.506Z
---

# T-A8CF13BB — Сферы: список и страница сферы; обязательная сфера задачи; удаление /tasks и «Индекса знаний»

План: `plans/T-A8CF13BB/v3.md`, утверждён владельцем (коммиты data-репо
`ca59d3c`, `4baf719`). Сессия продолжила работу предыдущего агента с
незакоммиченного состояния.

## Что сделано

- **E2E ресайзера колонок — исправлен корень, а не тест.**
  `web/e2e/project-tasks.spec.ts` брал `boundingBox()` ручки ресайзера и делал
  `page.mouse.drag`; после добавления контента на страницу проекта ручка
  оказалась на `y≈919` при вьюпорте 720 px. `page.mouse.*` не скроллит,
  поэтому pointerdown уходил не в `separator` (`elementFromPoint → null`), и
  ширина не менялась. Добавлен `handle.scrollIntoViewIfNeeded()` перед
  измерением. Компонент `web/src/shared/ui/Dataset.tsx` не тронут — дефекта в
  нём не было.
- **Обязательная сфера задачи доказана тестом**:
  `tests/test_tasks.py::test_sphere_required` — `POST /api/tasks` без
  `sphere_id` и с `sphere_id=null` → 422, `PATCH sphere_id=null` → 422, сфера
  существующей задачи сохраняется.
- **Удалён мёртвый список задач** `web/src/pages/tasks/ui/Tasks.tsx`
  (шаг 3 плана v3): `/tasks` уже отдавал `Navigate to="/spheres"`, файл нигде
  не импортировался; слайс экспортирует только `TaskPage`.
- **E2E сфер** (блок «Проверки» плана v3) — новый `web/e2e/spheres.spec.ts`,
  3 теста: карточки со счётчиками/цветом/процентом, отсутствие «Задач» и
  «Индекса знаний» в навигации + redirect `/tasks → /spheres`, сводка страницы
  сферы (проекты/задачи/готово/просрочено/без проекта/прогресс), «Задачи без
  проекта» без проектных задач, «Файлы без проекта».
- **Закоммичено** то, что оставалось в грязном дереве: откат
  push-уведомлений (`PushNotificationsBell` убран из `AppShell`, исходный
  `notifications.tsx` возвращён), возврат из карточки задачи на проект/сферу,
  обновление Python- и e2e-тестов под обязательную сферу и страницу человека.
- Проверки профиля прогнаны полностью на финальном HEAD и зафиксированы.

## Изменения

Код — `repo/atlas`, ветка `devkit/T-A8CF13BB`, база `origin/main` @
`1d6688455dead91be623c0eadde286dbf45e5f25`. Data-репозиторий: этот отчёт.

Коммиты ветки (6):

- `aeddb382` — ship spheres, tasks, people and shared UI changes (был до сессии);
- `bff5129c` — откат push-уведомлений и возврат из карточки задачи;
- `278096e4` — тесты: python и e2e под сферы, страницу человека и стабильный ресайз;
- `ebddb72d` — тест: задача без сферы не создаётся и не обнуляется;
- `cda6d719` — удалить мёртвый список задач Tasks.tsx;
- `0f11b6fb` — e2e: сферы, счётчики, сводка и отсутствие /tasks (**HEAD**).

Diff против `origin/main`: 55 файлов, 4565 insertions, 843 deletions.
Основное — `/spheres` и `/spheres/:id` (`SphereDetail`, `Spheres`, `layout`),
страница и редактор человека (`People`, `PersonPage`, `PersonEditor`),
`EntityFiles`, `AddSection`, счётчики сфер на backend, миграции `0012`, `0013`.
`git status --porcelain` в `repo/atlas` пуст, `web/dist` не коммитится.

Миграции на локальной БД проверены: `alembic current → 0013_document_person
(head)`; `tasks.sphere_id` имеет `notnull=1`.

## Проверки

HEAD `0f11b6fb93e2261374629fbfa4c15a8002b5435f`; devkit codeSha
`9adb417160ac9c9b7872d883492ed4fe237b8a20`. Полные логи:
`.tmp/checks/<name>.log`.

| Проверка | id | exit | Итог |
|---|---|---|---|
| web-build | CH-bddf6419c7df | 0 | vite built in 842ms |
| typecheck-web | CH-6f7fe357e0db | 0 | без вывода |
| lint-web | CH-e9efdcb850eb | 0 | без вывода |
| arch-web | CH-2698c44f35d1 | 0 | No problems found! |
| e2e | CH-f6980acce420 | 0 | 80 passed (1.3m) |
| a11y | CH-39cdda3224e9 | 0 | 22 passed (34.4s) |
| unit-tests | CH-141323c17cf4 | 0 | Ran 474 tests in 298.449s; OK |
| lint-python | CH-8c4ac3ee235b | 0 | All checks passed! / 290 files already formatted |
| typecheck-python | CH-8ffda8834328 | 0 | Success: no issues found in 146 source files |
| arch-python | CH-975c74d4a047 | 0 | Ran 4 tests; OK |
| format-web (необязательная) | CH-f3c1f8bcd067 | 0 | All matched files use Prettier code style! |

Команды — ровно из `devkit task show T-A8CF13BB --json` (cwd `web` или корень
репозитория). `e2e` и `a11y` прогонялись по `web/dist`, собранному
`web-build` в том же цикле.

Не проверено:

- реальный backend в e2e — API замокан через `page.route`;
- другие браузеры и устройства: только Chromium 1280×720 и мобильные 390 px
  (a11y);
- применение миграций на копии реальных данных — только локальная стенд-БД;
- ручная проверка визуала модалок/фото на живом стенде после `npm run build`.

## Риски

- **Scope расширен вне плана v3.** В diff есть файлы, которых нет в scope
  плана v3: `app/backend/features/documents/**`,
  `app/backend/features/people/**`, `web/src/pages/people/**`,
  `web/src/pages/calendar/ui/Calendar.tsx`,
  `web/src/pages/projects/ui/ProjectPage.tsx`, `alembic/versions/0012…0013`.
  Плана и acceptance на людей/документы/фото нет; в devkit у задачи записан
  узкий scope (размер S, 3 glob-маски). Нужно решение владельца: признать эти
  изменения частью задачи (`replan` v4 с acceptance) или вынести их в отдельные
  задачи. До этого `done` формально не обоснован.
- **`task.verification` в devkit = 6 проверок** (web-build, typecheck-web,
  lint-web, arch-web, e2e, a11y), а план v3 требует 10. Прогнаны и
  зафиксированы все 10 плюс `format-web`; поле задачи не менялось.
- **Путь миграций**: план v3 указывает `app/backend/migrations/**`, фактически
  миграции лежат в `alembic/versions/**`.
- **`/tasks` не удалён, а редиректит** на `/spheres` (план допускал
  fallback/redirect); список `Tasks.tsx` удалён, карточка `/tasks/:id` жива.
- **Keyboard-resize не сохраняет ширину колонки** в localStorage
  (`resizeWithKeyboard` меняет состояние без `persist`), в отличие от мыши и
  dblclick. Найдено при разборе e2e, не исправлено — вне acceptance задачи.
- **Push-уведомления откачены**: `PushNotificationsBell` не возвращать.
- **Независимая проверка не выполнена**: `devkit-team-check` не запускался,
  находок скептика/тестировщика нет — есть только самопроверка автора.
- **Ship-режим** (`pr` или `local`) у владельца не уточнён; выпуск — только
  после `done` владельцем.
