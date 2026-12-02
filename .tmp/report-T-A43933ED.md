# Отчёт T-A43933ED — «Дневник» и виджеты вместо раздела «Развитие»

## Что сделано

- Раздел «Развитие» удалён: вместо него «Дневник» в левом меню и Space; `/growth`
  редиректит на `/journal`.
- Дневник: записи, хроника (записи + обзоры), фильтры по периоду, генерация
  обзоров за день/неделю/квартал/год, модалка настроек ритма.
- Обзоры считаются по фактам периода (отметки привычек, записи метрик и
  дневника, задачи со сроком в периоде); добавлены `review.quarterly` и
  `review.yearly`, `force`-пересборка существующего обзора.
- Главная: цели, привычки и метрики стали виджетами (5 + «Ещё»); панель колец
  сфер без заголовка в самом верху; «Фокус недели» со ссылкой на задачу;
  виджет «Неделя» с фильтром по дню и deep link события; пульс дня, «Требует
  внимания» и «Последние документы» удалены.
- Календарь открывается на неделе; deep link `?view=timeGridWeek&date=…&event=ID`
  открывает нужную неделю и модалку события.
- Обновлены unit-тесты, e2e-моки и e2e/a11y: новые home/journal спеки,
  навигация, привычки, календарь по умолчанию и deep link.

## Изменения

- Backend: `app/backend/features/growth/review.py`, `schemas.py`, `service.py`.
- Frontend: `web/src/pages/journal/**`, `web/src/pages/home/ui/Home.tsx`,
  `web/src/pages/home/ui/GrowthWidgets.tsx`, удалён `web/src/pages/growth/**`,
  `web/src/app/AppShell.tsx`, `web/src/app/router.tsx`,
  `web/src/pages/calendar/ui/Calendar.tsx`, `web/src/pages/space/ui/Space.tsx`,
  `web/src/shared/api/index.ts`, `web/src/shared/ui/controls.tsx`,
  `web/src/shared/ui/surface.tsx`.
- Тесты: `tests/test_growth.py`, `tests/test_web_acceptance.py`,
  `tests/test_isolation.py` (стабилизированы time-dependent даты RRULE),
  `web/e2e/**`.
- Коммит: `d9dbd979` в ветке `devkit/T-A43933ED`.

## Проверки

Все required-проверки профиля — exit 0, check-события привязаны к ревизии:

- `web-build` — passed;
- `typecheck-web` — passed;
- `lint-web` — passed;
- `arch-web` — passed;
- `e2e` — 101 passed;
- `a11y` — 27 passed;
- `unit-tests` — 490 passed;
- `lint-python` — passed;
- `typecheck-python` — passed;
- `arch-python` — passed.

Дополнительно: `npx prettier --check .` — чисто; ручная проверка стенда
`http://127.0.0.1:8000` (кольца, задача→карточка, день→фильтр, событие→календарь
и модалка, обзоры периода).

## Риски

- В обзорах цели показывают **текущий** прогресс: истории прогресса по периодам
  в БД нет, summary это подписывает. Исторический срез — отдельная задача.
- Изменены два теста вне перечисленного в плане scope: `test_web_acceptance.py`
  (Home больше не использует notifications, проверка перенесена на
  `shared/ui/notifications.tsx`) и `test_isolation.py` (RRULE-даты сделаны
  будущими, чтобы `overdue`-фильтр не зависел от времени суток). Покрытие не
  ослаблено, проверки `unit-tests` зелёные.
- Моки e2e пришлось дополнить массивами growth-эндпоинтов: fallback `{}` ломал
  виджеты.
- Старые ссылки `/growth` обрабатываются redirect-ом; закладки на удалённые
  вкладки старой страницы не поддерживаются.
