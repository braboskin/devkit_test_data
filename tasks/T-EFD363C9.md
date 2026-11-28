---
id: T-EFD363C9
project: atlas
epic: E-710FC7ED
title: "Чат в стиле DSH: закрепление, архив, поиск, агент, композер и статистика"
status: needs_review
type: feature
size: L
priority: high
scope:
  - app/backend/features/agent/**
  - alembic/versions/**
  - web/src/pages/chat/**
  - web/src/shared/api/index.ts
  - web/src/shared/ui/**
  - tests/test_agent_chat.py
  - tests/test_migrations.py
  - web/e2e/**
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
depends_on: []
plan_version: 3
report: docs/reports/T-EFD363C9.md
assignee: agent
created_at: 2026-11-28T18:16:26.019Z
updated_at: 2026-11-28T20:14:14.639Z
---

# Чат в стиле DSH: закрепление, архив, поиск, агент, композер и статистика

## Brief

Список чатов как в DSH desktop: пин сверху, архив в меню, сортировка last updated, поиск по иконке, действия pin/archive/rename. Шестерёнка открывает модалку агента с созданием. Композер: агент сверху, + для файла, модель у отправки, без подписи Enter, статистика сессии (токены, ¥ с субагентами, контекст) под полем. Шапка: название, счётчики субагентов и background jobs с поповерами.
