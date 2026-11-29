---
id: R-c30ad8e318
type: report
title: Отчёт T-A8CF13BB
task: T-A8CF13BB
status: final
created_at: 2026-11-29T20:52:17.185Z
updated_at: 2026-11-29T20:52:17.185Z
---

# T-A8CF13BB — Сферы, обязательная сфера задачи, страница человека

План: `plans/T-A8CF13BB/v4.md` (PL-e5ce8059ef, утверждён владельцем
2026-11-29) поверх ранее утверждённого v3. Люди и документы признаны частью
задачи решением владельца. Сессия продолжила работу предыдущего агента с
незакоммиченного состояния и закрыла два прохода независимой проверки.

## Что сделано

- **E2E ресайзера колонок — исправлен корень, а не тест.**
  `web/e2e/project-tasks.spec.ts` брал `boundingBox()` ручки ресайзера и делал
  `page.mouse.drag`; панель оказалась ниже вьюпорта (`y≈919` при 720 px),
  `page.mouse.*` не скроллит, pointerdown уходил мимо `separator`
  (`elementFromPoint → null`). Добавлен `scrollIntoViewIfNeeded()`;
  `Dataset.tsx` не менялся.
- **Обязательная сфера задачи доказана тестами**: API (create без сферы/с
  `null` → 422, patch `sphere_id=null` → 422), миграция
  (`test_task_sphere_required_guard`: БД до `0011`, задача без сферы, preflight
  даёт внятную ошибку без DDL и `_alembic_tmp_tasks`, после ручной привязки
  повторный upgrade проходит), `assert_schema` проверяет `NOT NULL` и
  `documents.person_id`.
- **Удалён мёртвый код**: список задач `Tasks.tsx` и неиспользуемый
  `PersonCard` (~378 строк).
- **E2E сфер** (`web/e2e/spheres.spec.ts`, 3 теста) и **E2E страницы/редактора
  человека** (`web/e2e/modals.spec.ts`).
- **Готово по двум проходам независимой проверки** (skeptic): 6 блокеров и
  majors закрыты кодом и тестами, см. ниже.

### Находки скептика и что сделано

Первый проход (`fail`):

1. `create_task` через агентское предложение без сферы → 500 и вечный
   `pending`. Теперь `sphere_id` в `REQUIRED` и схеме tool, сервис проверяет
   владение и согласованность с проектом, чужой проект → 422
   (`test_apply_create_task_requires_sphere`,
   `test_apply_create_task_rejects_project_of_other_sphere`).
2. `DELETE /api/people/{id}` при документе → 500. Документы отвязываются
   (`person_id = NULL`), фото удаляется из хранилища
   (`test_delete_person_unlinks_documents`).
3. Провал `0012` на данных без сферы ломал повторный upgrade — preflight до
   DDL + тест guard'а.
4. Поиск задач вёл на удалённый `/tasks` — теперь `/tasks/:id`; `Home`, `Space`
   больше не отправляют на список.
5. «Файлы»/«Файлы без проекта» на странице сферы врали при >10 документах:
   «Файлы» из `summary.documents`, список без проекта без обрезки на 10.
6. Сфера и проект не были согласованы — 422 при проекте из чужой сферы
   (`test_project_must_match_sphere`).
7. Счётчики сфер не были покрыты — API-тест на два владельца с данными обоих,
   пустую сферу и поля `projects/tasks/tasks_done`.
8. Не было success-path `DELETE /api/people/{id}/photo` — добавлен, вместе с
   проверкой исчезновения файла из хранилища.
9. Inline-выдача документа: allowlist растровых MIME (`inline_allowed`), SVG и
   HTML отдаются `attachment` (`test_inline_only_for_raster_images`).
10. Списки сфер и людей показывали «данных нет» при ошибке — `ErrorNote`.

Второй проход (`fail`) нашёл регрессию самого фикса и sibling-путь:

11. **PATCH задачи пере-валидировал неизменённую пару sphere↔project**:
    legacy-строки и задачи после `PATCH /api/projects` со сменой сферы
    получали 422 на любое обновление (Home, ProjectPage, TaskPage). Теперь
    пара проверяется только при фактическом изменении; тест покрывает
    legacy-строку (`title`/`status` → 200) и перенос в проект чужой сферы
    (→ 422).
12. **Агентское `delete` человека с документами → 500**: тот же FK, что у
    REST-роута. Теперь документы отвязываются, `photo_ref` уходит в `refs` и
    файл удаляется, есть тест `test_apply_delete_person_unlinks_documents`.
13. `storage.delete` больше не может уронить ответ после `commit()`
    (`contextlib.suppress(OSError)`, Windows `PermissionError`).

## Изменения

Код — `repo/atlas`, ветка `devkit/T-A8CF13BB`, база `origin/main` @
`1d6688455dead91be623c0eadde286dbf45e5f25`.

