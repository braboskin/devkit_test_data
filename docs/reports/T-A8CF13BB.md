---
id: R-c30ad8e318
type: report
title: Отчёт T-A8CF13BB
task: T-A8CF13BB
status: final
created_at: 2026-11-29T20:24:14.867Z
updated_at: 2026-11-29T20:24:14.867Z
---

# T-A8CF13BB — Сферы, обязательная сфера задачи, страница человека

План: `plans/T-A8CF13BB/v4.md` (PL-e5ce8059ef, утверждён владельцем
2026-11-29) поверх ранее утверждённого v3. Люди и документы признаны частью
задачи решением владельца. Сессия продолжила работу предыдущего агента с
незакоммиченного состояния, затем закрыла находки независимой проверки.

## Что сделано

- **E2E ресайзера колонок — исправлен корень, а не тест.**
  `web/e2e/project-tasks.spec.ts` брал `boundingBox()` ручки ресайзера и делал
  `page.mouse.drag`; после добавления контента на страницу проекта ручка
  оказалась на `y≈919` при вьюпорте 720 px. `page.mouse.*` не скроллит,
  поэтому pointerdown уходил не в `separator` (`elementFromPoint → null`).
  Добавлен `handle.scrollIntoViewIfNeeded()`; `Dataset.tsx` не менялся.
- **Обязательная сфера задачи доказана тестом** (`test_sphere_required`:
  create без сферы/с null → 422, patch `sphere_id=null` → 422) и **тестом
  миграции**: `test_task_sphere_required_guard` поднимает БД до `0011`,
  вставляет задачу без сферы, ждёт внятную ошибку preflight без DDL и
  `_alembic_tmp_tasks`, привязывает сферу и повторяет upgrade.
- **Удалён мёртвый список задач** `web/src/pages/tasks/ui/Tasks.tsx` и
  неиспользуемый `PersonCard` (~378 строк).
- **E2E сфер** (`web/e2e/spheres.spec.ts`, 3 теста) и **E2E страницы/редактора
  человека** (`web/e2e/modals.spec.ts`).
- **Закрыты блокеры независимой проверки** (см. ниже): агентский путь
  создания задачи без сферы, удаление человека с документами, preflight
  миграции `0012`, ссылки поиска на удалённый `/tasks`.
- Проверки профиля прогнаны и зафиксированы на финальном HEAD.

### Блокеры скептика и что сделано

1. `create_task` через агентское предложение без сферы → 500 и вечный
   `pending`. Теперь `sphere_id` в `REQUIRED` и в схеме tool, сервис
   предложения проверяет владение и согласованность с проектом → 422, задача
   не создаётся, предложение остаётся `pending` (тест
   `test_apply_create_task_requires_sphere`).
2. `DELETE /api/people/{id}` при документе человека → 500. Теперь документы
   отвязываются (`person_id = NULL`) перед удалением, фото удаляется из
   хранилища (тест `test_delete_person_unlinks_documents`).
3. Провал `0012` на данных без сферы ломал повторный upgrade. Добавлен
   preflight до DDL с понятным сообщением + тест guard'а; `assert_schema`
   теперь проверяет `tasks.sphere_id NOT NULL` и `documents.person_id`.
4. Результаты поиска задач вели на удалённый `/tasks`. Теперь
   `/tasks/:id`; `Home` и `Space` больше не отправляют на список.
5. `Файлы`/«Файлы без проекта» на странице сферы врали при >10 документах:
   «Файлы» берутся из `summary.documents`, список без проекта грузится без
   обрезки на 10.
6. Сфера и проект задачи не были согласованы: теперь 422, если проект из
   другой сферы (create и patch), тест `test_project_must_match_sphere`.
7. Счётчики сфер не были покрыты: добавлен API-тест на два владельца, пустую
   сферу и поля `projects/tasks/tasks_done` (`test_list_counts_children_per_owner`).
8. Не было теста `DELETE /api/people/{id}/photo` success-path — добавлен
   `test_person_photo_delete_clears_ref`.
9. Inline-выдача документа ограничена `image/*` (MIME приходит от клиента).
10. Списки сфер и людей показывали «данных нет» при ошибке API — теперь
    `ErrorNote`.

## Изменения

Код — `repo/atlas`, ветка `devkit/T-A8CF13BB`, база `origin/main` @
`1d6688455dead91be623c0eadde286dbf45e5f25`.

Коммиты ветки (9):

