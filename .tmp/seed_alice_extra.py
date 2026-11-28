"""Дополнительные демо-данные для alice (одноразово, по текущей схеме API)."""

from __future__ import annotations

import random
import sys
from datetime import UTC, datetime, timedelta
from pathlib import Path

import requests

BASE = "http://127.0.0.1:8000"
ALICE_PW = "Atlas-Alice-2026"
MARKER = "Образование"


def now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


def iso(days: float, hour: int = 10, minute: int = 0) -> str:
    value = (now() + timedelta(days=days)).replace(hour=hour, minute=minute, second=0, microsecond=0)
    return value.strftime("%Y-%m-%dT%H:%M:%S")


def date_only(days: float) -> str:
    return (now() + timedelta(days=days)).strftime("%Y-%m-%d")


def login(username: str, password: str) -> requests.Session:
    s = requests.Session()
    r = s.post(f"{BASE}/api/auth/login", json={"username": username, "password": password}, timeout=10)
    if r.status_code != 200:
        raise SystemExit(f"login failed {r.status_code} {r.text}")
    return s


def post(s: requests.Session, path: str, payload: dict) -> dict:
    r = s.post(f"{BASE}{path}", json=payload, timeout=20)
    if r.status_code >= 400:
        raise SystemExit(f"POST {path} {r.status_code}: {r.text}")
    return r.json()


def put(s: requests.Session, path: str, payload: dict) -> dict:
    r = s.put(f"{BASE}{path}", json=payload, timeout=20)
    if r.status_code >= 400:
        raise SystemExit(f"PUT {path} {r.status_code}: {r.text}")
    return r.json()