Коммиты ветки (10):

- `aeddb382` — ship spheres, tasks, people and shared UI changes (до сессии);
- `bff5129c` — откат push-уведомлений и возврат из карточки задачи;
- `278096e4` — тесты: python и e2e под сферы, страницу человека и стабильный ресайз;
- `ebddb72d` — тест: задача без сферы не создаётся и не обнуляется;
- `cda6d719` — удалить мёртвый список задач Tasks.tsx;
- `0f11b6fb` — e2e: сферы, счётчики, сводка и отсутствие /tasks;
- `7c7c5fa1` — e2e: страница контакта и редактор человека;
- `f22927cd` — fix: сфера обязательна во всех API-путях и не рвёт удаление;
- `e75e2635` — fix(web): ссылки на удалённый /tasks, счётчики файлов и ошибки списков;
- `2a384b6b` — fix: PATCH не блокируется старой парой сфера-проект, агентское
  удаление человека (**HEAD**).

Миграции на стенд-БД: `alembic current → 0013_document_person (head)`,
`tasks.sphere_id` NOT NULL, `documents.person_id` + FK.
`git status --porcelain` в `repo/atlas` пуст, `web/dist` не коммитится.

## Проверки

HEAD `2a384b6b871912383c32d3ae6276b3c4b1a2fae1`; devkit codeSha
`64a88d29e21e3a00a29924b30d8371059cec6667`. Полные логи:
`.tmp/checks/<name>.log`.

| Проверка | id | exit | Итог |
|---|---|---|---|
| web-build | CH-3adde16d061c | 0 | vite built in 860ms |
| typecheck-web | CH-51dd82009eb8 | 0 | без вывода |
| lint-web | CH-58cdad260171 | 0 | без вывода |
| arch-web | CH-b26523cd86f9 | 0 | No problems found! |
| e2e | CH-17c5e89bceaa | 0 | 81 passed (1.3m) |
| a11y | CH-fafd0b33f67f | 0 | 22 passed (33.7s) |
| unit-tests | CH-5ded41827066 | 0 | Ran 483 tests in 302.685s; OK |
| lint-python | CH-a42ae444f8ec | 0 | All checks passed! / 290 files formatted |
| typecheck-python | CH-d417a1027305 | 0 | Success: no issues in 146 files |
| arch-python | CH-b968f848b9d3 | 0 | Ran 4 tests; OK |
| format-web (необязательная) | CH-f281d6f27c1f | 0 | All matched files use Prettier style! |

Точечные прогоны по фиксам (входят в полный `unit-tests`): 85 тестов
(`test_tasks`, `test_people`, `test_agent_proposals`, `test_spheres_projects`,
`test_documents`, `test_migrations`) — exit 0, OK.

Не проверено:

- реальный backend в e2e (API замокан `page.route`); падение preflight `0012`
  проверено только на SQLite, на PostgreSQL — успешный `upgrade head`;
- только Chromium 1280×720 и мобильные 390 px (a11y);
- web-фиксы `e75e2635` (ссылки поиска, ErrorNote, статистика «Файлы») не имеют
  e2e — проверены типами, сборкой, чтением кода и прогоном списков;
- нет e2e на сохранение мультиселектов сфер/проектов и на загрузку/удаление
  фото человека в UI (backend-тесты есть);
- ручная проверка визуала модалок/фото на живом стенде.

## Риски

- **Scope/verification в devkit не отражают задачу**: `size=S`, scope — 3
  glob-маски, verification — 6 проверок; фактически ~60 файлов с backend,
  миграциями, `web/src/app/**`, тестами и 10 обязательных проверок. План v4
  описывает реальный scope, но гейт devkit требует только 6 проверок, а ship
  вынесет backend/миграции формально «вне scope». Поля меняет только владелец.
- **Миграция `0012` NOT NULL**: задачи без сферы на боевых данных привязывает
  владелец вручную; preflight сообщает количество и не ломает БД.
- **`/tasks` — redirect** на `/spheres`; список удалён, карточка `/tasks/:id`
  жива, внутренние ссылки исправлены.
- **Keyboard-resize не пишет ширину в localStorage** — известное ограничение
  `Dataset.tsx`, вне acceptance.
- **`Calendar.tsx`: «следующий период» листает месяц/неделю/год, не день.**
  В acceptance v3/v4 не описано, есть край `setMonth` (31 января + месяц →
  3 марта) — кандидат в отдельную задачу.
- **E2E на моках**: связка API↔UI проверяется backend-тестами, не e2e.
- **Независимая проверка**: два прохода skeptic, оба `fail`; все блокеры
  закрыты кодом и тестами, третья проверка не записана.
- **Ship-режим**: владелец выбрал `pr`; выпуск — после `done` владельцем.
