# Handoff T-A8CF13BB

Дата среза: 2026-11-29 ~22:00 Europe/Moscow.

## Где работать

- Data-репозиторий / рабочая директория: `X:\devkit_projects\projects\atlas`
- Код: `X:\devkit_projects\projects\atlas\repo\atlas`
- Ветка: `devkit/T-A8CF13BB`
- Последний коммит: `aeddb382cdd524512b4e37ad2c6405d93c410f14`
  (`[T-A8CF13BB] ship spheres, tasks, people and shared UI changes`)
- Ветка ahead 1 к `origin/main`; **рабочее дерево грязное**, изменения после коммита не закоммичены.
- Задача: `T-A8CF13BB`, статус `in_progress`, план v3 approved.
- Report path: `docs/reports/T-A8CF13BB.md` (файла пока нет).
- Ship mode не задан. Спросить владельца: `pr` или `local`.
- Владельческие действия (`done`, approve плана) агент не делает и `--owner` не передаёт.

## Что реализовано

### Сферы / проекты / задачи

- `/spheres`: карточки с цветом, счётчиками (проекты/задачи/готово/просрочено/без проекта/файлы), прогрессом; 4→1 колонки; фиксированная высота; левый цветной рельс.
- `/spheres/:id`: сводка antd, прогресс, счётчики, проекты, задачи, файлы; файлы разделены на изображения/документы; PDF/MD preview, полноэкранный просмотр изображений с zoom/drag.
- Обязательный `sphere_id` у задачи на backend и в UI; миграция `0012_task_sphere_required.py`.
- Страница `/tasks` и пункт навигации удалены; карточка `/tasks/:id` сохранена.
- «Индекс знаний» убран из навигации, остался «Файлы».
- TaskPage: возврат/удаление ведут на проект или сферу, а не на удалённый `/tasks`.
- ProjectPage/TaskPage используют `EntityFiles`.
- `EntityFiles`: контекстные файлы по sphere/project/person, слайдер изображений со стрелками, zoom/drag в просмотре.

### Люди

- `/people`: social-card grid, полнофото-фон, имя/роль/день рождения/контакты, поиск, роли.
- `/people/:id`: отдельная страница (не модалка), стандартный PageHeader, две колонки: фото/имя/роль и контакты/интересы/даты/сферы/проекты; заметки под колонками; события отдельной секцией; сортировка/фильтр прошедших; клик по событию — модалка.
- Редактирование: `PersonEditor`, модалка «Редактирование», фиксированная ширина 1040, внутренний скролл, две колонки, футер с кнопками «Удалить» / «Закрыть» / «Сохранить» (портал в стандартный footer), фото 180px, загрузка/удаление фото.
- Сферы/проекты редактируются мультиселектами; связи сохраняются при Save.
- Backend: `person_id` у документов (миграция `0013_document_person.py`), DELETE `/api/people/{id}/photo`.

### Модалки / прочее

- Глобальная прозрачность модалок AntD: 80% `--surface` + blur; header/footer/body прозрачные.
- Push-notifications UI **откатан** (не входит в задачу); восстановлен исходный `NotificationBell` / «Уведомления». Не возвращать `PushNotificationsBell`.
- E2E mock `/api/people/1` добавлен; тест календаря обновлён на месячный период; тесты людей/навигации/`/tasks` обновлены.

## Состояние проверок

Последние факты:

- Web static (`web-build`, `typecheck-web`, `lint-web`, `arch-web`): были зелёными на `aeddb382`; после правок AppShell/TaskPage/notifications нужно **перепрогнать**.
- Python unit: **473 tests OK** после правок тестов (subagent). Изменения тестов не закоммичены.
- A11y: **22 passed, 0 failed** после последних правок.
- E2E: из 3 последних падений осталось **1**:
  - `web/e2e/project-tasks.spec.ts:252` — «ресайзеры: ширина сохраняется после перезагрузки».
  - Ошибка: после drag ширина колонки «Задача» остаётся 260, ожидалось >300.
  - Календарь и страница человека уже исправлены (2 passed).
- Полный e2e после последних правок ещё не прогнан; нужно прогнать после фикса ресайзера.
- Ошибки падали в `e2e4.log`; полный лог: `.tmp/checks/e2e4.log`.

### Как чинить ресайзер

В `web/e2e/project-tasks.spec.ts` около строк 252–272 сейчас mouse-drag:

```ts
const box = await handle.boundingBox();
// ...
await page.mouse.move(...);
await page.mouse.down();
await page.mouse.move(... + 80);
await page.mouse.up();
```