def main() -> None:
    s = login("alice", ALICE_PW)
    spheres_existing = {x["name"]: x["id"] for x in s.get(f"{BASE}/api/spheres", timeout=10).json()}
    if MARKER in spheres_existing:
        print("extra already seeded; abort")
        return

    # --- сферы ---
    extra_spheres = {
        "Образование": ("#06b6d4", "Курсы, языки, книги"),
        "Творчество": ("#a855f7", "Фото, музыка, тексты"),
    }
    for name, (color, description) in extra_spheres.items():
        body = post(s, "/api/spheres", {"name": name})
        spheres_existing[name] = body["id"]
        s.patch(f"{BASE}/api/spheres/{body['id']}", json={"color": color, "description": description}, timeout=10)
    spheres = spheres_existing

    projects_existing = {x["name"]: x["id"] for x in s.get(f"{BASE}/api/projects", timeout=10).json()}
    project_specs = [
        ("Atlas: мобильное приложение", "Работа", "iOS/Android клиент Atlas", 90),
        ("База знаний агентов", "Работа", "MCP, инструменты, сценарии", 120),
        ("Годовой чек-ап", "Здоровье", "Обследования и анализы", 150),
        ("Инвестиции 2027", "Финансы", "Портфель и стратегия", 300),
        ("Английский B2", "Образование", "Два занятия в неделю", 180),
        ("Курс по системному дизайну", "Образование", "Проектирование сервисов", 90),
        ("Фотопроект «Город»", "Творчество", "Серия 20 кадров", 200),
    ]
    for name, sphere_name, description, due in project_specs:
        if name in projects_existing:
            continue
        body = post(
            s,
            "/api/projects",
            {
                "sphere_id": spheres[sphere_name],
                "name": name,
                "description": description,
                "status": "active",
                "due_at": iso(due),
            },
        )
        projects_existing[name] = body["id"]
    projects = projects_existing

    # --- люди ---
    people_existing = {x["name"]: x["id"] for x in s.get(f"{BASE}/api/people", timeout=10).json()}
    person_specs = [
        ("Павел Волков", "коллега", "Бэкенд-лид Atlas", {"telegram": "@pavel_v"}),
        ("Ольга Никитина", "коллега", "QA, автоматизация e2e", {"email": "olga@example.com"}),
        ("Сергей Лебедев", "друг", "Водит на тренировки по бегу", {"phone": "+7 900 000-00-03"}),
        ("Екатерина Романова", "семья", "Сестра", {"telegram": "@katya_r"}),
        ("Артём Гусев", "коллега", "Фронтенд, дизайн-система", {"telegram": "@artem_g"}),
        ("Наталья Белова", "коуч", "Карьерный коучинг раз в месяц", {"email": "natalia@example.com"}),
        ("Виктор Тарасов", "коллега", "Продакт-лид соседней команды", {"telegram": "@v_tarasov"}),
        ("Людмила Соколова", "врач", "Эндокринолог", {"phone": "+7 900 000-00-04"}),
    ]
    for name, relation, notes, contacts in person_specs:
        if name in people_existing:
            continue
        body = post(s, "/api/people", {"name": name, "relation": relation, "notes": notes, "contacts": contacts})
        people_existing[name] = body["id"]
    people = people_existing

    # --- задачи ---
    task_titles = {
        "Atlas: мобильное приложение": [
            "Макеты тредов чата", "Офлайн-режим списка задач", "Пуши на мобильном",
            "Экран профиля", "Тема и стекло на iOS", "Табы навигации",
            "Проверить сборку на Android", "Тест на iOS 18", "Аналитика событий", "Релиз бета-версии",
        ],
        "База знаний агентов": [
            "Описать инструменты агента", "Сценарии для финансов", "Сценарии для здоровья",
            "MCP-сервер: поиск", "Журнал и гранты", "Промпты для критика",
            "Тесты tool-calls", "Обзор безопасности агентов",
        ],
        "Годовой чек-ап": [
            "Сдать общий анализ крови", "ЭКГ и УЗИ", "Записаться к эндокринологу",
            "Стоматолог", "Окулист", "Обсудить результаты с врачом",
        ],
        "Инвестиции 2027": [
            "Изучить индексные фонды", "Открыть брокерский счёт", "Составить портфель",
            "Автопополнение на 10 тыс./мес", "Налоговый вычет", "Ребаланс раз в квартал",
        ],
        "Английский B2": [
            "Grammar: conditionals", "Listening: подкасты", "Speaking: 2 разговорных клуба",
            "Эссе 250 слов", "Словарь: 300 новых слов", "Тест B2",
        ],
        "Курс по системному дизайну": [
            "Лекция: CAP и консистентность", "Домашка: проектирование кэша",
            "Разбор: очереди и фоновые задачи", "Финальный проект: архитектура Atlas",
            "Защита проекта",
        ],
        "Фотопроект «Город»": [
            "Маршрут по центру", "Съёмка в дождь", "Отобрать 20 кадров",
            "Обработка серии", "Печать и развеска",
        ],
    }
    statuses = ["todo", "todo", "todo", "doing", "done", "cancelled"]
    priorities = ["high", "medium", "medium", "low"]
    rng = random.Random(7)
    all_tasks: list[dict] = []
    for project_name, titles in task_titles.items():
        for index, title in enumerate(titles):
            body = post(
                s,
                "/api/tasks",
                {
                    "title": title,
                    "project_id": projects[project_name],
                    "status": statuses[index % len(statuses)],
                    "priority": priorities[index % len(priorities)],
                    "due_at": iso(index * 2 - 5, 18),
                    "start_at": iso(index * 2 - 8, 9),
                    "progress": 100 if statuses[index % len(statuses)] == "done" else rng.choice([0, 20, 40, 60]),
                },
            )
            all_tasks.append(body)

    # подзадачи и зависимости (по первой задаче каждого крупного проекта)
    for project_name in ["Atlas: мобильное приложение", "База знаний агентов", "Инвестиции 2027"]:
        parents = [t for t in all_tasks if (t.get("project_id") or 0) == projects[project_name]]
        if not parents:
            continue
        parent = parents[0]
        for sub in range(1, 4):
            post(
                s,
                "/api/tasks",
                {
                    "title": f"Подзадача: шаг {sub}",
                    "project_id": projects[project_name],
                    "parent_id": parent["id"],
                    "status": "todo",
                    "priority": "medium",
                },
            )
        if len(parents) > 2:
            post(
                s,
                "/api/tasks",
                {
                    "title": "Зависимая задача: проверка",
                    "project_id": projects[project_name],
                    "status": "todo",
                    "priority": "high",
                    "blocked_by": [parents[1]["id"], parents[2]["id"]],
                },
            )

    # задачи без проекта, но со сферой
    sphere_only = [
        ("Записаться на массаж", "Здоровье"),
        ("Пересмотреть бюджет на месяц", "Финансы"),
        ("Позвонить бабушке", "Отношения"),
        ("Разобрать балкон", "Дом"),
        ("Прочитать главу книги", "Образование"),
        ("Сходить на выставку", "Творчество"),
        ("Сдать анализы повторно", "Здоровье"),
        ("Проверить кредитную нагрузку", "Финансы"),
        ("Организовать ужин с друзьями", "Отношения"),
        ("Купить фильтр для воды", "Дом"),
        ("Посмотреть лекцию по ML", "Образование"),
        ("Снять 20 кадров для серии", "Творчество"),
    ]
    for index, (title, sphere_name) in enumerate(sphere_only):
        post(
            s,
            "/api/tasks",
            {
                "title": title,
                "sphere_id": spheres[sphere_name],
                "status": statuses[(index + 1) % len(statuses)],
                "priority": priorities[index % len(priorities)],
                "due_at": iso(index + 1, 19),
                "start_at": iso(index - 2, 10),
                "progress": rng.choice([0, 25, 75, 100]),
            },
        )

    # inbox: без сферы и проекта
    for title in ["Разобрать входящие", "Актуализировать резюме", "Спланировать отпуск"]:
        post(s, "/api/tasks", {"title": title, "status": "todo", "priority": "low"})

    # связи задач с людьми
    people_names = list(people.keys())
    for index, task in enumerate(all_tasks[:20]):
        person_id = people[people_names[index % len(people_names)]]
        s.post(f"{BASE}/api/tasks/{task['id']}/people", json={"person_id": person_id, "role": "участник"}, timeout=10)

    # --- события: много календарей ---
    event_specs: list[tuple] = []
    recurring = [
        ("Планёрка команды Atlas", "Работа", "Atlas: переработка интерфейса", 0, 10, 11, "FREQ=WEEKLY;BYDAY=MO", 10),
        ("Тренировка по бегу", "Здоровье", "Марафон 10 км", 1, 19, 20, "FREQ=WEEKLY;BYDAY=TU,TH,SA", 30),
        ("Английский разговорный клуб", "Образование", "Английский B2", 2, 19, 21, "FREQ=WEEKLY;BYDAY=WE", 15),
        ("Обзор недели", "Работа", None, 5, 19, 20, "FREQ=WEEKLY;BYDAY=SU", 10),
        ("Финансовый чек-ин", "Финансы", "Финансовая подушка", 6, 12, 13, "FREQ=MONTHLY;BYMONTHDAY=1", 15),
    ]
    for title, sphere_name, project_name, day, h1, h2, rrule, remind in recurring:
        body = post(
            s,
            "/api/events",
            {
                "title": title,
                "start_at": iso(day, h1),
                "end_at": iso(day, h2),
                "sphere_id": spheres[sphere_name],
                "project_id": projects.get(project_name) if project_name else None,
                "rrule": rrule,
                "remind_minutes": remind,
            },
        )
        event_specs.append((body, "Работа" if sphere_name == "Работа" else sphere_name))

    one_offs = [
        ("Стратегическая сессия по Atlas", "Работа", 1, 14, 17, True, "Переговорная"),
        ("Обед с Павлом", "Работа", 2, 13, 14, False, "Кафе"),
        ("Дизайн-ревью мобильного", "Работа", 3, 15, 16, False, None),
        ("День рождения Екатерины", "Отношения", 4, 0, 0, True, None),
        ("Забег 5 км", "Здоровье", 6, 9, 10, False, "Парк"),
        ("Лекция по системному дизайну", "Образование", 7, 19, 21, False, "Онлайн"),
        ("Фотосессия в центре", "Творчество", 8, 8, 11, False, "Центр города"),
        ("Ужин с Дмитрием", "Отношения", 9, 19, 21, False, "Ресторан"),
        ("Стоматолог", "Здоровье", 10, 10, 11, False, "Клиника"),
        ("Созвон по инвестициям", "Финансы", 11, 18, 19, False, None),
        ("Сдача домашнего проекта", "Образование", 12, 12, 13, False, None),
        ("Печать фотографий", "Творчество", 14, 10, 12, False, None),
        ("Медитация и отдых", "Здоровье", 15, 20, 21, False, None),
        ("Ревью базы знаний", "Работа", 16, 11, 12, False, None),
        ("Банк: ипотечный вопрос", "Финансы", 18, 10, 11, False, None),
        ("Ужин с семьёй", "Отношения", 20, 19, 22, False, None),
        ("Тренировка в зале", "Здоровье", 21, 19, 20, False, None),
        ("Планирование месяца", "Работа", 25, 10, 12, False, None),
        ("Фотопрогулка", "Творчество", 28, 9, 12, False, None),
        ("Встреча с коучем", "Работа", 30, 18, 19, False, None),
        ("Осмотр у эндокринолога", "Здоровье", 35, 9, 10, False, "Клиника"),
        ("Стратегия обучения", "Образование", 40, 19, 20, False, None),
        ("Семейный обед", "Отношения", 45, 13, 15, True, None),
        ("Проверка портфеля", "Финансы", 50, 12, 13, False, None),
        ("Финальный проект курса", "Образование", 60, 10, 12, False, None),
    ]
    event_people = list(people.keys())
    for index, (title, sphere_name, day, h1, h2, all_day, location) in enumerate(one_offs):
        body = post(
            s,
            "/api/events",
            {
                "title": title,
                "start_at": iso(day, h1),
                "end_at": iso(day, h2) if not all_day else None,
                "all_day": all_day,
                "sphere_id": spheres[sphere_name],
                "location": location,
                "remind_minutes": 15,
            },
        )
        for person_name in event_people[: 1 + (index % 3)]:
            s.post(
                f"{BASE}/api/events/{body['id']}/participants",
                json={"person_id": people[person_name], "role": "участник"},
                timeout=10,
            )

    # --- цели ---
    goals = [
        ("Закрыть квартал по Atlas", "Работа", "Atlas: переработка интерфейса", 100, 55, "Все эпики квартала"),
        ("Выпустить мобильную бету", "Работа", "Atlas: мобильное приложение", 1, 0, "Бета в TestFlight"),
        ("Собрать 300 тыс. подушки", "Финансы", "Финансовая подушка", 300000, 120000, "Рубли на счёте"),
        ("Пробежать 10 км", "Здоровье", "Марафон 10 км", 1, 0, "Без остановок"),
        ("Сдать чек-ап", "Здоровье", "Годовой чек-ап", 6, 1, "Все анализы сданы"),
        ("Дойти до B2", "Образование", "Английский B2", 1, 0, "Сдать тест"),
        ("Закончить курс по дизайну", "Образование", "Курс по системному дизайну", 1, 0, "Защитить проект"),
        ("Снять 20 кадров", "Творчество", "Фотопроект «Город»", 20, 6, "Серия «Город»"),
        ("Читать 12 книг за год", "Образование", None, 12, 4, "12 книг"),
        ("Тренироваться 150 раз", "Здоровье", None, 150, 84, "Тренировки"),
        ("Накопить отпускные", "Финансы", None, 120000, 30000, "Отпуск летом"),
        ("Провести 20 встреч с людьми", "Отношения", None, 20, 7, "Встречи в календаре"),
        ("Собрать портфель", "Финансы", "Инвестиции 2027", 1, 0, "Портфель утверждён"),
        ("Разобрать домашние дела", "Дом", None, 15, 5, "Список из 15 пунктов"),
    ]
    for title, sphere_name, project_name, target, current, criteria in goals:
        post(
            s,
            "/api/goals",
            {
                "title": title,
                "target": target,
                "current": current,
                "criteria": criteria,
                "due_at": iso(90),
                "status": "active",
                "sphere_id": spheres[sphere_name],
                "project_id": projects.get(project_name) if project_name else None,
            },
        )

    # --- привычки + логи 30 дней ---
    habit_specs = [
        ("зарядка 10 минут", "daily", 1),
        ("медитация 10 минут", "daily", 1),
        ("без сахара", "daily", 1),
        ("английский 20 минут", "daily", 1),
        ("планёрка дня", "daily", 1),
        ("силовая тренировка", "weekly", 3),
        ("разбор входящих", "weekly", 5),
    ]
    habit_ids: list[int] = []
    for title, cadence, target in habit_specs:
        body = post(s, "/api/habits", {"title": title, "cadence": cadence, "target_per_period": target})
        habit_ids.append(body["id"])
    for index, habit_id in enumerate(habit_ids):
        for days_ago in range(29, -1, -1):
            done = (index + days_ago) % 4 != 0
            s.post(
                f"{BASE}/api/habits/{habit_id}/log",
                json={"date": date_only(-days_ago), "done": done},
                timeout=10,
            )

    # --- метрики + 60 дней ---
    metric_specs = [
        ("вес", "кг", "daily", 78.2, 0.9),
        ("шаги", "шт", "daily", 8700, 2500),
        ("пульс покоя", "уд/мин", "daily", 58, 5),
        ("сон", "ч", "daily", 7.1, 0.8),
        ("расходы за день", "₽", "daily", 3400, 900),
        ("часы фокуса", "ч", "daily", 3.4, 1.1),
        ("настроение", "балл", "daily", 7.4, 1.2),
    ]
    for name, unit, cadence, base, spread in metric_specs:
        body = post(s, "/api/metrics", {"name": name, "kind": "number", "unit": unit, "cadence": cadence})
        for days_ago in range(59, -1, -1):
            value = base + rng.uniform(-spread, spread)
            s.post(
                f"{BASE}/api/metrics/{body['id']}/entries",
                json={"ts": iso(-days_ago, 21), "value": round(value, 1)},
                timeout=10,
            )

    # --- дневник ---
    journal_topics = ["работа", "здоровье", "финансы", "отношения", "обучение", "творчество"]
    for days_ago in range(13, -1, -1):
        topic = journal_topics[days_ago % len(journal_topics)]
        post(
            s,
            "/api/journal",
            {
                "date": date_only(-days_ago),
                "topic": topic,
                "content": f"Запись за {date_only(-days_ago)} ({topic}):\n"
                f"- Что сделал: фокус на {topic}, одна крупная задача.\n"
                f"- Что заметил: энергии больше утром, вечером — чтение.\n"
                f"- Что дальше: закрепить ритм и не брать лишнего.",
            },
        )

    # --- агенты и сценарии ---
    agents = [
        (
            "Финансовый помощник",
            "Аналитик финансов",
            "Следи за подушкой, расходами и инвестициями; предлагай короткие шаги.",
            ["Финансы"],
            ["Финансовая подушка", "Инвестиции 2027"],
        ),
        (
            "Тренер",
            "Помощник по здоровью",
            "Планируй тренировки под марафон, напоминай про сон и восстановление.",
            ["Здоровье"],
            ["Марафон 10 км", "Годовой чек-ап"],
        ),
        (
            "Редактор знаний",
            "Редактор",
            "Следи за качеством заметок и документов, предлагай структуру и теги.",
            ["Работа", "Образование"],
            ["База знаний агентов", "Курс по системному дизайну"],
        ),
    ]
    agent_ids: list[int] = []
    for name, role, instructions, sphere_names, project_names in agents:
        body = post(
            s,
            "/api/agents",
            {
                "name": name,
                "role": role,
                "instructions": instructions,
                "allowed_spheres": [spheres[n] for n in sphere_names],
                "allowed_projects": [projects[n] for n in project_names],
                "tools": ["search", "tasks", "journal"],
                "temperature": "0.3",
                "use_critic": False,
                "use_editor": False,
                "journal_access": True,
                "safety_note": "Не давать инвестиционных гарантий.",
            },
        )
        agent_ids.append(body["id"])

    for agent_id, title, prompt in [
        (agent_ids[0], "Утренний финансовый чек-ин", "Что по расходам вчера и что сегодня?"),
        (agent_ids[1], "План недели тренировок", "Собери план бега на неделю под марафон."),
    ]:
        s.post(
            f"{BASE}/api/scenarios",
            json={"agent_id": agent_id, "title": title, "prompt": prompt},
            timeout=10,
        )

    # --- документы ---
    docs = [
        ("Регламент релиза.md", "Работа", "Atlas: переработка интерфейса", "# Релиз\n\nЧек-лист релиза и отката."),
        ("Архитектура мобильного.md", "Работа", "Atlas: мобильное приложение", "# Мобильный\n\nExpo, офлайн, пуши."),
        ("Заметки по B2.md", "Образование", "Английский B2", "# B2\n\nГрамматика и разговорная практика."),
        ("Тренировочный план.md", "Здоровье", "Марафон 10 км", "# План\n\nПн — интервалы, Ср — лёгкий, Сб — длинная."),
        ("Портфель 2027.md", "Финансы", "Инвестиции 2027", "# Портфель\n\n70/20/10."),
        ("Идеи для фотосерии.md", "Творчество", "Фотопроект «Город»", "# Идеи\n\nДождь, отражения, утро."),
        ("Конспект: кэширование.md", "Образование", "Курс по системному дизайну", "# Кэш\n\nTTL, инвалидция, LRU."),
        ("Обзор недели 1.md", "Работа", None, "# Неделя\n\nФокус: дизайн-система."),
        ("Список книг.md", "Образование", None, "# Книги\n\n1. System Design\n2. Deep Work"),
        ("Бюджет 2026.md", "Финансы", None, "# Бюджет\n\nДоходы, расходы, накопления."),
        ("Рецепты на неделю.md", "Дом", None, "# Рецепты\n\nПн — рыба, Вт — паста."),
        ("Чек-лист чек-апа.md", "Здоровье", "Годовой чек-ап", "# Чек-ап\n\nКровь, ЭКГ, УЗИ."),
    ]
    for name, sphere_name, project_name, text in docs:
        s.post(
            f"{BASE}/api/documents",
            files={"file": (name, text.encode("utf-8"), "text/markdown")},
            data={
                "sphere_id": str(spheres[sphere_name]),
                **({"project_id": str(projects[project_name])} if project_name else {}),
            },
            timeout=20,
        )

    # --- чаты ---
    for title in ["План на месяц", "Идеи для тренировок", "Финансовые вопросы", "Заметки по курсу"]:
        s.post(f"{BASE}/api/chats", json={"title": title}, timeout=10)

    # --- ритм ---
    put(
        s,
        "/api/growth/settings",
        {
            "daily_enabled": True,
            "daily_at": "08:30",
            "weekly_enabled": True,
            "weekly_at": "19:00",
            "weekly_day": 6,
            "triage_enabled": True,
            "audit_enabled": True,
            "nudge_enabled": True,
        },
    )

    # --- обзоры (может зависеть от LLM — не критично) ---
    for kind in ("daily", "weekly", "monthly"):
        try:
            s.post(f"{BASE}/api/reviews/generate", json={"kind": kind}, timeout=60)
        except Exception as exc:  # noqa: BLE001
            print("review", kind, "skip:", exc)

    print("extra seeded")


if __name__ == "__main__":
    main()
