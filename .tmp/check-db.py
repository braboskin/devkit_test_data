import sqlite3
from pathlib import Path

path = Path("data/app.db")
print("exists", path.exists(), "size", path.stat().st_size if path.exists() else 0)
conn = sqlite3.connect(path)
tables = conn.execute(
    "select name from sqlite_master where type='table' and name='tasks'"
).fetchall()
print("tasks_table", tables)
if tables:
    print("total", conn.execute("select count(*) from tasks").fetchone()[0])
    print("without_sphere", conn.execute("select count(*) from tasks where sphere_id is null").fetchone()[0])
    print(
        "rows",
        conn.execute(
            "select id,title,project_id from tasks where sphere_id is null order by id limit 10"
        ).fetchall(),
    )
conn.close()