Проще и стабильнее проверить клавиатурный resize (он поддержан в `Dataset.tsx`):

```ts
await handle.focus();
for (let i = 0; i < 4; i += 1) {
  await page.keyboard.press('ArrowRight'); // +16px * 4 = +64
}
```

Затем `wider.width > before.width + 40`, reload, localStorage
`atlas.dataset.widths.project-tasks`, dblclick reset. Если клавиатура тоже не
меняет ширину — это реальный дефект `web/src/shared/ui/Dataset.tsx`, чинить его,
а не тест.

## Незакоммиченные изменения

`git status --short`:

```text
 M tests/test_agent_scenarios.py
 M tests/test_growth.py
 M tests/test_isolation.py
 M tests/test_people.py
 M tests/test_push.py
 M tests/test_search.py
 M tests/test_spheres_projects.py
 M tests/test_tasks.py
 M web/e2e/a11y.spec.ts
 M web/e2e/calendar-events.spec.ts
 M web/e2e/mockApi.ts
 M web/e2e/modals.spec.ts
 M web/e2e/rrule.spec.ts
 M web/e2e/shell.spec.ts
 M web/e2e/task-page.spec.ts
 M web/src/app/AppShell.tsx
 M web/src/pages/tasks/ui/TaskPage.tsx
 M web/src/shared/ui/index.tsx
M  web/src/shared/ui/notifications.tsx
```

Все изменения относятся к задаче/тестам. Коммитить всё одним или двумя
коммитами в `devkit/T-A8CF13BB`, с id задачи в сообщении. Не коммитить
`web/dist`.

## Следующие шаги

1. Починить/стабилизировать тест ресайзера.
2. Прогнать точечно:
   ```powershell
   cd repo\atlas\web
   npx playwright test e2e/project-tasks.spec.ts --grep "ресайзеры"
   ```
3. Пересобрать и прогнать полные обязательные проверки профиля ровно из
   `devkit task show T-A8CF13BB --json`:
   - `web-build`: `npm run build` (cwd `web`)
   - `typecheck-web`: `npx tsc --noEmit`
   - `lint-web`: `npx eslint .`
   - `arch-web`: `npx steiger ./src`
   - `e2e`: `npx playwright install chromium && npx playwright test --grep-invert "axe:"`
   - `a11y`: `npx playwright test a11y.spec.ts`
   - `unit-tests`: `.venv\Scripts\python.exe -m unittest discover -s tests` (cwd repo)
   - `lint-python`: `ruff check . && ruff format --check .`
   - `typecheck-python`: `mypy`
   - `arch-python`: `unittest tests.test_architecture`
4. Зафиксировать каждую проверку:
   ```powershell
   devkit task check T-A8CF13BB --name <name> --status passed --output "<exit code + tail>"
   ```
   Проверки привязываются к HEAD; новый коммит инвалидирует старые.
5. Написать `docs/reports/T-A8CF13BB.md`: commit sha, команды, exit code,
   id check-событий, что не проверено. Добавить проверки a11y/e2e и unit.
6. `git status --porcelain` должен быть пуст, ветка — `devkit/T-A8CF13BB`.
7. `devkit task status T-A8CF13BB needs_review` (агент). Финальный `done` —
   только владелец в web/CLI с `--owner`.
8. После `done` — `devkit task ship T-A8CF13BB --mode pr|local` (режим спросить
   у владельца). Без фактического merge статус `shipped` не ставить.

## Важный риск: scope

План v3 (`plans/T-A8CF13BB/v3.md`) утверждён на сферы/задачи/навигацию.
Изменения по людям, документам `person_id`, фото и редактору людей —
фактически расширение scope, которого в плане v3 нет. Владелец просил их в
чате, но формально плана/acceptance по ним нет. Перед `done` нужно:

- либо подтверждение владельца, что people/documents входят в эту задачу;
- либо `devkit-replan` v4 с этим scope и acceptance.

Не молчать об этом в отчёте/финале.

## Стенд

- URL: `http://127.0.0.1:8000`, backend на 8000, DB
  `X:/devkit_projects/projects/atlas/.secrets/atlas.db`.
- Backend запускается без `--reload`; после backend-правок перезапускать
  (`.tmp/start_backend.py`, env `.tmp/backend_env.json`).
- Миграции `0012`, `0013` применены.
- После `npm run build` — Ctrl+F5.
- E2E поднимает preview на 4173; для тестов backend не обязателен, но
  `installMocks` покрывает API.
