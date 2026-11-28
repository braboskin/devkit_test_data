---
id: R-32b8279fe6
type: report
title: Отчёт T-EFD363C9
task: T-EFD363C9
status: final
created_at: 2026-11-28T20:14:14.140Z
updated_at: 2026-11-28T20:14:14.140Z
---

# Отчёт T-EFD363C9 — чат в стиле DSH Desktop

- Эпик: **E-710FC7ED**; план v3 принят владельцем.
- Ветка: `devkit/T-EFD363C9`, коммит `4cfb9d19`.
- База: `main` = `2b8944a5`.

## Что сделано

### Список чатов
- Серверные `chats.pinned`/`archived`, `PATCH /api/chats/{id}` (title,
  pinned, archived, agent_id), сортировка pinned → updated desc.
- Пин/архив/переименование не меняют `updated_at` (bulk-update с явным
  `updated_at`).
- Один список без секций: закреплённые сверху, у них булавка (кликабельная)
  в конце строки; действия — в «…» (закрепить/открепить, архив/из архива,
  переименовать, удалить).
- Поиск по иконке в одной строке с тулбаром; закрытие красной иконкой.
- Архивная кнопка активна (`aria-pressed`, цвет иконки), архивные скрыты по
  умолчанию.
- Тулбар/строки: прозрачные кнопки без рамок, «+» выделен цветом иконки.

### Агент
- Шестерёнка в тулбаре открывает модалку; выбор агента + «+ Новый агент»
  отдельным пунктом списка; создание через POST, редактирование через PATCH.
- Форма: человекочитаемые названия инструментов, switch вместо чекбоксов,
  «Стартовая модель» — список, температура — слайдер, «Ограничения по темам»
  (`safety_note`, попадает в системный контекст).

### Композер и статистика
- Агент — полосой 260px над полем ввода, без фона, без нижних скруглений;
  поле ввода в рамке, без верхней/нижней разделительных линий.
- Подсказка про «Критика/Редактора» справа от агента, 2 строки с «…», по
  центру по вертикали.
- «+» для файла, «Глубокий анализ» (на узкой ширине — только иконка),
  модель рядом с отправкой, без подписи Enter.
- Статистика: сообщения, токены, ¥ по DeepSeek (cache hit/miss, off-peak),
  субагенты по их usage/модели, контекст. Индикатор стоимости зелёный/жёлтый
  (порог ¥0,10).
- Jobs из чата получают `chat_id`; в шапке — счётчики субагентов и jobs с
  поповерами.

### Данные/миграции
- Миграция `0011_chat_dsh`: `chats.pinned/archived`, `jobs.chat_id`,
  `agent_calls.prompt/completion/cache_hit_tokens/model`.
- `messages.meta.usage` с cache hit/miss; SSE usage расширен.
- Рабочая SQLite БД мигрирована, backend на 8000 перезапущен (старый процесс
  отдавал 405 на PATCH).

## Изменения

- `app/backend/features/agent/models.py`, `schemas.py`, `service.py`,
  `repository.py`, `routers/chats.py` — pin/archive/rename/agent PATCH,
  usage cache, meta, ChatOut.
- `app/backend/features/agent/llm.py`, `subagents.py` — cache hit/miss,
  usage сабагентов.
- `app/backend/features/jobs/**`, `app/backend/features/documents/**` —
  `jobs.chat_id`, фильтр и загрузка из чата.
- `alembic/versions/0011_chat_dsh.py` — миграция.
- `web/src/pages/chat/ui/Chat.tsx` — список, композер, шапка, статистика.
- `web/src/shared/api/index.ts` — типы/CNY-стоимость.
- `web/src/shared/ui/AgentSettingsForm.tsx`, `controls.tsx` — форма агента.
- `tests/test_agent_chat.py`, `test_documents.py`, `test_isolation.py`,
  `test_worker.py`; `web/e2e/**` — тесты.

## Проверки

Code-sha `b89906c5` = sha256("atlas:4cfb9d19…"):

| Проверка | id | Результат |
| --- | --- | --- |
| web-build | CH-2fa9fcdb1de8 | passed |
| typecheck-web | CH-37c15346593d | passed |
| lint-web | CH-7a6db3fa9300 | passed (eslint + prettier) |
| arch-web | CH-7928643df449 | passed |
| e2e | CH-8fa9898a2472 | 67 passed (1.2 m) |
| a11y | CH-e1d2e868216d | 21 passed (29.2 s) |
| unit-tests | CH-d47cd437366b | 472 tests OK |
| lint-python | CH-ed6ade3e74dc | passed |
| typecheck-python | CH-b9ecdd1fc528 | passed |
| arch-python | CH-4ebe41717a6a | passed |

## Риски

1. Стоимость ¥ — оценка по публичным тарифам DeepSeek; cache-хиты и off-peak
   учитываются, но фактический счёт провайдера может отличаться. При
   отсутствии usage старые сообщения дают 0.
2. Jobs привязываются к чату только для загрузки документа из чата; других
   путей создания jobs в коде нет.
3. Субагенты используют модель из ключа, а не выбранную в композере; стоимость
   считается по фактической модели сабагента.
4. «Ограничения по темам» — свободный текст в системном промпте; это не
   жёсткая фильтрация.
5. Изменения `IconButton`/`SelectField` общие для shared/ui; проверены
   профилем и e2e.
6. Рабочая БД — SQLite; миграция проверена на SQLite и в тестах миграций.

## Что не проверено

1. Живой провайдер DeepSeek с реальными cache-полями — только unit/e2e на
   моках.
2. Скринридеры — axe + клавиатура.
