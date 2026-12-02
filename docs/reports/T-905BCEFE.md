---
id: R-30927a3686
type: report
title: Отчёт T-905BCEFE
task: T-905BCEFE
status: final
created_at: 2026-12-02T14:54:36.094Z
updated_at: 2026-12-02T14:54:36.094Z
---

# T-905BCEFE — Автозапуск двух профилей воркера на одном ПК

Тип `feature`, фактический размер `S` (поле `M` в devkit оставлено от v1).
Ветка `devkit/T-905BCEFE` от `main@7777c353`. Коммит `e1becd2d`.
devkit codeSha: `9f5b7165493102f34fc662899f0b4d35b989ed48`.
План: `plans/T-905BCEFE/v2.md`, approved; v1 (полный агент) заменён.

## Что сделано

- **`scripts/start-workers.ps1`** — один скрипт на ПК:
  - конфиг `%USERPROFILE%\.atlas\workers.json` (`baseUrl`, `profiles`);
  - `-Profiles alice,bob -BaseUrl https://...` — setup;
  - `-Login` — для каждого профиля останавливает старый процесс (если был) и
    запускает `worker.py --login`; подтверждение с телефона нужного аккаунта,
    токен сохраняется в `~/.atlas/worker-<profile>.token`;
  - `-Start`/по умолчанию — поднимает по воркеру на профиль, отдельные
    токены/логи/PID, без дублей;
  - `-InstallStartup` — `AtlasWorkers.cmd` в `shell:startup` (без admin),
    `-RemoveStartup` — удалить;
  - `-Status` — токен, PID, последняя строка лога; `-Stop` — остановить;
  - `-DryRun` — ничего не пишет и не запускает.
- **Разделение аккаунтов.** Профили не перезаписывают токены: у каждого свой
  файл, лог, PID и процесс. Серверная изоляция не меняется.
- **UI.** «Задания» → «Подключить компьютер»: инструкция заменена на
  `start-workers.ps1 -Profiles <имя> -BaseUrl <адрес> -Login -InstallStartup`,
  добавлен текст про несколько аккаунтов.
- **`app/README.md`.** Установка, `-Status/-Stop/-RemoveStartup`, два профиля,
  VPS-адрес, ограничения (вход в Windows, нет авто-рестарта, отзыв токена
  лечится повторным `-Login`).

## Изменения

- `scripts/start-workers.ps1` (новый)
- `tests/test_start_workers.py` (новый, Windows-only)
- `web/src/pages/jobs/ui/Jobs.tsx`
- `app/README.md`

Отклонение от метаданных задачи: scope в devkit остался от v1
(`worker_agent.ps1`, `install-worker.ps1`, `test_worker_agent.py`); фактический
scope — план v2. Задачу не пересоздавали; файлы v1 не создавались.
`web/e2e/jobs.spec.ts` не менялся: текст инструкции e2e не проверяет.

## Проверки

Все 10 обязательных проверок — `passed` на codeSha `9f5b7165…`
(git HEAD `e1becd2d`):

| Проверка | check id | Результат |
| --- | --- | --- |
| `web-build` | `CH-b522dcb8442b` | exit 0, vite build |
| `typecheck-web` | `CH-6cce8c02d6cd` | exit 0, `tsc --noEmit` |
| `lint-web` | `CH-3f32178a3a16` | exit 0, `eslint .` |
| `arch-web` | `CH-1626ee40b6bd` | exit 0, `steiger ./src` |
| `e2e` | `CH-88e949a6eb25` | exit 0, 112 passed (1.6m) |
| `a11y` | `CH-55a52be77f65` | exit 0, 28 passed (43.2s) |
| `unit-tests` | `CH-9426dba18b81` | exit 0, 510 tests OK (334s) |
| `lint-python` | `CH-8bb323115102` | exit 0, ruff check + format |
| `typecheck-python` | `CH-fdc58971d46e` | exit 0, mypy, 147 files |
| `arch-python` | `CH-32a550da326b` | exit 0, 4 tests OK |

Точечно:

- `tests.test_start_workers` — 6/6 (dry-run не пишет конфиг; setup пишет два
  профиля; отказ на `../evil` и `file://`; startup dry-run; status).
- Синтаксис скрипта в Windows PowerShell 5.1 — ok (UTF-8 BOM; без BOM 5.1
  ломает кириллицу, это проверено).
- Ручной smoke на этой машине: два временных профиля (`smokea`, `smokeb`) с
  dummy-токенами и `BaseUrl http://127.0.0.1:9` — запущены два разных PID,
  `-Status` показал два профиля и логи, `-Stop` остановил оба. Токены/логи/PID
  удалены; реальные аккаунты не трогались.
- `-InstallStartup` проверен только в `-DryRun` (файл в реальной автозагрузке
  не создавался); реальный ребут/вход в Windows не воспроизводился.

## Синхронизация

| Пункт | Доказательство | Статус |
| --- | --- | --- |
| Setup одним скриптом | tests + dry-run | выполнен |
| Два профиля, отдельные токены/логи/PID | tests + ручной smoke | выполнен |
| Автозагрузка `.cmd` | `-InstallStartup -DryRun` | код есть; реальный Startup не проверен |
| `-Status/-Stop/-RemoveStartup/-DryRun` | tests + smoke | выполнен |
| UI/README | diff | выполнен |
| Checks | 10/10 на `9f5b7165…` | выполнен |
| Scope | 4 файла плана v2; метаданные v1 | раскрыто выше |
| Git | ветка `devkit/T-905BCEFE`, база `7777c353` | чисто |

## Независимая проверка

- Ожидается skeptic-проход по `e1becd2d` (PowerShell 5.1, автозагрузка,
  PID/токены, dry-run, teeth тестов). Результат будет добавлен перед `done`.

## Риски

- **R1. Нет авто-рестарта.** Упавший воркер поднимется при следующем входе или
  `-Start`; это цена S, полный агент отложен.
- **R2. Автозагрузка после входа в Windows.** Служба до входа — отдельный
  L-сценарий; на экране блокировки воркер не работает.
- **R3. Общий Windows-пользователь видит оба токена.** Серверная изоляция
  сохраняется; локально это цена одного ПК.
- **R4. `shell:startup` и политики.** `.cmd` может быть запрещён групповой
  политикой; `-Status`/README подсказывают, но автоматического обхода нет.
- **R5. PID.** Перед остановкой проверяется, что процесс — `python*`; при
  переиспользовании PID чужой процесс не убивается. Остаётся редкое окно, если
  PID занят другим python.
- **R6. VPS-адрес.** `127.0.0.1` предупреждает; телефон такую ссылку не откроет.
- **R7. Откат.** `-Stop`, `-RemoveStartup`, удалить `workers.json` и токены;
  серверных изменений и миграций нет.
