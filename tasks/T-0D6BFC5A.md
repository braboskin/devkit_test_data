---
id: T-0D6BFC5A
project: atlas
epic: E-710FC7ED
title: "Чат: сохранять meta (deep/model) в истории и выбор модели в композере"
status: needs_review
type: feature
size: M
priority: medium
scope:
  - web/src/pages/chat/**
  - web/src/shared/api/index.ts
  - web/src/shared/ui/**
  - app/backend/features/agent/**
  - app/backend/migrations/**
  - tests/test_agent_chat.py
  - tests/test_isolation.py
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
plan_version: 1
report: docs/reports/T-0D6BFC5A.md
assignee: agent
created_at: 2026-11-27T22:40:55.824Z
updated_at: 2026-11-28T17:54:39.470Z
---

# Чат: сохранять meta (deep/model) в истории и выбор модели в композере

## Brief

_Бриф не заполнен._
