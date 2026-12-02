---
id: T-EE03FB74
project: atlas
epic: null
title: "Глобальный поиск (Ctrl+K): палитра ищет все сущности, а не только файлы"
status: needs_review
type: bug
size: S
priority: high
scope:
  - web/src/app/SearchOverlay.tsx
  - web/e2e/shell.spec.ts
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
report: docs/reports/T-EE03FB74.md
assignee: owner
created_at: 2026-12-02T10:12:32.853Z
updated_at: 2026-12-02T12:12:44.066Z
---

# Глобальный поиск (Ctrl+K): палитра ищет все сущности, а не только файлы

## Brief

Root cause: палитра Ctrl+K (SearchOverlay) вызывает GET /api/search без scope=all — это гибридный поиск только по документам, поэтому задачи, проекты, сферы, люди и чаты не находятся. Бэкенд уже умеет scope=all (features/search/service.py:search_all) и покрыт tests/test_search.py::test_scope_all_groups_entities; страница /search использует searchAll, но недоступна из навигации — пользователь работает с палитрой. Исправление: палитра использует searchAll (scope=all) и показывает группы сущностей с переходами; e2e палитры обновить и доказать, что находится задача/проект. Acceptance: в Ctrl+K по 'Сайт' находятся задачи, проекты и файлы; клик ведёт на /tasks/:id, /projects/:id, /files/:id; e2e shell.spec падает без scope=all.
