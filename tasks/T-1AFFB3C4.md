---
id: T-1AFFB3C4
project: atlas
epic: null
title: "docs: README, DEPLOY и STAND для релиза 0.1"
status: cancelled
type: chore
size: M
priority: high
scope:
  - README.md
  - docs/README.md
  - docs/DEPLOY.md
  - docs/STAND.md
  - .env.example
verification: []
depends_on: []
plan_version: 1
report: docs/reports/T-1AFFB3C4.md
assignee: null
created_at: 2026-12-02T18:46:41.762Z
updated_at: 2026-12-02T20:38:42.842Z
---

# docs: README, DEPLOY и STAND для релиза 0.1

## Brief

Документация к релизу Atlas 0.1 (VPS + домен, три пользователя). Стенд - локальный ПК. OCR/извлечение текста - ПК-воркер владельца.

Deliverables:
1. README.md - переписать: что такое Atlas, требования, локальный запуск (venv, .env, Qdrant, миграции, uvicorn, web), структура, проверки, ссылки. Текущий устарел.
2. docs/DEPLOY.md - установка с нуля на VPS + обновление + откат: PostgreSQL, Qdrant, .env, веб-сборка, systemd, nginx+TLS, создание пользователей CLI, ПК-воркер, бэкапы.
3. docs/STAND.md - локальный стенд: start-atlas.ps1, миграции, пересборка, smoke, остановка.
4. .env.example - полный список переменных с дефолтами.
5. docs/README.md - индекс документации.

Вне scope: руководство пользователя (отдельная задача), CHANGELOG/теги, правки кода.
