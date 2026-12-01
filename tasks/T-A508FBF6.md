---
id: T-A508FBF6
project: atlas
epic: E-47FF66EB
title: "Верхний правый остров: ошибки, уведомления, задания; Профиль и Настройки одной страницей"
status: needs_review
type: feature
size: XL
priority: medium
scope:
  - web/src/app/**
  - web/src/shared/ui/**
  - web/src/pages/profile/**
  - web/src/pages/settings/**
  - web/src/pages/notifications/**
  - web/src/pages/jobs/**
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
plan_version: 2
report: docs/reports/T-A508FBF6.md
assignee: agent
created_at: 2026-12-01T18:41:25.283Z
updated_at: 2026-12-01T20:34:22.899Z
---

# Верхний правый остров: ошибки, уведомления, задания; Профиль и Настройки одной страницей

## Brief

UI-итерация по указанию владельца на локальном стенде (127.0.0.1:8000).

- Верхний правый остров: пункт меню «Уведомления» переименовать в «Ошибки».
- Уведомления вынести в отдельную кнопку-иконку: по клику popover с несколькими последними уведомлениями и кнопкой «Все».
- «Задания» вынести в отдельный пункт (иконку) верхнего правого острова.
- Профиль и Настройки объединить в одну страницу.

План задачи пишется после согласования всего UI на стенде (указание владельца). Тесты — после вердикта владельца.
