"""Хвост демо-данных alice: агенты, сценарии, документы, чаты, обзоры."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from pathlib import Path

import requests

BASE = "http://127.0.0.1:8000"
ALICE_PW = "Atlas-Alice-2026"


def now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


def iso(days: float, hour: int = 10) -> str:
    value = (now() + timedelta(days=days)).replace(hour=hour, minute=0, second=0, microsecond=0)
    return value.strftime("%Y-%m-%dT%H:%M:%S")


def main() -> None:
    s = requests.Session()
    r = s.post(f"{BASE}/api/auth/login", json={"username": "alice", "password": ALICE_PW}, timeout=10)
    if r.status_code != 200:
        raise SystemExit(f"login failed {r.status_code}")

    spheres = {x["name"]: x["id"] for x in s.get(f"{BASE}/api/spheres", timeout=10).json()}
    projects = {x["name"]: x["id"] for x in s.get(f"{BASE}/api/projects", timeout=10).json()}

    agents_existing = {x["name"]: x["id"] for x in s.get(f"{BASE}/api/agents", timeout=10).json()}
    agents_spec = [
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
    for name, role, instructions, sphere_names, project_names in agents_spec:
        if name in agents_existing:
            agent_ids.append(agents_existing[name])
            continue
        body = s.post(
            f"{BASE}/api/agents",
            json={
                "name": name,
                "role": role,
                "instructions": instructions,
                "allowed_spheres": [spheres[n] for n in sphere_names],
                "allowed_projects": [projects[n] for n in project_names],
                "tools": ["search", "list_tasks", "list_journal", "stats"],
                "temperature": "0.3",
                "use_critic": False,
                "use_editor": False,
                "journal_access": True,
                "safety_note": "Не давать инвестиционных гарантий.",
            },
            timeout=15,
        )
        if body.status_code >= 400:
            print("agent skip", name, body.status_code, body.text[:200])
            continue
        agent_ids.append(body.json()["id"])

    scenarios_existing = {x["title"] for x in s.get(f"{BASE}/api/scenarios", timeout=10).json()}
    for index, (title, prompt) in enumerate(
        [
            ("Утренний финансовый чек-ин", "Что по расходам вчера и что сегодня?"),
            ("План недели тренировок", "Собери план бега на неделю под марафон."),
        ]
    ):
        if title in scenarios_existing or not agent_ids:
            continue
        s.post(
            f"{BASE}/api/scenarios",
            json={"agent_id": agent_ids[index % len(agent_ids)], "title": title, "prompt": prompt},
            timeout=15,
        )

    docs = [
        ("Регламент релиза.md", "Работа", "Atlas: переработка интерфейса", "# Релиз\n\nЧек-лист релиза и отката."),
        ("Архитектура мобильного.md", "Работа", "Atlas: мобильное приложение", "# Мобильный\n\nExpo, офлайн, пуши."),
        ("Заметки по B2.md", "Образование", "Английский B2", "# B2\n\nГрамматика и разговорная практика."),
        ("Тренировочный план.md", "Здоровье", "Марафон 10 км", "# План\n\nПн — интервалы, Ср — лёгкий, Сб — длинная."),
        ("Портфель 2027.md", "Финансы", "Инвестиции 2027", "# Портфель\n\n70/20/10."),
        ("Идеи для фотосерии.md", "Творчество", "Фотопроект «Город»", "# Идеи\n\nДождь, отражения, утро."),
        ("Конспект: кэширование.md", "Образование", "Курс по системному дизайну", "# Кэш\n\nTTL, инвалидация, LRU."),
        ("Обзор недели 1.md", "Работа", None, "# Неделя\n\nФокус: дизайн-система."),
        ("Список книг.md", "Образование", None, "# Книги\n\n1. System Design\n2. Deep Work"),
        ("Бюджет 2026.md", "Финансы", None, "# Бюджет\n\nДоходы, расходы, накопления."),
        ("Рецепты на неделю.md", "Дом", None, "# Рецепты\n\nПн — рыба, Вт — паста."),
        ("Чек-лист чек-апа.md", "Здоровье", "Годовой чек-ап", "# Чек-ап\n\nКровь, ЭКГ, УЗИ."),
    ]
    existing_docs = {x["title"] for x in s.get(f"{BASE}/api/documents", timeout=10).json()}
    for name, sphere_name, project_name, text in docs:
        if name in existing_docs:
            continue
        data = {"sphere_id": str(spheres[sphere_name])}
        if project_name:
            data["project_id"] = str(projects[project_name])
        s.post(
            f"{BASE}/api/documents",
            files={"file": (name, text.encode("utf-8"), "text/markdown")},
            data=data,
            timeout=20,
        )

    chats_existing = {x["title"] for x in s.get(f"{BASE}/api/chats", timeout=10).json()}
    for title in ["План на месяц", "Идеи для тренировок", "Финансовые вопросы", "Заметки по курсу"]:
        if title in chats_existing:
            continue
        s.post(f"{BASE}/api/chats", json={"title": title}, timeout=10)

    s.put(
        f"{BASE}/api/growth/settings",
        json={
            "daily_enabled": True,
            "daily_at": "08:30",
            "weekly_enabled": True,
            "weekly_at": "19:00",
            "weekly_day": 6,
            "triage_enabled": True,
            "audit_enabled": True,
            "nudge_enabled": True,
        },
        timeout=10,
    )

    for kind in ("daily", "weekly", "monthly"):
        r = s.post(f"{BASE}/api/reviews/generate", json={"kind": kind}, timeout=90)
        print("review", kind, r.status_code)

    counts = {}
    for name in ["spheres", "projects", "tasks", "people", "events", "goals", "habits", "metrics", "documents", "chats", "agents", "scenarios"]:
        counts[name] = len(s.get(f"{BASE}/api/{name}", timeout=15).json())
    counts["journal"] = len(s.get(f"{BASE}/api/journal", timeout=15).json())
    counts["reviews"] = len(s.get(f"{BASE}/api/reviews", timeout=15).json())
    print(counts)


if __name__ == "__main__":
    main()