- `aeddb382` — ship spheres, tasks, people and shared UI changes (до сессии);
- `bff5129c` — откат push-уведомлений и возврат из карточки задачи;
- `278096e4` — тесты: python и e2e под сферы, страницу человека и стабильный ресайз;
- `ebddb72d` — тест: задача без сферы не создаётся и не обнуляется;
- `cda6d719` — удалить мёртвый список задач Tasks.tsx;
- `0f11b6fb` — e2e: сферы, счётчики, сводка и отсутствие /tasks;
- `7c7c5fa1` — e2e: страница контакта и редактор человека;
- `f22927cd` — fix: сфера обязательна во всех API-путях и не рвёт удаление;
- `e75e2635` — fix(web): ссылки на удалённый /tasks, счётчики файлов и ошибки
  списков (**HEAD**).

Миграции на стенд-БД: `alembic current → 0013_document_person (head)`,
`tasks.sphere_id` NOT NULL, `documents.person_id` + FK.
`git status --porcelain` в `repo/atlas` пуст, `web/dist` не коммитится.

## Проверки

HEAD `e75e26350992fe320b7f27f6fe7ee17f4dd0d7a4`; devkit codeSha
`1b7ddcd1f315812a93bf818d35d0fa58600b6570`. Полные логи:
`.tmp/checks/<name>.log`.

| Проверка | id | exit | Итог |
|---|---|---|---|
| web-build | CH-f10aa6625e25 | 0 | vite built in 872ms |
| typecheck-web | CH-053d47f12cf7 | 0 | без вывода |
| lint-web | CH-413379120288 | 0 | без вывода |
| arch-web | CH-3d19bcd3e0a1 | 0 | No problems found! |
| e2e | CH-86c98379252e | 0 | 81 passed (1.3m) |
| a11y | CH-8ac02ff90b0d | 0 | 22 passed (34.0s) |
| unit-tests | CH-0c973a2d2802 | 0 | Ran 480 tests in 306.419s; OK |
| lint-python | CH-7bc5b8886f25 | 0 | All checks passed! / 290 files formatted |
| typecheck-python | CH-7961dc36d6c1 | 0 | Success: no issues in 146 files |
| arch-python | CH-510a0f6e411a | 0 | Ran 4 tests; OK |
| format-web (необязательная) | CH-556ad343ec43 | 0 | All matched files use Prettier style! |

Не проверено:

- реальный backend в e2e (API замокан `page.route`) и PostgreSQL-миграции
  (только SQLite и записанный прогон `test_migrations` на PG-инстанс, если он
  доступен в CI);
- только Chromium 1280×720 и мобильные 390 px (a11y);
- нет e2e на сохранение мультиселектов сфер/проектов и на загрузку/удаление
  фото человека (backend-тесты есть, UI-путь — только типы, сборка, a11y);
- ручная проверка визуала модалок/фото на живом стенде после `npm run build`.

## Риски

- **Scope/verification в devkit не отражают задачу**: в поле задачи `size=S`,
  scope — 3 glob-маски (`web/src/pages/spheres/**`, `web/src/shared/ui/**`,
  `web/e2e/**`), verification — 6 проверок; фактически 57 файлов с backend,
  миграциями, `web/src/app/**`, тестами и 10 обязательных проверок. План v4
  описывает реальный scope, но гейт devkit будет требовать только 6 проверок, а
  ship вынесет backend/миграции формально «вне scope». Обновление полей задачи
  — владельческое действие (`devkit task` не даёт агенту менять scope).
- **Миграция `0012` NOT NULL**: на боевых данных задачи без сферы привязывает
  владелец вручную; теперь preflight сообщает количество и не ломает БД, но
  автопривязки нет и быть не должно.
- **`/tasks` — redirect** на `/spheres`; список удалён, карточка `/tasks/:id`
  жива, внутренние ссылки (поиск, Home, Space) исправлены.
- **Keyboard-resize не пишет ширину в localStorage** (в отличие от мыши и
  dblclick) — известное ограничение `Dataset.tsx`, вне acceptance.
- **`Calendar.tsx`: «следующий период» листает месяц/неделю/год, не день.**
  Изменение поведения не описано в acceptance v3/v4 (только попадает в glob
  scope) и имеет край `setMonth` (31 января + 1 месяц → 3 марта) — кандидат в
  отдельную задачу.
- **E2E на моках**: связка API↔UI проверяется unit-тестами backend, не e2e.
- **Независимая проверка** выполнена скептиком (`fail` до фиксов); находки
  блокаторов закрыты кодом и тестами, рекомендация к повторной проверке —
  pass по закрытым пунктам, но повторный независимый вердикт не записан.
- **Ship-режим**: владелец выбрал `pr`; выпуск — после `done` владельцем.
