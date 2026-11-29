---
id: R-c30ad8e318
type: report
title: Отчёт T-A8CF13BB
task: T-A8CF13BB
status: final
created_at: 2026-11-29T19:49:47.449Z
updated_at: 2026-11-29T19:49:47.449Z
---

# T-A8CF13BB — Сферы: список и страница сферы; обязательная сфера задачи; удаление /tasks и «Индекса знаний»

План: `plans/T-A8CF13BB/v3.md` утверждён владельцем (коммиты data-репо
`ca59d3c`, `4baf719`). Люди и документы владелец признал частью задачи
(решение 2026-11-29, см. «Риски»), для них готовится план v4. Сессия
продолжила работу предыдущего агента с незакоммиченного состояния.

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
- **E2E людей** — `web/e2e/modals.spec.ts`: `/people/1`, открытие модалки
  «Редактирование», футер «Удалить / Сохранить», внутренний скролл тела,
  закрытие.
- **Закоммичено** то, что оставалось в грязном дереве: откат
  push-уведомлений (`PushNotificationsBell` убран из `AppShell`, исходный
  `notifications.tsx` возвращён), возврат из карточки задачи на проект/сферу,
  обновление Python- и e2e-тестов под обязательную сферу и страницу человека.
- Проверки профиля прогнаны полностью на финальном HEAD и зафиксированы.

## Изменения

Код — `repo/atlas`, ветка `devkit/T-A8CF13BB`, база `origin/main` @
`1d6688455dead91be623c0eadde286dbf45e5f25`. Data-репозиторий: этот отчёт.

Коммиты ветки (7):

- `aeddb382` — ship spheres, tasks, people and shared UI changes (был до сессии);
- `bff5129c` — откат push-уведомлений и возврат из карточки задачи;
- `278096e4` — тесты: python и e2e под сферы, страницу человека и стабильный ресайз;
- `ebddb72d` — тест: задача без сферы не создаётся и не обнуляется;
- `cda6d719` — удалить мёртвый список задач Tasks.tsx;
- `0f11b6fb` — e2e: сферы, счётчики, сводка и отсутствие /tasks;
- `7c7c5fa1` — e2e: страница контакта и редактор человека (**HEAD**).

Diff против `origin/main`: 55 файлов, 4588 insertions, 843 deletions.
Основное — `/spheres` и `/spheres/:id` (`SphereDetail`, `Spheres`, `layout`),
страница и редактор человека (`People`, `PersonPage`, `PersonEditor`),
`EntityFiles`, `AddSection`, счётчики сфер на backend, миграции `0012`, `0013`.
`git status --porcelain` в `repo/atlas` пуст, `web/dist` не коммитится.

Миграции на локальной БД проверены: `alembic current → 0013_document_person
(head)`; `tasks.sphere_id` имеет `notnull=1`.

## Проверки

HEAD `7c7c5fa1089dfe0377c2af8502610ec916209f82`; devkit codeSha
`9e998bda2827dc3bc9de9a56d3d7926969ee799e`. Полные логи:
`.tmp/checks/<name>.log`.

| Проверка | id | exit | Итог |
|---|---|---|---|
| web-build | CH-3a77db5779dd | 0 | vite built in 862ms |
| typecheck-web | CH-f4709d95c6c8 | 0 | без вывода |
| lint-web | CH-8f8b19c3e319 | 0 | без вывода |
| arch-web | CH-a29545825db5 | 0 | No problems found! |
| e2e | CH-eab8742a3ccb | 0 | 81 passed (1.3m) |
| a11y | CH-f18112935d98 | 0 | 22 passed (32.6s) |
| unit-tests | CH-b8781e99cdde | 0 | Ran 474 tests in 282.084s; OK |
| lint-python | CH-c62303464e60 | 0 | All checks passed! / 290 files already formatted |
| typecheck-python | CH-44c9a0a7536c | 0 | Success: no issues found in 146 source files |
| arch-python | CH-6792c3f0a2ee | 0 | Ran 4 tests; OK |
| format-web (необязательная) | CH-c8f25908353d | 0 | All matched files use Prettier code style! |

Команды — ровно из `devkit task show T-A8CF13BB --json` (cwd `web` или корень
репозитория). `e2e` и `a11y` прогонялись по `web/dist`, собранному `web-build`
в том же цикле.

Все `required`-проверки запущены; ни одна не пропущена.

Не проверено:

- реальный backend в e2e — API замокан через `page.route`;
- другие браузеры и устройства: только Chromium 1280×720 и мобильные 390 px
  (a11y);
- применение миграций на копии реальных данных — только локальная стенд-БД;
- ручная проверка визуала модалок/фото на живом стенде после `npm run build`;
- сохранение мультиселектов сфер/проектов в редакторе человека и
  загрузка/удаление фото — покрыто только типами, сборкой и a11y, отдельного
  e2e нет.

## Риски

- **Scope шире плана v3.** В diff есть файлы, которых нет в scope v3:
  `app/backend/features/documents/**`, `app/backend/features/people/**`,
  `web/src/pages/people/**`, `web/src/pages/calendar/ui/Calendar.tsx`,
  `web/src/pages/projects/ui/ProjectPage.tsx`, `alembic/versions/0012…0013`.
  Владелец признал людей и документы частью T-A8CF13BB и запросил план v4.
  **`devkit task plan` в статусе `done` запрещён**: задача была переведена в
  `done` до этого решения, поэтому v4 пока не создан. Нужен `reopen` от
  владельца; после создания v4 требуется его approval.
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
- **Ship-режим**: владелец выбрал `pr`. Выпуск — после `done` и `reopen`/v4 по
  решению владельца.
