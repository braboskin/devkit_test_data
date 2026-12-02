---
id: T-905BCEFE
project: atlas
epic: null
title: "ПК-агент: автозапуск воркера для двух аккаунтов на одном ПК"
status: needs_review
type: feature
size: M
priority: high
scope:
  - scripts/worker_agent.ps1
  - scripts/install-worker.ps1
  - app/README.md
  - web/src/pages/jobs/ui/Jobs.tsx
  - web/e2e/jobs.spec.ts
  - tests/test_worker_agent.py
verification:
  - web-build
  - typecheck-web
  - lint-web
  - arch-web
  - e2e
  - a11y
  - unit-tests
  - lint-python
  - typecheck-python
  - arch-python
depends_on:
  - T-C567D53C
plan_version: 2
report: docs/reports/T-905BCEFE.md
assignee: agent
created_at: 2026-12-02T14:05:00.761Z
updated_at: 2026-12-02T15:56:09.810Z
---

# ПК-агент: автозапуск воркера для двух аккаунтов на одном ПК

## Brief

Сервер остаётся на VPS и не меняется: пользователи заходят с телефона, файлы уходят в очередь, а обработка идёт на общем ПК, когда он включён. Сейчас воркер надо запускать вручную и отдельно подключать каждый аккаунт; один файл ~/.atlas/worker.token перезаписывается вторым аккаунтом. Нужен пользовательский агент для Windows: установщик на один ПК, автозапуск при входе в Windows, отдельный профиль/токен/лог на каждый из двух аккаунтов, автоматический запуск воркера и перезапуск после сбоя. Подключение — device flow: агент при отсутствии токена запускает worker.py --login, пользователь подтверждает код с телефона своего аккаунта. VPS, OCR и лимиты не меняем; когда ПК выключен, задания ждут в очереди. Acceptance: два профиля на одном ПК не перезаписывают токены и обрабатывают задания каждый своего владельца; после ребута/входа в Windows агент стартует сам; статус в «Заданиях» на телефоне показывает online; отзыв токена одного аккаунта не ломает второй; установка и удаление — без admin.
