---
id: R-cf2b6f73d8
type: report
title: Отчёт T-0D6BFC5A
task: T-0D6BFC5A
status: final
created_at: 2026-11-28T17:54:38.991Z
updated_at: 2026-11-28T17:54:38.991Z
---

# Отчёт T-0D6BFC5A — meta ответа и выбор модели в чате

- Эпик: **E-710FC7ED** (pass 2), план `plans/T-0D6BFC5A/v1.md`, **approved**.
- Ветка: `devkit/T-0D6BFC5A`, коммит `1408ed70`.
- База: `main` = `d283bcd2`.

## Что сделано

1. **Хранение meta.** `messages.meta` (JSON) — `{"deep": bool, "model": str}`;
   миграция `0010_message_meta` аддитивная, `server_default '{}'` + backfill
   существующих строк. `MessageOut.meta` отдаётся в истории (старые — `{}`).
2. **Выбор модели.** `MessageIn.model` (до 120 символов); `start_answer`
   берёт `llm.resolve`, проверяет запрошенную модель по списку провайдера
   (`llm.list_models`) и при неизвестной возвращает 422. Если список получить
   нельзя — чат не блокируется, используется модель агента/ключа. Приоритет:
   явный выбор пользователя → `agent.model` → модель ключа. Выбранная модель
   уходит в `chat.events` и в SSE `start.meta`.
3. **Композер.** `ChatMessageIn.model`; селект «Модель» в композере, список
   моделей с сервера (silent-запрос, fallback на модель агента/ключа), выбор
   запоминается по чату; в запрос сообщения уходит `model`. В истории у ответа
   видны метки «Глубокий анализ» и выбранная модель (`message.meta`).
4. **Тесты.** `test_agent_chat`: выбор `deepseek-reasoner` → тело запроса и
   `meta` ответа; неизвестная модель → 422. E2E `chat-composer`:
   `deepseek-reasoner` из композера уходит в запрос, meta видна в истории.
   Миграции: upgrade head + downgrade 0010 (SQLite).

## Изменения

| Файл | Что |
| --- | --- |
| `alembic/versions/0010_message_meta.py` | колонка `messages.meta` + backfill |
| `app/backend/features/agent/models.py` | `Message.meta` |
| `app/backend/features/agent/schemas.py` | `MessageIn.model`, `MessageOut.meta` |
| `app/backend/features/agent/service.py` | валидация модели, meta ответа |
| `app/backend/features/agent/chat.py` | приоритет модели в событиях |
| `app/backend/features/agent/routers/chats.py` | передача `model` |
| `web/src/shared/api/index.ts` | `model` в `ChatMessageIn`/`StreamMeta` |
| `web/src/pages/chat/ui/Chat.tsx` | селект модели, meta в истории |
| `tests/test_agent_chat.py` | выбор/422/meta |
| `web/e2e/chat-composer.spec.ts` | e2e модели и meta |

Diff: `git -C repo/atlas show --stat 1408ed70` — 10 файлов, +269/−8.

## Проверки

Профиль, code-sha `3b85660b` = sha256("atlas:1408ed70…"):

| Проверка | id | Результат |
| --- | --- | --- |
| web-build | CH-18ebb52224c1 | passed |
| typecheck-web | CH-5de1e3e2be4a | passed |
| lint-web | CH-58432ce0deda | passed |
| arch-web | CH-e0ae2bfcb541 | passed |
| e2e | CH-f80be33e8234 | 64 passed (1.0 m) |
| a11y | CH-1d36570d1576 | 21 passed (31.9 s) |
| unit-tests | CH-f884ff0fa0e6 | 469 tests OK |
| lint-python | CH-36f674ee581c | passed |
| typecheck-python | CH-b6bbccdf2b58 | passed |
| arch-python | CH-09d2b82f2133 | passed |

Скриншот: `.tmp/design/out/r8-chat-model.png`.

## Риски

1. Список моделей запрашивается при открытии чата (silent); кеша 10 минут нет —
   при недоступности списка остаётся модель агента/ключа.
2. Сабагенты «Критик»/«Редактор» по-прежнему используют свою модель, явный
   выбор в композере применяется к основному ответу.
3. Миграция проверена на SQLite; PostgreSQL-кластерный тест миграций в этом
   окружении может быть пропущен (стандартное условие).
4. `meta` хранит только `{deep, model}`; цитаты/usage не дублируются.
5. Откат — downgrade 0010 + revert коммита; данные сообщений не мигрируют.

## Что не проверено

1. Живой провайдер с реальным списком моделей — только unit/e2e на моках.
2. Скринридеры — axe/клавиатура.
